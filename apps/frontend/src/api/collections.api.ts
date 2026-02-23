import { api } from './client';

export interface CreateCollectionData {
  name: string;
  description?: string | null;
  isPublic?: boolean;
}

export const collectionsApi = {
  getAll: () =>
    api.get('/collections').then((r) => r.data),

  getOne: (id: string) =>
    api.get(`/collections/${id}`).then((r) => r.data),

  create: (data: CreateCollectionData) =>
    api.post('/collections', data).then((r) => r.data),

  update: (id: string, data: Partial<CreateCollectionData>) =>
    api.patch(`/collections/${id}`, data).then((r) => r.data),

  delete: (id: string) =>
    api.delete(`/collections/${id}`).then((r) => r.data),

  addRecipe: (collectionId: string, recipeId: string) =>
    api.post(`/collections/${collectionId}/recipes`, { recipeId }).then((r) => r.data),

  removeRecipe: (collectionId: string, recipeId: string) =>
    api.delete(`/collections/${collectionId}/recipes/${recipeId}`).then((r) => r.data),
};
