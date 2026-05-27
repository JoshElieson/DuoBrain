import * as Linking from 'expo-linking';

export function buildInviteUrl(inviteId: string): string {
  return Linking.createURL(`/join/${inviteId}`);
}

export function buildInviteDeepLink(inviteId: string): string {
  return `duobrain://join?invite=${encodeURIComponent(inviteId)}`;
}

export function parseInviteIdFromUrl(url: string): string | null {
  if (!url) {
    return null;
  }

  try {
    const parsed = Linking.parse(url);
    const queryInvite = parsed.queryParams?.invite;
    if (typeof queryInvite === 'string' && queryInvite.length > 0) {
      return queryInvite;
    }

    const path = parsed.path ?? '';
    const pathMatch = path.match(/^\/?join\/([^/?#]+)\/?$/i);
    if (pathMatch?.[1]) {
      return decodeURIComponent(pathMatch[1]);
    }

    const segments = path.split('/').filter(Boolean);
    const joinIndex = segments.findIndex((segment) => segment.toLowerCase() === 'join');
    if (joinIndex >= 0 && segments[joinIndex + 1]) {
      return decodeURIComponent(segments[joinIndex + 1]);
    }
  } catch {
    return null;
  }

  return null;
}
