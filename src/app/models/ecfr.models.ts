export interface ECFRTitle {
  id: string;
  name: string;
  agency: string;
  wordCount: number;
  sectionCount: number;
  lastModified: string;
  checksum: string;
}

export interface AgencyMetrics {
  name: string;
  totalWords: number;
  totalSections: number;
  titleCount: number;
  avgWordsPerSection: number;
  regulatoryBurdenScore: number;
  complianceComplexityIndex: number;
  deregulationOpportunityScore: number;
  lastUpdated: any; // Firebase Timestamp
  checksum: string;
}

export interface HistoricalChange {
  id?: string;
  agency: string;
  title: string;
  date: any; // Firebase Timestamp
  changeType: 'added' | 'modified' | 'removed';
  wordCountChange: number;
  sectionCountChange: number;
  impact: 'low' | 'medium' | 'high';
}

export interface APIResponse<T> {
  success: boolean;
  data: T;
  error?: string;
  message?: string;
}

export interface WordCountAnalysis {
  agency: string;
  totalWords: number;
  avgWordsPerSection: number;
  titleCount: number;
}

export interface ChecksumData {
  agency: string;
  checksum: string;
  lastUpdated: any;
}

export interface RegulatoryBurdenData {
  agency: string;
  regulatoryBurdenScore: number;
  complianceComplexityIndex: number;
  deregulationOpportunityScore: number;
  totalWords: number;
}

export interface DashboardSummary {
  totalAgencies: number;
  totalWords: number;
  totalSections: number;
  avgBurdenScore: number;
  lastUpdated: string;
  topBurdenAgencies: string[];
  recentChanges: number;
}

export interface ChartDataPoint {
  label: string;
  value: number;
  color?: string;
}

export interface TrendData {
  date: string;
  value: number;
  agency?: string;
}

export interface FilterOptions {
  agencies: string[];
  dateRange: {
    start: Date;
    end: Date;
  };
  impactLevel: ('low' | 'medium' | 'high')[];
  minWordCount?: number;
  maxWordCount?: number;
}
