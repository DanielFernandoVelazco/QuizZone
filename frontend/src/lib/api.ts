const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

export class ApiError extends Error {
  status: number;
  payload: unknown;

  constructor(status: number, message: string, payload?: unknown) {
    super(message);
    this.status = status;
    this.payload = payload;
  }
}

let refreshPromise: Promise<boolean> | null = null;

async function tryRefresh(): Promise<boolean> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    try {
      const res = await fetch(`${API_URL}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      });
      return res.ok;
    } catch {
      return false;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

async function request<T>(
  path: string,
  init?: RequestInit & {
    skipAuthRedirect?: boolean;
    skipRefresh?: boolean;
  },
  isRetry = false,
): Promise<T> {
  const url = path.startsWith('http') ? path : `${API_URL}${path}`;

  const res = await fetch(url, {
    ...init,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    cache: 'no-store',
  });

  if (res.status === 204) {
    return undefined as T;
  }

  // 401 → intentar refresh automático y reintentar una vez
  if (res.status === 401 && !isRetry && !init?.skipRefresh) {
    const refreshed = await tryRefresh();

    if (refreshed) {
      return request<T>(path, init, true);
    }

    // Refresh falló → manejar como 401 normal
    if (
      !init?.skipAuthRedirect &&
      typeof window !== 'undefined' &&
      !window.location.pathname.startsWith('/login')
    ) {
      const next = window.location.pathname + window.location.search;
      window.location.href = `/login?next=${encodeURIComponent(next)}&expired=1`;
    }

    throw new ApiError(401, 'Sesión expirada', undefined);
  }

  const contentType = res.headers.get('content-type') ?? '';
  const body = contentType.includes('application/json')
    ? await res.json()
    : await res.text();

  if (!res.ok) {
    const message =
      (body && typeof body === 'object' && 'message' in body
        ? (body as { message: string }).message
        : null) ?? `HTTP ${res.status}`;

    if (
      res.status === 401 &&
      !init?.skipAuthRedirect &&
      typeof window !== 'undefined' &&
      !window.location.pathname.startsWith('/login')
    ) {
      const next = window.location.pathname + window.location.search;
      window.location.href = `/login?next=${encodeURIComponent(next)}&expired=1`;
    }

    throw new ApiError(res.status, message, body);
  }

  return body as T;
}

export const api = {
  get: <T>(
    path: string,
    options?: { skipAuthRedirect?: boolean; skipRefresh?: boolean },
  ) => request<T>(path, { method: 'GET', ...options }),
  post: <T>(path: string, data?: unknown) =>
    request<T>(path, { method: 'POST', body: JSON.stringify(data) }),
  patch: <T>(path: string, data?: unknown) =>
    request<T>(path, { method: 'PATCH', body: JSON.stringify(data) }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
};