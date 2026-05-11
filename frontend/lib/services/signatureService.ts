import { signatairesAPI, petitionsAPI } from '@/services/api';
import { PaginatedResponse, Signature } from '@/types';

class SignatureService {
  /**
   * Get paginated list of signatures for a petition from API
   */
  async list(
    petitionId: string,
    options: { page?: number } = {}
  ): Promise<PaginatedResponse<Signature>> {
    try {
      const response = await signatairesAPI.list(petitionId, { page: options.page });
      return response.data;
    } catch (error) {
      console.error('Error fetching signatures:', error);
      return { results: [], count: 0, next: null, previous: null };
    }
  }

  /**
   * Sign a petition via API
   */
  async sign(
    petitionId: string,
    options?: { comment?: string; isAnonymous?: boolean }
  ): Promise<Signature> {
    try {
      const response = await petitionsAPI.sign(petitionId, options);
      return response.data;
    } catch (error: any) {
      console.error('Error signing petition:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Unsign a petition via API
   */
  async unsign(petitionId: string): Promise<void> {
    try {
      await petitionsAPI.unsign(petitionId);
    } catch (error: any) {
      console.error('Error unsigning petition:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Check if user has signed a petition
   * Usually this info comes from the petition detail itself
   */
  async hasUserSigned(petitionId: string, userId: string): Promise<boolean> {
    try {
      const response = await petitionsAPI.detail(petitionId);
      return response.data.isSigned || false;
    } catch (e) {
      return false;
    }
  }

  /**
   * Get recent signatory (first 3) for preview
   */
  async getRecentSignatories(petitionId: string, limit: number = 3): Promise<Signature[]> {
    try {
      const response = await signatairesAPI.list(petitionId);
      return response.data.results.slice(0, limit);
    } catch (error) {
      console.error('Error fetching recent signatories:', error);
      return [];
    }
  }
}

export const signatureService = new SignatureService();
