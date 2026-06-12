import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { 
  getFonts, 
  getFontById, 
  getFavoriteFonts, 
  toggleFavoriteFont, 
  loadGoogleFont, 
  generateFontCSS, 
  downloadFont,
  incrementFontFavorites,
  Font,
  FontFilters 
} from '../services/fonts';

export function useFonts(filters?: FontFilters) {
  return useQuery({
    queryKey: ['fonts', filters],
    queryFn: () => getFonts(filters),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function useFont(id: string) {
  return useQuery({
    queryKey: ['font', id],
    queryFn: () => getFontById(id),
    enabled: !!id,
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
}

export function useFavoriteFonts() {
  return useQuery({
    queryKey: ['favorite-fonts'],
    queryFn: getFavoriteFonts,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function useToggleFavorite() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: toggleFavoriteFont,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['favorite-fonts'] });
      queryClient.invalidateQueries({ queryKey: ['fonts'] });
    },
  });
}

export function useLoadFont() {
  return useMutation({
    mutationFn: ({ fontFamily, weights }: { fontFamily: string; weights?: number[] }) =>
      loadGoogleFont(fontFamily, weights),
  });
}

export function useDownloadFont() {
  return useMutation({
    mutationFn: async (font: Font) => downloadFont(font),
  });
}

export function useGenerateFontCSS() {
  return useMutation({
    mutationFn: async ({ font, weight, style }: { font: Font; weight?: number; style?: 'normal' | 'italic' }) =>
      generateFontCSS(font, weight, style),
  });
}

export function useIncrementFavorites() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: incrementFontFavorites,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fonts'] });
      queryClient.invalidateQueries({ queryKey: ['font'] });
    },
  });
}
