import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { router } from 'expo-router';
import { Petition } from '@/types';
import { Colors } from '@/constants/Colors';

interface PetitionCardProps {
  petition: Petition;
}

/**
 * Carte pétition — utilisée dans Home (trending) et Search
 * Design: fond blanc, titre SemiBold, badge TRENDING vert, bouton SIGNEZ rouge
 * Barre de progression cyan
 */
export function PetitionCard({ petition }: PetitionCardProps) {
  const progress = (petition.signatureCount / petition.signatureGoal) * 100;

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push(`/petition/${petition.id}`)}
      activeOpacity={0.9}
    >
      {/* TODO: Image de couverture */}
      {/* TODO: Badge TRENDING (vert néon) si isTrending */}
      {/* TODO: Titre */}
      {/* TODO: Auteur */}
      {/* TODO: Compteur + barre de progression cyan */}
      {/* TODO: Bouton SIGNEZ (rouge) */}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    overflow: 'hidden',
    marginHorizontal: 20,
    marginVertical: 8,
  },
});
