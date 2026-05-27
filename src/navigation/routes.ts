export const APP_ROUTES = {  cover: '/cover',
  auth: '/auth',
  home: '/home',
  matchmaking: '/matchmaking',
  puzzleRoom: '/puzzle-room',
  results: '/results',
  profile: '/profile',
  brainBuddies: '/brain-buddies',
  safetyReport: '/safety-report',
} as const;

export function joinInviteRoute(inviteId: string): `/join/${string}` {
  return `/join/${inviteId}`;
}

export type AppRoute = (typeof APP_ROUTES)[keyof typeof APP_ROUTES];
