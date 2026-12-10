import { formatCurrency, formatDate } from '../lib/format';
import type { Claim } from '../types/claim';
import { StatusBadge } from './StatusBadge';

interface ClaimsTableProps {
  claims: Claim[];
  loading: boolean;
  totalCount: number;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onView: (claim: Claim) => void;
  onEdit: (claim: Claim) => void;
  onCreateNew: () => void;
}

export function ClaimsTable({
  claims,
  loading,
  totalCount,
  page,
  pageSize,
  onPageChange,
  onView,
  onEdit,
  onCreateNew,
}: ClaimsTableProps) {
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const startItem = totalCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const endItem = Math.min(page * pageSize, totalCount);

  if (loading) {
    return (
      <div className="table-card table-empty-state">
        <p>Loading claims…</p>
      </div>
    );
  }

  if (totalCount === 0) {
    return (
      <div className="table-card table-empty-state">
        <p className="empty-title">No claims found</p>
        <p className="empty-subtitle">
          Adjust your search or status filter, or add a new insurance claim.
        </p>
        <button type="button" className="btn btn-primary" onClick={onCreateNew}>
          + New Claim
        </button>
      </div>
    );
  }

  return (
    <div className="table-card">
      <div className="table-scroll">
        <table className="claims-table">
          <thead>
            <tr>
              <th>Claim #</th>
              <th>Patient Name</th>
              <th>Payer / Insurer</th>
              <th>Service Date</th>
              <th className="align-right">Billed Amount</th>
              <th>Status</th>
              <th className="align-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {claims.map((claim) => (
              <tr key={claim.id} onClick={() => onView(claim)}>
                <td className="claim-number-cell">{claim.claim_number}</td>
                <td>{claim.patient_name}</td>
                <td>{claim.payer_name}</td>
                <td>{formatDate(claim.service_date)}</td>
                <td className="align-right amount-cell">
                  {formatCurrency(claim.billed_amount)}
                </td>
                <td>
                  <StatusBadge status={claim.status} />
                </td>
                <td
                  className="align-right actions-cell"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    className="btn-link"
                    onClick={() => onView(claim)}
                  >
                    View
                  </button>
                  <button
                    type="button"
                    className="btn-link"
                    onClick={() => onEdit(claim)}
                  >
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="table-footer">
        <span className="pagination-info">
          Showing {startItem}–{endItem} of {totalCount}
        </span>
        <div className="pagination-controls">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            Previous
          </button>
          <span className="pagination-page">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
