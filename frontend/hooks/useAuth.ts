import { userService } from '@/lib/services/userService';
import { User } from '@/types';
import { useCallback, useEffect, useState } from 'react';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Initialize auth state on mount - restore user from storage if exists
   */
  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = useCallback(async () => {
    try {
      const currentUser = await userService.getCurrentUser();
      setUser(currentUser);
    } catch (err) {
      console.error('Error initializing auth:', err);
    }
  }, []);

  /**
   * Create or login user with just a username (pseudo)
   * No password required
   */
  const loginWithUsername = useCallback(async (username: string) => {
    setLoading(true);
    setError(null);
    try {
      const { user: newUser } = await userService.createOrLoginByUsername(username);
      setUser(newUser);
      return newUser;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Login failed';
      setError(errorMsg);
      console.error('Login error:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Logout - clear user and tokens
   */
  const logout = useCallback(async () => {
    setLoading(true);
    try {
      await userService.logout();
      setUser(null);
      setError(null);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Logout failed';
      setError(errorMsg);
      console.error('Logout error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    user,
    loading,
    error,
    loginWithUsername,
    logout,
    isAuthenticated: !!user,
  };
}
