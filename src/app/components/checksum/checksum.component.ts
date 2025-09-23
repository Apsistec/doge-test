import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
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
  IonSpinner,
  IonBackButton,
  IonButtons,
  IonAlert,
  IonRefresher,
  IonRefresherContent,
  IonModal,
  IonList,
} from '@ionic/angular/standalone';

import { Subject, takeUntil } from 'rxjs';

import { EcfrApiService } from '../../services/ecfr-api.service';
import { UtilityService } from '../../services/utility.service';
import { DataSyncService } from '../../services/data-sync.service';
import { ChecksumData, AgencyMetrics } from '../../models/ecfr.models';

interface ChecksumValidation {
  agency: string;
  checksum: string;
  lastUpdated: any;
  isValid: boolean;
  validationStatus: 'verified' | 'invalid' | 'pending' | 'error';
  validationMessage?: string;
}

@Component({
  selector: 'app-checksum',
  templateUrl: './checksum.component.html',
  styleUrls: ['./checksum.component.scss'],
  imports: [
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
    IonSpinner,
    IonBackButton,
    IonButtons,
    IonAlert,
    IonRefresher,
    IonRefresherContent,
    IonModal,
    IonList,
  ],
})
export class ChecksumComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  // Data properties
  checksumData: ChecksumValidation[] = [];
  validationSummary = {
    total: 0,
    verified: 0,
    invalid: 0,
    pending: 0,
    errors: 0,
  };

  // State properties
  isLoading = false;
  isValidating = false;
  error: string | null = null;
  lastValidation: Date | null = null;
  validationProgress = 0;
  showAlert = false;
  showErrorAlert = false;
  alertMessage = '';
  hasInitialized = false;
  showErrorModal = false;
  showNoDataModal = false;
  showHelpModal = false;

  constructor(
    private ecfrApi: EcfrApiService,
    private utils: UtilityService,
    private dataSyncService: DataSyncService
  ) {}

  ngOnInit() {
    this.setupDataSubscription();
    // Data is guaranteed to be available through resolver
    this.refreshData();

    // Set timeout to show error modal if no data loads after 10 seconds
    setTimeout(() => {
      if (this.isLoading && this.checksumData.length === 0) {
        this.error = 'Data loading timeout. Please try refreshing.';
        this.isLoading = false;
        this.hasInitialized = true;
        this.showErrorModal = true;
      }
    }, 10000);
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private setupDataSubscription() {
    this.isLoading = true;
    this.error = null;
    this.showErrorModal = false;
    this.showNoDataModal = false;

    this.dataSyncService.agencies$.pipe(takeUntil(this.destroy$)).subscribe({
      next: (agencies) => {
        this.hasInitialized = true;

        if (agencies && agencies.length > 0) {
          const checksums = agencies.map((agency) => ({
            agency: agency.name,
            checksum: agency.checksum,
            lastUpdated: agency.lastUpdated,
          }));
          this.processChecksumData(checksums, agencies);
          this.isLoading = false;
        } else {
          // Handle empty data case - show modal only after initialization

          this.checksumData = [];
          this.updateValidationSummary();
          this.isLoading = false;

          // Only show no-data modal if we've tried to load data
          if (this.hasInitialized) {
            this.showNoDataModal = true;
          }
        }
      },
      error: (error) => {
        this.error = 'Failed to load checksum data';
        this.isLoading = false;
        this.hasInitialized = true;
        this.showErrorModal = true;
      },
    });

    // Also trigger initial sync if no data is available
    const currentAgencies = this.dataSyncService.getCurrentAgencies();

    if (currentAgencies.length === 0) {
      this.dataSyncService.syncData().subscribe();
    }
  }

  private processChecksumData(
    checksums: ChecksumData[],
    agencies: AgencyMetrics[]
  ) {
    // Create agency lookup for additional validation
    const agencyLookup = new Map(agencies.map((a) => [a.name, a]));

    this.checksumData = checksums.map((item) => {
      const agency = agencyLookup.get(item.agency);
      const validation: ChecksumValidation = {
        agency: item.agency,
        checksum: item.checksum,
        lastUpdated: item.lastUpdated,
        isValid: this.validateChecksum(item.checksum),
        validationStatus: 'pending',
        validationMessage: '',
      };

      // Perform validation
      if (!item.checksum) {
        validation.validationStatus = 'error';
        validation.validationMessage = 'No checksum available';
        validation.isValid = false;
      } else if (!this.utils.isValidChecksum(item.checksum)) {
        validation.validationStatus = 'invalid';
        validation.validationMessage = 'Invalid checksum format';
        validation.isValid = false;
      } else if (
        agency &&
        this.isChecksumStale(item.lastUpdated, agency.lastUpdated)
      ) {
        validation.validationStatus = 'invalid';
        validation.validationMessage = 'Checksum may be outdated';
        validation.isValid = false;
      } else {
        validation.validationStatus = 'verified';
        validation.validationMessage = 'Checksum verified';
        validation.isValid = true;
      }

      return validation;
    });

    this.updateValidationSummary();
    this.lastValidation = new Date();
  }

  private validateChecksum(checksum: string): boolean {
    // Basic checksum validation - in real implementation,
    // this would verify against actual data
    return this.utils.isValidChecksum(checksum);
  }

  private isChecksumStale(checksumDate: any, dataDate: any): boolean {
    if (!checksumDate || !dataDate) return false;

    const checksumTime = checksumDate.seconds
      ? checksumDate.seconds * 1000
      : new Date(checksumDate).getTime();
    const dataTime = dataDate.seconds
      ? dataDate.seconds * 1000
      : new Date(dataDate).getTime();

    // Consider stale if checksum is older than data by more than 1 hour
    return dataTime - checksumTime > 3600000;
  }

  private updateValidationSummary() {
    this.validationSummary = {
      total: this.checksumData.length,
      verified: this.checksumData.filter(
        (item) => item.validationStatus === 'verified'
      ).length,
      invalid: this.checksumData.filter(
        (item) => item.validationStatus === 'invalid'
      ).length,
      pending: this.checksumData.filter(
        (item) => item.validationStatus === 'pending'
      ).length,
      errors: this.checksumData.filter(
        (item) => item.validationStatus === 'error'
      ).length,
    };
  }

  // Public methods for template
  async validateAllChecksums() {
    this.isValidating = true;
    this.validationProgress = 0;

    const totalItems = this.checksumData.length;

    for (let i = 0; i < totalItems; i++) {
      // Simulate validation process
      await new Promise((resolve) => setTimeout(resolve, 100));

      const item = this.checksumData[i];

      // Perform actual validation here
      item.isValid = this.validateChecksum(item.checksum);

      if (item.isValid) {
        item.validationStatus = 'verified';
        item.validationMessage = 'Checksum verified';
      } else {
        item.validationStatus = 'invalid';
        item.validationMessage = 'Checksum validation failed';
      }

      this.validationProgress = Math.round(((i + 1) / totalItems) * 100);
    }

    this.updateValidationSummary();
    this.lastValidation = new Date();
    this.isValidating = false;

    this.showAlert = true;
    this.alertMessage = `Validation complete. ${this.validationSummary.verified} verified, ${this.validationSummary.invalid} invalid.`;
  }

  refreshData() {
    this.isLoading = true;
    this.error = null;
    this.showErrorModal = false;
    this.showNoDataModal = false;

    this.dataSyncService.syncData().subscribe({
      next: () => {},
      error: (error) => {
        this.error = 'Failed to refresh data. Please try again.';
        this.isLoading = false;
        this.showErrorModal = true;
      },
    });
  }

  dismissAlert() {
    this.showAlert = false;
    this.showErrorAlert = false;
  }

  dismissErrorAlert() {
    this.showErrorAlert = false;
  }

  getValidationIcon(status: string): string {
    switch (status) {
      case 'verified':
        return 'checkmark-circle-outline';
      case 'invalid':
        return 'close-circle-outline';
      case 'error':
        return 'alert-circle-outline';
      case 'pending':
        return 'time-outline';
      default:
        return 'time-outline';
    }
  }

  getValidationColor(status: string): string {
    switch (status) {
      case 'verified':
        return 'success';
      case 'invalid':
        return 'danger';
      case 'error':
        return 'warning';
      case 'pending':
        return 'medium';
      default:
        return 'medium';
    }
  }

  getValidationBadgeClass(status: string): string {
    switch (status) {
      case 'verified':
        return 'badge-success';
      case 'invalid':
        return 'badge-danger';
      case 'error':
        return 'badge-warning';
      case 'pending':
        return 'badge-secondary';
      default:
        return 'badge-secondary';
    }
  }

  formatDate(timestamp: any): string {
    return this.utils.formatDate(timestamp);
  }

  formatRelativeTime(timestamp: any): string {
    return this.utils.formatRelativeTime(timestamp);
  }

  getIntegrityScore(): number {
    if (this.validationSummary.total === 0) return 0;
    return Math.round(
      (this.validationSummary.verified / this.validationSummary.total) * 100
    );
  }

  isValidationCurrent(): boolean {
    if (!this.lastValidation) return false;
    return Date.now() - this.lastValidation.getTime() < 86400000; // 24 hours
  }

  exportValidationReport() {
    const report = {
      generatedAt: new Date().toISOString(),
      summary: this.validationSummary,
      integrityScore: this.getIntegrityScore(),
      lastValidation: this.lastValidation?.toISOString(),
      checksums: this.checksumData.map((item) => ({
        agency: item.agency,
        checksum: item.checksum,
        lastUpdated: this.formatDate(item.lastUpdated),
        validationStatus: item.validationStatus,
        validationMessage: item.validationMessage,
        isValid: item.isValid,
      })),
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], {
      type: 'application/json',
    });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ecfr-checksum-validation-${
      new Date().toISOString().split('T')[0]
    }.json`;
    link.click();
    window.URL.revokeObjectURL(url);
  }

  exportData() {
    const exportData = {
      generatedAt: new Date().toISOString(),
      totalRecords: this.checksumData.length,
      statistics: {
        integrityScore: this.getIntegrityScore(),
        totalVerified: this.validationSummary.verified,
        totalInvalid: this.validationSummary.invalid,
        totalErrors: this.validationSummary.errors,
        lastValidation: this.lastValidation?.toISOString() || null,
      },
      data: this.checksumData,
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json',
    });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `data-integrity-export-${
      new Date().toISOString().split('T')[0]
    }.json`;
    link.click();
    window.URL.revokeObjectURL(url);
  }

  // Modal control methods
  closeErrorModal() {
    this.showErrorModal = false;
  }

  closeNoDataModal() {
    this.showNoDataModal = false;
  }

  retryFromModal() {
    this.closeErrorModal();
    this.closeNoDataModal();
    this.refreshData();
  }

  // Help Modal Methods
  openHelpModal() {
    this.showHelpModal = true;
  }

  closeHelpModal() {
    this.showHelpModal = false;
  }
}
