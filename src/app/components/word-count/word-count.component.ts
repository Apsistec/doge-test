import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonBackButton,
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
  IonSearchbar,
  IonSpinner,
  IonRefresher,
  IonRefresherContent,
  IonModal,
  IonList,
  IonItem,
  IonLabel,
  IonText,
  IonNote,
  IonListHeader,
  IonSelect,
  IonSelectOption,
  IonPopover,
  IonRadio,
  IonRadioGroup,
  IonChip,
  IonProgressBar,
} from '@ionic/angular/standalone';

import { Subject, takeUntil } from 'rxjs';

import { ChartDataService } from '../../services/chart-data.service';
import { UtilityService } from '../../services/utility.service';
import { DataSyncService } from '../../services/data-sync.service';
import {
  WordCountAnalysis,
  AgencyMetrics,
  ChartDataPoint,
} from '../../models/ecfr.models';

@Component({
  selector: 'app-word-count',
  templateUrl: './word-count.component.html',
  styleUrls: ['./word-count.component.scss'],
  imports: [
    IonBackButton,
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
    IonSearchbar,
    IonSpinner,
    IonRefresher,
    IonRefresherContent,
    IonModal,
    IonList,
    IonItem,
    IonLabel,
    IonText,
    IonListHeader,
    IonPopover,
    IonRadio,
    IonRadioGroup,
    IonChip,
    IonProgressBar,
  ],
})
export class WordCountComponent implements OnInit, OnDestroy {
  private chartService = inject(ChartDataService);
  private utils = inject(UtilityService);
  private dataSyncService = inject(DataSyncService);

  private destroy$ = new Subject<void>();

  // Data properties
  wordCountData: WordCountAnalysis[] = [];
  agencyMetrics: AgencyMetrics[] = [];
  filteredData: WordCountAnalysis[] = [];
  chartData: ChartDataPoint[] = [];

  // UI state properties
  searchTerm = '';
  sortBy: 'agency' | 'totalWords' | 'titleCount' | 'avgWordsPerSection' =
    'totalWords';
  sortDirection: 'asc' | 'desc' = 'desc';
  showFilters = false;

  // State properties
  isLoading = false;
  error: string | null = null;
  availableAgencies: string[] = [];
  showHelpModal = false;

  // Popover state
  showSortPopover = false;
  sortPopoverEvent: any;

  // Key statistics
  totalWords = 0;
  topAgency = { name: '', count: 0 };
  totalAgencies = 0;

  /** Inserted by Angular inject() migration for backwards compatibility */
  constructor(...args: unknown[]);

  constructor() {}

