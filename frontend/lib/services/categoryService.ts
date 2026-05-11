import api from '@/services/api';
import { Category } from '@/types';

class CategoryService {
  /**
   * Get all categories from API
   */
  async list(): Promise<Category[]> {
    try {
      const response = await api.get('/categories/');
      // Django REST Framework with pagination might return { results: [...] }
      // Check if it's paginated or a simple list
      return response.data.results || response.data;
    } catch (error) {
      console.error('Error fetching categories:', error);
      return [];
    }
  }
}

export const categoryService = new CategoryService();
