import { questionsAPI } from '@/services/api';
import { Question } from '@/types';

class QuestionService {
  /**
   * Get questions for a petition from API
   */
  async list(petitionId: string): Promise<Question[]> {
    try {
      const response = await questionsAPI.list(petitionId);
      return response.data;
    } catch (error) {
      console.error('Error fetching questions:', error);
      return [];
    }
  }

  /**
   * Create a new question via API
   */
  async create(petitionId: string, userId: string, body: string): Promise<Question> {
    if (!body?.trim()) throw new Error('Question body cannot be empty');

    try {
      const response = await questionsAPI.create(petitionId, body);
      return response.data;
    } catch (error: any) {
      console.error('Error creating question:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Answer a question (Not implemented in backend auth_views yet, but following pattern)
   */
  async answer(questionId: string, answerText: string): Promise<Question> {
    // This would require a specific endpoint in the backend
    console.warn('Answer functionality not yet fully implemented in backend');
    return {} as Question;
  }
}

export const questionService = new QuestionService();
