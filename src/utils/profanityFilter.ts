/**
 * Client-side placeholder only. Server must reject/filter per architecture §10.
 * Returns { ok, filteredText, blockedReason }.
 */

const PLACEHOLDER_BLOCKLIST = [
  'damn',
  'hell',
  'shit',
  'fuck',
  'asshole',
  'bastard',
] as const;

function normalizeWord(w: string): string {
  return w.toLowerCase().replace(/[^a-z']/g, '');
}

/**
 * Very naive whole-word style check for demo UX; not exhaustive.
 */
export function containsProfanity(text: string): boolean {
  const words = text.split(/\s+/).map(normalizeWord);
  for (const w of words) {
    const core = w.replace(/'+$/g, '');
    for (const bad of PLACEHOLDER_BLOCKLIST) {
      if (core.includes(bad)) return true;
    }
  }
  return false;
}

/**
 * Masks placeholder list substrings (case-insensitive) for a softer send.
 */
export function maskProfanity(text: string): string {
  let out = text;
  for (const bad of PLACEHOLDER_BLOCKLIST) {
    const re = new RegExp(bad, 'gi');
    out = out.replace(re, '***');
  }
  return out;
}

export type ProfanityCheckResult =
  | { ok: true; text: string }
  | { ok: false; reason: 'blocked' | 'masked'; text: string };

/**
 * @param mode — 'block' prevents send; 'mask' replaces known terms with ***.
 */
export function applyProfanityPolicy(
  text: string,
  mode: 'block' | 'mask' = 'mask'
): ProfanityCheckResult {
  const trimmed = text.trim();
  if (!trimmed) return { ok: true, text: '' };

  if (mode === 'block' && containsProfanity(trimmed)) {
    return { ok: false, reason: 'blocked', text: trimmed };
  }

  const masked = maskProfanity(trimmed);
  if (masked !== trimmed) {
    return { ok: true, text: masked };
  }
  return { ok: true, text: trimmed };
}
