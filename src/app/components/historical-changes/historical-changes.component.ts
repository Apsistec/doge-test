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
  IonBadge,
  IonAlert,
} from '@ionic/angular/standalone';

import {
  trendingUpOutline,
  calendarOutline,
  documentTextOutline,
  alertCircleOutline,
  informationCircleOutline,
  businessOutline,
  timeOutline,
  statsChartOutline,
  helpCircleOutline,
  closeOutline,
  refreshOutline,
  downloadOutline,
  arrowUpOutline,
  arrowDownOutline,
  swapVerticalOutline,
} from 'ionicons/icons';
import { Subject, takeUntil } from 'rxjs';

import { EcfrApiService } from '../../services/ecfr-api.service';
import { UtilityService } from '../../services/utility.service';
import { DataSyncService } from '../../services/data-sync.service';
import { HistoricalChange, AgencyMetrics } from '../../models/ecfr.models';

@Component({
  selector: 'app-historical-changes',
  templateUrl: './historical-changes.component.html',
  styleUrls: ['./historical-changes.component.scss'],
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
    IonBadge,
    IonAlert,
  ],
})
export class HistoricalChangesComponent implements OnInit, OnDestroy {
  private ecfrApi = inject(EcfrApiService);
  private utils = inject(UtilityService);
  private dataSyncService = inject(DataSyncService);

  private destroy$ = new Subject<void>();

  // Data properties
  historicalChanges: HistoricalChange[] = [];
  agencyMetrics: AgencyMetrics[] = [];

  // UI state
  isLoading = false;
  error: string | null = null;
  showHelpModal = false;
  showErrorAlert = false;

  // Summary statistics
  totalChanges = 0;
  recentChanges = 0;
  topChangedAgency = { name: '', count: 0 };
  avgChangesPerMonth = 0;

  /** Inserted by Angular inject() migration for backwards compatibility */
  constructor(...args: unknown[]);

  constructor() {}

  ngOnInit() {
    this.setupDataSubscription();
    // Data is guaranteed to be available through resolver
    this.loadHistoricalData();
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
        this.generateHistoricalChangesData(agencies);
        this.updateSummaryStats();
        this.isLoading = false;
      });
  }

  private generateHistoricalChangesData(agencies: AgencyMetrics[]) {
    // Generate mock historical changes data for demonstration
    const changes: HistoricalChange[] = [];
    const impacts = ['low', 'medium', 'high'];

    agencies.forEach((agency) => {
      // Generate 3-5 historical changes per agency
      const changeCount = Math.floor(Math.random() * 3) + 3;

      for (let i = 0; i < changeCount; i++) {
        const daysAgo = Math.floor(Math.random() * 90) + 1;
        const date = new Date();
        date.setDate(date.getDate() - daysAgo);

        changes.push({
          id: `${agency.name}-${i}`,
          agency: agency.name,
          title: this.generateChangeDescription(agency.name),
          date: date.toISOString(),
          changeType: ['added', 'modified', 'removed'][
            Math.floor(Math.random() * 3)
          ] as 'added' | 'modified' | 'removed',
          impact: impacts[Math.floor(Math.random() * impacts.length)] as
            | 'low'
            | 'medium'
            | 'high',
          wordCountChange: Math.floor(Math.random() * 2000) - 1000,
          sectionCountChange: Math.floor(Math.random() * 10) + 1,
        });
      }
    });

    // Sort by date (most recent first)
    this.historicalChanges = changes.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }

  private generateChangeDescription(agencyName: string): string {
    const descriptions = [
      `Updated compliance requirements for ${agencyName.toLowerCase()} regulations`,
      `Revised safety standards and implementation guidelines`,
      `Modified reporting procedures and documentation requirements`,
      `Updated environmental compliance standards`,
      `Revised operational procedures and safety protocols`,
      `Modified administrative requirements and filing procedures`,
      `Updated technical specifications and testing standards`,
      `Revised enforcement guidelines and penalty structures`,
    ];

    return descriptions[Math.floor(Math.random() * descriptions.length)];
  }

  private updateSummaryStats() {
    this.totalChanges = this.historicalChanges.length;

    // Count recent changes (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    this.recentChanges = this.historicalChanges.filter(
      (change) => new Date(change.date) >= thirtyDaysAgo
    ).length;

    // Find agency with most changes
    const agencyChangeCount = new Map<string, number>();
    this.historicalChanges.forEach((change) => {
      agencyChangeCount.set(
        change.agency,
        (agencyChangeCount.get(change.agency) || 0) + 1
      );
    });

    let maxCount = 0;
    let topAgency = '';
    agencyChangeCount.forEach((count, agency) => {
      if (count > maxCount) {
        maxCount = count;
        topAgency = agency;
      }
    });

    this.topChangedAgency = { name: topAgency, count: maxCount };

    // Calculate average changes per month
    this.avgChangesPerMonth = Math.round(this.totalChanges / 3); // Assuming 3 months of data
  }

  private loadHistoricalData() {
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
      this.generateHistoricalChangesData(currentAgencies);
      this.updateSummaryStats();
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
      totalRecords: this.historicalChanges.length,
      statistics: {
        totalChanges: this.totalChanges,
        recentChanges: this.recentChanges,
        topChangedAgency: this.topChangedAgency,
        avgChangesPerMonth: this.avgChangesPerMonth,
      },
      data: this.historicalChanges,
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json',
    });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ecfr-historical-changes-${
      new Date().toISOString().split('T')[0]
    }.json`;
    link.click();
    window.URL.revokeObjectURL(url);
  }

  formatNumber(num: number): string {
    return this.utils.formatNumber(num);
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString();
  }

  formatRelativeTime(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return `${Math.floor(diffDays / 30)} months ago`;
  }

  getImpactColor(impact: 'low' | 'medium' | 'high'): string {
    switch (impact) {
      case 'low':
        return 'success';
      case 'medium':
        return 'warning';
      case 'high':
        return 'danger';
      default:
        return 'medium';
    }
  }

  getChangeIcon(wordCountChange: number): string {
    if (wordCountChange > 0) return 'arrow-up-outline';
    if (wordCountChange < 0) return 'arrow-down-outline';
    return 'swap-vertical-outline';
  }

  getChangeColor(wordCountChange: number): string {
    if (wordCountChange > 0) return 'success';
    if (wordCountChange < 0) return 'danger';
    return 'medium';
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
