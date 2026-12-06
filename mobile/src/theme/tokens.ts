export interface ThemeColors {
  background: string;
  surface: string;
  surfaceMuted: string;
  surfaceElevated: string;
  border: string;
  borderStrong: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryText: string;
  accent: string;
  accentSoft: string;
  success: string;
  successBg: string;
  successBorder: string;
  warning: string;
  warningBg: string;
  warningBorder: string;
  danger: string;
  dangerBg: string;
  dangerBorder: string;
  info: string;
  infoBg: string;
  infoBorder: string;
  skeleton: string;
  overlay: string;
}

export const lightColors: ThemeColors = {
  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceMuted: '#F1F5F9',
  surfaceElevated: '#FFFFFF',
  border: '#E2E8F0',
  borderStrong: '#CBD5E1',
  text: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#64748B',
  primary: '#0F172A',
  primaryText: '#FFFFFF',
  accent: '#4F46E5',
  accentSoft: '#EEF2FF',
  success: '#059669',
  successBg: '#ECFDF5',
  successBorder: '#A7F3D0',
  warning: '#D97706',
  warningBg: '#FFFBEB',
  warningBorder: '#FDE68A',
  danger: '#E11D48',
  dangerBg: '#FFF1F2',
  dangerBorder: '#FECDD3',
  info: '#0284C7',
  infoBg: '#F0F9FF',
  infoBorder: '#BAE6FD',
  skeleton: '#E2E8F0',
  overlay: 'rgba(15, 23, 42, 0.45)',
};

export const darkColors: ThemeColors = {
  background: '#09090B',
  surface: '#121216',
  surfaceMuted: '#1C1C22',
  surfaceElevated: '#18181D',
  border: '#27272A',
  borderStrong: '#3F3F46',
  text: '#FAFAFA',
  textSecondary: '#D4D4D8',
  textMuted: '#A1A1AA',
  primary: '#FAFAFA',
  primaryText: '#09090B',
  accent: '#818CF8',
  accentSoft: 'rgba(99, 102, 241, 0.16)',
  success: '#34D399',
  successBg: 'rgba(16, 185, 129, 0.14)',
  successBorder: 'rgba(16, 185, 129, 0.3)',
  warning: '#FBBF24',
  warningBg: 'rgba(245, 158, 11, 0.14)',
  warningBorder: 'rgba(245, 158, 11, 0.3)',
  danger: '#FB7185',
  dangerBg: 'rgba(244, 63, 94, 0.14)',
  dangerBorder: 'rgba(244, 63, 94, 0.3)',
  info: '#38BDF8',
  infoBg: 'rgba(14, 165, 233, 0.14)',
  infoBorder: 'rgba(14, 165, 233, 0.3)',
  skeleton: '#27272A',
  overlay: 'rgba(0, 0, 0, 0.65)',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  full: 9999,
} as const;
