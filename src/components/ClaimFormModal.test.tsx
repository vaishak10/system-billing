import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ClaimFormModal } from './ClaimFormModal';
import type { Claim } from '../types/claim';

const SAMPLE_CLAIM: Claim = {
  id: 'claim-1',
  claim_number: 'CLM-2026-004',
  patient_name: 'Elena Rostova',
  payer_name: 'BlueCross Health',
  service_date: '2026-11-18',
  billed_amount: 3420,
  status: 'Under Review',
  billing_notes: 'Follow-up orthopedic consultation.',
  created_at: '2026-11-18T10:00:00Z',
  updated_at: '2026-11-19T10:00:00Z',
};

describe('ClaimFormModal', () => {
  it('validates required fields in create mode', async () => {
    const onCreate = vi.fn();

    render(
      <ClaimFormModal
        mode="create"
        onClose={vi.fn()}
        onCreate={onCreate}
        onUpdate={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Save Claim' }));

    expect(await screen.findByText('Claim number is required.')).toBeInTheDocument();
    expect(screen.getByText('Patient name is required.')).toBeInTheDocument();
    expect(screen.getByText('Payer / insurer is required.')).toBeInTheDocument();
    expect(onCreate).not.toHaveBeenCalled();
  });

  it('locks Claim Number in edit mode and submits updated values', async () => {
    const onUpdate = vi.fn().mockResolvedValue(undefined);
    const onClose = vi.fn();

    render(
      <ClaimFormModal
        mode="edit"
        initialClaim={SAMPLE_CLAIM}
        onClose={onClose}
        onCreate={vi.fn()}
        onUpdate={onUpdate}
        onDelete={vi.fn()}
      />
    );

    expect(screen.getByLabelText('Claim Number')).toBeDisabled();
    expect(screen.getByText('Editing')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Status'), {
      target: { value: 'Approved' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));

    await waitFor(() => {
      expect(onUpdate).toHaveBeenCalledWith(
        'claim-1',
        expect.objectContaining({
          patient_name: 'Elena Rostova',
          status: 'Approved',
        }),
        'Under Review'
      );
    });
    expect(onClose).toHaveBeenCalled();
  });
});
