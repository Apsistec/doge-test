import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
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
  IonItem,
  IonLabel,
  IonIcon,
  IonBadge,
  IonButton,
  IonButtons,
  IonRefresher,
  IonRefresherContent,
  IonSpinner,
  IonAlert,
  IonChip,
  IonModal,
  IonList,
  IonNote,
} from '@ionic/angular/standalone';
import { Subject, takeUntil, combineLatest } from 'rxjs';
import { EcfrApiService } from '../../services/ecfr-api.service';
import { ChartDataService } from '../../services/chart-data.service';
import { UtilityService } from '../../services/utility.service';
import { DataSyncService } from '../../services/data-sync.service';
import {
  DashboardSummary,
  AgencyMetrics,
  HistoricalChange,
  ChartDataPoint,
} from '../../models/ecfr.models';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  imports: [
    IonNote,
    CommonModule,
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
    IonItem,
    IonLabel,
    IonIcon,
    IonBadge,
    IonButton,
    IonButtons,
    IonRefresher,
    IonRefresherContent,
    IonSpinner,
    IonAlert,
    IonChip,
    IonModal,
    IonList,
  ],
})
export class DashboardComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  // Data properties
  summary: DashboardSummary | null = null;
  agencies: AgencyMetrics[] = [];
  recentChanges: HistoricalChange[] = [];
  topBurdenAgencies: ChartDataPoint[] = [];

  // State properties
  isLoading = false;
  error: string | null = null;
  lastRefresh: Date | null = null;
  showAlert = false;
  syncInProgress = false;
  lastSync: Date | null = null;
  showHelpModal = false;
  showSystemStatus = true;

  // Quick stats
  quickStats = {
    totalRegulations: 0,
    avgComplexity: 0,
    highBurdenCount: 0,
    recentChangeCount: 0,
  };

  constructor(
    private ecfrApi: EcfrApiService,
    private chartService: ChartDataService,
    private utils: UtilityService,
    private router: Router,
    private dataSyncService: DataSyncService
  ) {}

  ngOnInit() {
    // Subscribe to sync service data first
    this.setupDataSyncSubscriptions();
    this.setupErrorHandling();

    // Data is guaranteed to be available through resolver
    this.loadDashboardData();
  }

  ngOnDestroy() {
    this.dataSyncService.stopAutoSync();
    this.destroy$.next();
    this.destroy$.complete();
  }

  private setupDataSyncSubscriptions() {
    // Subscribe to agencies data
    this.dataSyncService.agencies$
      .pipe(takeUntil(this.destroy$))
      .subscribe((agencies) => {
        this.agencies = agencies;
        this.updateSummary();
        this.updateQuickStats();
        this.updateChartData();
      });

    // Subscribe to sync progress
    this.dataSyncService.syncInProgress$
      .pipe(takeUntil(this.destroy$))
      .subscribe((inProgress) => {
        this.syncInProgress = inProgress;
      });

    // Subscribe to last sync time
    this.dataSyncService.lastSync$
      .pipe(takeUntil(this.destroy$))
      .subscribe((lastSync) => {
        this.lastSync = lastSync;
        this.lastRefresh = lastSync;
      });
  }

  private setupErrorHandling() {
    this.ecfrApi.error$.pipe(takeUntil(this.destroy$)).subscribe((error) => {
      this.error = error;
      if (error) {
        this.showAlert = true;
      }
    });

    this.ecfrApi.loading$
      .pipe(takeUntil(this.destroy$))
      .subscribe((loading) => {
        this.isLoading = loading;
      });
  }

  private loadDashboardData() {
    this.isLoading = true;
    this.error = null;

    combineLatest([
      this.ecfrApi.getAgencies(),
      this.ecfrApi.getHistoricalChanges(),
    ])
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: ([agencies, changes]) => {
          this.agencies = agencies;
          this.recentChanges = changes.slice(0, 10);

          this.updateSummary();
          this.updateQuickStats();
          this.updateChartData();

          this.lastRefresh = new Date();
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Dashboard data loading error:', error);
          this.error = 'Failed to load dashboard data';
          this.isLoading = false;
        },
      });
  }

  private updateSummary() {
    if (this.agencies.length === 0) {
      this.summary = {
        totalAgencies: 0,
        totalWords: 0,
        totalSections: 0,
        avgBurdenScore: 0,
        lastUpdated: new Date().toISOString(),
        topBurdenAgencies: [],
        recentChanges: 0,
      };
      return;
    }

    const totalWords = this.agencies.reduce(
      (sum, agency) => sum + agency.totalWords,
      0
    );
    const totalSections = this.agencies.reduce(
      (sum, agency) => sum + agency.totalSections,
      0
    );
    const avgBurdenScore = Math.round(
      this.agencies.reduce(
        (sum, agency) => sum + agency.regulatoryBurdenScore,
        0
      ) / this.agencies.length
    );

    const topBurdenAgencies = this.agencies
      .sort((a, b) => b.regulatoryBurdenScore - a.regulatoryBurdenScore)
      .slice(0, 5)
      .map((agency) => agency.name);

    this.summary = {
      totalAgencies: this.agencies.length,
      totalWords,
      totalSections,
      avgBurdenScore,
      lastUpdated: this.agencies[0]?.lastUpdated || new Date().toISOString(),
      topBurdenAgencies,
      recentChanges: this.recentChanges.length,
    };
  }

  private updateQuickStats() {
    this.quickStats = {
      totalRegulations: this.agencies.reduce(
        (sum, agency) => sum + agency.titleCount,
        0
      ),
      avgComplexity: Math.round(
        this.agencies.reduce(
          (sum, agency) => sum + agency.complianceComplexityIndex,
          0
        ) / (this.agencies.length || 1)
      ),
      highBurdenCount: this.agencies.filter(
        (agency) => agency.regulatoryBurdenScore >= 70
      ).length,
      recentChangeCount: this.recentChanges.filter((change) =>
        this.isRecentChange(change.date)
      ).length,
    };
  }

  private updateChartData() {
    this.topBurdenAgencies = this.chartService.getTopAgenciesByMetric(
      this.agencies,
      'regulatoryBurdenScore',
      8
    );
  }

  private isRecentChange(timestamp: any): boolean {
    const changeDate = timestamp.seconds
      ? new Date(timestamp.seconds * 1000)
      : new Date(timestamp);

    const daysDiff =
      (Date.now() - changeDate.getTime()) / (1000 * 60 * 60 * 24);
    return daysDiff <= 7; // Within last 7 days
  }

  // Public methods for template
  refreshData(event?: any) {
    this.dataSyncService.syncData().subscribe(() => {
      if (event) {
        setTimeout(() => {
          event.target.complete();
        }, 1000);
      }
    });
  }

  // Trigger backend sync (calls cloud function to fetch fresh eCFR data)
  triggerSync() {
    this.dataSyncService.triggerBackendSync().subscribe({
      next: () => {
        console.log('Backend sync completed successfully');
      },
      error: (error) => {
        console.error('Backend sync failed:', error);
        this.error = 'Failed to sync data from eCFR';
        this.showAlert = true;
      },
    });
  }

  dismissAlert() {
    this.showAlert = false;
    this.ecfrApi.clearError();
  }

  getScoreColorClass(score: number): string {
    return this.utils.getScoreColorClass(score, 'burden');
  }

  getBurdenScoreColor(score: number): string {
    if (score >= 67) return '#E74C3C'; // High burden - Red
    if (score >= 34) return '#F1C40F'; // Medium burden - Yellow
    return '#27AE60'; // Low burden - Green
  }

  getImpactBadgeClass(impact: 'low' | 'medium' | 'high'): string {
    return this.utils.getImpactBadgeClass(impact);
  }

  getChangeTypeBadgeClass(
    changeType: 'added' | 'modified' | 'removed'
  ): string {
    return this.utils.getChangeTypeBadgeClass(changeType);
  }

  formatNumber(num: number): string {
    return this.utils.formatNumber(num);
  }

  formatDate(timestamp: any): string {
    return this.utils.formatDate(timestamp);
  }

  formatRelativeTime(timestamp: any): string {
    return this.utils.formatRelativeTime(timestamp);
  }

  // Navigation methods
  navigateToWordCount() {
    this.router.navigate(['/word-count']);
  }

  navigateToHistoricalChanges() {
    this.router.navigate(['/historical-changes']);
  }

  navigateToChecksums() {
    this.router.navigate(['/checksum']);
  }

  navigateToCustomMetrics() {
    this.router.navigate(['/custom-metrics']);
  }

  // Help Modal Methods
  openHelpModal() {
    this.showHelpModal = true;
  }

  closeHelpModal() {
    this.showHelpModal = false;
  }

  // System Status Methods
  toggleSystemStatus() {
    this.showSystemStatus = !this.showSystemStatus;
  }
}
