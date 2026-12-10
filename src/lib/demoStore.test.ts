import { beforeEach, describe, expect, it } from 'vitest';
import {
  createDemoClaim,
  deleteDemoClaim,
  listDemoClaimActivity,
  listDemoClaims,
  resetDemoStore,
  updateDemoClaim,
  updateDemoClaimStatus,
} from './demoStore';

describe('demoStore', () => {
  beforeEach(() => {
    resetDemoStore();
  });

  it('seeds initial claims and activity on first load', async () => {
    const claims = await listDemoClaims();
    expect(claims.length).toBe(8);
    expect(claims.some((c) => c.claim_number === 'CLM-2026-001')).toBe(true);

    const activity = await listDemoClaimActivity(claims[0].id);
    expect(activity.length).toBe(1);
    expect(activity[0].action).toBe('Claim created');
  });

  it('supports create, duplicate check, update, status transition, and delete', async () => {
    const created = await createDemoClaim({
      claim_number: 'CLM-2026-999',
      patient_name: 'Alex Morgan',
      payer_name: 'Cigna',
      service_date: '2026-12-01',
      billed_amount: 500,
      status: 'Draft',
      billing_notes: 'Initial note',
    });

    expect(created.claim_number).toBe('CLM-2026-999');

    await expect(
      createDemoClaim({
        claim_number: 'CLM-2026-999',
        patient_name: 'Duplicate',
        payer_name: 'Cigna',
        service_date: '2026-12-01',
        billed_amount: 100,
        status: 'Draft',
        billing_notes: '',
      })
    ).rejects.toThrow('already exists');

    const updated = await updateDemoClaim(
      created.id,
      {
        patient_name: 'Alex Morgan',
        payer_name: 'Cigna',
        service_date: '2026-12-01',
        billed_amount: 750,
        status: 'Submitted',
        billing_notes: 'Updated note',
      },
      'Draft'
    );
    expect(updated.billed_amount).toBe(750);
    expect(updated.status).toBe('Submitted');

    const approved = await updateDemoClaimStatus(
      created.id,
      'Approved',
      'Submitted'
    );
    expect(approved.status).toBe('Approved');

    const activity = await listDemoClaimActivity(created.id);
    expect(activity.length).toBe(3);

    await deleteDemoClaim(created.id);
    const remaining = await listDemoClaims();
    expect(remaining.some((c) => c.id === created.id)).toBe(false);
  });
});
