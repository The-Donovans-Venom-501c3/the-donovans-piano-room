import {
  markSessionEnded,
  setSessionExpiryFromResponse,
} from "@/lib/auth/sessionExpiry";

/* export const apiBase =
  process.env.NEXT_PUBLIC_BACKEND_URL ?? "/api";

const GET_CACHE_TTL_MS = 20_000;
const responseCache = new Map<string, { expiresAt: number; value: unknown }>();

export function clearApiCache() {
  responseCache.clear();
}

export class ApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const method = (init.method ?? "GET").toUpperCase();
  const cacheKey = `${apiBase}${path}`;
  if (method === "GET") {
    const cached = responseCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) return cached.value as T;
    if (cached) responseCache.delete(cacheKey);
  } else if (path.startsWith("/calendar/events") || path.startsWith("/calendar/reminders")  || path.startsWith("/coupons")) {
    for (const key of responseCache.keys()) {
      if (key.includes("/calendar/events") || key.includes("/calendar/reminders") || key.includes("/coupons")) responseCache.delete(key);
    }
  }

  let response: Response;
  try {
    response = await fetch(`${apiBase}${path}`, {
      ...init,
      credentials: "include",
      headers: {
        ...(init.body ? { "Content-Type": "application/json" } : {}),
        ...init.headers,
      },
    });
  } catch {
    throw new ApiError(`Can't reach the backend at ${apiBase}. Start the local backend and try again.`, 0);
  }

  const text = await response.text();
  const payload = text ? (JSON.parse(text) as unknown) : undefined;
  if (!response.ok) {
    const message =
      payload && typeof payload === "object" && "message" in payload
        ? String((payload as { message: unknown }).message)
        : `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status);
  }
  if (method === "GET") {
    responseCache.set(cacheKey, { expiresAt: Date.now() + GET_CACHE_TTL_MS, value: payload });
  }
  return payload as T;
}
 */

export const apiBase = process.env.NEXT_PUBLIC_BACKEND_URL ?? "/api";

const GET_CACHE_TTL_MS = 20_000;

// Session requests are serialized and de-duplicated so a heartbeat, a refresh
// triggered by an expired access token, and a refresh triggered by navigation
// cannot race each other and rotate the refresh token more than once.
const SESSION_ENDPOINTS = {
  refresh: "/api/auth/refresh",
  heartbeat: "/api/auth/heartbeat",
} as const;

type SessionRequestKind = keyof typeof SESSION_ENDPOINTS;

export interface SessionResponse<T = any> {
  data: T | null;
  ok: boolean;
  status: number;
  error?: string;
}

let sessionRequestTail: Promise<unknown> = Promise.resolve();
const inFlightSessionRequests = new Map<
  SessionRequestKind,
  Promise<SessionResponse>
>();

const requestSessionEndpoint = async (
  kind: SessionRequestKind,
): Promise<SessionResponse> => {
  try {
    const response = await fetch(SESSION_ENDPOINTS[kind], {
      method: "POST",
      credentials: "include",
    });
    const data = await response.json().catch(() => null);
    if (response.ok) setSessionExpiryFromResponse(data);
    if (response.status === 401) markSessionEnded();
    return { data, ok: response.ok, status: response.status };
  } catch (error) {
    return {
      data: null,
      ok: false,
      status: 0,
      error: error instanceof Error ? error.message : String(error),
    };
  }
};

const queueSessionRequest = (kind: SessionRequestKind): Promise<SessionResponse> => {
  const existing = inFlightSessionRequests.get(kind);
  if (existing) return existing;

  const queued = sessionRequestTail.then(
    () => requestSessionEndpoint(kind),
    () => requestSessionEndpoint(kind),
  );
  const tracked = queued.finally(() => {
    inFlightSessionRequests.delete(kind);
  });

  inFlightSessionRequests.set(kind, tracked);
  sessionRequestTail = tracked.catch(() => undefined);
  return tracked;
};

export const refreshSession = (): Promise<SessionResponse> =>
  queueSessionRequest("refresh");

export const heartbeatSession = (): Promise<SessionResponse> =>
  queueSessionRequest("heartbeat");

const AUTH_PATHS_WITHOUT_REFRESH = new Set([
  "/auth/refresh",
  "/auth/login",
  "/auth/signup",
  "/auth/verify",
  "/auth/refresh-otp",
  "/auth/complete-signup",
]);

const shouldRetryWithRefresh = (path: string): boolean => {
  const normalized = path.startsWith("/api/") ? path.slice(4) : path;
  const pathname = normalized.split("?")[0];
  return !AUTH_PATHS_WITHOUT_REFRESH.has(pathname);
};

// 1. EXTEND THE CACHE VALUE INTERFACE
// We now store an array of string tags alongside the data.
const responseCache = new Map<
  string,
  { expiresAt: number; value: unknown; tags: string[] }
>();

