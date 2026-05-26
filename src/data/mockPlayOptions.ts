import type { PlayOption } from '../types/dailyDuo';

export const mockPlayOptions: PlayOption[] = [
  {
    mode: 'random',
    title: 'Match with random partner',
    subtitle: 'Jump into today’s queue and pair with someone online now.',
  },
  {
    mode: 'friend',
    title: 'Invite a friend',
    subtitle: 'Share a quick invite and solve today’s puzzle together.',
  },
  {
    mode: 'buddy',
    title: 'Play with a brain buddy',
    subtitle: 'Reconnect with a previous partner you already trust.',
  },
  {
    mode: 'bot',
    title: 'Use bot fallback',
    subtitle: 'Start instantly with Duo Helper when humans are unavailable.',
  },
];
