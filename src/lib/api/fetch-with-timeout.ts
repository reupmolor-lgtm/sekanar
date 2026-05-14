export interface SafeFetchOptions extends RequestInit {
  timeoutMs?: number;
}

export async function fetchWithTimeout(
  input: RequestInfo | URL,
  init?: SafeFetchOptions,
): Promise<Response> {
  const timeoutMs = init?.timeoutMs ?? 8000;
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(input, {
      ...init,
      signal: controller.signal,
      headers: {
        accept: "application/json",
        ...(init?.headers ?? {}),
      },
    });
    return res;
  } finally {
    clearTimeout(id);
  }
}

export async function safeJson<T>(
  input: RequestInfo | URL,
  init: SafeFetchOptions | undefined,
  fallback: T,
  label: string,
): Promise<{ data: T; ok: boolean; error?: string }> {
  try {
    const res = await fetchWithTimeout(input, init);
    if (!res.ok) {
      console.warn(`[${label}] non-ok response`, res.status);
      return { data: fallback, ok: false, error: `HTTP ${res.status}` };
    }
    const data = (await res.json()) as T;
    return { data, ok: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : "unknown error";
    console.warn(`[${label}] fetch failed`, message);
    return { data: fallback, ok: false, error: message };
  }
}