// 2. DEFINE THE EXTENDED OPTIONS INTERFACE
// This allows callers to pass tags to GET requests and tags to invalidate on mutations.
export interface ExtendedRequestInit extends RequestInit {
  tags?: string[]; // Applied to GET requests to categorize the data
  invalidateTags?: string[]; // Applied to mutations (POST, PUT, DELETE) to bust the cache
}

export function clearApiCache() {
  responseCache.clear();
}

export interface ApiErrorDetail {
  field: string;
  code: string;
  message: string;
}

export interface ApiErrorMetadata {
  details?: ApiErrorDetail[];
  requestId?: string;
  currentAttempt?: unknown;
  payload?: unknown;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string,
    public readonly metadata: ApiErrorMetadata = {},
  ) {
    super(message);
    this.name = "ApiError";
  }

  get details(): ApiErrorDetail[] {
    return this.metadata.details ?? [];
  }

  get requestId(): string | undefined {
    return this.metadata.requestId;
  }

  get currentAttempt(): unknown {
    return this.metadata.currentAttempt;
  }

  get payload(): unknown {
    return this.metadata.payload;
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const readErrorDetails = (payload: Record<string, unknown>): ApiErrorDetail[] => {
  if (!Array.isArray(payload.details)) return [];

  return payload.details.filter(
    (detail): detail is ApiErrorDetail =>
      isRecord(detail) &&
      typeof detail.field === "string" &&
      typeof detail.code === "string" &&
      typeof detail.message === "string",
  );
};

export async function apiRequest<T>(
  path: string,
  init: ExtendedRequestInit = {}, // Uses the new ExtendedRequestInit type
): Promise<T> {
  const method = (init.method ?? "GET").toUpperCase();
  const cacheKey = `${apiBase}${path}`;
  const useCache =
    method === "GET" && init.cache !== "no-store" && init.cache !== "reload";

  // --- CACHE READ LAYER ---
  if (useCache) {
    const cached = responseCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) return cached.value as T;
    if (cached) responseCache.delete(cacheKey);
  }

  // --- CACHE INVALIDATION LAYER ---
  // Replaces the hardcoded endpoints with dynamic tag checking
  else if (init.invalidateTags && init.invalidateTags.length > 0) {
    for (const [key, cachedItem] of responseCache.entries()) {
      // Check if the cached item has any tag that matches the invalidation list
      const shouldInvalidate = cachedItem.tags.some((tag) =>
        init.invalidateTags!.includes(tag),
      );

      if (shouldInvalidate) {
        responseCache.delete(key);
      }
    }
  }

  // --- NETWORK REQUEST LAYER ---
  const sendRequest = async (): Promise<{
    response: Response;
    payload: unknown;
  }> => {
    let response: Response;
    try {
      // Strip our custom properties out before passing to native fetch
      const { tags, invalidateTags, ...nativeInit } = init;

      response = await fetch(`${apiBase}${path}`, {
        ...nativeInit,
        credentials: "include",
        headers: {
          ...(init.body ? { "Content-Type": "application/json" } : {}),
          ...init.headers,
        },
      });
    } catch {
      throw new ApiError(
        `Can't reach the backend at ${apiBase}. Start the local backend and try again.`,
        0,
      );
    }

    const text = await response.text();
    let payload: unknown;
    try {
      payload = text.trim() ? (JSON.parse(text) as unknown) : undefined;
    } catch {
      // Proxies and missing routes may return HTML or plain text, not JSON.
      throw new ApiError(
        response.ok
          ? `The backend returned invalid JSON for ${path}.`
          : `Request to ${path} failed with status ${response.status}${response.statusText ? ` (${response.statusText})` : ""}.`,
        response.status,
      );
    }

    return { response, payload };
  };

  let { response, payload } = await sendRequest();

  // An expired access token should transparently refresh once and retry. All
  // callers share the same in-flight refresh so concurrent 401s do not rotate
  // the refresh token multiple times.
  if (response.status === 401 && shouldRetryWithRefresh(path)) {
    const refreshResult = await refreshSession();
    if (refreshResult.ok) {
      ({ response, payload } = await sendRequest());
    }
  }

  if (!response.ok) {
    const errorPayload = isRecord(payload) ? payload : undefined;
    const message =
      errorPayload && "message" in errorPayload
        ? String(errorPayload.message)
        : `Request to ${path} failed with status ${response.status}`;
    const code =
      errorPayload && typeof errorPayload.code === "string"
        ? errorPayload.code
        : undefined;
    throw new ApiError(message, response.status, code, {
      details: errorPayload ? readErrorDetails(errorPayload) : [],
      requestId:
        errorPayload && typeof errorPayload.requestId === "string"
          ? errorPayload.requestId
          : undefined,
      currentAttempt: errorPayload?.currentAttempt,
      payload,
    });
  }

  // --- CACHE WRITE LAYER ---
  if (useCache) {
    responseCache.set(cacheKey, {
      expiresAt: Date.now() + GET_CACHE_TTL_MS,
      value: payload,
      tags: init.tags ?? [], // 3. TAGS ARE SAVED HERE WITH THE CACHE ENTRY
    });
  }

  return payload as T;
}
