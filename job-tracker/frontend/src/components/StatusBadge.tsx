import { ApplicationStatus } from '@/types';

const styles: Record<ApplicationStatus, { bg: string; color: string; dot: string }> = {
  Applied:      { bg: 'rgba(59,130,246,0.12)', color: '#60a5fa', dot: '#3b82f6' },
  Interviewing: { bg: 'rgba(245,158,11,0.12)', color: '#fbbf24', dot: '#f59e0b' },
  Offer:        { bg: 'rgba(16,185,129,0.12)', color: '#34d399', dot: '#10b981' },
  Rejected:     { bg: 'rgba(239,68,68,0.12)',  color: '#f87171', dot: '#ef4444' },
};

export function StatusBadge({ status }: { status: ApplicationStatus }) {
  const s = styles[status];
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '5px',
      padding: '3px 10px', borderRadius: '20px',
      background: s.bg, color: s.color,
      fontSize: '12px', fontWeight: 600, letterSpacing: '0.02em',
      whiteSpace: 'nowrap',
    }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: s.dot, flexShrink: 0 }} />
      {status}
    </span>
  );
}
