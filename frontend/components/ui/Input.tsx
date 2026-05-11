import { TextInput, View, Text, StyleSheet, TextInputProps } from 'react-native';
import { Colors } from '@/constants/Colors';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
}

export function Input({ label, error, style, ...props }: InputProps) {
  return (
    <View style={styles.wrapper}>
      {label && <Text style={styles.label}>{label}</Text>}
      <TextInput
        style={[styles.input, error && styles.inputError, style]}
        placeholderTextColor={Colors.onSurfaceVariant}
        {...props}
      />
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: 6 },
  label: { color: Colors.onSurface, fontSize: 14, fontWeight: '600' },
  input: {
    height: 52,
    borderRadius: 12,
    paddingHorizontal: 16,
    backgroundColor: Colors.surfaceContainerHigh,
    color: Colors.onSurface,
    fontSize: 16,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
  },
  inputError: { borderColor: Colors.error },
  error: { color: Colors.error, fontSize: 12 },
});
