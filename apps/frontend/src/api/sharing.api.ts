import { api } from './client';

export interface ShareRecipeData {
  receiverEmail: string;
  permission?: 'VIEW' | 'EDIT';
  message?: string | null;
}

export const sharingApi = {
  shareRecipe: (recipeId: string, data: ShareRecipeData) =>
    api.post(`/recipes/${recipeId}/share`, data).then((r) => r.data),

  getReceived: () =>
    api.get('/sharing/received').then((r) => r.data),

  getSent: () =>
    api.get('/sharing/sent').then((r) => r.data),

  updatePermission: (shareId: string, permission: 'VIEW' | 'EDIT') =>
    api.patch(`/sharing/${shareId}`, { permission }).then((r) => r.data),

  revoke: (shareId: string) =>
    api.delete(`/sharing/${shareId}`).then((r) => r.data),
};
