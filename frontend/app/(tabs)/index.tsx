import { Colors } from '@/constants/Colors';
import { useAuthContext } from '@/lib/context/AuthContext';
import { petitionService } from '@/lib/services/petitionService';
import { Petition } from '@/types';
import { Rocket, TrendingUp } from '@tamagui/lucide-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState, useCallback } from 'react';
import { SafeAreaView, RefreshControl } from 'react-native';
import {
    Button,
    Card,
    Image,
    ScrollView,
    Spinner,
    Text,
    XStack,
    YStack
} from 'tamagui';

/**
 * Home Screen - Tendances Globales & Locales
 */
export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuthContext();
  const [trendingPetitions, setTrendingPetitions] = useState<Petition[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadTrendingPetitions();
  }, []);

  const loadTrendingPetitions = async () => {
    try {
      setLoading(true);
      const petitions = await petitionService.trending();
      setTrendingPetitions(petitions);
    } catch (err) {
      console.error('Error loading trending petitions:', err);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadTrendingPetitions();
    setRefreshing(false);
  }, []);

  const handlePetitionPress = (id: string) => {
    router.push(`/petition/${id}`);
  };

  const handleCreatePress = () => {
    router.push('/(tabs)/create');
  };

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: Colors.surface }}>
      <ScrollView 
        backgroundColor="$surface" 
        flex={1}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <YStack padding="$4" gap="$6">
          {/* Header */}
          <YStack gap="$2">
            <Text fontSize={28} fontWeight="700" color="$onSurface">
              Bienvenue, {user?.username || 'ami'}! 👋
            </Text>
            <Text fontSize={14} color="$onSurfaceVariant">
              Découvrez les pétitions en tendance et le changement qui se crée
            </Text>
          </YStack>

          {/* Quick Stats */}
          <XStack gap="$3">
            <Card flex={1} padding="$3" backgroundColor="$surfaceContainer">
              <YStack alignItems="center" gap="$1">
                <Text fontSize={20} fontWeight="700" color="$primary">
                  {user?.petitionsCreated || 0}
                </Text>
                <Text fontSize={11} color="$onSurfaceVariant" textAlign="center">
                  Pétitions créées
                </Text>
              </YStack>
            </Card>
            <Card flex={1} padding="$3" backgroundColor="$surfaceContainer">
              <YStack alignItems="center" gap="$1">
                <Text fontSize={20} fontWeight="700" color={Colors.tertiary}>
                  {user?.petitionsSigned || 0}
                </Text>
                <Text fontSize={11} color="$onSurfaceVariant" textAlign="center">
                  Pétitions signées
                </Text>
              </YStack>
            </Card>
          </XStack>

          {/* Trending Section */}
          <YStack gap="$3">
            <XStack alignItems="center" gap="$2">
              <TrendingUp size={20} color={Colors.primary} />
              <Text fontSize={18} fontWeight="700" color="$onSurface">
                En tendance maintenant
              </Text>
            </XStack>

            {loading ? (
              <YStack alignItems="center" padding="$8">
                <Spinner color="$primary" />
              </YStack>
            ) : trendingPetitions.length === 0 ? (
              <Card padding="$4" backgroundColor="$surfaceContainer">
                <Text color="$onSurfaceVariant" textAlign="center">
                  Aucune pétition en tendance pour le moment
                </Text>
              </Card>
            ) : (
              <YStack gap="$3">
                {trendingPetitions.map((petition) => (
                  <PetitionCardPreview
                    key={petition.id}
                    petition={petition}
                    onPress={() => handlePetitionPress(petition.id)}
                  />
                ))}
              </YStack>
            )}
          </YStack>

          {/* CTA Button */}
          <Button
            onPress={handleCreatePress}
            height={56}
            borderRadius={12}
            backgroundColor="$primary"
            pressStyle={{ opacity: 0.8 }}
            gap="$2"
          >
            <Rocket size={20} color="$onPrimary" />
            <Text color="$onPrimary" fontWeight="700" fontSize={16}>
              Créer une pétition
            </Text>
          </Button>

          {/* View All Button */}
          <Button
            onPress={() => router.push('/(tabs)/search')}
            variant="outlined"
            height={48}
            borderRadius={8}
            borderColor="$outline"
            borderWidth={1}
            backgroundColor="$surface"
          >
            <Text color="$primary" fontWeight="600">
              Voir toutes les pétitions
            </Text>
          </Button>
        </YStack>
      </ScrollView>
    </SafeAreaView>
  );
}

/**
 * Petition Card Preview Component
 */
function PetitionCardPreview({
  petition,
  onPress,
}: {
  petition: Petition;
  onPress: () => void;
}) {
  const progressPercent = Math.min(
    100,
    (petition.signatureCount / petition.signatureGoal) * 100
  );

  return (
    <Card
      onPress={onPress}
      padding="$3"
      backgroundColor="$surfaceContainer"
      borderRadius={12}
      cursor="pointer"
      pressStyle={{ opacity: 0.8 }}
      gap="$3"
    >
      {/* Cover Image */}
      {petition.coverImage && (
        <Image
          source={{ uri: petition.coverImage }}
          width="100%"
          height={160}
          borderRadius={8}
        />
      )}

      {/* Content */}
      <YStack gap="$2">
        <XStack justifyContent="space-between" alignItems="flex-start">
          <YStack flex={1}>
            <Text fontSize={14} fontWeight="700" color="$onSurface" numberOfLines={2}>
              {petition.title}
            </Text>
            <Text fontSize={12} color="$onSurfaceVariant">
              par {petition.author.fullName}
            </Text>
          </YStack>
          {petition.isTrending && (
            <TrendingUp size={16} color={Colors.tertiary} style={{ marginLeft: 8 }} />
          )}
        </XStack>

        {/* Progress Bar */}
        <YStack gap="$1">
          <XStack justifyContent="space-between">
            <Text fontSize={11} color="$onSurfaceVariant" fontWeight="500">
              {petition.signatureCount.toLocaleString()} / {petition.signatureGoal.toLocaleString()}
            </Text>
            <Text fontSize={11} color="$primary" fontWeight="600">
              {Math.round(progressPercent)}%
            </Text>
          </XStack>
          <YStack
            height={6}
            backgroundColor="$surfaceContainerLow"
            borderRadius={3}
            overflow="hidden"
          >
            <YStack
              height="100%"
              width={`${progressPercent}%`}
              backgroundColor="$primary"
            />
          </YStack>
        </YStack>

        {/* Sign Button */}
        <Button
          onPress={onPress}
          height={40}
          borderRadius={8}
          backgroundColor={Colors.secondary}
          pressStyle={{ opacity: 0.8 }}
        >
          <Text color="white" fontWeight="700" fontSize={14}>
            Signer
          </Text>
        </Button>
      </YStack>
    </Card>
  );
}

