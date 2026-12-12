export interface ApiClientOptions {
  baseUrl: string;
  getAccessToken: () => string | null;
}

export class ApiClientError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** Framework-agnostic fetch wrapper matching the NestJS API error shape ({ statusCode, message }). */
export async function apiRequest<T>(path: string, opts: ApiClientOptions & { method?: string; body?: unknown; public?: boolean }): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const token = opts.getAccessToken();
  if (!opts.public && token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${opts.baseUrl.replace(/\/$/, '')}${path}`, {
    method: opts.method ?? 'GET',
    headers,
    body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
  });
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (Array.isArray(data?.message)) message = data.message.join(', ');
      else if (typeof data?.message === 'string') message = data.message;
    } catch { /* keep default */ }
    throw new ApiClientError(res.status, message);
  }
  return (await res.json()) as T;
}
