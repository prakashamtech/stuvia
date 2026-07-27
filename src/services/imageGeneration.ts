/**
 * Production-Ready Image Generation Service
 * Supports multiple Hugging Face models with comprehensive error handling
 */

export interface ImageGenerationRequest {
  prompt: string;
  model?: string;
  width?: number;
  height?: number;
  steps?: number;
  guidance_scale?: number;
  negative_prompt?: string;
  num_images?: number;
}

export interface ImageGenerationResponse {
  success: boolean;
  images?: string[];
  error?: string;
  generation_time?: number;
  model_used?: string;
  metadata?: {
    prompt?: string;
    parameters?: any;
    api_response?: any;
    contentType?: string;
    size?: number;
    attempts?: number;
    error_code?: string;
    status_code?: number;
  };
}

export interface ImageGenerationHistory {
  id: string;
  prompt: string;
  images: string[];
  created_at: string;
  model: string;
  generation_time?: number;
  metadata?: any;
}

// Model configurations
export const SUPPORTED_MODELS = {
  'black-forest-labs/FLUX.1-dev': {
    name: 'FLUX.1-dev',
    description: 'High-quality image generation',
    maxSteps: 8,
    defaultSteps: 4,
    supportsNegativePrompt: false,
    supportsSize: false, // Fixed at 1024x1024
    recommendedGuidanceScale: 3.5,
  },
  'stabilityai/stable-diffusion-xl-base-1.0': {
    name: 'Stable Diffusion XL',
    description: 'Versatile image generation',
    maxSteps: 50,
    defaultSteps: 20,
    supportsNegativePrompt: true,
    supportsSize: true,
    recommendedGuidanceScale: 7.5,
  },
  'runwayml/stable-diffusion-v1-5': {
    name: 'Stable Diffusion v1.5',
    description: 'Classic stable diffusion',
    maxSteps: 50,
    defaultSteps: 20,
    supportsNegativePrompt: true,
    supportsSize: true,
    recommendedGuidanceScale: 7.5,
  },
} as const;

const DEFAULT_MODEL = 'black-forest-labs/FLUX.1-dev';
const FALLBACK_MODEL = 'stabilityai/stable-diffusion-xl-base-1.0';
const DEFAULT_WIDTH = 1024;
const DEFAULT_HEIGHT = 1024;
const DEFAULT_STEPS = 4;
const DEFAULT_GUIDANCE_SCALE = 3.5;
const DEFAULT_NUM_IMAGES = 1;

// Retry configuration
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000; // 1 second
const REQUEST_TIMEOUT = 60000; // 60 seconds

class ImageGenerationError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode?: number,
    public originalError?: any
  ) {
    super(message);
    this.name = 'ImageGenerationError';
  }
}

/**
 * Sleep utility for retry delays
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Validate request parameters
 */
function validateRequest(request: ImageGenerationRequest): void {
  if (!request.prompt || request.prompt.trim().length === 0) {
    throw new ImageGenerationError('Prompt is required', 'MISSING_PROMPT');
  }

  if (request.prompt.length > 1000) {
    throw new ImageGenerationError('Prompt too long (max 1000 characters)', 'PROMPT_TOO_LONG');
  }

  const modelConfig = SUPPORTED_MODELS[request.model || DEFAULT_MODEL];
  if (!modelConfig) {
    throw new ImageGenerationError(`Unsupported model: ${request.model}`, 'UNSUPPORTED_MODEL');
  }

  if (request.steps && (request.steps < 1 || request.steps > modelConfig.maxSteps)) {
    throw new ImageGenerationError(
      `Steps must be between 1 and ${modelConfig.maxSteps} for ${modelConfig.name}`,
      'INVALID_STEPS'
    );
  }

  if (request.guidance_scale && (request.guidance_scale < 0 || request.guidance_scale > 20)) {
    throw new ImageGenerationError('Guidance scale must be between 0 and 20', 'INVALID_GUIDANCE_SCALE');
  }
}

/**
 * Build request payload for Hugging Face API
 */
function buildRequestPayload(request: ImageGenerationRequest, modelOverride?: string): { inputs: string; parameters?: any } {
  const model = modelOverride || request.model || DEFAULT_MODEL;
  const modelConfig = SUPPORTED_MODELS[model];

  const payload: { inputs: string; parameters?: any } = {
    inputs: request.prompt.trim(),
  };

  // Add parameters based on model capabilities
  const parameters: any = {
    num_inference_steps: request.steps || modelConfig.defaultSteps,
    guidance_scale: request.guidance_scale || modelConfig.recommendedGuidanceScale,
    num_images_per_prompt: request.num_images || DEFAULT_NUM_IMAGES,
  };

  // Add negative prompt if supported
  if (modelConfig.supportsNegativePrompt && request.negative_prompt) {
    parameters.negative_prompt = request.negative_prompt;
  }

  // Add size parameters if supported
  if (modelConfig.supportsSize) {
    parameters.width = request.width || DEFAULT_WIDTH;
    parameters.height = request.height || DEFAULT_HEIGHT;
  }

  // Add model-specific parameters
  if (model === 'black-forest-labs/FLUX.1-dev') {
    // FLUX.1-dev specific parameters
    parameters.max_sequence_length = 512;
  }

  if (Object.keys(parameters).length > 0) {
    payload.parameters = parameters;
  }

  return payload;
}

