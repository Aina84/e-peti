import { TouchableOpacity, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { Colors } from '@/constants/Colors';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'danger' | 'outline';
  disabled?: boolean;
  style?: ViewStyle;
}

/**
 * Bouton IPETI
 * primary -> cyan (#44d8f1)
 * danger  -> rouge (#a40213) pour ENVOYER/SIGNER
 * outline -> bordure outline sur fond transparent
 */
export function Button({ label, onPress, variant = 'primary', disabled, style }: ButtonProps) {
  return (
    <TouchableOpacity
      style={[styles.base, styles[variant], disabled && styles.disabled, style]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.8}
    >
      <Text style={[styles.label, styles[`${variant}Label` as keyof typeof styles]]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 52,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  primary: { backgroundColor: Colors.primaryContainer },
  danger: { backgroundColor: Colors.secondaryContainer },
  outline: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: Colors.primary },
  disabled: { opacity: 0.4 },
  label: { fontSize: 14, fontWeight: '700', letterSpacing: 0.7, textTransform: 'uppercase' },
  primaryLabel: { color: Colors.onPrimary },
  dangerLabel: { color: Colors.onSecondaryContainer },
  outlineLabel: { color: Colors.primary },
});
