import { petitionsAPI } from '@/services/api';
import { PaginatedResponse, Petition } from '@/types';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface CreatePetitionInput {
  title: string;
  description: string;
  categoryId: string;
  authorId: string;
  isGlobal?: boolean;
  location?: string;
  signatureGoal?: number;
  coverImage?: string;
}

class PetitionService {
  /**
   * Get paginated list of petitions with optional filters from API
   */
  async list(options: {
    page?: number;
    category?: string;
    search?: string;
    isGlobal?: boolean;
  } = {}): Promise<PaginatedResponse<Petition>> {
    try {
      const response = await petitionsAPI.list({
        page: options.page,
        category: options.category,
        search: options.search,
        is_global: options.isGlobal,
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching petitions:', error);
      return { results: [], count: 0, next: null, previous: null };
    }
  }

  /**
   * Get trending petitions from API
   */
  async trending(): Promise<Petition[]> {
    try {
      const response = await petitionsAPI.trending();
      // Handle paginated response
      return response.data.results || response.data;
    } catch (error) {
      console.error('Error fetching trending petitions:', error);
      return [];
    }
  }

  /**
   * Get petition details by ID from API
   */
  async detail(id: string): Promise<Petition> {
    try {
      const response = await petitionsAPI.detail(id);
      return response.data;
    } catch (error) {
      console.error(`Error fetching petition ${id}:`, error);
      throw error;
    }
  }

  /**
   * Create a new petition via API
   */
  async create(input: CreatePetitionInput): Promise<Petition> {
    const token = await AsyncStorage.getItem('access_token');
    if (!token) {
      throw new Error('Vous devez être connecté pour créer une pétition');
    }

    const formData = new FormData();
    formData.append('title', input.title);
    formData.append('description', input.description);
    formData.append('categoryId', input.categoryId);
    if (input.isGlobal !== undefined) formData.append('isGlobal', String(input.isGlobal));
    if (input.location) formData.append('location', input.location);
    if (input.signatureGoal) formData.append('signature_goal', String(input.signatureGoal));
    
    if (input.coverImage) {
      // In React Native, for FormData images, you need an object with uri, name and type
      const filename = input.coverImage.split('/').pop();
      const match = /\.(\w+)$/.exec(filename || '');
      const type = match ? `image/${match[1]}` : `image`;
      
      // @ts-ignore
      formData.append('coverImage', {
        uri: input.coverImage,
        name: filename,
        type,
      });
    }

    try {
      const response = await petitionsAPI.create(formData);
      return response.data;
    } catch (error: any) {
      console.error('Error creating petition:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Get petitions created by current user
   */
  async getMyPetitions(userId: string): Promise<Petition[]> {
    try {
      const response = await petitionsAPI.list({ author: userId });
      return response.data.results || response.data;
    } catch (error) {
      console.error('Error fetching my petitions:', error);
      return [];
    }
  }

  /**
   * Get petitions signed by current user
   */
  async getSignedPetitions(userId: string): Promise<Petition[]> {
    try {
      const response = await petitionsAPI.list({ signed_by: userId });
      return response.data.results || response.data;
    } catch (error) {
      console.error('Error fetching signed petitions:', error);
      return [];
    }
  }

  /**
   * Local helpers for state management (optional)
   */
  async markAsSigned(petitionId: string): Promise<void> {
    // This could be used for local cache update if implemented
    return;
  }

  async markAsUnsigned(petitionId: string): Promise<void> {
    // This could be used for local cache update if implemented
    return;
  }

  /**
   * Check if user has signed a petition
   */
  async hasUserSigned(petitionId: string, userId: string): Promise<boolean> {
    // This info is often included in the petition detail in the 'isSigned' field
    try {
      const p = await this.detail(petitionId);
      return p.isSigned || false;
    } catch (e) {
      return false;
    }
  }

  /**
   * Sign a petition via API
   */
  async sign(petitionId: string, comment?: string, isAnonymous?: boolean): Promise<Petition> {
    try {
      const response = await petitionsAPI.sign(petitionId, { comment, isAnonymous });
      return response.data;
    } catch (error) {
      console.error('Error signing petition:', error);
      throw error;
    }
  }

  /**
   * Unsign a petition via API
   */
  async unsign(petitionId: string): Promise<Petition> {
    try {
      const response = await petitionsAPI.unsign(petitionId);
      return response.data;
    } catch (error) {
      console.error('Error unsigning petition:', error);
      throw error;
    }
  }
}

export const petitionService = new PetitionService();
