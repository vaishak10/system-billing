import { useCallback, useEffect, useMemo, useState } from 'react';
import { ClaimDetailDrawer } from './components/ClaimDetailDrawer';
import { ClaimFormModal } from './components/ClaimFormModal';
import { ClaimsTable } from './components/ClaimsTable';
import { KpiCards } from './components/KpiCards';
import {
  createClaim,
  deleteClaim,
  listClaims,
  updateClaim,
  updateClaimStatus,
} from './lib/claims';
import { checkSupabaseConnection, isDemoMode } from './lib/supabase';
import {
  CLAIM_STATUSES,
  type Claim,
  type ClaimCreateInput,
  type ClaimStatus,
  type ClaimUpdateInput,
  type SortOption,
} from './types/claim';

type ConnectionState =
  | { status: 'checking' }
  | { status: 'connected' }
  | { status: 'error'; message: string };

const PAGE_SIZE = 6;

export function App() {
  const [connection, setConnection] = useState<ConnectionState>({
    status: 'checking',
  });
  const [claims, setClaims] = useState<Claim[]>([]);
  const [loadingClaims, setLoadingClaims] = useState(true);
  const [dataError, setDataError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ClaimStatus>('All');
  const [sortBy, setSortBy] = useState<SortOption>('created_desc');
  const [page, setPage] = useState(1);

  const [modalState, setModalState] = useState<
    | { open: false }
    | { open: true; mode: 'create' }
    | { open: true; mode: 'edit'; claim: Claim }
  >({ open: false });

  const [selectedClaimId, setSelectedClaimId] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 3500);
  }, []);

  const loadClaims = useCallback(async () => {
    setLoadingClaims(true);
    setDataError(null);
    try {
      const rows = await listClaims();
      setClaims(rows);
    } catch (err) {
      setDataError(
        err instanceof Error ? err.message : 'Failed to load claims.'
      );
    } finally {
      setLoadingClaims(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    checkSupabaseConnection().then((result) => {
      if (!active) return;
      if (result.connected) {
        setConnection({ status: 'connected' });
        loadClaims();
      } else {
        setConnection({
          status: 'error',
          message: result.error ?? 'Connection failed',
        });
        setLoadingClaims(false);
      }
    });

    return () => {
      active = false;
    };
  }, [loadClaims]);

  const filteredClaims = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = claims.filter((claim) => {
      const matchesStatus =
        statusFilter === 'All' || claim.status === statusFilter;
      const matchesQuery =
        !q ||
        claim.claim_number.toLowerCase().includes(q) ||
        claim.patient_name.toLowerCase().includes(q) ||
        claim.payer_name.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'service_date_desc':
          return b.service_date.localeCompare(a.service_date);
        case 'amount_desc':
          return b.billed_amount - a.billed_amount;
        case 'amount_asc':
          return a.billed_amount - b.billed_amount;
        case 'claim_number_asc':
          return a.claim_number.localeCompare(b.claim_number);
        case 'created_desc':
        default:
          return b.created_at.localeCompare(a.created_at);
      }
    });
  }, [claims, search, statusFilter, sortBy]);

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, sortBy]);

  const paginatedClaims = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredClaims.slice(start, start + PAGE_SIZE);
  }, [filteredClaims, page]);

  const selectedClaim = useMemo(
    () => claims.find((c) => c.id === selectedClaimId) ?? null,
    [claims, selectedClaimId]
  );

  async function handleCreate(input: ClaimCreateInput) {
    const created = await createClaim(input);
    setClaims((prev) => [created, ...prev]);
    showToast(`Claim ${created.claim_number} created.`);
  }

  async function handleUpdate(
    id: string,
    input: ClaimUpdateInput,
    previousStatus: ClaimStatus
  ) {
    const updated = await updateClaim(id, input, previousStatus);
    setClaims((prev) => prev.map((c) => (c.id === id ? updated : c)));
    showToast(`Claim ${updated.claim_number} updated.`);
  }

  async function handleStatusChange(claim: Claim, nextStatus: ClaimStatus) {
    const updated = await updateClaimStatus(claim.id, nextStatus, claim.status);
    setClaims((prev) => prev.map((c) => (c.id === claim.id ? updated : c)));
    showToast(`Claim ${updated.claim_number} marked as ${nextStatus}.`);
  }

  async function handleDelete(id: string) {
    const existing = claims.find((c) => c.id === id);
    await deleteClaim(id);
    setClaims((prev) => prev.filter((c) => c.id !== id));
    if (selectedClaimId === id) {
      setSelectedClaimId(null);
    }
    showToast(
      existing ? `Claim ${existing.claim_number} deleted.` : 'Claim deleted.'
    );
  }

  return (
    <div className="page-shell">
      <header className="top-header">
        <div className="header-inner">
          <div className="header-left">
            <h1>Claims Billing</h1>
            {connection.status === 'checking' && (
              <span className="status-badge status-checking">
                Checking Supabase…
              </span>
            )}
            {connection.status === 'connected' && (
              <span className="status-badge status-connected">
                {isDemoMode
                  ? 'Demo Mode (Sample Data) ✓'
                  : 'Connected to Supabase ✓'}
              </span>
            )}
            {connection.status === 'error' && (
              <span className="status-badge status-error">
                Supabase error: {connection.message}
              </span>
            )}
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setModalState({ open: true, mode: 'create' })}
          >
            + New Claim
          </button>
        </div>
      </header>

      <main className="main-content">
        {toast && (
          <div className="toast" role="status">
            {toast}
          </div>
        )}

        {dataError && (
          <div className="alert alert-error" role="alert">
            <span>{dataError}</span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={loadClaims}
            >
              Retry
            </button>
          </div>
        )}

        <KpiCards claims={claims} />

        <section className="toolbar" aria-label="Filter and search claims">
          <div className="toolbar-top">
            <input
              type="search"
              className="search-input"
              aria-label="Search claims"
              placeholder="Search by claim #, patient, or payer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <label className="sort-control">
              <span>Sort:</span>
              <select
                aria-label="Sort claims"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
              >
                <option value="created_desc">Newest First</option>
                <option value="service_date_desc">Service Date</option>
                <option value="amount_desc">Amount: High to Low</option>
                <option value="amount_asc">Amount: Low to High</option>
                <option value="claim_number_asc">Claim #</option>
              </select>
            </label>
          </div>

          <div className="status-tabs" role="tablist" aria-label="Filter by status">
            {(['All', ...CLAIM_STATUSES] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={statusFilter === tab}
                className={`status-tab ${
                  statusFilter === tab ? 'status-tab-active' : ''
                }`}
                onClick={() => setStatusFilter(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
        </section>

        <ClaimsTable
          claims={paginatedClaims}
          loading={loadingClaims}
          totalCount={filteredClaims.length}
          page={page}
          pageSize={PAGE_SIZE}
          onPageChange={setPage}
          onView={(claim) => setSelectedClaimId(claim.id)}
          onEdit={(claim) =>
            setModalState({ open: true, mode: 'edit', claim })
          }
          onCreateNew={() => setModalState({ open: true, mode: 'create' })}
        />
      </main>

      {modalState.open && (
        <ClaimFormModal
          mode={modalState.mode}
          initialClaim={
            modalState.mode === 'edit' ? modalState.claim : undefined
          }
          onClose={() => setModalState({ open: false })}
          onCreate={handleCreate}
          onUpdate={handleUpdate}
          onDelete={handleDelete}
        />
      )}

      {selectedClaim && (
        <ClaimDetailDrawer
          claim={selectedClaim}
          onClose={() => setSelectedClaimId(null)}
          onEdit={(claim) => {
            setSelectedClaimId(null);
            setModalState({ open: true, mode: 'edit', claim });
          }}
          onStatusChange={handleStatusChange}
        />
      )}
    </div>
  );
}

export default App;
