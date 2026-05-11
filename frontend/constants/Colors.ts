/**
 * Palette de couleurs IPETI — Système de design "Vocalize"
 * Basé sur le fichier DESIGN.md du projet
 */
export const Colors = {
  // Surfaces
  surface: '#10102e',
  surfaceDim: '#10102e',
  surfaceBright: '#363656',
  surfaceContainerLowest: '#0a0a28',
  surfaceContainerLow: '#181836',
  surfaceContainer: '#1c1c3b',
  surfaceContainerHigh: '#272746',
  surfaceContainerHighest: '#323251',
  surfaceVariant: '#323251',

  // On-surfaces
  onSurface: '#e2dfff',
  onSurfaceVariant: '#bbc9cc',
  inverseSurface: '#e2dfff',
  inverseOnSurface: '#2d2d4c',

  // Contours
  outline: '#869396',
  outlineVariant: '#3c494c',

  // Primaire — Cyan (actions principales, barre de progression)
  primary: '#44d8f1',
  onPrimary: '#00363e',
  primaryContainer: '#00bcd4',
  onPrimaryContainer: '#004650',
  inversePrimary: '#006876',
  primaryFixed: '#a1efff',
  primaryFixedDim: '#44d8f1',
  onPrimaryFixed: '#001f25',
  onPrimaryFixedVariant: '#004e59',
  surfaceTint: '#44d8f1',

  // Secondaire — Rouge (boutons d'action urgents, ENVOYER)
  secondary: '#ffb3ac',
  onSecondary: '#680008',
  secondaryContainer: '#a40213',
  onSecondaryContainer: '#ffaea6',
  secondaryFixed: '#ffdad6',
  secondaryFixedDim: '#ffb3ac',
  onSecondaryFixed: '#410003',
  onSecondaryFixedVariant: '#930010',

  // Tertiaire — Vert néon (indicateurs tendance, succès, métriques Live)
  tertiary: '#2ae500',
  onTertiary: '#053900',
  tertiaryContainer: '#23c600',
  onTertiaryContainer: '#084b00',
  tertiaryFixed: '#79ff5b',
  tertiaryFixedDim: '#2ae500',
  onTertiaryFixed: '#022100',
  onTertiaryFixedVariant: '#095300',

  // Erreurs
  error: '#ffb4ab',
  onError: '#690005',
  errorContainer: '#93000a',
  onErrorContainer: '#ffdad6',

  // Background
  background: '#10102e',
  onBackground: '#e2dfff',
} as const;
