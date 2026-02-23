import { api } from './client';

export const tagsApi = {
  getAll: () =>
    api.get('/tags').then((r) => r.data),

  addToRecipe: (recipeId: string, tagId: string) =>
    api.post(`/recipes/${recipeId}/tags`, { tagId }).then((r) => r.data),

  removeFromRecipe: (recipeId: string, tagId: string) =>
    api.delete(`/recipes/${recipeId}/tags/${tagId}`).then((r) => r.data),

  toggleFavorite: (recipeId: string) =>
    api.post(`/recipes/${recipeId}/favorite`).then((r) => r.data),

  setStatus: (recipeId: string, status: string) =>
    api.post(`/recipes/${recipeId}/status`, { status }).then((r) => r.data),
};
