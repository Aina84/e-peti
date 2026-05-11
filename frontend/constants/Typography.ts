import { TextStyle } from 'react-native';

/**
 * Système typographique IPETI — Police Inter
 * Basé sur le fichier DESIGN.md du projet
 */
export const Typography: Record<string, TextStyle> = {
  h1: {
    fontFamily: 'Inter-Bold',
    fontSize: 32,
    fontWeight: '700',
    lineHeight: 38,
    letterSpacing: -0.64,
  },
  h2: {
    fontFamily: 'Inter-Bold',
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 31,
    letterSpacing: -0.24,
  },
  h3: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 20,
    fontWeight: '600',
    lineHeight: 28,
  },
  bodyLg: {
    fontFamily: 'Inter-Regular',
    fontSize: 18,
    fontWeight: '400',
    lineHeight: 29,
  },
  bodyMd: {
    fontFamily: 'Inter-Regular',
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 26,
  },
  labelCaps: {
    fontFamily: 'Inter-Bold',
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 14,
    letterSpacing: 0.7,
    textTransform: 'uppercase',
  },
  statLg: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 14,
    fontWeight: '800',
    lineHeight: 14,
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  marginMobile: 20,
  gutter: 12,
} as const;

export const Radius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  xxl: 24,
  full: 9999,
} as const;
