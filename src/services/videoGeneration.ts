/**
 * Production-Ready Video Generation Service
 * Supports multiple Replicate models with comprehensive error handling
 */

export interface VideoGenerationRequest {
  image: File;
  prompt?: string;
  duration?: number;
  fps?: number;
  motion_strength?: number;
  model?: string;
  seed?: number;
}

function normalizeMotionStrength(value?: number): number | undefined {
  if (value === undefined || Number.isNaN(value)) {
    return undefined;
  }

  if (value <= 1) {
    return Math.round(value * 255);
  }

  return Math.round(value);
}

export interface VideoGenerationResponse {
  success: boolean;
  video_url?: string;
  error?: string;
  generation_time?: number;
  status?: 'processing' | 'completed' | 'failed' | 'canceled';
  prediction_id?: string;
  model_used?: string;
  metadata?: {
    prompt?: string;
    parameters?: any;
    api_response?: any;
    prediction_status?: string;
    error_code?: string;
    status_code?: number;
  };
}

export interface VideoGenerationHistory {
  id: string;
  image_url: string;
  prompt?: string;
  video_url?: string;
  created_at: string;
  status: 'processing' | 'completed' | 'failed' | 'canceled';
  generation_time?: number;
  model: string;
  prediction_id?: string;
  metadata?: any;
}

// Model configurations
export const SUPPORTED_VIDEO_MODELS = {
  'stability-ai/stable-video-diffusion': {
    name: 'Stable Video Diffusion',
    description: 'High-quality image-to-video generation',
    version: '5599ed30f032f1a5bd2384a99833c89ec238d6ab35a1b60616a637e978b67d15',
    maxDuration: 5,
    maxFps: 30,
    defaultDuration: 2,
    defaultFps: 30,
    supportsMotionStrength: true,
    supportsSeed: true,
  },
  'stability-ai/stable-video-diffusion-img2vid-xt': {
    name: 'SVD Img2Vid XT',
    description: 'Extended Stable Video Diffusion',
    version: 'aa1ab1792e10d821c552018c97748c20eddb218817c623675bffb30b29c74ea7',
    maxDuration: 5,
    maxFps: 30,
    defaultDuration: 2,
    defaultFps: 30,
    supportsMotionStrength: true,
    supportsSeed: true,
  },
  'lucataco/animated-stable-video-diffusion': {
    name: 'Animated SVD',
    description: 'Animated video generation',
    version: 'bda5ad61-b755-4ee9-b926-6d591a2c5a7b',
    maxDuration: 4,
    maxFps: 30,
    defaultDuration: 2,
    defaultFps: 30,
    supportsMotionStrength: true,
    supportsSeed: true,
  },
} as const;

const DEFAULT_MODEL = 'stability-ai/stable-video-diffusion';
const DEFAULT_DURATION = 2; // seconds
const DEFAULT_FPS = 30;
const DEFAULT_MOTION_STRENGTH = 127; // Replicate uses 0-255 scale
const MAX_RETRIES = 3;
const RETRY_DELAY = 2000; // 2 seconds
const POLLING_INTERVAL = 5000; // 5 seconds
const MAX_POLLING_TIME = 300000; // 5 minutes
const REQUEST_TIMEOUT = 60000; // 60 seconds

class VideoGenerationError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode?: number,
    public originalError?: any
  ) {
    super(message);
    this.name = 'VideoGenerationError';
  }
}

/**
 * Sleep utility for delays
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Convert file to base64
 */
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

/**
 * Validate request parameters
 */
function validateRequest(request: VideoGenerationRequest): void {
  if (!request.image) {
    throw new VideoGenerationError('Image file is required', 'MISSING_IMAGE');
  }

  if (!request.image.type.startsWith('image/')) {
    throw new VideoGenerationError('Invalid file type. Please upload an image file.', 'INVALID_FILE_TYPE');
  }

  // Check file size (max 10MB for most models)
  const maxSize = 10 * 1024 * 1024; // 10MB
  if (request.image.size > maxSize) {
    throw new VideoGenerationError('Image file too large. Maximum size is 10MB.', 'FILE_TOO_LARGE');
  }

  const modelConfig = SUPPORTED_VIDEO_MODELS[request.model || DEFAULT_MODEL];
  if (!modelConfig) {
    throw new VideoGenerationError(`Unsupported model: ${request.model}`, 'UNSUPPORTED_MODEL');
  }

  if (request.duration && (request.duration < 1 || request.duration > modelConfig.maxDuration)) {
    throw new VideoGenerationError(
      `Duration must be between 1 and ${modelConfig.maxDuration} seconds for ${modelConfig.name}`,
      'INVALID_DURATION'
    );
  }

  if (request.fps && (request.fps < 1 || request.fps > modelConfig.maxFps)) {
    throw new VideoGenerationError(
      `FPS must be between 1 and ${modelConfig.maxFps} for ${modelConfig.name}`,
      'INVALID_FPS'
    );
  }

  if (request.motion_strength && (request.motion_strength < 0 || request.motion_strength > 255)) {
    throw new VideoGenerationError('Motion strength must be between 0-1 or 0-255', 'INVALID_MOTION_STRENGTH');
  }

  if (request.prompt && request.prompt.length > 500) {
    throw new VideoGenerationError('Prompt too long (max 500 characters)', 'PROMPT_TOO_LONG');
  }
}

