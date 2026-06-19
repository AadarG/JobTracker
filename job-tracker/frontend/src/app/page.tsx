'use client';
import { useState, useEffect, useCallback } from 'react';
import { Application, ApplicationStatus, CreateApplicationDto } from '@/types';
import { api, ListParams } from '@/lib/api';
import { StatusBadge } from '@/components/StatusBadge';
import { ApplicationForm } from '@/components/ApplicationForm';
import { ApplicationDetail } from '@/components/ApplicationDetail';
import { Modal } from '@/components/Modal';
import { ConfirmDialog } from '@/components/ConfirmDialog';

type ModalType = 'add' | 'edit' | 'view' | 'delete' | null;

const STATUSES: ApplicationStatus[] = ['Applied', 'Interviewing', 'Offer', 'Rejected'];

const typeTag = (t: string) => {
  const colors: Record<string, [string, string]> = {
    'Full-time': ['rgba(99,102,241,0.12)', '#818cf8'],
    'Part-time': ['rgba(139,92,246,0.12)', '#a78bfa'],
    'Internship': ['rgba(236,72,153,0.12)', '#f472b6'],
  };
  const [bg, fg] = colors[t] || ['rgba(99,102,241,0.12)', '#818cf8'];
  return (
    <span style={{ padding: '2px 8px', borderRadius: 20, background: bg, color: fg, fontSize: 12, fontWeight: 600 }}>
      {t}
    </span>
  );
};

