/**
 * Types TypeScript globaux — IPETI
 */

export interface User {
  id: string;
  username: string;
  createdAt: string;
  petitionsCreated: number;
  petitionsSigned: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon?: string;
}

export interface Petition {
  id: string;
  title: string;
  description: string;
  author: User;
  category: Category;
  coverImage?: string;
  signatureCount: number;
  signatureGoal: number;
  isTrending: boolean;
  isGlobal: boolean;
  location?: string;
  createdAt: string;
  updatedAt: string;
  isSigned?: boolean;
  status: 'active' | 'closed' | 'draft';
}

export interface Signature {
  id: string;
  user: Pick<User, 'id' | 'username'>;
  petition: string;
  comment?: string;
  isAnonymous: boolean;
  signedAt: string;
}

export interface Question {
  id: string;
  petition: string;
  author: Pick<User, 'id' | 'username'>;
  body: string;
  answer?: string;
  answeredAt?: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  type: 'signature' | 'goal_reached' | 'answer' | 'trending' | 'petition_created';
  title: string;
  body: string;
  isRead: boolean;
  data?: Record<string, string>;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  results: T[];
  count: number;
  next: number | string | null;
  previous: number | string | null;
}
