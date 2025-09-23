import { Injectable, inject } from '@angular/core';
import { Resolve } from '@angular/router';
import { Observable, of, switchMap, take, timeout, catchError } from 'rxjs';
import { DataSyncService } from '../services/data-sync.service';
import { AgencyMetrics } from '../models/ecfr.models';

@Injectable({
  providedIn: 'root',
})
export class DataResolver implements Resolve<AgencyMetrics[]> {
  private dataSyncService = inject(DataSyncService);

  /** Inserted by Angular inject() migration for backwards compatibility */
  constructor(...args: unknown[]);

  constructor() {}

  resolve(): Observable<AgencyMetrics[]> {
    // First check if we already have data
    const currentAgencies = this.dataSyncService.getCurrentAgencies();

    if (currentAgencies.length > 0) {
      return of(currentAgencies);
    }

    // If no data, trigger sync and wait for it
    return this.dataSyncService.syncData().pipe(
      timeout(30000), // 30 second timeout
      switchMap(() => {
        // After sync, get the latest data
        return this.dataSyncService.agencies$.pipe(take(1));
      }),
      catchError((error) => {
        // Return empty array if sync fails, components can handle this
        return of([]);
      })
    );
  }
}