  ngOnInit() {
    this.setupDataSubscription();
    // Data is guaranteed to be available through resolver
    this.loadWordCountData();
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
        this.convertAgenciesToWordCount(agencies);
        this.availableAgencies = agencies.map((agency) => agency.name);

        this.updateStatistics();
        this.applyFiltersAndSort();
        this.updateChartData();

        this.isLoading = false;
      });
  }

  private convertAgenciesToWordCount(agencies: AgencyMetrics[]) {
    this.wordCountData = agencies.map((agency) => ({
      agency: agency.name,
      totalWords: agency.totalWords,
      avgWordsPerSection: agency.avgWordsPerSection,
      titleCount: agency.titleCount,
    }));
  }

  private loadWordCountData() {
    this.isLoading = true;
    this.error = null;

    // Get current agencies value
    const currentAgencies = this.dataSyncService.getCurrentAgencies();

    if (currentAgencies.length === 0) {
      // No cached data, trigger initial sync
      this.dataSyncService.syncData().subscribe({
        error: () => {
          this.error = 'Failed to load data. Please try again.';
          this.isLoading = false;
        },
      });
    } else {
      // Use cached data immediately
      this.agencyMetrics = currentAgencies;
      this.convertAgenciesToWordCount(currentAgencies);
      this.availableAgencies = currentAgencies.map((agency) => agency.name);
      this.updateStatistics();
      this.applyFiltersAndSort();
      this.updateChartData();
      this.isLoading = false;
    }
  }

  private updateStatistics() {
    if (this.wordCountData.length === 0) return;

    this.totalWords = this.wordCountData.reduce(
      (sum, item) => sum + item.totalWords,
      0
    );
    this.totalAgencies = this.wordCountData.length;

    const topAgencyData = this.wordCountData.reduce((max, item) =>
      item.totalWords > max.totalWords ? item : max
    );
    this.topAgency = {
      name: topAgencyData.agency,
      count: topAgencyData.totalWords,
    };
  }

  private applyFiltersAndSort() {
    let filtered = [...this.wordCountData];

    // Apply search filter
    if (this.searchTerm) {
      filtered = filtered.filter((item) =>
        item.agency.toLowerCase().includes(this.searchTerm.toLowerCase())
      );
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue: string | number;
      let bValue: string | number;

      switch (this.sortBy) {
        case 'agency':
          aValue = a.agency.toLowerCase();
          bValue = b.agency.toLowerCase();
          break;
        case 'totalWords':
          aValue = a.totalWords;
          bValue = b.totalWords;
          break;
        case 'titleCount':
          aValue = a.titleCount;
          bValue = b.titleCount;
          break;
        case 'avgWordsPerSection':
          aValue = a.avgWordsPerSection;
          bValue = b.avgWordsPerSection;
          break;
        default:
          aValue = a.totalWords;
          bValue = b.totalWords;
      }

      const result = aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      return this.sortDirection === 'asc' ? result : -result;
    });

    this.filteredData = filtered;
  }

  private updateChartData() {
    this.chartData = this.chartService.getWordCountChartData(this.filteredData);
  }

  // Public methods for template
  onSearchChange(event: any) {
    this.searchTerm = event.detail.value;
    this.applyFiltersAndSort();
    this.updateChartData();
  }

  onSortChange() {
    this.applyFiltersAndSort();
    this.updateChartData();
    // Close the popover after selecting a sort option
    this.closeSortPopover();
  }

  toggleSortDirection() {
    this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    this.applyFiltersAndSort();
    this.updateChartData();
  }

  toggleFilters() {
    this.showFilters = !this.showFilters;
  }

  clearFilters() {
    this.searchTerm = '';
    this.applyFiltersAndSort();
    this.updateChartData();
  }

  refreshData() {
    this.isLoading = true;
    this.dataSyncService.syncData().subscribe({
      complete: () => {
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      },
    });
  }

  handleRefresh(event: any) {
    this.dataSyncService.syncData().subscribe({
      complete: () => {
        event.target.complete();
      },
      error: () => {
        event.target.complete();
      },
    });
  }

  exportData() {
    const exportData = {
      generatedAt: new Date().toISOString(),
      totalRecords: this.filteredData.length,
      statistics: {
        totalWords: this.totalWords,
        totalAgencies: this.totalAgencies,
        topAgency: this.topAgency,
      },
      data: this.filteredData,
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json',
    });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ecfr-wordcount-analysis-${
      new Date().toISOString().split('T')[0]
    }.json`;
    link.click();
    window.URL.revokeObjectURL(url);
  }

  getPercentageOfTotal(wordCount: number): number {
    return this.totalWords > 0 ? (wordCount / this.totalWords) * 100 : 0;
  }

  getSortIcon(): string {
    return this.sortDirection === 'asc'
      ? 'caret-up-outline'
      : 'caret-down-outline';
  }

  getSortDirectionLabel(): string {
    if (this.sortBy === 'agency') {
      return this.sortDirection === 'asc' ? 'A to Z' : 'Z to A';
    }
    return this.sortDirection === 'desc' ? 'Highest First' : 'Lowest First';
  }

  getSortLabel(): string {
    switch (this.sortBy) {
      case 'totalWords':
        return 'Total Words';
      case 'titleCount':
        return 'Number of Titles';
      case 'avgWordsPerSection':
        return 'Avg Words/Section';
      case 'agency':
        return 'Agency Name';
      default:
        return 'Total Words';
    }
  }

  openSortPopover(event: any) {
    this.sortPopoverEvent = event;
    this.showSortPopover = true;
  }

  closeSortPopover() {
    this.showSortPopover = false;
    this.sortPopoverEvent = null;
  }

  formatNumber(num: number): string {
    return this.utils.formatNumber(num);
  }

  formatPercentage(value: number, total: number): string {
    return this.utils.formatPercentage(value, total);
  }

  getBarWidth(wordCount: number): number {
    return this.totalWords > 0 ? (wordCount / this.totalWords) * 100 : 0;
  }

  getWordCountPercentage(wordCount: number): string {
    const percentage =
      this.totalWords > 0 ? (wordCount / this.totalWords) * 100 : 0;
    return percentage.toFixed(1) + '%';
  }

  // Help Modal Methods
  openHelpModal() {
    this.showHelpModal = true;
  }

  closeHelpModal() {
    this.showHelpModal = false;
  }
}
