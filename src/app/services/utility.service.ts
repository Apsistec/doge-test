import { Injectable } from '@angular/core';
import { AgencyMetrics, HistoricalChange } from '../models/ecfr.models';

@Injectable({
  providedIn: 'root',
})
export class UtilityService {
  constructor() {}

  // Format numbers with commas
  formatNumber(num: number): string {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toLocaleString();
  }

  // Format bytes to readable format
  formatBytes(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  // Format percentage
  formatPercentage(value: number, total: number): string {
    if (total === 0) return '0%';
    return ((value / total) * 100).toFixed(1) + '%';
  }

  // Format date to readable string
  formatDate(timestamp: any): string {
    if (!timestamp) return 'Never';

    let date: Date;
    if (timestamp.seconds) {
      // Firebase Timestamp
      date = new Date(timestamp.seconds * 1000);
    } else {
      date = new Date(timestamp);
    }

    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  // Format relative time (e.g., "2 hours ago")
  formatRelativeTime(timestamp: any): string {
    if (!timestamp) return 'Never';

    let date: Date;
    if (timestamp.seconds) {
      date = new Date(timestamp.seconds * 1000);
    } else {
      date = new Date(timestamp);
    }

    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor(diffMs / (1000 * 60));

    if (diffDays > 0) {
      return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    } else if (diffHours > 0) {
      return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    } else if (diffMinutes > 0) {
      return `${diffMinutes} minute${diffMinutes > 1 ? 's' : ''} ago`;
    } else {
      return 'Just now';
    }
  }

  // Get status color class based on score
  getScoreColorClass(
    score: number,
    type: 'burden' | 'complexity' | 'opportunity'
  ): string {
    switch (type) {
      case 'burden':
      case 'complexity':
        if (score >= 80) return 'score-critical';
        if (score >= 60) return 'score-high';
        if (score >= 40) return 'score-medium';
        return 'score-low';

      case 'opportunity':
        if (score >= 75) return 'score-excellent';
        if (score >= 50) return 'score-good';
        if (score >= 25) return 'score-fair';
        return 'score-poor';

      default:
        return 'score-medium';
    }
  }

  // Get impact badge class
  getImpactBadgeClass(impact: 'low' | 'medium' | 'high'): string {
    switch (impact) {
      case 'low':
        return 'badge-success';
      case 'medium':
        return 'badge-warning';
      case 'high':
        return 'badge-danger';
      default:
        return 'badge-secondary';
    }
  }

  // Get change type badge class
  getChangeTypeBadgeClass(
    changeType: 'added' | 'modified' | 'removed'
  ): string {
    switch (changeType) {
      case 'added':
        return 'badge-success';
      case 'modified':
        return 'badge-info';
      case 'removed':
        return 'badge-danger';
      default:
        return 'badge-secondary';
    }
  }

  // Calculate trend direction
  getTrendDirection(
    current: number,
    previous: number
  ): 'up' | 'down' | 'stable' {
    const threshold = 0.01; // 1% threshold for stability
    const changePercent = Math.abs((current - previous) / previous);

    if (changePercent < threshold) return 'stable';
    return current > previous ? 'up' : 'down';
  }

  // Get trend icon name
  getTrendIcon(direction: 'up' | 'down' | 'stable'): string {
    switch (direction) {
      case 'up':
        return 'trending-up';
      case 'down':
        return 'trending-down';
      case 'stable':
        return 'remove-outline';
      default:
        return 'remove-outline';
    }
  }

  // Calculate percentile ranking
  getPercentileRank(value: number, values: number[]): number {
    if (values.length === 0) return 0;

    const sortedValues = [...values].sort((a, b) => a - b);
    const rank = sortedValues.findIndex((v) => v >= value);

    return Math.round((rank / (values.length - 1)) * 100);
  }

  // Generate summary statistics
  generateSummaryStats(agencies: AgencyMetrics[]): any {
    if (agencies.length === 0) {
      return {
        totalWords: 0,
        avgWords: 0,
        medianWords: 0,
        avgBurden: 0,
        medianBurden: 0,
        totalSections: 0,
      };
    }

    const wordCounts = agencies.map((a) => a.totalWords);
    const burdenScores = agencies.map((a) => a.regulatoryBurdenScore);
    const sectionCounts = agencies.map((a) => a.totalSections);

    return {
      totalWords: wordCounts.reduce((sum, count) => sum + count, 0),
      avgWords: Math.round(
        wordCounts.reduce((sum, count) => sum + count, 0) / wordCounts.length
      ),
      medianWords: this.calculateMedian(wordCounts),
      avgBurden: Math.round(
        burdenScores.reduce((sum, score) => sum + score, 0) /
          burdenScores.length
      ),
      medianBurden: this.calculateMedian(burdenScores),
      totalSections: sectionCounts.reduce((sum, count) => sum + count, 0),
    };
  }

  // Calculate median value
  private calculateMedian(values: number[]): number {
    if (values.length === 0) return 0;

    const sorted = [...values].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);

    return sorted.length % 2 !== 0
      ? sorted[mid]
      : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
  }

  // Validate checksum format
  isValidChecksum(checksum: string): boolean {
    // SHA256 checksums should be 64 hexadecimal characters
    const sha256Pattern = /^[a-f0-9]{64}$/i;
    return sha256Pattern.test(checksum);
  }

  // Generate export data
  generateExportData(
    agencies: AgencyMetrics[],
    changes: HistoricalChange[]
  ): any {
    return {
      exportDate: new Date().toISOString(),
      summary: this.generateSummaryStats(agencies),
      agencies: agencies.map((agency) => ({
        ...agency,
        lastUpdated: this.formatDate(agency.lastUpdated),
      })),
      recentChanges: changes.slice(0, 50).map((change) => ({
        ...change,
        date: this.formatDate(change.date),
      })),
    };
  }

  // Debounce function for search/filter operations
  debounce<T extends (...args: any[]) => any>(
    func: T,
    wait: number
  ): (...args: Parameters<T>) => void {
    let timeout: any;
    return (...args: Parameters<T>) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(this, args), wait);
    };
  }

  // Deep clone object
  deepClone<T>(obj: T): T {
    return JSON.parse(JSON.stringify(obj));
  }
}
