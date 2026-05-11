import { Colors } from '@/constants/Colors';
import { useAuthContext } from '@/lib/context/AuthContext';
import { petitionService } from '@/lib/services/petitionService';
import { Petition } from '@/types';
import { FileText, Heart, LogOut } from '@tamagui/lucide-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
    Avatar,
    Button,
    Card,
    ScrollView,
    Spinner,
    Text,
    XStack,
    YStack
} from 'tamagui';

/**
 * Profile Screen - User profile and petition history
 */
export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuthContext();
  const [myPetitions, setMyPetitions] = useState<Petition[]>([]);
  const [signedPetitions, setSignedPetitions] = useState<Petition[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'created' | 'signed'>('created');

  useEffect(() => {
    if (user?.id) {
      loadPetitions();
    }
  }, [user?.id]);

  const loadPetitions = async () => {
    if (!user?.id) return;
    try {
      setLoading(true);
      const created = await petitionService.getMyPetitions(user.id);
      const signed = await petitionService.getSignedPetitions(user.id);
      setMyPetitions(created);
      setSignedPetitions(signed);
    } catch (err) {
      console.error('Error loading petitions:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/welcome');
  };

  if (!user) {
    return null;
  }

  const displayPetitions = activeTab === 'created' ? myPetitions : signedPetitions;

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: Colors.surface }}>
      <ScrollView backgroundColor="$surface" flex={1}>
        <YStack padding="$4" gap="$4">
          {/* User Header */}
          <Card padding="$4" backgroundColor="$surfaceContainer" borderRadius={12}>
            <YStack gap="$3">
              {/* Avatar & Name */}
              <XStack gap="$3" alignItems="center">
                <Avatar
                  circular
                  size="$6"
                >
                  <Avatar.Fallback backgroundColor="$primary">
                    <Text color="white" fontSize={24}>{user.username.charAt(0).toUpperCase()}</Text>
                  </Avatar.Fallback>
                </Avatar>
                <YStack flex={1}>
                  <Text fontSize={18} fontWeight="700" color="$onSurface">
                    {user.username}
                  </Text>
                  <Text fontSize={12} color="$onSurfaceVariant">
                    Membre e-Peti
                  </Text>
                </YStack>
              </XStack>

              {user.bio && (
                <Text fontSize={12} color="$onSurfaceVariant" lineHeight="$1">
                  {user.bio}
                </Text>
              )}

              {/* Stats */}
              <XStack gap="$2" marginTop="$2">
                <Card flex={1} padding="$2" backgroundColor="$surfaceContainerLow" borderRadius={8}>
                  <YStack alignItems="center">
                    <Text fontSize={16} fontWeight="700" color="$primary">
                      {user.petitionsCreated}
                    </Text>
                    <Text fontSize={10} color="$onSurfaceVariant">
                      Créées
                    </Text>
                  </YStack>
                </Card>
                <Card flex={1} padding="$2" backgroundColor="$surfaceContainerLow" borderRadius={8}>
                  <YStack alignItems="center">
                    <Text fontSize={16} fontWeight="700" color={Colors.tertiary}>
                      {user.petitionsSigned}
                    </Text>
                    <Text fontSize={10} color="$onSurfaceVariant">
                      Signées
                    </Text>
                  </YStack>
                </Card>
              </XStack>
            </YStack>
          </Card>

          {/* Tabs */}
          <XStack gap="$2" borderBottomWidth={1} borderBottomColor="$outline">
            <Button
              flex={1}
              onPress={() => setActiveTab('created')}
              paddingBottom="$3"
              borderBottomWidth={activeTab === 'created' ? 2 : 0}
              borderBottomColor="$primary"
              backgroundColor="transparent"
              pressStyle={{ opacity: 0.8 }}
            >
              <XStack gap="$2" alignItems="center">
                <FileText size={16} color={activeTab === 'created' ? '$primary' : '$onSurfaceVariant'} />
                <Text
                  fontWeight="600"
                  color={activeTab === 'created' ? '$primary' : '$onSurfaceVariant'}
                  fontSize={12}
                >
                  Créées
                </Text>
              </XStack>
            </Button>
            <Button
              flex={1}
              onPress={() => setActiveTab('signed')}
              paddingBottom="$3"
              borderBottomWidth={activeTab === 'signed' ? 2 : 0}
              borderBottomColor="$primary"
              backgroundColor="transparent"
              pressStyle={{ opacity: 0.8 }}
            >
              <XStack gap="$2" alignItems="center">
                <Heart size={16} color={activeTab === 'signed' ? '$primary' : '$onSurfaceVariant'} />
                <Text
                  fontWeight="600"
                  color={activeTab === 'signed' ? '$primary' : '$onSurfaceVariant'}
                  fontSize={12}
                >
                  Signées
                </Text>
              </XStack>
            </Button>
          </XStack>

          {/* Petitions List */}
          {loading ? (
            <YStack alignItems="center" padding="$8">
              <Spinner color="$primary" />
            </YStack>
          ) : (displayPetitions?.length || 0) === 0 ? (
            <Card padding="$6" backgroundColor="$surfaceContainer">
              <YStack alignItems="center" gap="$2">
                <Text fontSize={32}>{activeTab === 'created' ? '📝' : '❤️'}</Text>
                <Text color="$onSurfaceVariant" textAlign="center" fontSize={13}>
                  {activeTab === 'created'
                    ? 'Vous n\'avez pas encore créé de pétition'
                    : 'Vous n\'avez pas encore signé de pétition'}
                </Text>
              </YStack>
            </Card>
          ) : (
            <YStack gap="$2">
              {displayPetitions?.map((petition) => (
                <PetitionRow
                  key={petition.id}
                  petition={petition}
                  onPress={() => router.push(`/petition/${petition.id}`)}
                />
              ))}
            </YStack>
          )}

          {/* Logout Button */}
          <Button
            onPress={handleLogout}
            height={44}
            borderRadius={8}
            backgroundColor="rgba(164, 2, 19, 0.1)"
            pressStyle={{ opacity: 0.8 }}
            marginTop="$4"
          >
            <XStack gap="$2" alignItems="center">
              <LogOut size={18} color={Colors.secondary} />
              <Text color={Colors.secondary} fontWeight="600">
                Déconnexion
              </Text>
            </XStack>
          </Button>
        </YStack>
      </ScrollView>
    </SafeAreaView>
  );
}

/**
 * Petition Row Component
 */
function PetitionRow({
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
      borderRadius={8}
      cursor="pointer"
      pressStyle={{ opacity: 0.8 }}
      gap="$2"
    >
      <XStack justifyContent="space-between" alignItems="flex-start">
        <YStack flex={1} gap="$1">
          <Text fontSize={13} fontWeight="700" color="$onSurface" numberOfLines={2}>
            {petition.title}
          </Text>
          <XStack gap="$2" alignItems="center">
            <Text fontSize={11} color="$onSurfaceVariant">
              {petition.signatureCount.toLocaleString()} / {petition.signatureGoal.toLocaleString()}
            </Text>
            <Text fontSize={11} color="$primary" fontWeight="600">
              {Math.round(progressPercent)}%
            </Text>
          </XStack>
        </YStack>
      </XStack>
      <YStack height={4} backgroundColor="$surfaceContainerLow" borderRadius={2} overflow="hidden">
        <YStack height="100%" width={`${progressPercent}%`} backgroundColor="$primary" />
      </YStack>
    </Card>
  );
}

