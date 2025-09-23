import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import {
  AgencyMetrics,
  HistoricalChange,
  ChartDataPoint,
  TrendData,
  WordCountAnalysis,
  RegulatoryBurdenData,
} from '../models/ecfr.models';

@Injectable({
  providedIn: 'root',
})
export class ChartDataService {
  constructor() {}

  // Convert agency metrics to chart data for word count
  getWordCountChartData(wordCountData: WordCountAnalysis[]): ChartDataPoint[] {
    return wordCountData.map((item, index) => ({
      label: item.agency,
      value: item.totalWords,
      color: this.getAgencyColor(item.agency, index),
    }));
  }

  // Convert regulatory burden data to chart format
  getRegulatoryBurdenChartData(
    burdenData: RegulatoryBurdenData[]
  ): ChartDataPoint[] {
    return burdenData.map((item, index) => ({
      label: item.agency,
      value: item.regulatoryBurdenScore,
      color: this.getBurdenScoreColor(item.regulatoryBurdenScore),
    }));
  }

  // Convert compliance complexity data to chart format
  getComplexityIndexChartData(
    burdenData: RegulatoryBurdenData[]
  ): ChartDataPoint[] {
    return burdenData.map((item, index) => ({
      label: item.agency,
      value: item.complianceComplexityIndex,
      color: this.getComplexityColor(item.complianceComplexityIndex),
    }));
  }

  // Convert deregulation opportunity data to chart format
  getDeregulationOpportunityChartData(
    burdenData: RegulatoryBurdenData[]
  ): ChartDataPoint[] {
    return burdenData.map((item, index) => ({
      label: item.agency,
      value: item.deregulationOpportunityScore,
      color: this.getOpportunityColor(item.deregulationOpportunityScore),
    }));
  }

  // Convert historical changes to trend data
  getHistoricalTrendData(changes: HistoricalChange[]): TrendData[] {
    const groupedByDate = changes.reduce((acc, change) => {
      const dateKey = new Date(change.date.seconds * 1000)
        .toISOString()
        .split('T')[0];
      if (!acc[dateKey]) {
        acc[dateKey] = { totalWordChange: 0, count: 0 };
      }
      acc[dateKey].totalWordChange += change.wordCountChange;
      acc[dateKey].count += 1;
      return acc;
    }, {} as Record<string, { totalWordChange: number; count: number }>);

    return Object.entries(groupedByDate)
      .map(([date, data]) => ({
        date,
        value: data.totalWordChange,
        count: data.count,
      }))
      .sort(
        (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
      ) as TrendData[];
  }

  // Get impact distribution data
  getImpactDistributionData(changes: HistoricalChange[]): ChartDataPoint[] {
    const impactCounts = changes.reduce((acc, change) => {
      acc[change.impact] = (acc[change.impact] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(impactCounts).map(([impact, count]) => ({
      label: this.capitalizeFirstLetter(impact),
      value: count,
      color: this.getImpactColor(impact as 'low' | 'medium' | 'high'),
    }));
  }

  // Get change type distribution
  getChangeTypeDistributionData(changes: HistoricalChange[]): ChartDataPoint[] {
    const typeCounts = changes.reduce((acc, change) => {
      acc[change.changeType] = (acc[change.changeType] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(typeCounts).map(([type, count]) => ({
      label: this.capitalizeFirstLetter(type),
      value: count,
      color: this.getChangeTypeColor(type as 'added' | 'modified' | 'removed'),
    }));
  }

  // Get top agencies by metric
  getTopAgenciesByMetric(
    agencies: AgencyMetrics[],
    metric: keyof AgencyMetrics,
    limit = 10
  ): ChartDataPoint[] {
    return agencies
      .sort((a, b) => (b[metric] as number) - (a[metric] as number))
      .slice(0, limit)
      .map((agency, index) => ({
        label: agency.name,
        value: agency[metric] as number,
        color: this.getAgencyColor(agency.name, index),
      }));
  }

  // Prepare data for comparison chart
  getAgencyComparisonData(agencies: AgencyMetrics[]): any {
    return {
      labels: agencies.map((a) => a.name),
      datasets: [
        {
          label: 'Regulatory Burden Score',
          data: agencies.map((a) => a.regulatoryBurdenScore),
          backgroundColor: 'rgba(255, 99, 132, 0.6)',
          borderColor: 'rgba(255, 99, 132, 1)',
          borderWidth: 1,
        },
        {
          label: 'Compliance Complexity Index',
          data: agencies.map((a) => a.complianceComplexityIndex),
          backgroundColor: 'rgba(54, 162, 235, 0.6)',
          borderColor: 'rgba(54, 162, 235, 1)',
          borderWidth: 1,
        },
        {
          label: 'Deregulation Opportunity Score',
          data: agencies.map((a) => a.deregulationOpportunityScore),
          backgroundColor: 'rgba(75, 192, 192, 0.6)',
          borderColor: 'rgba(75, 192, 192, 1)',
          borderWidth: 1,
        },
      ],
    };
  }

  // Color schemes
  private getAgencyColor(agency: string, index: number): string {
    const colors = [
      '#FF6B6B',
      '#4ECDC4',
      '#45B7D1',
      '#96CEB4',
      '#FFEAA7',
      '#DDA0DD',
      '#98D8C8',
      '#F7DC6F',
      '#BB8FCE',
      '#85C1E9',
    ];
    return colors[index % colors.length] || '#95A5A6';
  }

  private getBurdenScoreColor(score: number): string {
    if (score >= 67) return '#E74C3C'; // High burden - Red
    if (score >= 34) return '#F1C40F'; // Medium burden - Yellow
    return '#27AE60'; // Low burden - Green
  }

  private getComplexityColor(complexity: number): string {
    if (complexity >= 75) return '#8E44AD'; // Very complex - Purple
    if (complexity >= 50) return '#3498DB'; // Moderately complex - Blue
    if (complexity >= 25) return '#1ABC9C'; // Somewhat complex - Teal
    return '#2ECC71'; // Simple - Green
  }

  private getOpportunityColor(opportunity: number): string {
    if (opportunity >= 75) return '#27AE60'; // High opportunity - Green
    if (opportunity >= 50) return '#F39C12'; // Medium opportunity - Orange
    if (opportunity >= 25) return '#E67E22'; // Low opportunity - Dark Orange
    return '#C0392B'; // Very low opportunity - Red
  }

  private getImpactColor(impact: 'low' | 'medium' | 'high'): string {
    switch (impact) {
      case 'low':
        return '#2ECC71'; // Green
      case 'medium':
        return '#F39C12'; // Orange
      case 'high':
        return '#E74C3C'; // Red
      default:
        return '#95A5A6'; // Gray
    }
  }

  private getChangeTypeColor(type: 'added' | 'modified' | 'removed'): string {
    switch (type) {
      case 'added':
        return '#27AE60'; // Green
      case 'modified':
        return '#3498DB'; // Blue
      case 'removed':
        return '#E74C3C'; // Red
      default:
        return '#95A5A6'; // Gray
    }
  }

  private capitalizeFirstLetter(string: string): string {
    return string.charAt(0).toUpperCase() + string.slice(1);
  }
}
