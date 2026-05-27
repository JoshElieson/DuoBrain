/**
 * DuoBrain design tokens ? warm, calm daily puzzle UI (see architecture.md ?11).
 */

export const colors = {
  background: '#F7F4EF',
  backgroundSoft: '#F0EADF',
  surface: '#FFFFFF',
  surfaceMuted: '#EFE7DB',
  border: '#E0D5C4',
  text: '#1F1B16',
  textSecondary: '#5F564B',
  textMuted: '#8E8376',
  accent: '#2E7A5A',
  accentPressed: '#26664B',
  accentSoft: '#D8EEDF',
  secondaryAction: '#E7DED1',
  partnerBubble: '#EEE7DC',
  ownBubble: '#D8EEDF',
  danger: '#A03535',
  dangerSurface: '#FCECEC',
  warning: '#8A6D3B',
  commend: '#C99700',
  commendSurface: '#FFF6D6',
  // Backward-compatible aliases
  canvas: '#F7F4EF',
  accentMuted: '#D8EEDF',
  textSubtle: '#8E8376',
  successBg: '#E8F5E9',
  successBorder: '#A5D6A7',
  successText: '#1B5E20',
  errorBg: '#FFEBEE',
  errorBorder: '#FFCDD2',
  errorText: '#B71C1C',
  privateBand: '#2D2A32',
  privateOnBand: '#FAF7F2',
  chatPlaceholder: '#EDE8E0',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

// Backward-compatible aliases
export const space = spacing;

export const radii = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  full: 9999,
} as const;

export const shadows = {
  none: {
    shadowColor: '#000',
    shadowOpacity: 0,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 0 },
    elevation: 0,
  },
  sm: {
    shadowColor: '#2E241A',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  md: {
    shadowColor: '#2E241A',
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
} as const;

export const typography = {
  family: {
    regular: 'System',
    medium: 'System',
    bold: 'System',
  },
  size: {
    caption: 12,
    small: 13,
    label: 12,
    body: 16,
    subtitle: 18,
    title: 24,
    hero: 30,
  },
  lineHeight: {
    caption: 16,
    small: 18,
    body: 24,
    subtitle: 26,
    title: 32,
    hero: 38,
  },
  weight: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
  // Backward-compatible aliases
  title: 24,
  subtitle: 18,
  body: 16,
  small: 13,
  caption: 12,
  label: 12,
} as const;

// Backward-compatible aliases
export const type = typography.size;

// Backward-compatible alias used in older files
export const radius = radii;

export const hitMin = 44;
