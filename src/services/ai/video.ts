export interface VideoGenerationRequest {
  image: File;
  prompt?: string;
  duration?: number;
  fps?: number;
  motion_strength?: number;
}

export interface VideoGenerationResponse {
  success: boolean;
  video_url?: string;
  error?: string;
  generation_time?: number;
  status?: 'processing' | 'completed' | 'failed';
}

export interface VideoGenerationHistory {
  id: string;
  image_url: string;
  prompt?: string;
  video_url?: string;
  created_at: string;
  status: 'processing' | 'completed' | 'failed';
  generation_time?: number;
}

// Stable Video Diffusion configuration
const DEFAULT_DURATION = 2; // seconds
const DEFAULT_FPS = 30;
const DEFAULT_MOTION_STRENGTH = 0.5;

export async function generateVideo(request: VideoGenerationRequest): Promise<VideoGenerationResponse> {
  try {
    console.log('🎬 Video Generation Request (via server):', {
      prompt: request.prompt,
      duration: request.duration || DEFAULT_DURATION,
      fps: request.fps || DEFAULT_FPS,
      motion_strength: request.motion_strength || DEFAULT_MOTION_STRENGTH,
    });

    const formData = new FormData();
    formData.append('image', request.image);
    formData.append('prompt', request.prompt || "A cinematic video with smooth motion");
    formData.append('duration', (request.duration || DEFAULT_DURATION).toString());
    formData.append('fps', (request.fps || DEFAULT_FPS).toString());
    formData.append('motion_strength', (request.motion_strength || DEFAULT_MOTION_STRENGTH).toString());

    const startTime = Date.now();

    const response = await fetch('http://localhost:3001/api/generate-video', {
      method: 'POST',
      body: formData,
    });

    console.log('📡 Server Response Status:', response.status);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('❌ Server API Error:', {
        status: response.status,
        statusText: response.statusText,
        error: errorData,
      });
      
      throw new Error(errorData.error || `Server error: ${response.status}`);
    }

    const data = await response.json();
    const endTime = Date.now();
    const generationTime = endTime - startTime;

    console.log('✅ Video Generation Success:', {
      success: data.success,
      hasVideo: !!data.video_url,
      generationTime,
    });

    return {
      success: data.success,
      video_url: data.video_url,
      error: data.error,
      generation_time: data.generation_time || generationTime,
      status: data.status || 'completed',
    };
  } catch (error) {
    console.error('Video generation error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to generate video',
      status: 'failed',
    };
  }
}

async function pollForResult(predictionId: string, apiKey: string): Promise<any> {
  const maxAttempts = 60; // 5 minutes max
  const pollInterval = 5000; // 5 seconds

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      const response = await fetch(`https://api.replicate.com/v1/predictions/${predictionId}`, {
        headers: {
          'Authorization': `Token ${apiKey}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const prediction = await response.json();

      if (prediction.status === 'succeeded') {
        return {
          status: 'completed',
          video_url: prediction.output?.[0],
        };
      } else if (prediction.status === 'failed') {
        throw new Error(prediction.error || 'Video generation failed');
      }

      // Still processing, wait and retry
      await new Promise(resolve => setTimeout(resolve, pollInterval));
    } catch (error) {
      if (attempt === maxAttempts - 1) {
        throw error;
      }
      await new Promise(resolve => setTimeout(resolve, pollInterval));
    }
  }

  throw new Error('Video generation timed out');
}

async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve(reader.result as string);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export async function downloadVideo(videoUrl: string, filename: string = 'generated-video.mp4'): Promise<void> {
  try {
    const response = await fetch(videoUrl);
    const blob = await response.blob();
    
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Download error:', error);
    throw new Error('Failed to download video');
  }
}

export function saveToHistory(request: VideoGenerationRequest, response: VideoGenerationResponse): void {
  const historyItem: VideoGenerationHistory = {
    id: Date.now().toString(),
    image_url: URL.createObjectURL(request.image),
    prompt: request.prompt,
    video_url: response.video_url,
    created_at: new Date().toISOString(),
    status: response.status || 'processing',
    generation_time: response.generation_time,
  };

  const history = getHistory();
  history.unshift(historyItem);
  
  // Keep only last 20 items (videos are larger)
  if (history.length > 20) {
    history.splice(20);
  }

  localStorage.setItem('ai-video-history', JSON.stringify(history));
}

export function getHistory(): VideoGenerationHistory[] {
  try {
    const stored = localStorage.getItem('ai-video-history');
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.warn('Failed to load video generation history:', error);
    return [];
  }
}

export function clearHistory(): void {
  localStorage.removeItem('ai-video-history');
}

export function deleteFromHistory(id: string): void {
  const history = getHistory();
  const filtered = history.filter(item => item.id !== id);
  localStorage.setItem('ai-video-history', JSON.stringify(filtered));
}

export function updateHistoryItem(id: string, updates: Partial<VideoGenerationHistory>): void {
  const history = getHistory();
  const index = history.findIndex(item => item.id === id);
  
  if (index !== -1) {
    history[index] = { ...history[index], ...updates };
    localStorage.setItem('ai-video-history', JSON.stringify(history));
  }
}

// Predefined motion prompts
export const VIDEO_PROMPTS = {
  subtle: "Subtle, gentle movement with smooth transitions",
  dynamic: "Dynamic motion with energy and movement",
  cinematic: "Cinematic camera movement with dramatic motion",
  natural: "Natural, realistic movement as if filmed",
  artistic: "Artistic, creative motion with visual effects",
};

export const MOTION_STRENGTHS = [
  { label: "Very Subtle", value: 0.1 },
  { label: "Subtle", value: 0.3 },
  { label: "Moderate", value: 0.5 },
  { label: "Strong", value: 0.7 },
  { label: "Very Strong", value: 0.9 },
];

export const VIDEO_DURATIONS = [
  { label: "1 second", value: 1 },
  { label: "2 seconds", value: 2 },
  { label: "3 seconds", value: 3 },
  { label: "4 seconds", value: 4 },
  { label: "5 seconds", value: 5 },
];
