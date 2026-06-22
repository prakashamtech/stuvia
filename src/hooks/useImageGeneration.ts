/**
 * Production-Ready React Query Hooks for Image Generation
 * Integrates comprehensive error handling and debugging
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { generateImage, downloadImage, getHistory, clearHistory, deleteFromHistory, SUPPORTED_MODELS } from '../services/imageGeneration';
import { debugLogger } from '../utils/debugUtils';
import { validateEnvironmentVariables, getApiKeys } from '../utils/envValidation';

// Image Generation Hook
export function useGenerateImage() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: generateImage,
    onMutate: (variables) => {
      // Start debug session
      debugLogger.startSession('image-generation');
      
      // Validate environment before making request
      const envValidation = validateEnvironmentVariables();
      if (!envValidation.isValid) {
        console.error('❌ Environment validation failed:', envValidation.errors);
        throw new Error(`Environment setup incomplete: ${envValidation.errors.join(', ')}`);
      }

      console.log('🎨 Starting image generation mutation:', {
        prompt: variables.prompt.substring(0, 100) + (variables.prompt.length > 100 ? '...' : ''),
        model: variables.model || 'black-forest-labs/FLUX.1-dev',
      });
    },
    onSuccess: (data, variables) => {
      console.log('✅ Image generation mutation successful:', {
        success: data.success,
        imageCount: data.images?.length,
        generationTime: data.generation_time,
        model: data.model_used,
      });

      if (data.success) {
        // Save to history
        try {
          const { saveToHistory } = require('../services/imageGeneration');
          saveToHistory(variables, data);
        } catch (error) {
          console.warn('Failed to save to history:', error);
        }

        // Invalidate image history query
        queryClient.invalidateQueries({ queryKey: ['ai-image-history'] });
      }
    },
    onError: (error, variables) => {
      console.error('❌ Image generation mutation failed:', {
        error: error.message,
        prompt: variables.prompt.substring(0, 100),
        model: variables.model,
      });

      // Generate debug report
      const debugReport = debugLogger.generateReport();
      console.error('📋 Debug Report:', debugReport);
    },
    onSettled: () => {
      // End debug session
      const session = debugLogger.endSession();
      if (session && session.requests.some(r => r.error || (r.response && r.response.status >= 400))) {
        console.warn('⚠️ Image generation completed with errors');
      }
    },
  });
}

// Download Image Hook
export function useDownloadImage() {
  return useMutation({
    mutationFn: ({ imageUrl, filename }: { imageUrl: string; filename?: string }) => 
      downloadImage(imageUrl, filename),
    onSuccess: (_, variables) => {
      console.log('✅ Image download successful:', {
        filename: variables.filename || 'generated-image.png',
      });
    },
    onError: (error, variables) => {
      console.error('❌ Image download failed:', {
        error: error.message,
        filename: variables.filename,
      });
    },
  });
}

// Image History Hook
export function useImageHistory() {
  return useQuery({
    queryKey: ['ai-image-history'],
    queryFn: getHistory,
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 10, // 10 minutes
    refetchOnWindowFocus: false,
  });
}

// Clear Image History Hook
export function useClearImageHistory() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async () => {
      clearHistory();
    },
    onSuccess: () => {
      console.log('✅ Image history cleared');
      queryClient.invalidateQueries({ queryKey: ['ai-image-history'] });
    },
    onError: (error) => {
      console.error('❌ Failed to clear image history:', error);
    },
  });
}

// Delete from History Hook
export function useDeleteFromHistory() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      deleteFromHistory(id);
    },
    onSuccess: () => {
      console.log('✅ Item deleted from history');
      queryClient.invalidateQueries({ queryKey: ['ai-image-history'] });
    },
    onError: (error) => {
      console.error('❌ Failed to delete from history:', error);
    },
  });
}

// Model Information Hook
export function useModelInfo() {
  return useQuery({
    queryKey: ['image-models'],
    queryFn: () => SUPPORTED_MODELS,
    staleTime: Infinity, // Models don't change frequently
  });
}

// Environment Validation Hook
export function useEnvironmentValidation() {
  return useQuery({
    queryKey: ['environment-validation'],
    queryFn: validateEnvironmentVariables,
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnWindowFocus: false,
  });
}

// API Keys Hook
export function useApiKeys() {
  return useQuery({
    queryKey: ['api-keys'],
    queryFn: getApiKeys,
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnWindowFocus: false,
  });
}

// Combined Hook for Image Generation Features
export function useImageGenerationFeatures() {
  const generateMutation = useGenerateImage();
  const downloadMutation = useDownloadImage();
  const { data: history = [], isLoading: historyLoading } = useImageHistory();
  const clearHistoryMutation = useClearImageHistory();
  const deleteMutation = useDeleteFromHistory();
  const { data: models = {} } = useModelInfo();
  const { data: envValidation } = useEnvironmentValidation();
  const { data: apiKeys } = useApiKeys();

  return {
    // Mutations
    generateImage: generateMutation,
    downloadImage: downloadMutation,
    clearHistory: clearHistoryMutation,
    deleteFromHistory: deleteMutation,
    
    // Data
    history,
    models,
    envValidation,
    apiKeys,
    
    // Loading states
    isGenerating: generateMutation.isPending,
    isDownloading: downloadMutation.isPending,
    historyLoading,
    
    // Error states
    generateError: generateMutation.error,
    downloadError: downloadMutation.error,
    
    // Utility methods
    hasValidEnvironment: envValidation?.isValid || false,
    hasRequiredKeys: !!(apiKeys?.huggingFace),
    
    // Model helpers
    getModelInfo: (modelId: string) => models[modelId as keyof typeof models],
    isModelAvailable: (modelId: string) => !!models[modelId as keyof typeof models],
  };
}
