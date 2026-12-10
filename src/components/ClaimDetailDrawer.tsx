import { useEffect, useState } from 'react';
import { listClaimActivity } from '../lib/claims';
import { formatCurrency, formatDate, formatDateTime } from '../lib/format';
import type { Claim, ClaimActivity, ClaimStatus } from '../types/claim';
import { StatusBadge } from './StatusBadge';

const WORKFLOW_STEPS: ClaimStatus[] = [
  'Draft',
  'Submitted',
  'Under Review',
  'Approved',
  'Paid',
];

interface ClaimDetailDrawerProps {
  claim: Claim;
  onClose: () => void;
  onEdit: (claim: Claim) => void;
  onStatusChange: (
    claim: Claim,
    nextStatus: ClaimStatus
  ) => Promise<void>;
}

export function ClaimDetailDrawer({
  claim,
  onClose,
  onEdit,
  onStatusChange,
}: ClaimDetailDrawerProps) {
  const [activity, setActivity] = useState<ClaimActivity[]>([]);
  const [loadingActivity, setLoadingActivity] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    let active = true;
    setLoadingActivity(true);

    listClaimActivity(claim.id)
      .then((rows) => {
        if (active) setActivity(rows);
      })
      .catch(() => {
        if (active) setActivity([]);
      })
      .finally(() => {
        if (active) setLoadingActivity(false);
      });

    return () => {
      active = false;
    };
  }, [claim.id, claim.updated_at]);

  const currentStepIndex = WORKFLOW_STEPS.indexOf(claim.status);

  async function handleQuickStatus(nextStatus: ClaimStatus) {
    setUpdatingStatus(true);
    try {
      await onStatusChange(claim, nextStatus);
    } finally {
      setUpdatingStatus(false);
    }
  }

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-claim-title"
      onClick={onClose}
    >
      <aside className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <div className="drawer-title-row">
              <h2 id="drawer-claim-title">{claim.claim_number}</h2>
              <StatusBadge status={claim.status} />
            </div>
            <p className="drawer-subtitle">
              Updated {formatDateTime(claim.updated_at)}
            </p>
          </div>
          <div className="drawer-header-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onEdit(claim)}
            >
              Edit
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-label="Close drawer"
              onClick={onClose}
            >
              ✕
            </button>
          </div>
        </div>

        <div className="drawer-body">
          <section className="drawer-section">
            <h3 className="section-heading">Status Workflow</h3>
            <ol className="stepper" aria-label="Claim workflow progress">
              {WORKFLOW_STEPS.map((step, index) => {
                const isCompleted =
                  claim.status !== 'Denied' && currentStepIndex > index;
                const isCurrent =
                  claim.status !== 'Denied' && currentStepIndex === index;
                return (
                  <li
                    key={step}
                    className={`stepper-item ${
                      isCompleted
                        ? 'stepper-done'
                        : isCurrent
                          ? 'stepper-current'
                          : ''
                    }`}
                  >
                    <span className="stepper-dot" aria-hidden="true">
                      {isCompleted ? '✓' : index + 1}
                    </span>
                    <span className="stepper-label">{step}</span>
                  </li>
                );
              })}
            </ol>

            <div className="quick-actions">
              {claim.status === 'Draft' && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={updatingStatus}
                  onClick={() => handleQuickStatus('Submitted')}
                >
                  Submit Claim
                </button>
              )}
              {claim.status === 'Submitted' && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={updatingStatus}
                  onClick={() => handleQuickStatus('Under Review')}
                >
                  Start Review
                </button>
              )}
              {(claim.status === 'Submitted' ||
                claim.status === 'Under Review') && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={updatingStatus}
                  onClick={() => handleQuickStatus('Approved')}
                >
                  Approve Claim
                </button>
              )}
              {claim.status === 'Approved' && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={updatingStatus}
                  onClick={() => handleQuickStatus('Paid')}
                >
                  Mark Paid
                </button>
              )}
              {claim.status !== 'Denied' && claim.status !== 'Paid' && (
                <button
                  type="button"
                  className="btn btn-danger-outline btn-sm"
                  disabled={updatingStatus}
                  onClick={() => handleQuickStatus('Denied')}
                >
                  Mark Denied
                </button>
              )}
              {claim.status === 'Denied' && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={updatingStatus}
                  onClick={() => handleQuickStatus('Under Review')}
                >
                  Reopen for Review
                </button>
              )}
            </div>
          </section>

          <section className="drawer-section">
            <h3 className="section-heading">Claim Details</h3>
            <dl className="detail-grid">
              <div>
                <dt>Patient Name</dt>
                <dd>{claim.patient_name}</dd>
              </div>
              <div>
                <dt>Payer / Insurer</dt>
                <dd>{claim.payer_name}</dd>
              </div>
              <div>
                <dt>Service Date</dt>
                <dd>{formatDate(claim.service_date)}</dd>
              </div>
              <div>
                <dt>Billed Amount</dt>
                <dd className="detail-amount">
                  {formatCurrency(claim.billed_amount)}
                </dd>
              </div>
              <div className="detail-full">
                <dt>Billing Notes</dt>
                <dd>{claim.billing_notes || 'No notes recorded.'}</dd>
              </div>
            </dl>
          </section>

          <section className="drawer-section">
            <h3 className="section-heading">Activity &amp; Status History</h3>
            {loadingActivity ? (
              <p className="muted-text">Loading activity…</p>
            ) : activity.length === 0 ? (
              <p className="muted-text">No activity recorded yet.</p>
            ) : (
              <ul className="activity-list">
                {activity.map((item) => (
                  <li key={item.id} className="activity-item">
                    <div className="activity-dot" aria-hidden="true" />
                    <div className="activity-content">
                      <strong>{item.action}</strong>
                      {item.details && <p>{item.details}</p>}
                      <time>{formatDateTime(item.created_at)}</time>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </aside>
    </div>
  );
}
