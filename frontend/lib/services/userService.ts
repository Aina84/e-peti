import { authAPI } from '@/services/api';
import { User } from '@/types';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CURRENT_USER_KEY = 'vocalize_current_user';
const ACCESS_TOKEN_KEY = 'access_token';
const REFRESH_TOKEN_KEY = 'refresh_token';

class UserService {
  /**
   * Create or retrieve user by username (pseudo)
   * Connects to the Django backend API
   */
  async createOrLoginByUsername(username: string): Promise<{ user: User; token: string }> {
    if (!username || username.trim().length === 0) {
      throw new Error('Username cannot be empty');
    }

    try {
      const response = await authAPI.login(username, ''); // Password ignored in simplified mode
      const { user, tokens } = response.data;
      
      const accessToken = tokens.accessToken;
      const refreshToken = tokens.refreshToken;

      // Persist to AsyncStorage
      await AsyncStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
      await AsyncStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
      await AsyncStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);

      return { user, token: accessToken };
    } catch (error: any) {
      console.error('Login API error:', error.response?.data || error.message);
      throw new Error(error.response?.data?.detail || 'Erreur lors de la connexion au serveur');
    }
  }

  /**
   * Retrieve current logged-in user from storage or API
   */
  async getCurrentUser(): Promise<User | null> {
    try {
      const userJson = await AsyncStorage.getItem(CURRENT_USER_KEY);
      if (!userJson) return null;
      
      // Optionally refresh user data from /auth/me/
      try {
        const response = await authAPI.me();
        const user = response.data;
        await AsyncStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
        return user;
      } catch (e) {
        // If API fails, return cached user
        return JSON.parse(userJson);
      }
    } catch (error) {
      console.error('Error retrieving current user:', error);
      return null;
    }
  }

  /**
   * Get session token
   */
  async getSessionToken(): Promise<string | null> {
    return await AsyncStorage.getItem(ACCESS_TOKEN_KEY);
  }

  /**
   * Logout - clear user and tokens from storage
   */
  async logout(): Promise<void> {
    try {
      await authAPI.logout();
    } catch (e) {
      console.warn('Logout API failed, clearing local storage anyway');
    }
    await AsyncStorage.multiRemove([CURRENT_USER_KEY, ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY]);
  }

  /**
   * Get user by ID from API
   */
  async getUserById(id: string): Promise<User | null> {
    try {
      // Assuming we have an endpoint for this or just use the users list
      // For now, returning null or implement if needed
      return null;
    } catch (error) {
      console.error('Error retrieving user by ID:', error);
      return null;
    }
  }
}

export const userService = new UserService();
