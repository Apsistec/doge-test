import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonGrid,
  IonRow,
  IonCol,
  IonIcon,
  IonButton,
  IonButtons,
  IonBackButton,
  IonSpinner,
  IonRefresher,
  IonRefresherContent,
  IonModal,
  IonList,
  IonItem,
  IonLabel,
  IonProgressBar,
  IonAlert,
} from '@ionic/angular/standalone';

import { Subject, takeUntil } from 'rxjs';

import { EcfrApiService } from '../../services/ecfr-api.service';
import { UtilityService } from '../../services/utility.service';
import { DataSyncService } from '../../services/data-sync.service';
import { RegulatoryBurdenData, AgencyMetrics } from '../../models/ecfr.models';

@Component({
  selector: 'app-custom-metrics',
  templateUrl: './custom-metrics.component.html',
  styleUrls: ['./custom-metrics.component.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardTitle,
    IonGrid,
    IonRow,
    IonCol,
    IonIcon,
    IonButton,
    IonButtons,
    IonBackButton,
    IonSpinner,
    IonRefresher,
    IonRefresherContent,
    IonModal,
    IonList,
    IonItem,
    IonLabel,
    IonProgressBar,
    IonAlert,
  ],
})
export class CustomMetricsComponent implements OnInit, OnDestroy {
  private ecfrApi = inject(EcfrApiService);
  private utils = inject(UtilityService);
  private dataSyncService = inject(DataSyncService);

  private destroy$ = new Subject<void>();

  // Data properties
  regulatoryBurdenData: RegulatoryBurdenData[] = [];
  agencyMetrics: AgencyMetrics[] = [];

  // UI state
  isLoading = false;
  error: string | null = null;
  showHelpModal = false;
  showErrorAlert = false;

  // Summary statistics
  avgBurdenScore = 0;
  avgComplexityIndex = 0;
  avgDeregulationScore = 0;
  highBurdenAgencies = 0;
  totalAgencies = 0;

  /** Inserted by Angular inject() migration for backwards compatibility */
  constructor(...args: unknown[]);

  constructor() {}