export default function Home() {
  const [apps, setApps] = useState<Application[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);

  const [params, setParams] = useState<ListParams>({ page: 1, limit: 10 });
  const [searchInput, setSearchInput] = useState('');

  const [modal, setModal] = useState<ModalType>(null);
  const [selected, setSelected] = useState<Application | null>(null);

  const showToast = (msg: string, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  };

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.list(params);
      setApps(res.data);
      setTotal(res.total);
      setTotalPages(res.totalPages);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [params]);

  useEffect(() => { load(); }, [load]);

  // debounce search
  useEffect(() => {
    const t = setTimeout(() => {
      setParams(p => ({ ...p, search: searchInput || undefined, page: 1 }));
    }, 350);
    return () => clearTimeout(t);
  }, [searchInput]);

  const openAdd = () => { setSelected(null); setModal('add'); };
  const openView = (a: Application) => { setSelected(a); setModal('view'); };
  const openEdit = (a: Application) => { setSelected(a); setModal('edit'); };
  const openDelete = (a: Application) => { setSelected(a); setModal('delete'); };
  const close = () => { setModal(null); setSelected(null); };

  const handleCreate = async (data: CreateApplicationDto) => {
    setSubmitting(true);
    try {
      await api.create(data);
      showToast('Application added');
      close();
      load();
    } catch (e) { showToast((e as Error).message, false); }
    finally { setSubmitting(false); }
  };

  const handleUpdate = async (data: CreateApplicationDto) => {
    if (!selected) return;
    setSubmitting(true);
    try {
      await api.update(selected.id, data);
      showToast('Application updated');
      close();
      load();
    } catch (e) { showToast((e as Error).message, false); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async () => {
    if (!selected) return;
    setSubmitting(true);
    try {
      await api.delete(selected.id);
      showToast('Application deleted');
      close();
      load();
    } catch (e) { showToast((e as Error).message, false); }
    finally { setSubmitting(false); }
  };

  const statusCounts = STATUSES.reduce((acc, s) => ({ ...acc, [s]: 0 }), {} as Record<ApplicationStatus, number>);
  apps.forEach(a => { if (statusCounts[a.status] !== undefined) statusCounts[a.status]++; });

  const statColors: Record<ApplicationStatus, string> = {
    Applied: '#3b82f6', Interviewing: '#f59e0b', Offer: '#10b981', Rejected: '#ef4444',
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0f1117' }}>
      {/* Header */}
      <header style={{ borderBottom: '1px solid #1e2535', padding: '0 24px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 60 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: 'linear-gradient(135deg, #6366f1, #818cf8)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: 14 }}>📋</span>
            </div>
            <span style={{ fontWeight: 700, fontSize: 16, color: '#e8eaf0', letterSpacing: '-0.01em' }}>JobTrack</span>
          </div>
          <button onClick={openAdd} style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '7px 14px', borderRadius: 8, border: 'none',
            background: '#6366f1', color: '#fff', fontSize: '13px', fontWeight: 600,
          }}>
            <span style={{ fontSize: 16, lineHeight: 1 }}>+</span> Add Application
          </button>
        </div>
      </header>

      <main style={{ maxWidth: 1200, margin: '0 auto', padding: '24px 24px 48px' }}>
        {/* Stats row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 24 }}>
          {STATUSES.map(s => (
            <div key={s} style={{
              background: '#161b27', border: '1px solid #252d3d', borderRadius: 10,
              padding: '14px 16px', cursor: 'pointer',
              borderLeft: `3px solid ${params.status === s ? statColors[s] : 'transparent'}`,
              transition: 'border-color 0.15s',
            }}
              onClick={() => setParams(p => ({ ...p, status: p.status === s ? undefined : s, page: 1 }))}
            >
              <div style={{ fontSize: 22, fontWeight: 700, color: statColors[s] }}>{total > 0 ? statusCounts[s] : '—'}</div>
              <div style={{ fontSize: 12, color: '#7a8499', marginTop: 2 }}>{s}</div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
            <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#4a5568', fontSize: 14 }}>🔍</span>
            <input
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              placeholder="Search company or role..."
              style={{
                width: '100%', padding: '8px 12px 8px 32px',
                background: '#161b27', border: '1px solid #252d3d',
                borderRadius: 8, color: '#e8eaf0', fontSize: '14px', outline: 'none',
              }}
            />
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button onClick={() => setParams(p => ({ ...p, status: undefined, page: 1 }))} style={{
              padding: '7px 12px', borderRadius: 8, border: '1px solid #252d3d',
              background: !params.status ? '#6366f1' : 'transparent',
              color: !params.status ? '#fff' : '#7a8499', fontSize: '13px', fontWeight: 500,
            }}>All</button>
            {STATUSES.map(s => (
              <button key={s} onClick={() => setParams(p => ({ ...p, status: p.status === s ? undefined : s, page: 1 }))} style={{
                padding: '7px 12px', borderRadius: 8, border: '1px solid #252d3d',
                background: params.status === s ? '#6366f1' : 'transparent',
                color: params.status === s ? '#fff' : '#7a8499', fontSize: '13px', fontWeight: 500,
              }}>{s}</button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div style={{ background: '#161b27', borderRadius: 12, border: '1px solid #252d3d', overflow: 'hidden' }}>
          {/* Table header */}
          <div style={{
            display: 'grid', gridTemplateColumns: '2fr 2fr 1fr 1fr 120px 110px',
            padding: '10px 16px', borderBottom: '1px solid #252d3d',
            fontSize: '11px', fontWeight: 600, color: '#4a5568', textTransform: 'uppercase', letterSpacing: '0.06em',
          }}>
            <span>Company</span><span>Role</span><span>Type</span><span>Status</span><span>Applied</span><span style={{ textAlign: 'right' }}>Actions</span>
          </div>

          {loading ? (
            <div style={{ padding: 48, textAlign: 'center' }}>
              <div style={{ width: 32, height: 32, border: '3px solid #252d3d', borderTopColor: '#6366f1', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 12px' }} />
              <p style={{ color: '#4a5568', fontSize: 14 }}>Loading applications...</p>
            </div>
          ) : error ? (
            <div style={{ padding: 48, textAlign: 'center' }}>
              <p style={{ color: '#f87171', fontSize: 14, marginBottom: 12 }}>⚠ {error}</p>
              <button onClick={load} style={{ padding: '7px 14px', borderRadius: 8, border: '1px solid #252d3d', background: 'transparent', color: '#7a8499', fontSize: 13 }}>Retry</button>
            </div>
          ) : apps.length === 0 ? (
            <div style={{ padding: 64, textAlign: 'center' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>📭</div>
              <p style={{ color: '#4a5568', fontSize: 15, marginBottom: 6 }}>No applications found</p>
              <p style={{ color: '#2e3a50', fontSize: 13 }}>
                {params.status || params.search ? 'Try adjusting your filters' : 'Add your first application to get started'}
              </p>
            </div>
          ) : (
            apps.map((app, i) => {
              const date = new Date(app.applied_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
              return (
                <div
                  key={app.id}
                  className="fade-in"
                  style={{
                    display: 'grid', gridTemplateColumns: '2fr 2fr 1fr 1fr 120px 110px',
                    padding: '13px 16px', alignItems: 'center',
                    borderBottom: i < apps.length - 1 ? '1px solid #1e2535' : 'none',
                    transition: 'background 0.12s',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.background = '#1a2030')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                >
                  <div style={{ fontWeight: 600, fontSize: 14, color: '#e8eaf0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {app.company_name}
                  </div>
                  <div style={{ fontSize: 14, color: '#a0aec0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {app.job_title}
                  </div>
                  <div>{typeTag(app.job_type)}</div>
                  <div><StatusBadge status={app.status} /></div>
                  <div style={{ fontSize: 13, color: '#7a8499' }}>{date}</div>
                  <div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
                    {[
                      { icon: '👁', label: 'View', action: () => openView(app), color: '#4a5568' },
                      { icon: '✏️', label: 'Edit', action: () => openEdit(app), color: '#4a5568' },
                      { icon: '🗑', label: 'Delete', action: () => openDelete(app), color: '#7f1d1d' },
                    ].map(({ icon, label, action, color }) => (
                      <button key={label} onClick={action} title={label} style={{
                        width: 30, height: 30, borderRadius: 6, border: '1px solid #1e2535',
                        background: 'transparent', color, fontSize: 13, cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        transition: 'background 0.12s, border-color 0.12s',
                      }}
                        onMouseEnter={e => { e.currentTarget.style.background = '#252d3d'; e.currentTarget.style.borderColor = '#2e3a50'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = '#1e2535'; }}
                      >
                        {icon}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderTop: '1px solid #1e2535' }}>
              <span style={{ fontSize: 13, color: '#4a5568' }}>
                {total} application{total !== 1 ? 's' : ''}
              </span>
              <div style={{ display: 'flex', gap: 4 }}>
                <button
                  disabled={params.page === 1}
                  onClick={() => setParams(p => ({ ...p, page: (p.page ?? 1) - 1 }))}
                  style={{ padding: '5px 10px', borderRadius: 6, border: '1px solid #252d3d', background: 'transparent', color: params.page === 1 ? '#2e3a50' : '#7a8499', fontSize: 13, cursor: params.page === 1 ? 'not-allowed' : 'pointer' }}
                >← Prev</button>
                <span style={{ padding: '5px 12px', fontSize: 13, color: '#7a8499' }}>
                  {params.page} / {totalPages}
                </span>
                <button
                  disabled={params.page === totalPages}
                  onClick={() => setParams(p => ({ ...p, page: (p.page ?? 1) + 1 }))}
                  style={{ padding: '5px 10px', borderRadius: 6, border: '1px solid #252d3d', background: 'transparent', color: params.page === totalPages ? '#2e3a50' : '#7a8499', fontSize: 13, cursor: params.page === totalPages ? 'not-allowed' : 'pointer' }}
                >Next →</button>
              </div>
            </div>
          )}
        </div>

        {/* Total count */}
        {!loading && !error && apps.length > 0 && totalPages <= 1 && (
          <p style={{ color: '#2e3a50', fontSize: 13, marginTop: 12, textAlign: 'center' }}>
            {total} application{total !== 1 ? 's' : ''}
          </p>
        )}
      </main>

      {/* Modals */}
      {modal === 'add' && (
        <Modal title="New Application" onClose={close} width={660}>
          <ApplicationForm onSubmit={handleCreate} onCancel={close} loading={submitting} />
        </Modal>
      )}
      {modal === 'edit' && selected && (
        <Modal title="Edit Application" onClose={close} width={660}>
          <ApplicationForm initial={selected} onSubmit={handleUpdate} onCancel={close} loading={submitting} />
        </Modal>
      )}
      {modal === 'view' && selected && (
        <Modal title="Application Details" onClose={close} width={500}>
          <ApplicationDetail app={selected} />
          <div style={{ display: 'flex', gap: 8, marginTop: 20, paddingTop: 20, borderTop: '1px solid #252d3d' }}>
            <button onClick={() => { close(); setTimeout(() => openEdit(selected), 50); }} style={{
              flex: 1, padding: '8px', borderRadius: 8, border: '1px solid #252d3d',
              background: 'transparent', color: '#a0aec0', fontSize: 14, fontWeight: 500,
            }}>Edit</button>
            <button onClick={close} style={{
              flex: 1, padding: '8px', borderRadius: 8, border: 'none',
              background: '#6366f1', color: '#fff', fontSize: 14, fontWeight: 600,
            }}>Done</button>
          </div>
        </Modal>
      )}
      {modal === 'delete' && selected && (
        <ConfirmDialog
          title="Delete Application"
          message={`Remove ${selected.company_name} — ${selected.job_title}? This cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={close}
          loading={submitting}
        />
      )}

      {/* Toast */}
      {toast && (
        <div style={{
          position: 'fixed', bottom: 24, right: 24, zIndex: 2000,
          padding: '11px 18px', borderRadius: 10,
          background: toast.ok ? '#10b981' : '#ef4444', color: '#fff',
          fontSize: 14, fontWeight: 500,
          boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
          animation: 'fadeIn 0.2s ease',
        }}>
          {toast.ok ? '✓' : '✗'} {toast.msg}
        </div>
      )}
    </div>
  );
}
