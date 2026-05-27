import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import { useCallback, useEffect } from 'react';

import { parseInviteIdFromUrl } from '@/utils/inviteLinks';

export function useInviteDeepLink(): void {
  const router = useRouter();

  const handleUrl = useCallback(
    (url: string | null) => {
      if (!url) {
        return;
      }

      const inviteId = parseInviteIdFromUrl(url);
      if (!inviteId) {
        return;
      }

      router.push({
        pathname: '/join/[inviteId]',
        params: { inviteId },
      });
    },
    [router],
  );

  useEffect(() => {
    void Linking.getInitialURL().then(handleUrl);

    const subscription = Linking.addEventListener('url', ({ url }) => {
      handleUrl(url);
    });

    return () => subscription.remove();
  }, [handleUrl]);
}