/**
 * Build request payload for Replicate API
 */
function buildRequestPayload(request: VideoGenerationRequest): { version: string; input: any } {
  const model = request.model || DEFAULT_MODEL;
  const modelConfig = SUPPORTED_VIDEO_MODELS[model];

  const normalizedMotionStrength = normalizeMotionStrength(request.motion_strength);

  const payload: { version: string; input: any } = {
    version: modelConfig.version,
    input: {
      image: null, // Will be set after file conversion
      prompt: request.prompt || "A cinematic video with smooth motion",
      num_frames: (request.fps || modelConfig.defaultFps) * (request.duration || modelConfig.defaultDuration),
      fps: request.fps || modelConfig.defaultFps,
      decode_latents: true,
    },
  };

  // Add motion strength if supported
  if (modelConfig.supportsMotionStrength) {
    payload.input.motion_bucket_id = normalizedMotionStrength ?? DEFAULT_MOTION_STRENGTH;
  }

  // Add seed if supported
  if (modelConfig.supportsSeed && request.seed) {
    payload.input.seed = request.seed;
  }

  return payload;
}

/**
 * Create prediction on Replicate
 */
async function createPrediction(payload: any, apiKey: string): Promise<any> {
  console.log('📤 Creating Replicate Prediction:', {
    version: payload.version.substring(0, 10) + '...',
    input_keys: Object.keys(payload.input),
  });

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

  const response = await fetch('https://api.replicate.com/v1/predictions', {
    method: 'POST',
    headers: {
      'Authorization': `Token ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
    signal: controller.signal,
  });

  clearTimeout(timeoutId);

  console.log('📡 Replicate Create Response:', {
    status: response.status,
    statusText: response.statusText,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    
    console.error('❌ Replicate Create Error:', {
      status: response.status,
      statusText: response.statusText,
      error: errorData,
    });

    switch (response.status) {
      case 400:
        throw new VideoGenerationError(
          'Invalid request parameters. Please check your image and settings.',
          'BAD_REQUEST',
          response.status,
          errorData
        );
      case 401:
        throw new VideoGenerationError(
          'Invalid Replicate API key. Please check your VITE_REPLICATE_API_KEY environment variable.',
          'INVALID_API_KEY',
          response.status,
          errorData
        );
      case 402:
        throw new VideoGenerationError(
          'Insufficient credits in your Replicate account. Please add credits to continue.',
          'INSUFFICIENT_CREDITS',
          response.status,
          errorData
        );
      case 404:
        throw new VideoGenerationError(
          'Model version not found. The video generation model might be unavailable.',
          'MODEL_NOT_FOUND',
          response.status,
          errorData
        );
      case 429:
        throw new VideoGenerationError(
          'Rate limit exceeded. Please wait a moment and try again.',
          'RATE_LIMIT',
          response.status,
          errorData
        );
      default:
        throw new VideoGenerationError(
          errorData.detail || `HTTP error! status: ${response.status}`,
          'UNKNOWN_ERROR',
          response.status,
          errorData
        );
    }
  }

  return await response.json();
}

/**
 * Poll prediction status
 */
async function pollPredictionStatus(predictionId: string, apiKey: string): Promise<any> {
  const startTime = Date.now();
  let attempts = 0;

  console.log('🔄 Starting prediction polling:', { predictionId });

  while (Date.now() - startTime < MAX_POLLING_TIME) {
    attempts++;
    
    try {
      console.log(`📊 Polling attempt ${attempts} for prediction ${predictionId}`);

      const response = await fetch(`https://api.replicate.com/v1/predictions/${predictionId}`, {
        headers: {
          'Authorization': `Token ${apiKey}`,
        },
      });

      if (!response.ok) {
        throw new VideoGenerationError(
          `Failed to poll prediction status: ${response.status}`,
          'POLLING_ERROR',
          response.status
        );
      }

      const prediction = await response.json();

      console.log(`📈 Prediction Status (${attempts}):`, {
        id: prediction.id,
        status: prediction.status,
        created_at: prediction.created_at,
        completed_at: prediction.completed_at,
        error: prediction.error,
      });

      if (prediction.status === 'succeeded') {
        console.log('✅ Prediction succeeded:', {
          output: prediction.output,
          latency: prediction.latency,
        });
        return prediction;
      } else if (prediction.status === 'failed') {
        console.error('❌ Prediction failed:', {
          error: prediction.error,
          logs: prediction.logs,
        });
        throw new VideoGenerationError(
          prediction.error || 'Video generation failed',
          'PREDICTION_FAILED',
          undefined,
          prediction
        );
      } else if (prediction.status === 'canceled') {
        throw new VideoGenerationError(
          'Video generation was canceled',
          'PREDICTION_CANCELED',
          undefined,
          prediction
        );
      }

      // Still processing, wait and retry
      await sleep(POLLING_INTERVAL);

    } catch (error) {
      console.error(`❌ Polling attempt ${attempts} failed:`, error);
      
      if (error instanceof VideoGenerationError && error.code === 'PREDICTION_FAILED') {
        throw error;
      }
      
      // If this is a network error, continue polling
      if (attempts < 60) { // Max 5 minutes of polling
        await sleep(POLLING_INTERVAL);
      } else {
        throw new VideoGenerationError(
          'Video generation timed out',
          'TIMEOUT',
          undefined,
          error
        );
      }
    }
  }

  throw new VideoGenerationError(
    'Video generation timed out after maximum polling time',
    'TIMEOUT'
  );
}

