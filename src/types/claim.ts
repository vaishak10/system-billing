export const CLAIM_STATUSES = [
  'Draft',
  'Submitted',
  'Under Review',
  'Approved',
  'Paid',
  'Denied',
] as const;

export type ClaimStatus = (typeof CLAIM_STATUSES)[number];

export interface Claim {
  id: string;
  claim_number: string;
  patient_name: string;
  payer_name: string;
  service_date: string;
  billed_amount: number;
  status: ClaimStatus;
  billing_notes: string;
  created_at: string;
  updated_at: string;
}

export interface ClaimCreateInput {
  claim_number: string;
  patient_name: string;
  payer_name: string;
  service_date: string;
  billed_amount: number;
  status: ClaimStatus;
  billing_notes: string;
}

export interface ClaimUpdateInput {
  patient_name: string;
  payer_name: string;
  service_date: string;
  billed_amount: number;
  status: ClaimStatus;
  billing_notes: string;
}

export interface ClaimActivity {
  id: string;
  claim_id: string;
  action: string;
  details: string;
  created_at: string;
}

export type SortOption =
  | 'created_desc'
  | 'service_date_desc'
  | 'amount_desc'
  | 'amount_asc'
  | 'claim_number_asc';
