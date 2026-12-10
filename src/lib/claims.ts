import {
  createDemoClaim,
  deleteDemoClaim,
  listDemoClaimActivity,
  listDemoClaims,
  updateDemoClaim,
  updateDemoClaimStatus,
} from './demoStore';
import { isDemoMode, supabase } from './supabase';
import type {
  Claim,
  ClaimActivity,
  ClaimCreateInput,
  ClaimStatus,
  ClaimUpdateInput,
} from '../types/claim';

function normalizeClaim(row: Record<string, unknown>): Claim {
  return {
    id: String(row.id),
    claim_number: String(row.claim_number),
    patient_name: String(row.patient_name),
    payer_name: String(row.payer_name),
    service_date: String(row.service_date),
    billed_amount: Number(row.billed_amount),
    status: row.status as ClaimStatus,
    billing_notes: String(row.billing_notes ?? ''),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

export async function listClaims(): Promise<Claim[]> {
  if (isDemoMode) {
    return listDemoClaims();
  }

  const { data, error } = await supabase
    .from('claims')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map((row) => normalizeClaim(row as Record<string, unknown>));
}

export async function createClaim(input: ClaimCreateInput): Promise<Claim> {
  if (isDemoMode) {
    return createDemoClaim(input);
  }

  const { data, error } = await supabase
    .from('claims')
    .insert({
      claim_number: input.claim_number.trim(),
      patient_name: input.patient_name.trim(),
      payer_name: input.payer_name.trim(),
      service_date: input.service_date,
      billed_amount: input.billed_amount,
      status: input.status,
      billing_notes: input.billing_notes.trim(),
    })
    .select('*')
    .single();

  if (error) {
    if (error.code === '23505') {
      throw new Error(`Claim number "${input.claim_number.trim()}" already exists.`);
    }
    throw new Error(error.message);
  }

  const created = normalizeClaim(data as Record<string, unknown>);

  await logClaimActivity(
    created.id,
    'Claim created',
    `Created with status ${created.status} for ${created.patient_name}`
  );

  return created;
}

export async function updateClaim(
  id: string,
  input: ClaimUpdateInput,
  previousStatus?: ClaimStatus
): Promise<Claim> {
  if (isDemoMode) {
    return updateDemoClaim(id, input, previousStatus);
  }

  const { data, error } = await supabase
    .from('claims')
    .update({
      patient_name: input.patient_name.trim(),
      payer_name: input.payer_name.trim(),
      service_date: input.service_date,
      billed_amount: input.billed_amount,
      status: input.status,
      billing_notes: input.billing_notes.trim(),
    })
    .eq('id', id)
    .select('*')
    .single();

  if (error) {
    throw new Error(error.message);
  }

  const updated = normalizeClaim(data as Record<string, unknown>);

  const statusChanged = previousStatus && previousStatus !== updated.status;
  await logClaimActivity(
    updated.id,
    statusChanged ? `Status changed to ${updated.status}` : 'Claim updated',
    statusChanged
      ? `Updated from ${previousStatus} to ${updated.status}`
      : 'Claim details updated'
  );

  return updated;
}

export async function updateClaimStatus(
  id: string,
  status: ClaimStatus,
  previousStatus: ClaimStatus
): Promise<Claim> {
  if (isDemoMode) {
    return updateDemoClaimStatus(id, status, previousStatus);
  }

  const { data, error } = await supabase
    .from('claims')
    .update({ status })
    .eq('id', id)
    .select('*')
    .single();

  if (error) {
    throw new Error(error.message);
  }

  const updated = normalizeClaim(data as Record<string, unknown>);

  await logClaimActivity(
    updated.id,
    `Status changed to ${status}`,
    `Moved from ${previousStatus} to ${status}`
  );

  return updated;
}

export async function deleteClaim(id: string): Promise<void> {
  if (isDemoMode) {
    return deleteDemoClaim(id);
  }

  const { error } = await supabase.from('claims').delete().eq('id', id);

  if (error) {
    throw new Error(error.message);
  }
}

export async function listClaimActivity(claimId: string): Promise<ClaimActivity[]> {
  if (isDemoMode) {
    return listDemoClaimActivity(claimId);
  }

  const { data, error } = await supabase
    .from('claim_activity')
    .select('*')
    .eq('claim_id', claimId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as ClaimActivity[];
}

async function logClaimActivity(
  claimId: string,
  action: string,
  details: string
): Promise<void> {
  await supabase.from('claim_activity').insert({
    claim_id: claimId,
    action,
    details,
  });
}
