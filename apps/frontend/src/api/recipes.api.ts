import { api } from './client';

export interface RecipeQuery {
  page?: number;
  limit?: number;
  sort?: 'createdAt' | 'title' | 'prepTimeMinutes';
  order?: 'asc' | 'desc';
  search?: string;
  cuisineType?: string;
  difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
  maxPrepTime?: number;
  tags?: string;
  status?: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
}

export interface CreateRecipeData {
  title: string;
  description?: string | null;
  servings?: number;
  prepTimeMinutes?: number | null;
  cookTimeMinutes?: number | null;
  difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
  cuisineType?: string | null;
  isPublic?: boolean;
  ingredients: {
    name: string;
    quantity?: number | null;
    unit?: string | null;
    group?: string | null;
    order: number;
    notes?: string | null;
  }[];
  steps: {
    stepNumber: number;
    instruction: string;
    imageUrl?: string | null;
    timerMinutes?: number | null;
  }[];
  tagIds?: string[];
}

export const recipesApi = {
  getAll: (query: RecipeQuery = {}) =>
    api.get('/recipes', { params: query }).then((r) => r.data),

  getFeed: (query: RecipeQuery = {}) =>
    api.get('/recipes/feed', { params: query }).then((r) => r.data),

  search: (q: string, limit = 10) =>
    api.get('/recipes/search', { params: { q, limit } }).then((r) => r.data),

  getOne: (id: string) =>
    api.get(`/recipes/${id}`).then((r) => r.data),

  create: (data: CreateRecipeData) =>
    api.post('/recipes', data).then((r) => r.data),

  update: (id: string, data: Partial<CreateRecipeData>) =>
    api.patch(`/recipes/${id}`, data).then((r) => r.data),

  delete: (id: string) =>
    api.delete(`/recipes/${id}`).then((r) => r.data),

  duplicate: (id: string) =>
    api.post(`/recipes/${id}/duplicate`).then((r) => r.data),

  uploadImage: (id: string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post(`/recipes/${id}/image`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data);
  },
};
