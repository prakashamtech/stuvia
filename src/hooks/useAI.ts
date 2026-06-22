import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { generateImage, downloadImage, getHistory as getImageHistory, clearHistory as clearImageHistory } from '../services/ai/image';
import { generateVideo, downloadVideo, getHistory as getVideoHistory, clearHistory as clearVideoHistory, updateHistoryItem } from '../services/ai/video';
import { generateVoice, downloadAudio, getHistory as getVoiceHistory, clearHistory as clearVoiceHistory } from '../services/ai/voice';

// Image Generation Hooks
export function useGenerateImage() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: generateImage,
    onSuccess: (data, variables) => {
      if (data.success) {
        // Invalidate image history query
        queryClient.invalidateQueries({ queryKey: ['ai-image-history'] });
      }
    },
  });
}

export function useDownloadImage() {
  return useMutation({
    mutationFn: ({ imageUrl, filename }: { imageUrl: string; filename?: string }) => 
      downloadImage(imageUrl, filename),
  });
}

export function useImageHistory() {
  return useQuery({
    queryKey: ['ai-image-history'],
    queryFn: getImageHistory,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function useClearImageHistory() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async () => clearImageHistory(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ai-image-history'] });
    },
  });
}

// Video Generation Hooks
export function useGenerateVideo() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: generateVideo,
    onSuccess: (data, variables) => {
      if (data.success) {
        // Invalidate video history query
        queryClient.invalidateQueries({ queryKey: ['ai-video-history'] });
      }
    },
  });
}

export function useDownloadVideo() {
  return useMutation({
    mutationFn: ({ videoUrl, filename }: { videoUrl: string; filename?: string }) => 
      downloadVideo(videoUrl, filename),
  });
}

export function useVideoHistory() {
  return useQuery({
    queryKey: ['ai-video-history'],
    queryFn: getVideoHistory,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function useClearVideoHistory() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async () => clearVideoHistory(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ai-video-history'] });
    },
  });
}

export function useUpdateVideoHistory() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => 
      updateHistoryItem(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ai-video-history'] });
    },
  });
}

// Voice Generation Hooks
export function useGenerateVoice() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: generateVoice,
    onSuccess: (data, variables) => {
      if (data.success) {
        // Invalidate voice history query
        queryClient.invalidateQueries({ queryKey: ['ai-voice-history'] });
      }
    },
  });
}

export function useDownloadVoice() {
  return useMutation({
    mutationFn: ({ audioUrl, filename }: { audioUrl: string; filename?: string }) => 
      downloadAudio(audioUrl, filename),
  });
}

export function useVoiceHistory() {
  return useQuery({
    queryKey: ['ai-voice-history'],
    queryFn: getVoiceHistory,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function useClearVoiceHistory() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async () => clearVoiceHistory(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ai-voice-history'] });
    },
  });
}

// Combined History Hooks
export function useAllAIHistory() {
  const imageHistory = useImageHistory();
  const videoHistory = useVideoHistory();
  const voiceHistory = useVoiceHistory();
  
  return {
    imageHistory: imageHistory.data || [],
    videoHistory: videoHistory.data || [],
    voiceHistory: voiceHistory.data || [],
    isLoading: imageHistory.isLoading || videoHistory.isLoading || voiceHistory.isLoading,
    error: imageHistory.error || videoHistory.error || voiceHistory.error,
    refetch: () => {
      imageHistory.refetch();
      videoHistory.refetch();
      voiceHistory.refetch();
    },
  };
}

// Utility hook for API key validation
export function useValidateAPIKeys() {
  const hfKey = import.meta.env.VITE_HUGGINGFACE_API_KEY;
  const replicateKey = import.meta.env.VITE_REPLICATE_API_KEY;
  const elevenLabsKey = import.meta.env.VITE_ELEVENLABS_API_KEY;
  
  console.log('🔑 API Key Validation:', {
    hfKey: hfKey ? '✓ Present' : '✗ Missing',
    replicateKey: replicateKey ? '✓ Present' : '✗ Missing',
    elevenLabsKey: elevenLabsKey ? '✓ Present' : '✗ Missing',
  });

  return {
    hasHuggingFaceKey: !!hfKey,
    hasReplicateKey: !!replicateKey,
    hasElevenLabsKey: !!elevenLabsKey,
    allKeysPresent: !!(hfKey && replicateKey && elevenLabsKey),
  };
}
