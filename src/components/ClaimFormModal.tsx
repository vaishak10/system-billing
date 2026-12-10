import { useState } from 'react';
import {
  CLAIM_STATUSES,
  type Claim,
  type ClaimCreateInput,
  type ClaimStatus,
  type ClaimUpdateInput,
} from '../types/claim';

interface ClaimFormModalProps {
  mode: 'create' | 'edit';
  initialClaim?: Claim;
  onClose: () => void;
  onCreate: (input: ClaimCreateInput) => Promise<void>;
  onUpdate: (
    id: string,
    input: ClaimUpdateInput,
    previousStatus: ClaimStatus
  ) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
}

interface FormErrors {
  claim_number?: string;
  patient_name?: string;
  payer_name?: string;
  service_date?: string;
  billed_amount?: string;
}

export function ClaimFormModal({
  mode,
  initialClaim,
  onClose,
  onCreate,
  onUpdate,
  onDelete,
}: ClaimFormModalProps) {
  const isEdit = mode === 'edit' && Boolean(initialClaim);

  const [claimNumber, setClaimNumber] = useState(
    initialClaim?.claim_number ?? ''
  );
  const [status, setStatus] = useState<ClaimStatus>(
    initialClaim?.status ?? 'Draft'
  );
  const [patientName, setPatientName] = useState(
    initialClaim?.patient_name ?? ''
  );
  const [payerName, setPayerName] = useState(initialClaim?.payer_name ?? '');
  const [serviceDate, setServiceDate] = useState(
    initialClaim?.service_date ?? new Date().toISOString().slice(0, 10)
  );
  const [billedAmount, setBilledAmount] = useState(
    initialClaim ? String(initialClaim.billed_amount) : ''
  );
  const [billingNotes, setBillingNotes] = useState(
    initialClaim?.billing_notes ?? ''
  );

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  function validate(): boolean {
    const nextErrors: FormErrors = {};

    if (!isEdit && !claimNumber.trim()) {
      nextErrors.claim_number = 'Claim number is required.';
    }
    if (!patientName.trim()) {
      nextErrors.patient_name = 'Patient name is required.';
    }
    if (!payerName.trim()) {
      nextErrors.payer_name = 'Payer / insurer is required.';
    }
    if (!serviceDate) {
      nextErrors.service_date = 'Service date is required.';
    }
    const parsedAmount = Number(billedAmount);
    if (billedAmount.trim() === '' || Number.isNaN(parsedAmount) || parsedAmount < 0) {
      nextErrors.billed_amount = 'Enter a valid non-negative amount.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError(null);

    if (!validate()) return;

    setSubmitting(true);
    try {
      if (isEdit && initialClaim) {
        await onUpdate(
          initialClaim.id,
          {
            patient_name: patientName,
            payer_name: payerName,
            service_date: serviceDate,
            billed_amount: Number(billedAmount),
            status,
            billing_notes: billingNotes,
          },
          initialClaim.status
        );
      } else {
        await onCreate({
          claim_number: claimNumber,
          patient_name: patientName,
          payer_name: payerName,
          service_date: serviceDate,
          billed_amount: Number(billedAmount),
          status,
          billing_notes: billingNotes,
        });
      }
      onClose();
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to save claim.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!isEdit || !initialClaim || !onDelete) return;
    setSubmitError(null);
    setSubmitting(true);
    try {
      await onDelete(initialClaim.id);
      onClose();
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to delete claim.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="claim-modal-title"
      onClick={onClose}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <div className="modal-title-row">
              <h2 id="claim-modal-title">
                {isEdit
                  ? `Edit Claim — ${initialClaim?.claim_number}`
                  : 'Create New Claim'}
              </h2>
              {isEdit && <span className="mode-badge">Editing</span>}
            </div>
            <p className="modal-subtitle">
              {isEdit
                ? 'Update claim details or billing status.'
                : 'Add a new insurance claim record to replace manual spreadsheet entry.'}
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label="Close modal"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-body">
            {submitError && (
              <div className="alert alert-error" role="alert">
                {submitError}
              </div>
            )}

            <div className="form-grid">
              <div className="form-field">
                <label htmlFor="claim-number">Claim Number</label>
                <input
                  id="claim-number"
                  type="text"
                  value={claimNumber}
                  onChange={(e) => setClaimNumber(e.target.value)}
                  placeholder="CLM-2026-129"
                  disabled={isEdit}
                  className={errors.claim_number ? 'input-error' : ''}
                />
                {errors.claim_number ? (
                  <span className="field-error">{errors.claim_number}</span>
                ) : (
                  <span className="field-hint">
                    {isEdit
                      ? 'Claim # cannot be changed after creation'
                      : 'Must be unique'}
                  </span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="claim-status">Status</label>
                <select
                  id="claim-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ClaimStatus)}
                >
                  {CLAIM_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="patient-name">Patient Name</label>
                <input
                  id="patient-name"
                  type="text"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="Elena Rostova"
                  className={errors.patient_name ? 'input-error' : ''}
                />
                {errors.patient_name && (
                  <span className="field-error">{errors.patient_name}</span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="payer-name">Payer / Insurer</label>
                <input
                  id="payer-name"
                  type="text"
                  value={payerName}
                  onChange={(e) => setPayerName(e.target.value)}
                  placeholder="BlueCross Health"
                  className={errors.payer_name ? 'input-error' : ''}
                />
                {errors.payer_name && (
                  <span className="field-error">{errors.payer_name}</span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="service-date">Service Date</label>
                <input
                  id="service-date"
                  type="date"
                  value={serviceDate}
                  onChange={(e) => setServiceDate(e.target.value)}
                  className={errors.service_date ? 'input-error' : ''}
                />
                {errors.service_date && (
                  <span className="field-error">{errors.service_date}</span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="billed-amount">Billed Amount ($)</label>
                <div className="input-prefix-wrap">
                  <span className="input-prefix" aria-hidden="true">
                    $
                  </span>
                  <input
                    id="billed-amount"
                    type="number"
                    step="0.01"
                    min="0"
                    value={billedAmount}
                    onChange={(e) => setBilledAmount(e.target.value)}
                    placeholder="1250.00"
                    className={errors.billed_amount ? 'input-error' : ''}
                  />
                </div>
                {errors.billed_amount && (
                  <span className="field-error">{errors.billed_amount}</span>
                )}
              </div>

              <div className="form-field form-field-full">
                <label htmlFor="billing-notes">Billing Notes</label>
                <textarea
                  id="billing-notes"
                  rows={3}
                  value={billingNotes}
                  onChange={(e) => setBillingNotes(e.target.value)}
                  placeholder="Procedure details, prior auth notes, or payer follow-ups…"
                />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <div className="modal-footer-left">
              {isEdit && onDelete && (
                <>
                  {!confirmingDelete ? (
                    <button
                      type="button"
                      className="btn-danger-text"
                      disabled={submitting}
                      onClick={() => setConfirmingDelete(true)}
                    >
                      Delete Claim
                    </button>
                  ) : (
                    <div className="delete-confirm">
                      <span>Delete permanently?</span>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        disabled={submitting}
                        onClick={handleDelete}
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={submitting}
                        onClick={() => setConfirmingDelete(false)}
                      >
                        Keep
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="modal-footer-right">
              <button
                type="button"
                className="btn btn-secondary"
                disabled={submitting}
                onClick={onClose}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
              >
                {submitting
                  ? 'Saving…'
                  : isEdit
                    ? 'Save Changes'
                    : 'Save Claim'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
