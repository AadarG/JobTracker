'use client';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Application, CreateApplicationDto, JobType, ApplicationStatus } from '@/types';

interface Props {
  initial?: Application;
  onSubmit: (data: CreateApplicationDto) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '9px 12px',
  background: '#0f1117', border: '1px solid #252d3d',
  borderRadius: 8, color: '#e8eaf0', fontSize: '14px',
  outline: 'none', transition: 'border-color 0.15s',
};

const labelStyle: React.CSSProperties = {
  display: 'block', marginBottom: 6,
  fontSize: '12px', fontWeight: 600,
  color: '#7a8499', letterSpacing: '0.05em', textTransform: 'uppercase',
};

export function ApplicationForm({ initial, onSubmit, onCancel, loading }: Props) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<CreateApplicationDto>({
    defaultValues: initial ? {
      company_name: initial.company_name,
      job_title: initial.job_title,
      job_type: initial.job_type,
      status: initial.status,
      applied_date: initial.applied_date.split('T')[0],
      notes: initial.notes,
    } : {
      status: 'Applied',
      job_type: 'Full-time',
      applied_date: new Date().toISOString().split('T')[0],
    },
  });

  useEffect(() => { if (initial) reset({ ...initial, applied_date: initial.applied_date.split('T')[0] }); }, [initial, reset]);

  const Field = ({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) => (
    <div style={{ marginBottom: 16 }}>
      <label style={labelStyle}>{label}</label>
      {children}
      {error && <p style={{ color: '#f87171', fontSize: '12px', marginTop: 4 }}>{error}</p>}
    </div>
  );

  return (
    <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
        <Field label="Company Name *" error={errors.company_name?.message}>
          <input
            {...register('company_name', { required: 'Required', minLength: { value: 2, message: 'Min 2 chars' } })}
            placeholder="e.g. Anthropic"
            style={{ ...inputStyle, borderColor: errors.company_name ? '#ef4444' : '#252d3d' }}
          />
        </Field>
        <Field label="Job Title *" error={errors.job_title?.message}>
          <input
            {...register('job_title', { required: 'Required' })}
            placeholder="e.g. Software Engineer"
            style={{ ...inputStyle, borderColor: errors.job_title ? '#ef4444' : '#252d3d' }}
          />
        </Field>
        <Field label="Job Type *">
          <select {...register('job_type')} style={{ ...inputStyle, cursor: 'pointer' }}>
            {(['Internship', 'Full-time', 'Part-time'] as JobType[]).map(t => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </Field>
        <Field label="Status *">
          <select {...register('status')} style={{ ...inputStyle, cursor: 'pointer' }}>
            {(['Applied', 'Interviewing', 'Offer', 'Rejected'] as ApplicationStatus[]).map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </Field>
        <Field label="Applied Date *" error={errors.applied_date?.message}>
          <input
            {...register('applied_date', { required: 'Required' })}
            type="date"
            style={{ ...inputStyle, borderColor: errors.applied_date ? '#ef4444' : '#252d3d' }}
          />
        </Field>
      </div>
      <Field label="Notes">
        <textarea
          {...register('notes')}
          placeholder="Optional notes about this application..."
          rows={3}
          style={{ ...inputStyle, resize: 'vertical', minHeight: 80 }}
        />
      </Field>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
        <button type="button" onClick={onCancel} style={{
          padding: '9px 18px', borderRadius: 8, border: '1px solid #252d3d',
          background: 'transparent', color: '#7a8499', fontSize: '14px', fontWeight: 500,
        }}>
          Cancel
        </button>
        <button type="submit" disabled={loading} style={{
          padding: '9px 18px', borderRadius: 8, border: 'none',
          background: loading ? '#4b5563' : '#6366f1', color: '#fff',
          fontSize: '14px', fontWeight: 600, opacity: loading ? 0.7 : 1,
          display: 'flex', alignItems: 'center', gap: 6,
        }}>
          {loading && <span style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite', display: 'inline-block' }} />}
          {initial ? 'Save Changes' : 'Add Application'}
        </button>
      </div>
    </form>
  );
}
