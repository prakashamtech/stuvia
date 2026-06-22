/**
 * Secure Video Generation Service
 * Uses backend proxy to hide API keys and provide better security
 */

export interface SecureVideoGenerationRequest {
  image: File;
  prompt?: string;
  duration?: number;
  fps?: number;
  motion_strength?: number;
  model?: string;
  seed?: number;
}

export interface SecureVideoGenerationResponse {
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

// Model configurations
export const SECURE_SUPPORTED_VIDEO_MODELS = {
  'stability-ai/stable-video-diffusion': {
    name: 'Stable Video Diffusion',
    description: 'High-quality image-to-video generation',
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
const DEFAULT_MOTION_STRENGTH = 127; // Backend uses 0-255 scale
const REQUEST_TIMEOUT = 300000; // 5 minutes for video generation

class SecureVideoGenerationError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode?: number,
    public originalError?: any
  ) {
    super(message);
    this.name = 'SecureVideoGenerationError';
  }
}

/**
 * Validate request parameters
 */
function validateSecureRequest(request: SecureVideoGenerationRequest): void {
  if (!request.image) {
    throw new SecureVideoGenerationError('Image file is required', 'MISSING_IMAGE');
  }

  if (!request.image.type.startsWith('image/')) {
    throw new SecureVideoGenerationError('Invalid file type. Please upload an image file.', 'INVALID_FILE_TYPE');
  }

  // Check file size (max 10MB for most models)
  const maxSize = 10 * 1024 * 1024; // 10MB
  if (request.image.size > maxSize) {
    throw new SecureVideoGenerationError('Image file too large. Maximum size is 10MB.', 'FILE_TOO_LARGE');
  }

  const modelConfig = SECURE_SUPPORTED_VIDEO_MODELS[request.model || DEFAULT_MODEL];
  if (!modelConfig) {
    throw new SecureVideoGenerationError(`Unsupported model: ${request.model}`, 'UNSUPPORTED_MODEL');
  }

  if (request.duration && (request.duration < 1 || request.duration > modelConfig.maxDuration)) {
    throw new SecureVideoGenerationError(
      `Duration must be between 1 and ${modelConfig.maxDuration} seconds for ${modelConfig.name}`,
      'INVALID_DURATION'
    );
  }

  if (request.fps && (request.fps < 1 || request.fps > modelConfig.maxFps)) {
    throw new SecureVideoGenerationError(
      `FPS must be between 1 and ${modelConfig.maxFps} for ${modelConfig.name}`,
      'INVALID_FPS'
    );
  }

  if (request.motion_strength && (request.motion_strength < 0 || request.motion_strength > 255)) {
    throw new SecureVideoGenerationError('Motion strength must be between 0 and 255', 'INVALID_MOTION_STRENGTH');
  }

  if (request.prompt && request.prompt.length > 500) {
    throw new SecureVideoGenerationError('Prompt too long (max 500 characters)', 'PROMPT_TOO_LONG');
  }
}

/**
 * Generate video through secure backend proxy
 */
export async function generateSecureVideo(request: SecureVideoGenerationRequest): Promise<SecureVideoGenerationResponse> {
  const startTime = Date.now();
  const model = request.model || DEFAULT_MODEL;
  
  console.log('🔒 Starting Secure Video Generation:', {
    prompt: request.prompt,
    duration: request.duration,
    fps: request.fps,
    motion_strength: request.motion_strength,
    model,
    imageSize: request.image?.size,
  });

  try {
    // Validate request
    validateSecureRequest(request);

    // Create FormData for file upload
    const formData = new FormData();
    formData.append('image', request.image);
    formData.append('prompt', request.prompt || 'A cinematic video with smooth motion');
    formData.append('model', model);
    
    // Add parameters
    const parameters = {
      duration: request.duration || DEFAULT_DURATION,
      fps: request.fps || DEFAULT_FPS,
      motion_strength: request.motion_strength || DEFAULT_MOTION_STRENGTH,
    };
    
    Object.entries(parameters).forEach(([key, value]) => {
      formData.append(key, value.toString());
    });

    console.log('📤 Sending to Backend Proxy:', {
      model,
      prompt: request.prompt,
      parameters,
      imageSize: request.image.size,
    });

    // Create AbortController for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

    const response = await fetch('/api/generate-video', {
      method: 'POST',
      body: formData,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    console.log('📡 Backend Response:', {
      status: response.status,
      statusText: response.statusText,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      
      console.error('❌ Backend Error:', {
        status: response.status,
        statusText: response.statusText,
        error: errorData,
      });

      throw new SecureVideoGenerationError(
        errorData.error || `Backend error: ${response.status}`,
        errorData.code || 'BACKEND_ERROR',
        response.status,
        errorData
      );
    }

    const data = await response.json();
    const generationTime = Date.now() - startTime;

    console.log('✅ Secure Video Generation Success:', {
      success: data.success,
      hasVideo: !!data.video_url,
      generationTime,
      model: data.model_used,
      predictionId: data.prediction_id,
    });

    return {
      success: data.success,
      video_url: data.video_url,
      error: data.error,
      generation_time: data.generation_time || generationTime,
      status: data.status,
      prediction_id: data.prediction_id,
      model_used: data.model_used,
      metadata: {
        prompt: request.prompt,
        parameters,
        api_response: data.metadata?.api_response,
        prediction_status: data.metadata?.prediction_status,
      },
    };

  } catch (error) {
    const generationTime = Date.now() - startTime;
    
    console.error('💥 Secure Video Generation Failed:', {
      error: error instanceof Error ? error.message : 'Unknown error',
      code: (error as SecureVideoGenerationError).code,
      generationTime,
      model,
    });

    if (error instanceof SecureVideoGenerationError) {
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
export async function downloadSecureVideo(videoUrl: string, filename: string = 'generated-video.mp4'): Promise<void> {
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
    throw new SecureVideoGenerationError(
      'Failed to download video',
      'DOWNLOAD_ERROR',
      undefined,
      error
    );
  }
}

// Predefined motion prompts
export const SECURE_VIDEO_PROMPTS = {
  subtle: "Subtle, gentle movement with smooth transitions",
  dynamic: "Dynamic motion with energy and movement",
  cinematic: "Cinematic camera movement with dramatic motion",
  natural: "Natural, realistic movement as if filmed",
  artistic: "Artistic, creative motion with visual effects",
};

export const SECURE_MOTION_STRENGTHS = [
  { label: "Very Subtle", value: 50 },
  { label: "Subtle", value: 100 },
  { label: "Moderate", value: 127 },
  { label: "Strong", value: 180 },
  { label: "Very Strong", value: 220 },
];

export const SECURE_VIDEO_DURATIONS = [
  { label: "1 second", value: 1 },
  { label: "2 seconds", value: 2 },
  { label: "3 seconds", value: 3 },
  { label: "4 seconds", value: 4 },
  { label: "5 seconds", value: 5 },
];
