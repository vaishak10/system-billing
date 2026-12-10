import type {
  Claim,
  ClaimActivity,
  ClaimCreateInput,
  ClaimStatus,
  ClaimUpdateInput,
} from '../types/claim';

const CLAIMS_KEY = 'claims_billing_demo_claims_v1';
const ACTIVITY_KEY = 'claims_billing_demo_activity_v1';

const SEED_CLAIMS: Claim[] = [
  {
    id: 'demo-1',
    claim_number: 'CLM-2026-001',
    patient_name: 'Marcus Vance',
    payer_name: 'Aetna Health',
    service_date: '2026-11-12',
    billed_amount: 1850.0,
    status: 'Paid',
    billing_notes: 'Annual cardiology screening and ECG panel.',
    created_at: '2026-11-12T09:00:00.000Z',
    updated_at: '2026-11-15T14:30:00.000Z',
  },
  {
    id: 'demo-2',
    claim_number: 'CLM-2026-002',
    patient_name: 'Priya Nair',
    payer_name: 'UnitedHealthcare',
    service_date: '2026-11-14',
    billed_amount: 2490.5,
    status: 'Approved',
    billing_notes: 'Outpatient physical therapy sessions (6 visits).',
    created_at: '2026-11-14T10:15:00.000Z',
    updated_at: '2026-11-16T11:00:00.000Z',
  },
  {
    id: 'demo-3',
    claim_number: 'CLM-2026-003',
    patient_name: 'Daniel Kim',
    payer_name: 'Cigna',
    service_date: '2026-11-16',
    billed_amount: 920.0,
    status: 'Submitted',
    billing_notes: 'Diagnostic lab work and blood panel.',
    created_at: '2026-11-16T08:45:00.000Z',
    updated_at: '2026-11-16T08:45:00.000Z',
  },
  {
    id: 'demo-4',
    claim_number: 'CLM-2026-004',
    patient_name: 'Elena Rostova',
    payer_name: 'BlueCross Health',
    service_date: '2026-11-18',
    billed_amount: 3420.0,
    status: 'Under Review',
    billing_notes:
      'Follow-up orthopedic consultation and imaging. Awaiting payer confirmation.',
    created_at: '2026-11-18T13:20:00.000Z',
    updated_at: '2026-11-19T09:10:00.000Z',
  },
  {
    id: 'demo-5',
    claim_number: 'CLM-2026-005',
    patient_name: 'Samuel Okafor',
    payer_name: 'Humana',
    service_date: '2026-11-20',
    billed_amount: 640.0,
    status: 'Draft',
    billing_notes:
      'Initial dermatology evaluation — pending CPT code verification.',
    created_at: '2026-11-20T15:00:00.000Z',
    updated_at: '2026-11-20T15:00:00.000Z',
  },
  {
    id: 'demo-6',
    claim_number: 'CLM-2026-006',
    patient_name: 'Hannah Abbott',
    payer_name: 'BlueCross Health',
    service_date: '2026-11-22',
    billed_amount: 4150.0,
    status: 'Under Review',
    billing_notes: 'Ambulatory surgical procedure and anesthesia.',
    created_at: '2026-11-22T11:30:00.000Z',
    updated_at: '2026-11-23T16:45:00.000Z',
  },
  {
    id: 'demo-7',
    claim_number: 'CLM-2026-007',
    patient_name: 'Carlos Mendez',
    payer_name: 'Aetna Health',
    service_date: '2026-11-25',
    billed_amount: 1125.0,
    status: 'Denied',
    billing_notes:
      'Out-of-network specialist referral missing prior authorization.',
    created_at: '2026-11-25T10:00:00.000Z',
    updated_at: '2026-11-26T12:00:00.000Z',
  },
  {
    id: 'demo-8',
    claim_number: 'CLM-2026-008',
    patient_name: 'Sophia Chen',
    payer_name: 'UnitedHealthcare',
    service_date: '2026-11-28',
    billed_amount: 2780.0,
    status: 'Approved',
    billing_notes: 'MRI scan and radiology review.',
    created_at: '2026-11-28T14:00:00.000Z',
    updated_at: '2026-11-29T10:30:00.000Z',
  },
];

function createSeedActivity(): ClaimActivity[] {
  return SEED_CLAIMS.map((claim) => ({
    id: `act-${claim.id}`,
    claim_id: claim.id,
    action: 'Claim created',
    details: `Imported initial claim record with status ${claim.status}`,
    created_at: claim.created_at,
  }));
}

let memoryClaims: Claim[] | null = null;
let memoryActivity: ClaimActivity[] | null = null;

function getStorage(): Storage | null {
  try {
    if (
      typeof window !== 'undefined' &&
      window.localStorage &&
      typeof window.localStorage.getItem === 'function' &&
      typeof window.localStorage.setItem === 'function'
    ) {
      return window.localStorage;
    }
  } catch {
    // Ignore storage access errors
  }
  return null;
}

export function resetDemoStore(): void {
  memoryClaims = null;
  memoryActivity = null;
  const storage = getStorage();
  if (storage && typeof storage.removeItem === 'function') {
    storage.removeItem(CLAIMS_KEY);
    storage.removeItem(ACTIVITY_KEY);
  }
}

