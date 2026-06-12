import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { 
  getPrompts, 
  getPromptById, 
  getFavoritePrompts, 
  toggleFavoritePrompt, 
  copyPromptToClipboard, 
  incrementPromptUses,
  Prompt,
  PromptFilters 
} from '../services/prompts';

export function usePrompts(filters?: PromptFilters) {
  return useQuery({
    queryKey: ['prompts', filters],
    queryFn: () => getPrompts(filters),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function usePrompt(id: string) {
  return useQuery({
    queryKey: ['prompt', id],
    queryFn: () => getPromptById(id),
    enabled: !!id,
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
}

export function useFavoritePrompts() {
  return useQuery({
    queryKey: ['favorite-prompts'],
    queryFn: getFavoritePrompts,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function useToggleFavorite() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: toggleFavoritePrompt,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['favorite-prompts'] });
      queryClient.invalidateQueries({ queryKey: ['prompts'] });
    },
  });
}

export function useCopyPrompt() {
  return useMutation({
    mutationFn: copyPromptToClipboard,
  });
}

export function useIncrementUses() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: incrementPromptUses,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prompts'] });
      queryClient.invalidateQueries({ queryKey: ['prompt'] });
    },
  });
}
