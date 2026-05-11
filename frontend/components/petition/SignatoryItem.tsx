import { View, Text, StyleSheet } from 'react-native';
import { Signature } from '@/types';
import { Colors } from '@/constants/Colors';

interface SignatoryItemProps {
  signature: Signature;
}

/**
 * Élément signataire — utilisé dans liste_des_signataires
 * Design: avatar initiales (cercle) + nom + date + ville
 */
export function SignatoryItem({ signature }: SignatoryItemProps) {
  return (
    <View style={styles.container}>
      {/* TODO: Avatar cercle avec initiales */}
      {/* TODO: Nom + date + localisation */}
      {/* TODO: Commentaire optionnel */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outlineVariant,
    gap: 12,
  },
});
