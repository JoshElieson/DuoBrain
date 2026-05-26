export const APP_ROUTES = {
  welcome: '/welcome',
  auth: '/auth',
  home: '/home',
  matchmaking: '/matchmaking',
  puzzleRoom: '/puzzle-room',
  results: '/results',
  profile: '/profile',
  brainBuddies: '/brain-buddies',
  safetyReport: '/safety-report',
} as const;

export type AppRoute = (typeof APP_ROUTES)[keyof typeof APP_ROUTES];
