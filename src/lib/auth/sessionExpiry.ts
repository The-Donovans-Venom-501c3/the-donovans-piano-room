export interface SessionInfo {
  expiresAt: number;
  serverTime: number;
  warningSeconds?: number;
}

interface ActiveSession {
  expiresAtClient: number;
  warningMs: number;
}

interface SessionExpiryState {
  session: ActiveSession | null;
  ended: boolean;
}

const DEFAULT_WARNING_SECONDS = 120;

let state: SessionExpiryState = { session: null, ended: false };
const listeners = new Set<() => void>();

const update = (next: SessionExpiryState) => {
  state = next;
  listeners.forEach((listener) => listener());
};

const isSessionInfo = (value: unknown): value is SessionInfo => {
  if (!value || typeof value !== "object") return false;
  const info = value as Partial<SessionInfo>;
  return typeof info.expiresAt === "number" && typeof info.serverTime === "number";
};

export function setSessionExpiryFromResponse(data: unknown) {
  if (!isSessionInfo(data)) return;
  // The server deadline is converted to local clock time so a skewed client clock does not shift the warning.
  const clockOffset = data.serverTime - Date.now();
  update({
    session: {
      expiresAtClient: data.expiresAt - clockOffset,
      warningMs: (data.warningSeconds ?? DEFAULT_WARNING_SECONDS) * 1000,
    },
    ended: false,
  });
}

export function clearSessionExpiry() {
  update({ session: null, ended: false });
}

export function markSessionEnded() {
  if (!state.session) return;
  update({ session: null, ended: true });
}

export function subscribeSessionExpiry(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getSessionExpiry(): SessionExpiryState {
  return state;
}
