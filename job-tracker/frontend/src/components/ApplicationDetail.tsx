import { Application } from '@/types';
import { StatusBadge } from './StatusBadge';

const typeColors: Record<string, string> = {
  'Full-time': '#6366f1', 'Part-time': '#8b5cf6', 'Internship': '#ec4899',
};

export function ApplicationDetail({ app }: { app: Application }) {
  const date = new Date(app.applied_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const created = new Date(app.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  const Row = ({ label, value }: { label: string; value: React.ReactNode }) => (
    <div style={{ display: 'flex', gap: 12, padding: '10px 0', borderBottom: '1px solid #1e2535' }}>
      <span style={{ color: '#7a8499', fontSize: '13px', minWidth: 110, flexShrink: 0 }}>{label}</span>
      <span style={{ color: '#e8eaf0', fontSize: '13px' }}>{value}</span>
    </div>
  );

  return (
    <div>
      <div style={{ marginBottom: 20, padding: '0 0 16px', borderBottom: '1px solid #252d3d' }}>
        <h3 style={{ fontSize: 20, fontWeight: 700, color: '#e8eaf0', marginBottom: 4 }}>{app.job_title}</h3>
        <p style={{ color: '#7a8499', fontSize: 15 }}>{app.company_name}</p>
      </div>
      <Row label="Status" value={<StatusBadge status={app.status} />} />
      <Row label="Job Type" value={
        <span style={{ color: typeColors[app.job_type] || '#6366f1', fontWeight: 500 }}>{app.job_type}</span>
      } />
      <Row label="Applied Date" value={date} />
      <Row label="Tracked Since" value={created} />
      {app.notes && (
        <div style={{ marginTop: 16 }}>
          <p style={{ color: '#7a8499', fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Notes</p>
          <p style={{ color: '#a0aec0', fontSize: '14px', lineHeight: 1.7, background: '#0f1117', padding: 12, borderRadius: 8, border: '1px solid #1e2535' }}>
            {app.notes}
          </p>
        </div>
      )}
    </div>
  );
}
