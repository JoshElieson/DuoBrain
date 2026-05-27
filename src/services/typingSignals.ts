/** In-memory typing presence for a session (replace with realtime channel later). */

const TYPING_TTL_MS = 4000;

type TypingListener = (sessionId: string) => void;

const typingExpiryBySession = new Map<string, Map<string, number>>();
const listeners = new Set<TypingListener>();

function getSessionTyping(sessionId: string): Map<string, number> {
  let map = typingExpiryBySession.get(sessionId);
  if (!map) {
    map = new Map();
    typingExpiryBySession.set(sessionId, map);
  }
  return map;
}

function pruneExpired(sessionId: string): void {
  const map = typingExpiryBySession.get(sessionId);
  if (!map) return;
  const now = Date.now();
  for (const [userId, expiresAt] of map) {
    if (expiresAt <= now) {
      map.delete(userId);
    }
  }
}

function emit(sessionId: string): void {
  listeners.forEach((listener) => listener(sessionId));
}

export function setUserTyping(sessionId: string, userId: string, isTyping: boolean): void {
  const map = getSessionTyping(sessionId);
  if (isTyping) {
    map.set(userId, Date.now() + TYPING_TTL_MS);
  } else {
    map.delete(userId);
  }
  emit(sessionId);
}

export function isUserTyping(sessionId: string, userId: string): boolean {
  pruneExpired(sessionId);
  const expiresAt = getSessionTyping(sessionId).get(userId);
  return expiresAt != null && expiresAt > Date.now();
}

export function isPartnerTyping(
  sessionId: string,
  currentUserId: string,
  partnerId: string | null,
): boolean {
  if (!partnerId) return false;
  return isUserTyping(sessionId, partnerId);
}

export function subscribeTyping(listener: TypingListener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function refreshTypingExpiry(sessionId: string, userId: string): void {
  const map = getSessionTyping(sessionId);
  if (map.has(userId)) {
    map.set(userId, Date.now() + TYPING_TTL_MS);
    emit(sessionId);
  }
}
