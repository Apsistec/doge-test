import { Injectable, OnDestroy, inject } from '@angular/core';
import { BehaviorSubject, interval, Subscription, switchMap, tap } from 'rxjs';
import { EcfrApiService } from './ecfr-api.service';
import { AgencyMetrics } from '../models/ecfr.models';

@Injectable({
  providedIn: 'root',
})
export class DataSyncService implements OnDestroy {
  private ecfrApiService = inject(EcfrApiService);

  private syncIntervalSubscription?: Subscription;
  private lastSyncSubject = new BehaviorSubject<Date | null>(null);
  private syncInProgressSubject = new BehaviorSubject<boolean>(false);
  private agenciesSubject = new BehaviorSubject<AgencyMetrics[]>([]);

  public lastSync$ = this.lastSyncSubject.asObservable();
  public syncInProgress$ = this.syncInProgressSubject.asObservable();
  public agencies$ = this.agenciesSubject.asObservable();

  // 15 minutes in milliseconds
  private readonly SYNC_INTERVAL = 15 * 60 * 1000;

  /** Inserted by Angular inject() migration for backwards compatibility */
  constructor(...args: unknown[]);

  constructor() {}

  // Initialize auto-sync on app start
  initializeAutoSync(): void {
    // Initial sync when app loads
    this.syncData();

    // Start 15-minute interval sync
    this.startAutoSync();
  }

  // Start automatic syncing every 15 minutes
  startAutoSync(): void {
    if (this.syncIntervalSubscription) {
      this.syncIntervalSubscription.unsubscribe();
    }

    this.syncIntervalSubscription = interval(this.SYNC_INTERVAL)
      .pipe(switchMap(() => this.syncData()))
      .subscribe();
  }

  // Stop automatic syncing
  stopAutoSync(): void {
    if (this.syncIntervalSubscription) {
      this.syncIntervalSubscription.unsubscribe();
      this.syncIntervalSubscription = undefined;
    }
  }

  // Manual sync data
  syncData() {
    this.syncInProgressSubject.next(true);

    return this.ecfrApiService.getAgencies().pipe(
      tap({
        next: (agencies) => {
          this.agenciesSubject.next(agencies);
          this.lastSyncSubject.next(new Date());
          this.syncInProgressSubject.next(false);
        },
        error: (error) => {
          this.syncInProgressSubject.next(false);
        },
      })
    );
  }

  // Trigger backend sync (calls the cloud function to fetch fresh eCFR data)
  triggerBackendSync() {
    this.syncInProgressSubject.next(true);

    return this.ecfrApiService.triggerSync().pipe(
      switchMap(() => {
        // Wait a moment for the backend to process, then fetch updated data
        return new Promise((resolve) => setTimeout(resolve, 2000));
      }),
      switchMap(() => this.syncData())
    );
  }

  // Get current agencies data
  getCurrentAgencies(): AgencyMetrics[] {
    return this.agenciesSubject.value;
  }

  // Get last sync time
  getLastSyncTime(): Date | null {
    return this.lastSyncSubject.value;
  }

  ngOnDestroy(): void {
    this.stopAutoSync();
  }
}
