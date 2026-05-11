import { useAuthContext } from '@/lib/context/AuthContext';
import { Redirect } from 'expo-router';
import { Spinner, View } from 'tamagui';
import { useEffect } from 'react';
import { useRouter } from 'expo-router';

/**
 * Root route - Redirects to Welcome or Tabs based on auth state
 */
export default function Index() {
  const { isAuthenticated, loading } = useAuthContext();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (isAuthenticated) {
        router.replace('/(tabs)' as any);
      } else {
        router.replace('/(auth)/welcome' as any);
      }
    }
  }, [loading, isAuthenticated]);

  return (
    <View flex={1} justifyContent="center" alignItems="center" backgroundColor="$surface">
      <Spinner />
    </View>
  );
}
