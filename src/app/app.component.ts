import { Component, OnInit, inject } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';
import { DataSyncService } from './services/data-sync.service';
import { addIcons } from 'ionicons';
import {
  // Analysis and Statistics
  analyticsOutline,
  statsChartOutline,
  barChartOutline,
  pieChartOutline,
  trendingUpOutline,
  trendingDownOutline,

  // Documents and Data
  documentTextOutline,
  layersOutline,

  // Business and Organizations
  businessOutline,

  // Actions and Controls
  refreshOutline,
  downloadOutline,
  filterOutline,
  searchOutline,
  swapVerticalOutline,
  arrowUpOutline,
  arrowDownOutline,

  // Status and Alerts
  checkmarkCircleOutline,
  closeCircleOutline,
  warningOutline,
  alertCircleOutline,
  shieldCheckmarkOutline,
  informationCircleOutline,
  removeCircleOutline,

  // Time and Calendar
  timeOutline,
  calendarOutline,

  // UI Elements
  helpCircleOutline,
  closeOutline,
  cloudDownloadOutline,
  serverOutline,
  ellipseOutline,
  funnelOutline,
  caretUpOutline,
  caretDownOutline,
} from 'ionicons/icons';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet],
})
export class AppComponent implements OnInit {
  private dataSyncService = inject(DataSyncService);

  /** Inserted by Angular inject() migration for backwards compatibility */
  constructor(...args: unknown[]);

  constructor() {
    // Initialize all icons globally for the entire app
    addIcons({
      // Analysis and Statistics
      ellipseOutline,
      analyticsOutline,
      statsChartOutline,
      barChartOutline,
      filterOutline,
      pieChartOutline,
      trendingUpOutline,
      trendingDownOutline,
      caretDownOutline,
      caretUpOutline,
      // Documents and Data
      documentTextOutline,
      layersOutline,

      // Business and Organizations
      businessOutline,

      // Actions and Controls
      refreshOutline,
      downloadOutline,
      funnelOutline,
      searchOutline,
      swapVerticalOutline,
      arrowUpOutline,
      arrowDownOutline,

      // Status and Alerts
      checkmarkCircleOutline,
      closeCircleOutline,
      warningOutline,
      alertCircleOutline,
      shieldCheckmarkOutline,
      informationCircleOutline,
      removeCircleOutline,

      // Time and Calendar
      timeOutline,
      calendarOutline,

      // UI Elements
      helpCircleOutline,
      closeOutline,
      cloudDownloadOutline,
      serverOutline,
    });
  }

  ngOnInit() {
    // Initialize data sync service when app starts
    this.dataSyncService.initializeAutoSync();
  }
}
