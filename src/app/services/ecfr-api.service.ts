import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, map, catchError, of } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  AgencyMetrics,
  ECFRTitle,
  HistoricalChange,
  APIResponse,
  WordCountAnalysis,
  ChecksumData,
  RegulatoryBurdenData,
  DashboardSummary,
  FilterOptions,
} from '../models/ecfr.models';

@Injectable({
  providedIn: 'root',
})
export class EcfrApiService {
  private http = inject(HttpClient);

  private readonly baseUrl = `${environment.functionsUrl}/api`;
  private loadingSubject = new BehaviorSubject<boolean>(false);
  private errorSubject = new BehaviorSubject<string | null>(null);

  public loading$ = this.loadingSubject.asObservable();
  public error$ = this.errorSubject.asObservable();

  /** Inserted by Angular inject() migration for backwards compatibility */
  constructor(...args: unknown[]);

  constructor() {}

  private setLoading(loading: boolean): void {
    this.loadingSubject.next(loading);
  }

  private setError(error: string | null): void {
    this.errorSubject.next(error);
  }

  private handleError<T>(operation = 'operation', result?: T) {
    return (error: any): Observable<T> => {
      this.setError(error.message || 'An error occurred');
      this.setLoading(false);
      return of(result as T);
    };
  }

  // Get all agency metrics
  getAgencies(): Observable<AgencyMetrics[]> {
    this.setLoading(true);
    this.setError(null);

    return this.http
      .get<APIResponse<AgencyMetrics[]>>(`${this.baseUrl}/agencies`)
      .pipe(
        map((response) => {
          this.setLoading(false);
          return response.success ? response.data : [];
        }),
        catchError(this.handleError<AgencyMetrics[]>('getAgencies', []))
      );
  }

  // Get word count analysis
  getWordCountAnalysis(): Observable<WordCountAnalysis[]> {
    this.setLoading(true);
    this.setError(null);

    return this.http
      .get<APIResponse<WordCountAnalysis[]>>(`${this.baseUrl}/wordcount`)
      .pipe(
        map((response) => {
          this.setLoading(false);
          return response.success ? response.data : [];
        }),
        catchError(
          this.handleError<WordCountAnalysis[]>('getWordCountAnalysis', [])
        )
      );
  }

  // Get checksums
  getChecksums(): Observable<ChecksumData[]> {
    this.setLoading(true);
    this.setError(null);

    return this.http
      .get<APIResponse<ChecksumData[]>>(`${this.baseUrl}/checksums`)
      .pipe(
        map((response) => {
          this.setLoading(false);
          return response.success ? response.data : [];
        }),
        catchError(this.handleError<ChecksumData[]>('getChecksums', []))
      );
  }

  // Get historical changes
  getHistoricalChanges(): Observable<HistoricalChange[]> {
    this.setLoading(true);
    this.setError(null);

    return this.http
      .get<APIResponse<HistoricalChange[]>>(
        `${this.baseUrl}/historical-changes`
      )
      .pipe(
        map((response) => {
          this.setLoading(false);
          return response.success ? response.data : [];
        }),
        catchError(
          this.handleError<HistoricalChange[]>('getHistoricalChanges', [])
        )
      );
  }

  // Get regulatory burden data
  getRegulatoryBurdenData(): Observable<RegulatoryBurdenData[]> {
    this.setLoading(true);
    this.setError(null);

    return this.http
      .get<APIResponse<RegulatoryBurdenData[]>>(
        `${this.baseUrl}/regulatory-burden`
      )
      .pipe(
        map((response) => {
          this.setLoading(false);
          return response.success ? response.data : [];
        }),
        catchError(
          this.handleError<RegulatoryBurdenData[]>(
            'getRegulatoryBurdenData',
            []
          )
        )
      );
  }

  // Get eCFR titles
  getTitles(): Observable<ECFRTitle[]> {
    this.setLoading(true);
    this.setError(null);

    return this.http
      .get<APIResponse<ECFRTitle[]>>(`${this.baseUrl}/titles`)
      .pipe(
        map((response) => {
          this.setLoading(false);
          return response.success ? response.data : [];
        }),
        catchError(this.handleError<ECFRTitle[]>('getTitles', []))
      );
  }

  // Get dashboard summary
  getDashboardSummary(): Observable<DashboardSummary> {
    return this.getAgencies().pipe(
      map((agencies) => {
        const totalWords = agencies.reduce(
          (sum, agency) => sum + agency.totalWords,
          0
        );
        const totalSections = agencies.reduce(
          (sum, agency) => sum + agency.totalSections,
          0
        );
        const avgBurdenScore =
          agencies.length > 0
            ? agencies.reduce(
                (sum, agency) => sum + agency.regulatoryBurdenScore,
                0
              ) / agencies.length
            : 0;

        const topBurdenAgencies = agencies
          .sort((a, b) => b.regulatoryBurdenScore - a.regulatoryBurdenScore)
          .slice(0, 5)
          .map((agency) => agency.name);

        return {
          totalAgencies: agencies.length,
          totalWords,
          totalSections,
          avgBurdenScore: Math.round(avgBurdenScore),
          lastUpdated:
            agencies.length > 0
              ? agencies[0].lastUpdated
              : new Date().toISOString(),
          topBurdenAgencies,
          recentChanges: 0, // Will be populated from historical changes
        };
      })
    );
  }

  // Filter agencies by criteria
  filterAgencies(
    agencies: AgencyMetrics[],
    filters: Partial<FilterOptions>
  ): AgencyMetrics[] {
    let filtered = agencies;

    if (filters.agencies && filters.agencies.length > 0) {
      filtered = filtered.filter((agency) =>
        filters.agencies!.includes(agency.name)
      );
    }

    if (filters.minWordCount !== undefined) {
      filtered = filtered.filter(
        (agency) => agency.totalWords >= filters.minWordCount!
      );
    }

    if (filters.maxWordCount !== undefined) {
      filtered = filtered.filter(
        (agency) => agency.totalWords <= filters.maxWordCount!
      );
    }

    return filtered;
  }

  // Trigger manual sync
  triggerSync(): Observable<boolean> {
    this.setLoading(true);
    this.setError(null);

    return this.http.post<APIResponse<any>>(`${this.baseUrl}/sync`, {}).pipe(
      map((response) => {
        this.setLoading(false);
        return response.success || true;
      }),
      catchError(this.handleError<boolean>('triggerSync', false))
    );
  }

  // Clear error state
  clearError(): void {
    this.setError(null);
  }
}
