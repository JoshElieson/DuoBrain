import type { PuzzleSession } from '@/types/puzzle';

/**
 * In-memory invite registry for local development.
 * Replace with a backend so invites and sessions sync across devices.
 */

export type InviteStatus = 'pending' | 'joined' | 'cancelled' | 'expired';
export interface PuzzleInvite {
  inviteId: string;
  hostUserId: string;
  dailyPuzzleId: string;
  sessionId: string;
  status: InviteStatus;
  guestUserId: string | null;
  createdAt: string;
}

export interface JoinInviteResult {
  invite: PuzzleInvite;
  session: PuzzleSession;
  role: 'host' | 'guest';
}

const invites = new Map<string, PuzzleInvite>();
const hostPendingInvite = new Map<string, string>();
const inviteListeners = new Map<string, Set<(invite: PuzzleInvite) => void>>();

function notifyInviteListeners(invite: PuzzleInvite) {
  const listeners = inviteListeners.get(invite.inviteId);
  if (!listeners) {
    return;
  }
  listeners.forEach((listener) => listener({ ...invite }));
}

let inviteCounter = 0;
let sessionCounter = 0;

function nextInviteId(): string {
  inviteCounter += 1;
  return `invite-${inviteCounter.toString().padStart(4, '0')}`;
}

function nextSessionId(): string {
  sessionCounter += 1;
  return `invite-session-${sessionCounter.toString().padStart(4, '0')}`;
}

function buildWaitingSession(hostUserId: string, dailyPuzzleId: string): PuzzleSession {
  return {
    id: nextSessionId(),
    dailyPuzzleId,
    playerAId: hostUserId,
    playerBId: '',
    status: 'waiting',
    startedAt: new Date().toISOString(),
    completedAt: null,
    submittedAnswer: null,
    isCorrect: null,
  };
}

export const inviteService = {
  async createInvite(hostUserId: string, dailyPuzzleId: string): Promise<PuzzleInvite> {
    const existingId = hostPendingInvite.get(hostUserId);
    if (existingId) {
      const existing = invites.get(existingId);
      if (existing && existing.status === 'pending') {
        return existing;
      }
    }

    const session = buildWaitingSession(hostUserId, dailyPuzzleId);
    const invite: PuzzleInvite = {
      inviteId: nextInviteId(),
      hostUserId,
      dailyPuzzleId,
      sessionId: session.id,
      status: 'pending',
      guestUserId: null,
      createdAt: new Date().toISOString(),
    };

    invites.set(invite.inviteId, invite);
    hostPendingInvite.set(hostUserId, invite.inviteId);
    return invite;
  },

  getPendingInviteForHost(hostUserId: string): PuzzleInvite | null {
    const inviteId = hostPendingInvite.get(hostUserId);
    if (!inviteId) {
      return null;
    }
    const invite = invites.get(inviteId);
    if (!invite || invite.status !== 'pending') {
      return null;
    }
    return invite;
  },

  async getInvite(inviteId: string): Promise<PuzzleInvite | null> {
    return invites.get(inviteId) ?? null;
  },

  async cancelInvite(inviteId: string): Promise<void> {
    const invite = invites.get(inviteId);
    if (!invite) {
      return;
    }
    invite.status = 'cancelled';
    if (hostPendingInvite.get(invite.hostUserId) === inviteId) {
      hostPendingInvite.delete(invite.hostUserId);
    }
  },

  async cancelPendingForHost(hostUserId: string): Promise<void> {
    const invite = this.getPendingInviteForHost(hostUserId);
    if (invite) {
      await this.cancelInvite(invite.inviteId);
    }
  },

  async joinInvite(inviteId: string, guestUserId: string): Promise<JoinInviteResult> {
    const invite = invites.get(inviteId);
    if (!invite) {
      throw new Error('Invite not found');
    }
    if (invite.status === 'cancelled' || invite.status === 'expired') {
      throw new Error('Invite is no longer valid');
    }
    if (invite.hostUserId === guestUserId) {
      throw new Error('Cannot join your own invite');
    }

    const session: PuzzleSession = {
      id: invite.sessionId,
      dailyPuzzleId: invite.dailyPuzzleId,
      playerAId: invite.hostUserId,
      playerBId: guestUserId,
      status: 'active',
      startedAt: new Date().toISOString(),
      completedAt: null,
      submittedAnswer: null,
      isCorrect: null,
    };

    invite.status = 'joined';
    invite.guestUserId = guestUserId;
    hostPendingInvite.delete(invite.hostUserId);
    notifyInviteListeners(invite);

    return { invite, session, role: 'guest' };
  },

  subscribeToInvite(inviteId: string, listener: (invite: PuzzleInvite) => void): () => void {
    const listeners = inviteListeners.get(inviteId) ?? new Set<(invite: PuzzleInvite) => void>();
    listeners.add(listener);
    inviteListeners.set(inviteId, listeners);

    const current = invites.get(inviteId);
    if (current) {
      listener({ ...current });
    }

    return () => {
      const set = inviteListeners.get(inviteId);
      if (!set) {
        return;
      }
      set.delete(listener);
      if (set.size === 0) {
        inviteListeners.delete(inviteId);
      }
    };
  },

  getSessionForInvite(invite: PuzzleInvite): PuzzleSession {
    return {
      id: invite.sessionId,
      dailyPuzzleId: invite.dailyPuzzleId,
      playerAId: invite.hostUserId,
      playerBId: invite.guestUserId ?? '',
      status: invite.status === 'joined' ? 'active' : 'waiting',
      startedAt: invite.createdAt,
      completedAt: null,
      submittedAnswer: null,
      isCorrect: null,
    };
  },
};
