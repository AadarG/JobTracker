'use client';
import { Modal } from './Modal';

interface Props {
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
}

export function ConfirmDialog({ title, message, onConfirm, onCancel, loading }: Props) {
  return (
    <Modal title={title} onClose={onCancel} width={420}>
      <p style={{ color: '#a0aec0', fontSize: '14px', lineHeight: 1.6, marginBottom: 24 }}>{message}</p>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
        <button onClick={onCancel} style={{
          padding: '8px 16px', borderRadius: 8, border: '1px solid #252d3d',
          background: 'transparent', color: '#7a8499', fontSize: '14px',
        }}>
          Cancel
        </button>
        <button onClick={onConfirm} disabled={loading} style={{
          padding: '8px 16px', borderRadius: 8, border: 'none',
          background: '#ef4444', color: '#fff', fontSize: '14px', fontWeight: 600,
          opacity: loading ? 0.7 : 1, display: 'flex', alignItems: 'center', gap: 6,
        }}>
          {loading && <span style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite', display: 'inline-block' }} />}
          Delete
        </button>
      </div>
    </Modal>
  );
}
