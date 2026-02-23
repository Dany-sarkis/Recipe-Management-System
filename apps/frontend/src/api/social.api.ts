import { api } from './client';

export const commentsApi = {
  getByRecipe: (recipeId: string) =>
    api.get(`/recipes/${recipeId}/comments`).then((r) => r.data),

  create: (recipeId: string, content: string) =>
    api.post(`/recipes/${recipeId}/comments`, { content }).then((r) => r.data),

  delete: (commentId: string) =>
    api.delete(`/comments/${commentId}`).then((r) => r.data),
};

export const ratingsApi = {
  rate: (recipeId: string, value: number) =>
    api.post(`/recipes/${recipeId}/rate`, { value }).then((r) => r.data),

  getForRecipe: (recipeId: string) =>
    api.get(`/recipes/${recipeId}/rating`).then((r) => r.data),
};

export const usersApi = {
  search: (query: string) =>
    api.get('/users/search', { params: { q: query } }).then((r) => r.data),
};
