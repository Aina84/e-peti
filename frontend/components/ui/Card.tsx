import { View, StyleSheet, ViewStyle } from 'react-native';
import { Colors } from '@/constants/Colors';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  variant?: 'dark' | 'light';
}

export function Card({ children, style, variant = 'dark' }: CardProps) {
  return (
    <View style={[styles.base, styles[variant], style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: 16, padding: 24, overflow: 'hidden' },
  dark: { backgroundColor: Colors.surfaceContainer },
  light: { backgroundColor: '#ffffff' },
});
