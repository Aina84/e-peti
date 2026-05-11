import { config as tamaguiConfig } from '@tamagui/config/v3'
import { createTamagui, createTokens } from 'tamagui'
import { Colors } from './constants/Colors'

/**
 * Custom tokens for Vocalize design system
 * Extends base Tamagui config with app-specific colors
 */
const tokens = createTokens({
  ...tamaguiConfig.tokens,
  color: {
    ...tamaguiConfig.tokens.color,
    // Vocalize color system
    primary: Colors.primary,
    primaryContainer: Colors.primaryContainer,
    onPrimary: Colors.onPrimary,
    onPrimaryContainer: Colors.onPrimaryContainer,

    secondary: Colors.secondary,
    secondaryContainer: Colors.secondaryContainer,
    onSecondary: Colors.onSecondary,
    onSecondaryContainer: Colors.onSecondaryContainer,

    tertiary: Colors.tertiary,
    onTertiary: Colors.onTertiary,
    tertiaryContainer: Colors.tertiaryContainer,
    onTertiaryContainer: Colors.onTertiaryContainer,

    surface: Colors.surface,
    surfaceContainer: Colors.surfaceContainer,
    surfaceContainerHigh: Colors.surfaceContainerHigh,
    surfaceContainerHighest: Colors.surfaceContainerHighest,
    surfaceContainerLow: Colors.surfaceContainerLow,
    surfaceContainerLowest: Colors.surfaceContainerLowest,
    onSurface: Colors.onSurface,
    onSurfaceVariant: Colors.onSurfaceVariant,

    outline: Colors.outline,
    outlineVariant: Colors.outlineVariant,

    errorDark: '#d4445f',
    errorLight: '#ffd8e0',
  },
})

export const config = createTamagui({
  ...tamaguiConfig,
  tokens,
})

export default config

export type Conf = typeof config

declare module '@tamagui/core' {
  interface TamaguiCustomConfig extends Conf { }
}