/**
 * Generate video with comprehensive error handling
 */
export async function generateVideo(request: VideoGenerationRequest): Promise<VideoGenerationResponse> {
  const startTime = Date.now();
  const model = request.model || DEFAULT_MODEL;
  
  console.log('🎬 Starting Video Generation:', {
    model,
    prompt: request.prompt,
    duration: request.duration,
    fps: request.fps,
    motion_strength: request.motion_strength,
    imageSize: request.image?.size,
  });

  try {
    // Validate request
    validateRequest(request);

    // Get API key
    const apiKey = import.meta.env.VITE_REPLICATE_API_KEY || import.meta.env.VITE_REPLICATE_API_TOKEN;
    
    if (!apiKey) {
      throw new VideoGenerationError(
        'Replicate API key not configured. Please set VITE_REPLICATE_API_KEY or VITE_REPLICATE_API_TOKEN in your .env file.',
        'MISSING_API_KEY'
      );
    }

    // Convert image to base64
    console.log('🔄 Converting image to base64...');
    const imageBase64 = await fileToBase64(request.image);

    // Build request payload
    const payload = buildRequestPayload(request);
    payload.input.image = `data:image/${request.image.type.split('/')[1]};base64,${imageBase64}`;
    
    console.log('📤 Request Payload:', {
      model,
      version: payload.version.substring(0, 10) + '...',
      input_keys: Object.keys(payload.input),
      prompt: payload.input.prompt,
      num_frames: payload.input.num_frames,
      fps: payload.input.fps,
    });

    // Create prediction with retry logic
    let prediction: any = null;
    let lastError: Error | null = null;
    
    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      try {
        console.log(`🔄 Create prediction attempt ${attempt}/${MAX_RETRIES}`);
        prediction = await createPrediction(payload, apiKey);
        break; // Success
      } catch (error) {
        lastError = error as Error;
        
        console.error(`❌ Create prediction attempt ${attempt} failed:`, {
          error: lastError.message,
          code: (lastError as VideoGenerationError).code,
        });

        // Don't retry on certain errors
        if (lastError instanceof VideoGenerationError) {
          if (['MISSING_IMAGE', 'INVALID_FILE_TYPE', 'FILE_TOO_LARGE', 'MISSING_API_KEY', 'INVALID_API_KEY', 'INSUFFICIENT_CREDITS'].includes(lastError.code)) {
            throw lastError;
          }
        }

        // If this is the last attempt, throw the error
        if (attempt === MAX_RETRIES) {
          throw lastError;
        }

        // Wait before retry
        await sleep(RETRY_DELAY * attempt);
      }
    }

    if (!prediction) {
      throw lastError || new VideoGenerationError('Failed to create prediction', 'CREATE_FAILED');
    }

    console.log('✅ Prediction created:', {
      id: prediction.id,
      status: prediction.status,
    });

    // Poll for completion
    console.log('⏳ Waiting for video generation to complete...');
    const completedPrediction = await pollPredictionStatus(prediction.id, apiKey);
    
    const generationTime = Date.now() - startTime;

    // Extract video URL from output
    let videoUrl: string | undefined;
    
    if (completedPrediction.output) {
      if (Array.isArray(completedPrediction.output) && completedPrediction.output.length > 0) {
        videoUrl = completedPrediction.output[0];
      } else if (typeof completedPrediction.output === 'string') {
        videoUrl = completedPrediction.output;
      } else if (completedPrediction.output.url) {
        videoUrl = completedPrediction.output.url;
      }
    }

    if (!videoUrl) {
      throw new VideoGenerationError(
        'No video URL returned from API',
        'NO_VIDEO_URL',
        undefined,
        completedPrediction
      );
    }

    console.log('✅ Video Generation Success:', {
      predictionId: prediction.id,
      videoUrl,
      generationTime,
      model,
    });

    return {
      success: true,
      video_url: videoUrl,
      generation_time: generationTime,
      status: 'completed',
      prediction_id: prediction.id,
      model_used: model,
      metadata: {
        prompt: request.prompt,
        parameters: payload.input,
        api_response: completedPrediction,
        prediction_status: completedPrediction.status,
      },
    };

  } catch (error) {
    const generationTime = Date.now() - startTime;
    
    console.error('💥 Video Generation Failed:', {
      error: error instanceof Error ? error.message : 'Unknown error',
      code: (error as VideoGenerationError).code,
      generationTime,
      model,
    });

    if (error instanceof VideoGenerationError) {
      return {
        success: false,
        error: error.message,
        generation_time: generationTime,
        status: 'failed',
        metadata: {
          prompt: request.prompt,
          parameters: request,
          error_code: error.code,
          status_code: error.statusCode,
        },
      };
    }

    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to generate video',
      generation_time: generationTime,
      status: 'failed',
      metadata: {
        prompt: request.prompt,
        parameters: request,
      },
    };
  }
}