/**
 * Handle API response
 */
async function handleResponse(response: Response, model: string, modelsToTry?: string[]): Promise<ImageGenerationResponse> {
  const contentType = response.headers.get('content-type');
  const startTime = Date.now();

  console.log('📡 Hugging Face Response:', {
    status: response.status,
    statusText: response.statusText,
    contentType,
    model,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    
    console.error('❌ Hugging Face API Error:', {
      status: response.status,
      statusText: response.statusText,
      error: errorData,
      model,
    });

    // Map HTTP status codes to user-friendly errors
    switch (response.status) {
      case 400:
        throw new ImageGenerationError(
          'Invalid request parameters. Please check your prompt and settings.',
          'BAD_REQUEST',
          response.status,
          errorData
        );
      case 401:
        throw new ImageGenerationError(
          'Invalid Hugging Face API key. Please check your VITE_HUGGINGFACE_API_KEY environment variable.',
          'INVALID_API_KEY',
          response.status,
          errorData
        );
      case 403:
        throw new ImageGenerationError(
          'Access to this model is restricted. Please accept the model license or try another model.',
          'FORBIDDEN_MODEL',
          response.status,
          errorData
        );
      case 404:
        throw new ImageGenerationError(
          `Model "${model}" not found or not available. The model might be loading temporarily unavailable.`,
          'MODEL_NOT_FOUND',
          response.status,
          errorData
        );
      case 429:
        throw new ImageGenerationError(
          'Rate limit exceeded. Please wait a moment and try again.',
          'RATE_LIMIT',
          response.status,
          errorData
        );
      case 503:
        throw new ImageGenerationError(
          'Model is currently loading. Please wait a moment and try again.',
          'MODEL_LOADING',
          response.status,
          errorData
        );
      default:
        throw new ImageGenerationError(
          errorData.error || `HTTP error! status: ${response.status}`,
          'UNKNOWN_ERROR',
          response.status,
          errorData
        );
    }
  }

  // Handle image response
  if (contentType?.includes('image')) {
    const imageBlob = await response.blob();
    const imageUrl = URL.createObjectURL(imageBlob);
    
    const generationTime = Date.now() - startTime;

    return {
      success: true,
      images: [imageUrl],
      generation_time: generationTime,
      model_used: model,
      metadata: {
        contentType,
        size: imageBlob.size,
      },
    };
  }

  // Handle JSON response (for models that return URLs)
  const data = await response.json();
  
  if (data.error) {
    throw new ImageGenerationError(
      data.error,
      'MODEL_ERROR',
      response.status,
      data
    );
  }

  const generationTime = Date.now() - startTime;

  // Handle different response formats
  let images: string[] = [];
  
  if (Array.isArray(data)) {
    images = data;
  } else if (data[0] && typeof data[0] === 'string') {
    images = [data[0]];
  } else if (data.url) {
    images = [data.url];
  } else if (data.images && Array.isArray(data.images)) {
    images = data.images;
  } else {
    console.warn('⚠️ Unexpected response format:', data);
    throw new ImageGenerationError(
      'Unexpected response format from API',
      'INVALID_RESPONSE',
      response.status,
      data
    );
  }

  return {
    success: true,
    images,
    generation_time: generationTime,
    model_used: model,
    metadata: {
      api_response: data,
    },
  };
}

/**
 * Generate image with retry logic and comprehensive error handling
 */
export async function generateImage(request: ImageGenerationRequest): Promise<ImageGenerationResponse> {
  const startTime = Date.now();
  const modelsToTry = request.model ? [request.model] : [DEFAULT_MODEL, FALLBACK_MODEL];
  
  console.log('🎨 Starting Image Generation:', {
    prompt: request.prompt.substring(0, 100) + (request.prompt.length > 100 ? '...' : ''),
    model: modelsToTry[0],
    steps: request.steps,
    guidance_scale: request.guidance_scale,
  });

  try {
    // Validate request
    validateRequest(request);

    // Get API key
    const apiKey = import.meta.env.VITE_HUGGINGFACE_API_KEY || import.meta.env.VITE_HF_API_KEY;
    
    if (!apiKey) {
      throw new ImageGenerationError(
        'Hugging Face API key not configured. Please set VITE_HUGGINGFACE_API_KEY or VITE_HF_API_KEY in your .env file.',
        'MISSING_API_KEY'
      );
    }

    // Build request payload
    const currentModel = modelsToTry[0];
    const payload = buildRequestPayload(request);
    
    console.log('📤 Request Payload:', {
      model: currentModel,
      payload: {
        inputs: payload.inputs.substring(0, 100) + (payload.inputs.length > 100 ? '...' : ''),
        parameters: payload.parameters,
      },
    });

    // Attempt request with retry logic
    let lastError: Error | null = null;
    
    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      try {
        console.log(`🔄 Attempt ${attempt}/${MAX_RETRIES} for model: ${currentModel}`);
        
        // Create AbortController for timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

        const response = await fetch(
          `https://api-inference.huggingface.co/models/${currentModel}`,
          {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${apiKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
            signal: controller.signal,
          }
        );

        clearTimeout(timeoutId);

        // Handle response
        const result = await handleResponse(response, currentModel, modelsToTry);
        
        console.log('✅ Image Generation Success:', {
          model: result.model_used,
          generationTime: result.generation_time,
          imageCount: result.images?.length,
        });

        return {
          ...result,
          metadata: {
            ...result.metadata,
            prompt: request.prompt,
            parameters: payload.parameters,
            attempts: attempt,
          },
        };

      } catch (error) {
        lastError = error as Error;
        
        console.error(`❌ Attempt ${attempt} failed:`, {
          error: lastError.message,
          code: (lastError as ImageGenerationError).code,
        });

        // Don't retry on certain errors
        if (lastError instanceof ImageGenerationError) {
          if (['MISSING_PROMPT', 'MISSING_API_KEY', 'INVALID_API_KEY', 'BAD_REQUEST'].includes(lastError.code)) {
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

    // This should never be reached, but TypeScript needs it
    throw lastError || new Error('Unknown error occurred');

  } catch (error) {
    const generationTime = Date.now() - startTime;
    
    console.error('💥 Image Generation Failed:', {
      error: error instanceof Error ? error.message : 'Unknown error',
      code: (error as ImageGenerationError).code,
      generationTime,
      model: modelsToTry[0],
    });

    if (error instanceof ImageGenerationError) {
      return {
        success: false,
        error: error.message,
        generation_time: generationTime,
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
      error: error instanceof Error ? error.message : 'Failed to generate image',
      generation_time: generationTime,
      metadata: {
        prompt: request.prompt,
        parameters: request,
      },
    };
  }
}

/**
 * Download image utility
 */
export async function downloadImage(imageUrl: string, filename: string = 'generated-image.png'): Promise<void> {
  try {
    const response = await fetch(imageUrl);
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
    throw new ImageGenerationError(
      'Failed to download image',
      'DOWNLOAD_ERROR',
      undefined,
      error
    );
  }
}

/**
 * History management functions
 */
export function saveToHistory(request: ImageGenerationRequest, response: ImageGenerationResponse): void {
  if (!response.success || !response.images) return;

  const historyItem: ImageGenerationHistory = {
    id: Date.now().toString(),
    prompt: request.prompt,
    images: response.images,
    created_at: new Date().toISOString(),
    model: response.model_used || DEFAULT_MODEL,
    generation_time: response.generation_time,
    metadata: response.metadata,
  };

  try {
    const history = getHistory();
    history.unshift(historyItem);
    
    // Keep only last 50 items
    if (history.length > 50) {
      history.splice(50);
    }

    localStorage.setItem('ai-image-history', JSON.stringify(history));
  } catch (error) {
    console.warn('Failed to save to history:', error);
  }
}

export function getHistory(): ImageGenerationHistory[] {
  try {
    const stored = localStorage.getItem('ai-image-history');
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.warn('Failed to load image generation history:', error);
    return [];
  }
}

export function clearHistory(): void {
  localStorage.removeItem('ai-image-history');
}

export function deleteFromHistory(id: string): void {
  try {
    const history = getHistory();
    const filtered = history.filter(item => item.id !== id);
    localStorage.setItem('ai-image-history', JSON.stringify(filtered));
  } catch (error) {
    console.warn('Failed to delete from history:', error);
  }
}

// Predefined prompts for inspiration
export const IMAGE_PROMPTS = [
  "A futuristic cityscape at sunset with flying cars",
  "A magical forest with glowing mushrooms and fairy lights",
  "A cyberpunk ninja in a neon-lit alley",
  "A serene mountain lake with northern lights",
  "A steampunk airship floating above clouds",
  "A cosmic jellyfish swimming through space",
  "An ancient temple hidden in a jungle",
  "A retro-style robot playing guitar",
  "A fantasy castle on a floating island",
  "A minimalist abstract composition",
];

export const IMAGE_STYLES = [
  { label: "Photorealistic", value: "photorealistic" },
  { label: "Digital Art", value: "digital art" },
  { label: "Oil Painting", value: "oil painting" },
  { label: "Watercolor", value: "watercolor" },
  { label: "Anime", value: "anime" },
  { label: "Cartoon", value: "cartoon" },
  { label: "3D Render", value: "3d render" },
  { label: "Pixel Art", value: "pixel art" },
];
