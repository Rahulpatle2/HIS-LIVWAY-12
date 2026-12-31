import { Platform } from 'react-native';

export const colors = {
  success: '#15803D',
  onSuccess: '#FFFFFF',
  successContainer: '#DCFCE7',
  onSuccessContainer: '#14532D',

  warning: '#B45309',
  onWarning: '#FFFFFF',
  warningContainer: '#FEF3C7',
  onWarningContainer: '#78350F',

  primary: '#00652C',
  onPrimary: '#FFFFFF',
  primaryContainer: '#15803D',
  onPrimaryContainer: '#D3FFD5',

  secondary: '#436648',
  onSecondary: '#FFFFFF',
  secondaryContainer: '#C4EDC6',
  onSecondaryContainer: '#14371D',

  error: '#BA1A1A',
  onError: '#FFFFFF',
  errorContainer: '#FFDAD6',
  onErrorContainer: '#93000A',

  background: '#F6FBF2',
  surface: '#F6FBF2',
  surfaceLowest: '#FFFFFF',
  surfaceLow: '#F0F5EC',
  surfaceContainer: '#EAEFE6',
  surfaceHigh: '#E4EAE1',
  onSurface: '#181D17',
  onSurfaceVariant: '#3F493F',
  outline: '#6F7A6E',
  outlineVariant: '#BECABC',
} as const;

export const radii = {
  sm: 6,
  default: 8,
  md: 12,
  lg: 16,
  full: 9999,
} as const;

export const fonts = {
  mono: Platform.select({
    ios: 'Menlo',
    android: 'monospace',
    default: 'monospace',
  }),
};

export const shadowCard = {
  shadowColor: '#14371D',
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.06,
  shadowRadius: 3,
  elevation: 2,
};