function readClaims(): Claim[] {
  const storage = getStorage();
  if (storage) {
    try {
      const raw = storage.getItem(CLAIMS_KEY);
      if (!raw) {
        storage.setItem(CLAIMS_KEY, JSON.stringify(SEED_CLAIMS));
        return [...SEED_CLAIMS];
      }
      return JSON.parse(raw) as Claim[];
    } catch {
      // Fall through to memory store
    }
  }
  if (!memoryClaims) {
    memoryClaims = [...SEED_CLAIMS];
  }
  return [...memoryClaims];
}

function writeClaims(claims: Claim[]): void {
  memoryClaims = [...claims];
  const storage = getStorage();
  if (storage) {
    try {
      storage.setItem(CLAIMS_KEY, JSON.stringify(claims));
    } catch {
      // Ignore storage quota errors
    }
  }
}

function readActivity(): ClaimActivity[] {
  const storage = getStorage();
  if (storage) {
    try {
      const raw = storage.getItem(ACTIVITY_KEY);
      if (!raw) {
        const seed = createSeedActivity();
        storage.setItem(ACTIVITY_KEY, JSON.stringify(seed));
        return seed;
      }
      return JSON.parse(raw) as ClaimActivity[];
    } catch {
      // Fall through to memory store
    }
  }
  if (!memoryActivity) {
    memoryActivity = createSeedActivity();
  }
  return [...memoryActivity];
}

function writeActivity(activity: ClaimActivity[]): void {
  memoryActivity = [...activity];
  const storage = getStorage();
  if (storage) {
    try {
      storage.setItem(ACTIVITY_KEY, JSON.stringify(activity));
    } catch {
      // Ignore storage quota errors
    }
  }
}

function appendActivity(
  claimId: string,
  action: string,
  details: string
): void {
  const existing = readActivity();
  const next: ClaimActivity = {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    claim_id: claimId,
    action,
    details,
    created_at: new Date().toISOString(),
  };
  writeActivity([next, ...existing]);
}

export async function listDemoClaims(): Promise<Claim[]> {
  return readClaims().sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function createDemoClaim(input: ClaimCreateInput): Promise<Claim> {
  const claims = readClaims();
  const claimNumber = input.claim_number.trim();
  if (claims.some((c) => c.claim_number === claimNumber)) {
    throw new Error(`Claim number "${claimNumber}" already exists.`);
  }

  const now = new Date().toISOString();
  const created: Claim = {
    id: `demo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    claim_number: claimNumber,
    patient_name: input.patient_name.trim(),
    payer_name: input.payer_name.trim(),
    service_date: input.service_date,
    billed_amount: input.billed_amount,
    status: input.status,
    billing_notes: input.billing_notes.trim(),
    created_at: now,
    updated_at: now,
  };

  writeClaims([created, ...claims]);
  appendActivity(
    created.id,
    'Claim created',
    `Created with status ${created.status} for ${created.patient_name}`
  );

  return created;
}

export async function updateDemoClaim(
  id: string,
  input: ClaimUpdateInput,
  previousStatus?: ClaimStatus
): Promise<Claim> {
  const claims = readClaims();
  const index = claims.findIndex((c) => c.id === id);
  if (index === -1) {
    throw new Error('Claim not found.');
  }

  const updated: Claim = {
    ...claims[index],
    patient_name: input.patient_name.trim(),
    payer_name: input.payer_name.trim(),
    service_date: input.service_date,
    billed_amount: input.billed_amount,
    status: input.status,
    billing_notes: input.billing_notes.trim(),
    updated_at: new Date().toISOString(),
  };

  const nextClaims = [...claims];
  nextClaims[index] = updated;
  writeClaims(nextClaims);

  const statusChanged = previousStatus && previousStatus !== updated.status;
  appendActivity(
    updated.id,
    statusChanged ? `Status changed to ${updated.status}` : 'Claim updated',
    statusChanged
      ? `Updated from ${previousStatus} to ${updated.status}`
      : 'Claim details updated'
  );

  return updated;
}

export async function updateDemoClaimStatus(
  id: string,
  status: ClaimStatus,
  previousStatus: ClaimStatus
): Promise<Claim> {
  const claims = readClaims();
  const index = claims.findIndex((c) => c.id === id);
  if (index === -1) {
    throw new Error('Claim not found.');
  }

  const updated: Claim = {
    ...claims[index],
    status,
    updated_at: new Date().toISOString(),
  };

  const nextClaims = [...claims];
  nextClaims[index] = updated;
  writeClaims(nextClaims);

  appendActivity(
    updated.id,
    `Status changed to ${status}`,
    `Moved from ${previousStatus} to ${status}`
  );

  return updated;
}

export async function deleteDemoClaim(id: string): Promise<void> {
  const claims = readClaims();
  writeClaims(claims.filter((c) => c.id !== id));
  const activity = readActivity();
  writeActivity(activity.filter((a) => a.claim_id !== id));
}

export async function listDemoClaimActivity(
  claimId: string
): Promise<ClaimActivity[]> {
  return readActivity()
    .filter((a) => a.claim_id === claimId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}
