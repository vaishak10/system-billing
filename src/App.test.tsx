import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import * as claimsLib from './lib/claims';
import * as supabaseLib from './lib/supabase';
import type { Claim } from './types/claim';

const MOCK_CLAIMS: Claim[] = [
  {
    id: '1',
    claim_number: 'CLM-2026-001',
    patient_name: 'Marcus Vance',
    payer_name: 'Aetna Health',
    service_date: '2026-11-12',
    billed_amount: 1850,
    status: 'Paid',
    billing_notes: 'Cardiology screening',
    created_at: '2026-11-12T10:00:00Z',
    updated_at: '2026-11-15T10:00:00Z',
  },
  {
    id: '2',
    claim_number: 'CLM-2026-004',
    patient_name: 'Elena Rostova',
    payer_name: 'BlueCross Health',
    service_date: '2026-11-18',
    billed_amount: 3420,
    status: 'Under Review',
    billing_notes: 'Orthopedic consultation',
    created_at: '2026-11-18T10:00:00Z',
    updated_at: '2026-11-19T10:00:00Z',
  },
];

describe('App', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders Connected to Supabase ✓ and displays claims from Supabase', async () => {
    vi.spyOn(supabaseLib, 'checkSupabaseConnection').mockResolvedValue({
      connected: true,
    });
    vi.spyOn(claimsLib, 'listClaims').mockResolvedValue(MOCK_CLAIMS);

    render(<App />);

    expect(
      await screen.findByText('Connected to Supabase ✓')
    ).toBeInTheDocument();
    expect(await screen.findByText('CLM-2026-001')).toBeInTheDocument();
    expect(screen.getByText('Elena Rostova')).toBeInTheDocument();
  });

  it('filters claims by search query and status tab', async () => {
    vi.spyOn(supabaseLib, 'checkSupabaseConnection').mockResolvedValue({
      connected: true,
    });
    vi.spyOn(claimsLib, 'listClaims').mockResolvedValue(MOCK_CLAIMS);

    render(<App />);
    await screen.findByText('CLM-2026-001');

    fireEvent.change(screen.getByLabelText('Search claims'), {
      target: { value: 'Elena' },
    });
    expect(screen.getByText('CLM-2026-004')).toBeInTheDocument();
    expect(screen.queryByText('CLM-2026-001')).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Search claims'), {
      target: { value: '' },
    });
    fireEvent.click(screen.getByRole('tab', { name: 'Paid' }));
    expect(screen.getByText('CLM-2026-001')).toBeInTheDocument();
    expect(screen.queryByText('CLM-2026-004')).not.toBeInTheDocument();
  });

  it('renders an error message when Supabase connection fails', async () => {
    vi.spyOn(supabaseLib, 'checkSupabaseConnection').mockResolvedValue({
      connected: false,
      error: 'Missing VITE_SUPABASE_ANON_KEY in .env',
    });

    render(<App />);

    expect(
      await screen.findByText(/Missing VITE_SUPABASE_ANON_KEY in \.env/i)
    ).toBeInTheDocument();
  });
});
