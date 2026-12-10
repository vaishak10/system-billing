import type { ClaimStatus } from '../types/claim';

const STATUS_CLASS_MAP: Record<ClaimStatus, string> = {
  Draft: 'pill-draft',
  Submitted: 'pill-submitted',
  'Under Review': 'pill-review',
  Approved: 'pill-approved',
  Paid: 'pill-paid',
  Denied: 'pill-denied',
};

export function StatusBadge({ status }: { status: ClaimStatus }) {
  return (
    <span className={`claim-pill ${STATUS_CLASS_MAP[status]}`}>
      <span className="claim-pill-dot" aria-hidden="true" />
      {status}
    </span>
  );
}
