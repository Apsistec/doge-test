import { Routes } from '@angular/router';
import { DataResolver } from './resolvers/data.resolver';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./components/dashboard/dashboard.component').then(
        (m) => m.DashboardComponent
      ),
    pathMatch: 'full',
    resolve: {
      data: DataResolver,
    },
  },

  {
    path: 'word-count',
    loadComponent: () =>
      import('./components/word-count/word-count.component').then(
        (m) => m.WordCountComponent
      ),
    resolve: {
      data: DataResolver,
    },
  },
  {
    path: 'checksum',
    loadComponent: () =>
      import('./components/checksum/checksum.component').then(
        (m) => m.ChecksumComponent
      ),
    resolve: {
      data: DataResolver,
    },
  },
  {
    path: 'historical-changes',
    loadComponent: () =>
      import(
        './components/historical-changes/historical-changes.component'
      ).then((m) => m.HistoricalChangesComponent),
    resolve: {
      data: DataResolver,
    },
  },
  {
    path: 'custom-metrics',
    loadComponent: () =>
      import('./components/custom-metrics/custom-metrics.component').then(
        (m) => m.CustomMetricsComponent
      ),
    resolve: {
      data: DataResolver,
    },
  },
  {
    path: '**',
    redirectTo: '',
  },
];
