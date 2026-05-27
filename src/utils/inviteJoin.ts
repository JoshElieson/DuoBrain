import { mockUsers } from '@/data/mockUsers';

/** Pick a distinct mock guest when the signed-in user is the invite host. */
export function resolveGuestUserId(hostUserId: string, currentUserId: string | undefined): string {
  if (currentUserId && currentUserId !== hostUserId) {
    return currentUserId;
  }

  const alternate = mockUsers.find((user) => user.id !== hostUserId);
  return alternate?.id ?? 'user-jordan-02';
}

export function playerRoleForSession(
  userId: string,
  playerAId: string,
): 'A' | 'B' {
  return playerAId === userId ? 'A' : 'B';
}
