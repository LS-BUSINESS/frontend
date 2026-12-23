import axios, { AxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';
import { API_URL } from '../config';
import type { ApiError, TokenPair } from './types';
import { useAdminAuth } from '../adminSession';

/** Public API (no auth). */
export const publicApi: AxiosInstance = axios.create({
  baseURL: API_URL,
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' },
});

/** Admin API: Bearer access token + automatic refresh via HttpOnly cookie on 401. */
export const adminApi: AxiosInstance = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

adminApi.interceptors.request.use((config) => {
  const token = useAdminAuth.getState().accessToken;
  if (token) config.headers.set('Authorization', `Bearer ${token}`);
  return config;
});

let refreshing: Promise<string | null> | null = null;

/** Single-flight refresh: concurrent 401s wait for the same HttpOnly cookie refresh call. */
export function refreshAccessToken(): Promise<string | null> {
  if (refreshing) return refreshing;
  refreshing = (async () => {
    try {
      const { data } = await axios.post<TokenPair>(
        `${API_URL}/admin/auth/refresh`,
        {},
        {
          withCredentials: true,
          headers: { 'Content-Type': 'application/json' },
          timeout: 15000,
        },
      );
      useAdminAuth.getState().setTokens(data);
      return data.accessToken;
    } catch {
      return null;
    } finally {
      setTimeout(() => {
        refreshing = null;
      }, 0);
    }
  })();
  return refreshing;
}

export function forceLogout(reason: 'expired' | 'logout' = 'expired') {
  useAdminAuth.getState().clear();
  if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/admin/login')) {
    const next = encodeURIComponent(window.location.pathname + window.location.search);
    window.location.href = `/admin/login?${reason === 'expired' ? 'expired=1&' : ''}next=${next}`;
  }
}

adminApi.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as (InternalAxiosRequestConfig & { _retried?: boolean }) | undefined;
    if (error.response?.status === 401 && original && !original._retried) {
      original._retried = true;
      const token = await refreshAccessToken();
      if (token) {
        original.headers.set('Authorization', `Bearer ${token}`);
        return adminApi(original);
      }
      forceLogout('expired');
    }
    return Promise.reject(error);
  },
);

export function toApiError(err: unknown): ApiError {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as Partial<ApiError> | undefined;
    if (data && typeof data === 'object' && 'code' in data) {
      return {
        status: err.response?.status ?? 0,
        code: data.code ?? 'ERROR',
        message: data.message ?? err.message,
        details: data.details,
      };
    }
    if (!err.response) {
      return { status: 0, code: 'NETWORK_ERROR', message: 'Network error, please check your connection' };
    }
    return { status: err.response.status, code: 'HTTP_' + err.response.status, message: err.message };
  }
  return { status: 0, code: 'ERROR', message: err instanceof Error ? err.message : 'Unexpected error' };
}

/** Human-readable message, including field errors from validation responses. */
export function errorMessage(err: unknown): string {
  const e = toApiError(err);
  const fields = e.details?.fields as Record<string, string> | undefined;
  if (fields && Object.keys(fields).length) {
    return `${e.message}: ${Object.entries(fields).map(([k, v]) => `${k} ${v}`).join(', ')}`;
  }
  const errors = e.details?.errors as string[] | undefined;
  if (errors?.length) return `${e.message}: ${errors.join('; ')}`;
  return e.message;
}

/** Saves a binary response (CSV / XLSX) as a file download. */
export function saveBlob(data: Blob, filename: string) {
  const url = URL.createObjectURL(data);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