/**
 * Download video utility
 */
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
    throw new VideoGenerationError(
      'Failed to download video',
      'DOWNLOAD_ERROR',
      undefined,
      error
    );
  }
}

/**
 * History management functions
 */
export function saveToHistory(request: VideoGenerationRequest, response: VideoGenerationResponse): void {
  const historyItem: VideoGenerationHistory = {
    id: Date.now().toString(),
    image_url: URL.createObjectURL(request.image),
    prompt: request.prompt,
    video_url: response.video_url,
    created_at: new Date().toISOString(),
    status: response.status || 'processing',
    generation_time: response.generation_time,
    model: response.model_used || DEFAULT_MODEL,
    prediction_id: response.prediction_id,
    metadata: response.metadata,
  };

  try {
    const history = getHistory();
    history.unshift(historyItem);
    
    // Keep only last 20 items (videos are larger)
    if (history.length > 20) {
      history.splice(20);
    }

    localStorage.setItem('ai-video-history', JSON.stringify(history));
  } catch (error) {
    console.warn('Failed to save to history:', error);
  }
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
  try {
    const history = getHistory();
    const filtered = history.filter(item => item.id !== id);
    localStorage.setItem('ai-video-history', JSON.stringify(filtered));
  } catch (error) {
    console.warn('Failed to delete from history:', error);
  }
}

export function updateHistoryItem(id: string, updates: Partial<VideoGenerationHistory>): void {
  try {
    const history = getHistory();
    const index = history.findIndex(item => item.id === id);
    
    if (index !== -1) {
      history[index] = { ...history[index], ...updates };
      localStorage.setItem('ai-video-history', JSON.stringify(history));
    }
  } catch (error) {
    console.warn('Failed to update history item:', error);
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
  { label: "Very Subtle", value: 50 },
  { label: "Subtle", value: 100 },
  { label: "Moderate", value: 127 },
  { label: "Strong", value: 180 },
  { label: "Very Strong", value: 220 },
];

export const VIDEO_DURATIONS = [
  { label: "1 second", value: 1 },
  { label: "2 seconds", value: 2 },
  { label: "3 seconds", value: 3 },
  { label: "4 seconds", value: 4 },
  { label: "5 seconds", value: 5 },
];
