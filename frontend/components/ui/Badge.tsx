import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Colors } from '@/constants/Colors';

interface BadgeProps {
  label: string;
  variant?: 'trending' | 'category' | 'status';
  style?: ViewStyle;
}

/**
 * Badge pill — TRENDING (vert), catégorie (cyan), statut
 */
export function Badge({ label, variant = 'trending', style }: BadgeProps) {
  return (
    <View style={[styles.base, styles[variant], style]}>
      <Text style={[styles.text, styles[`${variant}Text` as keyof typeof styles]]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 9999, alignSelf: 'flex-start' },
  trending: { backgroundColor: Colors.tertiary },
  category: { backgroundColor: Colors.primaryContainer },
  status: { backgroundColor: Colors.surfaceContainerHigh },
  text: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5, textTransform: 'uppercase' },
  trendingText: { color: '#000000' },
  categoryText: { color: Colors.onPrimary },
  statusText: { color: Colors.onSurface },
});
