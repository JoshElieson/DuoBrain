import type { BrainBuddyRelationship } from '../types';
import { mockUsers } from './mockUsers';

const [amelia, jordan, sofia] = mockUsers;

export const mockBrainBuddies: BrainBuddyRelationship[] = [
  {
    id: 'buddy-amelia-jordan',
    userId: amelia.id,
    buddyUserId: jordan.id,
    createdAt: '2026-05-10T19:05:00.000Z',
    lastPlayedTogetherAt: '2026-05-24T18:12:00.000Z',
  },
  {
    id: 'buddy-amelia-sofia',
    userId: amelia.id,
    buddyUserId: sofia.id,
    createdAt: '2026-05-06T17:40:00.000Z',
    lastPlayedTogetherAt: '2026-05-21T20:30:00.000Z',
  },
];
