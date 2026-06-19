import {
  Application,
  CreateApplicationDto,
  UpdateApplicationDto,
  PaginatedResponse,
  ApplicationStatus,
} from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

export interface ListParams {
  status?: ApplicationStatus | '';
  search?: string;
  page?: number;
  limit?: number;
}

export const api = {
  list: (params: ListParams = {}): Promise<PaginatedResponse<Application>> => {
    const qs = new URLSearchParams();
    if (params.status) qs.set('status', params.status);
    if (params.search) qs.set('search', params.search);
    if (params.page) qs.set('page', String(params.page));
    if (params.limit) qs.set('limit', String(params.limit));
    return request(`/applications?${qs.toString()}`);
  },

  get: (id: string): Promise<Application> =>
    request(`/applications/${id}`),

  create: (data: CreateApplicationDto): Promise<Application> =>
    request('/applications', { method: 'POST', body: JSON.stringify(data) }),

  update: (id: string, data: UpdateApplicationDto): Promise<Application> =>
    request(`/applications/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),

  delete: (id: string): Promise<void> =>
    request(`/applications/${id}`, { method: 'DELETE' }),
};
