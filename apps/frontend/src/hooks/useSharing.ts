import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { sharingApi, ShareRecipeData } from '../api/sharing.api';

export function useReceivedShares() {
  return useQuery({
    queryKey: ['sharing', 'received'],
    queryFn: sharingApi.getReceived,
  });
}

export function useSentShares() {
  return useQuery({
    queryKey: ['sharing', 'sent'],
    queryFn: sharingApi.getSent,
  });
}

export function useShareRecipe() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ recipeId, data }: { recipeId: string; data: ShareRecipeData }) =>
      sharingApi.shareRecipe(recipeId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sharing'] });
    },
  });
}

export function useRevokeShare() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (shareId: string) => sharingApi.revoke(shareId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sharing'] });
    },
  });
}
