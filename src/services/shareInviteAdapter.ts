import * as Clipboard from 'expo-clipboard';
import { Platform, Share } from 'react-native';

export interface ShareInviteInput {
  message: string;
  url: string;
}

export interface ShareInviteResult {
  /** True when the link was copied (web) instead of opening a native share sheet. */
  copied: boolean;
}

export async function copyInviteLink(url: string): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url);
      return;
    }
  }

  await Clipboard.setStringAsync(url);
}

export async function shareInvite({ message, url }: ShareInviteInput): Promise<ShareInviteResult> {
  if (Platform.OS === 'web') {
    await copyInviteLink(url);
    return { copied: true };
  }

  await Share.share({
    message: `${message}\n${url}`,
    url,
  });

  return { copied: false };
}
