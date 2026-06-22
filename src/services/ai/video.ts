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
    const apiKey = import.meta.env.VITE_REPLICATE_API_KEY;
    
    if (!apiKey) {
      throw new Error('Replicate API key is not configured');
    }

    console.log('🎬 Video Generation Request:', {
      prompt: request.prompt,
      duration: request.duration || DEFAULT_DURATION,
      fps: request.fps || DEFAULT_FPS,
      motion_strength: request.motion_strength || DEFAULT_MOTION_STRENGTH,
      apiKey: apiKey ? '✓ Present' : '✗ Missing'
    });

    // Convert image to base64
    const imageBase64 = await fileToBase64(request.image);
    
    const requestBody = {
      version: "5599ed30f032f1a5bd2384a99833c89ec238d6ab35a1b60616a637e978b67d15", // Correct SVD version
      input: {
        image: imageBase64,
        prompt: request.prompt || "A cinematic video with smooth motion",
        num_frames: (request.fps || DEFAULT_FPS) * (request.duration || DEFAULT_DURATION),
        fps: request.fps || DEFAULT_FPS,
        motion_bucket_id: Math.floor((request.motion_strength || DEFAULT_MOTION_STRENGTH) * 127),
        decode_latents: true,
      },
    };

    const startTime = Date.now();

    console.log('📡 Sending to Replicate API:', requestBody);

    // Start prediction
    const response = await fetch('https://api.replicate.com/v1/predictions', {
      method: 'POST',
      headers: {
        'Authorization': `Token ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    console.log('📡 Replicate Response Status:', response.status);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('❌ Replicate API Error:', {
        status: response.status,
        statusText: response.statusText,
        error: errorData,
        requestBody: requestBody
      });
      
      // Specific error messages
      if (response.status === 401) {
        throw new Error('Invalid Replicate API key. Please check your VITE_REPLICATE_API_KEY environment variable.');
      } else if (response.status === 402) {
        throw new Error('Insufficient credits in your Replicate account. Please add credits to continue.');
      } else if (response.status === 404) {
        throw new Error('Model version not found. The Stable Video Diffusion model might be unavailable.');
      } else if (response.status === 429) {
        throw new Error('Rate limit exceeded. Please wait a moment and try again.');
      }
      
      throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
    }

    const prediction = await response.json();
    
    // Poll for completion
    const result = await pollForResult(prediction.id, apiKey);
    
    const endTime = Date.now();
    const generationTime = endTime - startTime;

    return {
      success: true,
      video_url: result.video_url,
      generation_time: generationTime,
      status: result.status,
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
      const result = reader.result as string;
      // Remove data URL prefix to get just the base64
      const base64 = result.split(',')[1];
      resolve(base64);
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
