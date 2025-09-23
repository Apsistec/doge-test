import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { Observable, of, switchMap, take, timeout, catchError } from 'rxjs';
import { DataSyncService } from '../services/data-sync.service';
import { AgencyMetrics } from '../models/ecfr.models';

@Injectable({
  providedIn: 'root',
})
export class DataResolver implements Resolve<AgencyMetrics[]> {
  constructor(private dataSyncService: DataSyncService) {}

  resolve(): Observable<AgencyMetrics[]> {
    console.log('DataResolver: Starting data resolution');

    // First check if we already have data
    const currentAgencies = this.dataSyncService.getCurrentAgencies();

    if (currentAgencies.length > 0) {
      console.log(
        'DataResolver: Using existing data',
        currentAgencies.length,
        'agencies'
      );
      return of(currentAgencies);
    }

    console.log('DataResolver: No data found, triggering sync');

    // If no data, trigger sync and wait for it
    return this.dataSyncService.syncData().pipe(
      timeout(30000), // 30 second timeout
      switchMap(() => {
        // After sync, get the latest data
        return this.dataSyncService.agencies$.pipe(take(1));
      }),
      catchError((error) => {
        console.error('DataResolver: Error during sync', error);
        // Return empty array if sync fails, components can handle this
        return of([]);
      })
    );
  }
}
