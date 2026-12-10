import { formatCurrency } from '../lib/format';
import type { Claim } from '../types/claim';

interface KpiCardsProps {
  claims: Claim[];
}

export function KpiCards({ claims }: KpiCardsProps) {
  const totalClaims = claims.length;
  const pendingReview = claims.filter(
    (c) => c.status === 'Submitted' || c.status === 'Under Review'
  ).length;
  const approvedCount = claims.filter(
    (c) => c.status === 'Approved' || c.status === 'Paid'
  ).length;
  const totalBilled = claims.reduce((sum, c) => sum + c.billed_amount, 0);

  return (
    <section className="kpi-grid" aria-label="Claims summary">
      <div className="kpi-card">
        <span className="kpi-label">Total Claims</span>
        <strong className="kpi-value">{totalClaims}</strong>
      </div>
      <div className="kpi-card">
        <span className="kpi-label">Pending Review</span>
        <strong className="kpi-value">{pendingReview}</strong>
      </div>
      <div className="kpi-card">
        <span className="kpi-label">Approved &amp; Paid</span>
        <strong className="kpi-value">{approvedCount}</strong>
      </div>
      <div className="kpi-card">
        <span className="kpi-label">Total Billed</span>
        <strong className="kpi-value">{formatCurrency(totalBilled)}</strong>
      </div>
    </section>
  );
}
