import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '@/constants/Colors';

/**
 * Écran Liste des Signataires
 * Design: Header "Signataires" + liste avec avatar + nom + date + localisation
 * Pagination: bouton "Voir plus de signataires" (expand_more)
 * Footer: Bouton "Signer la pétition" si non signé
 * Exemples affichés: Marc-Antoine Dupont | Sarah K. | Léa Bernard
 */
export default function SignatairesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <SafeAreaView style={styles.container}>
      {/* TODO: Header: bouton retour + titre "Signataires" + compteur total */}
      <FlatList
        data={[]}
        keyExtractor={(item: any) => item.id}
        renderItem={({ item }) => (
          <View>
            {/* TODO: SignatoryItem: avatar initiales + nom + date + ville */}
          </View>
        )}
        ListFooterComponent={() => (
          <View>
            {/* TODO: Bouton "Voir plus de signataires" */}
          </View>
        )}
      />
      {/* TODO: Bouton fixe "Signer la pétition" si pas encore signé */}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.surface },
});
