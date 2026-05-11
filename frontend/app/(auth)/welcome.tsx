import { Colors } from '@/constants/Colors';
import { useAuthContext } from '@/lib/context/AuthContext';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView } from 'react-native';
import {
    Button,
    Input,
    Spinner,
    Text,
    useThemeName,
    XStack,
    YStack,
} from 'tamagui';

/**
 * Welcome screen - Enter username (pseudo) to login/signup
 * No password required
 */
export default function WelcomeScreen() {
  const router = useRouter();
  const { loginWithUsername, loading, error } = useAuthContext();
  const [username, setUsername] = useState('');
  const [localError, setLocalError] = useState('');
  const theme = useThemeName();

  const handleLogin = async () => {
    setLocalError('');

    if (!username.trim()) {
      setLocalError('Veuillez entrer un pseudo');
      return;
    }

    if (username.length < 2) {
      setLocalError('Le pseudo doit avoir au moins 2 caractères');
      return;
    }

    try {
      await loginWithUsername(username.trim());
      router.replace('/(tabs)');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Une erreur est survenue';
      setLocalError(msg);
    }
  };

  const displayError = localError || error;

  return (
    <ScrollView contentContainerStyle={{ flex: 1 }} style={{ backgroundColor: Colors.surface }}>
      <YStack
        flex={1}
        padding="$4"
        justifyContent="center"
        alignItems="center"
        backgroundColor="$surface"
      >
        {/* Logo & Header */}
        <YStack alignItems="center" marginBottom="$8">
          <Text
            fontSize={48}
            fontWeight="800"
            color="$primary"
            marginBottom="$3"
          >
            🗣️
          </Text>
          <Text
            fontSize={32}
            fontWeight="700"
            color="$onSurface"
            marginBottom="$2"
          >
            e-Peti
          </Text>
          <Text
            fontSize={14}
            color="$onSurfaceVariant"
            textAlign="center"
            maxWidth={250}
          >
            Amplifiez votre voix, portez vos idées, créez le changement ensemble
          </Text>
        </YStack>

        {/* Form */}
        <YStack width="100%" maxWidth={320} gap="$4">
          <YStack gap="$2">
            <Text
              fontSize={14}
              fontWeight="600"
              color="$onSurface"
            >
              Votre pseudo
            </Text>
            <Input
              placeholder="Entrez votre pseudo"
              value={username}
              onChangeText={setUsername}
              editable={!loading}
              backgroundColor="$surfaceContainer"
              borderColor={displayError ? Colors.secondary : '$outline'}
              borderWidth={1}
              color="$onSurface"
              placeholderTextColor="$onSurfaceVariant"
              height={48}
              paddingHorizontal="$4"
              borderRadius={8}
              fontSize={16}
            />
            {displayError && (
              <Text fontSize={12} color={Colors.secondary}>
                {displayError}
              </Text>
            )}
          </YStack>

          <Button
            onPress={handleLogin}
            disabled={loading}
            height={48}
            borderRadius={8}
            backgroundColor="$primary"
            pressStyle={{
              opacity: 0.8,
            }}
            cursor={loading ? 'not-allowed' : 'pointer'}
          >
            {loading ? (
              <XStack gap="$2" alignItems="center">
                <Spinner size="small" color="$onPrimary" />
                <Text color="$onPrimary" fontWeight="600">
                  Connexion...
                </Text>
              </XStack>
            ) : (
              <Text color="$onPrimary" fontWeight="600" fontSize={16}>
                Entrer
              </Text>
            )}
          </Button>
        </YStack>

        {/* Footer Info */}
        <YStack marginTop="$8" alignItems="center" maxWidth={280}>
          <Text
            fontSize={12}
            color="$onSurfaceVariant"
            textAlign="center"
            lineHeight="$1"
          >
            Pas besoin de compte - entrez un pseudo unique et commencez à signer des pétitions
            immédiatement!
          </Text>
        </YStack>
      </YStack>
    </ScrollView>
  );
}
