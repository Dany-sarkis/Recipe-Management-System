import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { commentsApi, ratingsApi } from '../api/social.api';

export function useComments(recipeId: string) {
  return useQuery({
    queryKey: ['comments', recipeId],
    queryFn: () => commentsApi.getByRecipe(recipeId),
    enabled: !!recipeId,
  });
}

export function useCreateComment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ recipeId, content }: { recipeId: string; content: string }) =>
      commentsApi.create(recipeId, content),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['comments', variables.recipeId] });
    },
  });
}

export function useDeleteComment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (commentId: string) => commentsApi.delete(commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments'] });
    },
  });
}

export function useRecipeRating(recipeId: string) {
  return useQuery({
    queryKey: ['ratings', recipeId],
    queryFn: () => ratingsApi.getForRecipe(recipeId),
    enabled: !!recipeId,
  });
}

export function useRateRecipe() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ recipeId, value }: { recipeId: string; value: number }) =>
      ratingsApi.rate(recipeId, value),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['ratings', variables.recipeId] });
      queryClient.invalidateQueries({ queryKey: ['recipes'] });
    },
  });
}
