import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { recipesApi, RecipeQuery, CreateRecipeData } from '../api/recipes.api';

export function useRecipes(query: RecipeQuery = {}) {
  return useQuery({
    queryKey: ['recipes', query],
    queryFn: () => recipesApi.getAll(query),
  });
}

export function useRecipeFeed(query: RecipeQuery = {}) {
  return useQuery({
    queryKey: ['recipes', 'feed', query],
    queryFn: () => recipesApi.getFeed(query),
  });
}

export function useRecipeSearch(q: string) {
  return useQuery({
    queryKey: ['recipes', 'search', q],
    queryFn: () => recipesApi.search(q),
    enabled: q.length >= 2,
  });
}

export function useRecipe(id: string) {
  return useQuery({
    queryKey: ['recipes', id],
    queryFn: () => recipesApi.getOne(id),
    enabled: !!id,
  });
}

export function useCreateRecipe() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateRecipeData) => recipesApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recipes'] });
    },
  });
}

export function useUpdateRecipe() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateRecipeData> }) =>
      recipesApi.update(id, data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['recipes'] });
      queryClient.invalidateQueries({ queryKey: ['recipes', variables.id] });
    },
  });
}

export function useDeleteRecipe() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => recipesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recipes'] });
    },
  });
}

export function useDuplicateRecipe() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => recipesApi.duplicate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recipes'] });
    },
  });
}
