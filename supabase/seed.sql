insert into public.claims (
  claim_number,
  patient_name,
  payer_name,
  service_date,
  billed_amount,
  status,
  billing_notes
) values
  ('CLM-2026-001', 'Marcus Vance', 'Aetna Health', '2026-11-12', 1850.00, 'Paid', 'Annual cardiology screening and ECG panel.'),
  ('CLM-2026-002', 'Priya Nair', 'UnitedHealthcare', '2026-11-14', 2490.50, 'Approved', 'Outpatient physical therapy sessions (6 visits).'),
  ('CLM-2026-003', 'Daniel Kim', 'Cigna', '2026-11-16', 920.00, 'Submitted', 'Diagnostic lab work and blood panel.'),
  ('CLM-2026-004', 'Elena Rostova', 'BlueCross Health', '2026-11-18', 3420.00, 'Under Review', 'Follow-up orthopedic consultation and imaging. Awaiting payer confirmation.'),
  ('CLM-2026-005', 'Samuel Okafor', 'Humana', '2026-11-20', 640.00, 'Draft', 'Initial dermatology evaluation — pending CPT code verification.'),
  ('CLM-2026-006', 'Hannah Abbott', 'BlueCross Health', '2026-11-22', 4150.00, 'Under Review', 'Ambulatory surgical procedure and anesthesia.'),
  ('CLM-2026-007', 'Carlos Mendez', 'Aetna Health', '2026-11-25', 1125.00, 'Denied', 'Out-of-network specialist referral missing prior authorization.'),
  ('CLM-2026-008', 'Sophia Chen', 'UnitedHealthcare', '2026-11-28', 2780.00, 'Approved', 'MRI scan and radiology review.')
on conflict (claim_number) do nothing;

insert into public.claim_activity (claim_id, action, details)
select
  c.id,
  'Claim created',
  'Imported initial claim record with status ' || c.status
from public.claims c
where not exists (
  select 1 from public.claim_activity a where a.claim_id = c.id
);
