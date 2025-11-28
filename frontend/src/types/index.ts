// SOW Interfaces
export interface HourlyRate {
  profile: string;
  rate: number;
}

export interface SOWExtraction {
  sowNumber: string;
  client: string;
  effectiveStartDate: string;
  effectiveEndDate: string;
  minimumEngagementMonths: number;
  scope: string[];
  hourlyRates: HourlyRate[];
  hourlyMinimum: number;
  workingDaysPerMonth: number;
}

export type SOWStatus = 
  | 'Started'
  | 'Reviewed'
  | 'Approved'
  | 'Sent for Signature'
  | 'Signed by Client'
  | 'Signed by BairesDev'
  | 'Completed';

export interface SOW {
  id: string;
  sow_number: string;
  client_name: string;
  version: number;
  status: SOWStatus;
  effective_start_date: string;
  effective_end_date: string;
  minimum_engagement_months: number;
  scope: string;
  hourly_rates: HourlyRate[];
  pdf_url: string;
  extracted_data: SOWExtraction | null;
  created_at: string;
  updated_at: string;
  days_until_expiry?: number;
}

export interface StatusHistory {
  id: string;
  sow_id: string;
  old_status: SOWStatus | null;
  new_status: SOWStatus;
  changed_at: string;
}

export interface Signatory {
  id: string;
  sow_id: string;
  party: 'Client' | 'BairesDev';
  name: string;
  title: string;
  email: string;
  signed_at: string | null;
  status: 'Pending' | 'Signed' | 'Declined';
  signature_data?: string | null;
}

export interface ComparisonChange {
  field: string;
  oldValue: string | number | string[] | HourlyRate[];
  newValue: string | number | string[] | HourlyRate[];
  type: 'added' | 'removed' | 'modified';
}

export interface Comparison {
  id: string;
  sow_1_id: string;
  sow_2_id: string;
  has_changes: boolean;
  changes: ComparisonChange[];
  created_at: string;
}

export interface DashboardStats {
  total: number;
  byStatus: Record<SOWStatus, number>;
  expiringSoon: number;
  completedThisMonth: number;
}

export interface UploadResponse {
  sow: SOW;
  extraction: SOWExtraction | null;
  error?: string;
}
