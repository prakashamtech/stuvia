/**
 * Production-Ready React Query Hooks for Video Generation
 * Integrates comprehensive error handling and debugging
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { generateVideo, downloadVideo, getHistory, clearHistory, deleteFromHistory, updateHistoryItem, SUPPORTED_VIDEO_MODELS } from '../services/videoGeneration';
import { debugLogger } from '../utils/debugUtils';
import { validateEnvironmentVariables, getApiKeys } from '../utils/envValidation';

// Video Generation Hook
export function useGenerateVideo() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: generateVideo,
    onMutate: (variables) => {
      // Start debug session
      debugLogger.startSession('video-generation');
      
      // Validate environment before making request
      const envValidation = validateEnvironmentVariables();
      if (!envValidation.isValid) {
        console.error('❌ Environment validation failed:', envValidation.errors);
        throw new Error(`Environment setup incomplete: ${envValidation.errors.join(', ')}`);
      }

      console.log('🎬 Starting video generation mutation:', {
        prompt: variables.prompt,
        duration: variables.duration,
        fps: variables.fps,
        motion_strength: variables.motion_strength,
        model: variables.model || 'stability-ai/stable-video-diffusion',
        imageSize: variables.image?.size,
      });
    },
    onSuccess: (data, variables) => {
      console.log('✅ Video generation mutation successful:', {
        success: data.success,
        hasVideo: !!data.video_url,
        generationTime: data.generation_time,
        model: data.model_used,
        predictionId: data.prediction_id,
      });

      if (data.success && data.video_url) {
        // Save to history
        try {
          const { saveToHistory } = require('../services/videoGeneration');
          saveToHistory(variables, data);
        } catch (error) {
          console.warn('Failed to save to history:', error);
        }

        // Invalidate video history query
        queryClient.invalidateQueries({ queryKey: ['ai-video-history'] });
      }
    },
    onError: (error, variables) => {
      console.error('❌ Video generation mutation failed:', {
        error: error.message,
        prompt: variables.prompt,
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
        console.warn('⚠️ Video generation completed with errors');
      }
    },
  });
}

// Download Video Hook
export function useDownloadVideo() {
  return useMutation({
    mutationFn: ({ videoUrl, filename }: { videoUrl: string; filename?: string }) => 
      downloadVideo(videoUrl, filename),
    onSuccess: (_, variables) => {
      console.log('✅ Video download successful:', {
        filename: variables.filename || 'generated-video.mp4',
      });
    },
    onError: (error, variables) => {
      console.error('❌ Video download failed:', {
        error: error.message,
        filename: variables.filename,
      });
    },
  });
}

// Video History Hook
export function useVideoHistory() {
  return useQuery({
    queryKey: ['ai-video-history'],
    queryFn: getHistory,
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 10, // 10 minutes
    refetchOnWindowFocus: false,
  });
}

// Clear Video History Hook
export function useClearVideoHistory() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async () => {
      clearHistory();
    },
    onSuccess: () => {
      console.log('✅ Video history cleared');
      queryClient.invalidateQueries({ queryKey: ['ai-video-history'] });
    },
    onError: (error) => {
      console.error('❌ Failed to clear video history:', error);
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
      console.log('✅ Item deleted from video history');
      queryClient.invalidateQueries({ queryKey: ['ai-video-history'] });
    },
    onError: (error) => {
      console.error('❌ Failed to delete from video history:', error);
    },
  });
}

// Update History Item Hook (for updating processing status)
export function useUpdateVideoHistory() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => {
      updateHistoryItem(id, updates);
    },
    onSuccess: () => {
      console.log('✅ Video history item updated');
      queryClient.invalidateQueries({ queryKey: ['ai-video-history'] });
    },
    onError: (error) => {
      console.error('❌ Failed to update video history item:', error);
    },
  });
}

// Model Information Hook
export function useVideoModelInfo() {
  return useQuery({
    queryKey: ['video-models'],
    queryFn: () => SUPPORTED_VIDEO_MODELS,
    staleTime: Infinity, // Models don't change frequently
  });
}

// Environment Validation Hook
export function useVideoEnvironmentValidation() {
  return useQuery({
    queryKey: ['video-environment-validation'],
    queryFn: validateEnvironmentVariables,
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnWindowFocus: false,
  });
}

// API Keys Hook
export function useVideoApiKeys() {
  return useQuery({
    queryKey: ['video-api-keys'],
    queryFn: getApiKeys,
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnWindowFocus: false,
  });
}

// Combined Hook for Video Generation Features
export function useVideoGenerationFeatures() {
  const generateMutation = useGenerateVideo();
  const downloadMutation = useDownloadVideo();
  const { data: history = [], isLoading: historyLoading } = useVideoHistory();
  const clearHistoryMutation = useClearVideoHistory();
  const deleteMutation = useDeleteFromHistory();
  const updateMutation = useUpdateVideoHistory();
  const { data: models = {} } = useVideoModelInfo();
  const { data: envValidation } = useVideoEnvironmentValidation();
  const { data: apiKeys } = useVideoApiKeys();

  return {
    // Mutations
    generateVideo: generateMutation,
    downloadVideo: downloadMutation,
    clearHistory: clearHistoryMutation,
    deleteFromHistory: deleteMutation,
    updateHistory: updateMutation,
    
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
    hasRequiredKeys: !!(apiKeys?.replicate),
    
    // Model helpers
    getModelInfo: (modelId: string) => models[modelId as keyof typeof models],
    isModelAvailable: (modelId: string) => !!models[modelId as keyof typeof models],
    
    // History helpers
    getProcessingItems: () => history.filter(item => item.status === 'processing'),
    getCompletedItems: () => history.filter(item => item.status === 'completed'),
    getFailedItems: () => history.filter(item => item.status === 'failed'),
  };
}