  ngOnInit() {
    this.setupDataSubscription();
    // Data is guaranteed to be available through resolver
    this.loadCustomMetricsData();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private setupDataSubscription() {
    this.dataSyncService.agencies$
      .pipe(takeUntil(this.destroy$))
      .subscribe((agencies) => {
        this.agencyMetrics = agencies;
        this.convertToRegulatoryBurdenData(agencies);
        this.calculateSummaryStats();
        this.isLoading = false;
      });
  }

  private convertToRegulatoryBurdenData(agencies: AgencyMetrics[]) {
    this.regulatoryBurdenData = agencies.map((agency) => ({
      agency: agency.name,
      regulatoryBurdenScore: agency.regulatoryBurdenScore,
      complianceComplexityIndex: agency.complianceComplexityIndex,
      deregulationOpportunityScore: agency.deregulationOpportunityScore,
      totalWords: agency.totalWords,
    }));

    // Sort by regulatory burden score (highest first)
    this.regulatoryBurdenData.sort(
      (a, b) => b.regulatoryBurdenScore - a.regulatoryBurdenScore
    );
  }

  private calculateSummaryStats() {
    if (this.regulatoryBurdenData.length === 0) return;

    this.totalAgencies = this.regulatoryBurdenData.length;

    // Calculate averages
    this.avgBurdenScore = Math.round(
      this.regulatoryBurdenData.reduce(
        (sum, item) => sum + item.regulatoryBurdenScore,
        0
      ) / this.totalAgencies
    );

    this.avgComplexityIndex = Math.round(
      this.regulatoryBurdenData.reduce(
        (sum, item) => sum + item.complianceComplexityIndex,
        0
      ) / this.totalAgencies
    );

    this.avgDeregulationScore = Math.round(
      this.regulatoryBurdenData.reduce(
        (sum, item) => sum + item.deregulationOpportunityScore,
        0
      ) / this.totalAgencies
    );

    // Count high burden agencies (score > 40)
    this.highBurdenAgencies = this.regulatoryBurdenData.filter(
      (item) => item.regulatoryBurdenScore > 40
    ).length;
  }

  private loadCustomMetricsData() {
    this.isLoading = true;
    this.error = null;

    // Get current agencies value
    const currentAgencies = this.dataSyncService.getCurrentAgencies();

    if (currentAgencies.length === 0) {
      // No cached data, trigger initial sync
      this.dataSyncService.syncData().subscribe({
        error: (error) => {
          this.error = 'Failed to load data. Please try again.';
          this.showErrorAlert = true;
          this.isLoading = false;
        },
      });
    } else {
      // Use cached data immediately
      this.agencyMetrics = currentAgencies;
      this.convertToRegulatoryBurdenData(currentAgencies);
      this.calculateSummaryStats();
      this.isLoading = false;
    }
  }

  // Public methods
  refreshData() {
    this.isLoading = true;
    this.dataSyncService.syncData().subscribe({
      error: (error) => {
        this.error = 'Failed to refresh data. Please try again.';
        this.showErrorAlert = true;
        this.isLoading = false;
      },
    });
  }

  exportData() {
    const exportData = {
      generatedAt: new Date().toISOString(),
      totalRecords: this.regulatoryBurdenData.length,
      statistics: {
        avgBurdenScore: this.avgBurdenScore,
        avgComplexityIndex: this.avgComplexityIndex,
        avgDeregulationScore: this.avgDeregulationScore,
        highBurdenAgencies: this.highBurdenAgencies,
        totalAgencies: this.totalAgencies,
      },
      data: this.regulatoryBurdenData,
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json',
    });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ecfr-custom-metrics-${
      new Date().toISOString().split('T')[0]
    }.json`;
    link.click();
    window.URL.revokeObjectURL(url);
  }

  formatNumber(num: number): string {
    return this.utils.formatNumber(num);
  }

  getBurdenScoreColor(score: number): string {
    if (score >= 50) return 'danger';
    if (score >= 25) return 'warning';
    return 'success';
  }

  getComplexityColor(index: number): string {
    if (index >= 50) return 'danger';
    if (index >= 25) return 'warning';
    return 'success';
  }

  getDeregulationColor(score: number): string {
    if (score >= 50) return 'success'; // High opportunity for deregulation is good
    if (score >= 25) return 'warning';
    return 'medium';
  }

  getBurdenIcon(score: number): string {
    if (score >= 70) return 'warning-outline';
    if (score >= 40) return 'alert-circle-outline';
    return 'checkmark-circle-outline';
  }

  getRecommendation(agency: RegulatoryBurdenData): string {
    // High burden and high deregulation opportunity
    if (
      agency.regulatoryBurdenScore >= 50 &&
      agency.deregulationOpportunityScore >= 40
    ) {
      return 'High Priority: Consider significant deregulation';
    }

    // High burden or high complexity
    if (
      agency.regulatoryBurdenScore >= 35 &&
      agency.complianceComplexityIndex >= 35
    ) {
      return 'Medium Priority: Simplify compliance requirements';
    }

    // High deregulation opportunity alone
    if (agency.deregulationOpportunityScore >= 50) {
      return 'Opportunity: Identify redundant regulations';
    }

    // Medium burden with moderate complexity
    if (
      agency.regulatoryBurdenScore >= 25 ||
      agency.complianceComplexityIndex >= 30
    ) {
      return 'Review: Monitor regulatory efficiency';
    }

    return 'Maintain: Current regulatory framework is balanced';
  }

  getRecommendationColor(agency: RegulatoryBurdenData): string {
    // High priority (red)
    if (
      agency.regulatoryBurdenScore >= 50 &&
      agency.deregulationOpportunityScore >= 40
    ) {
      return 'danger';
    }

    // Medium priority or opportunity (yellow/orange)
    if (
      (agency.regulatoryBurdenScore >= 35 &&
        agency.complianceComplexityIndex >= 35) ||
      agency.deregulationOpportunityScore >= 50 ||
      agency.regulatoryBurdenScore >= 25
    ) {
      return 'warning';
    }

    // Balanced (green)
    return 'success';
  }

  // Help Modal Methods
  openHelpModal() {
    this.showHelpModal = true;
  }

  closeHelpModal() {
    this.showHelpModal = false;
  }

  // Alert Methods
  dismissErrorAlert() {
    this.showErrorAlert = false;
  }
}
