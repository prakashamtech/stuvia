/**
 * Secure Image Generation Service
 * Uses backend proxy to hide API keys and provide better security
 */

export interface SecureImageGenerationRequest {
  prompt: string;
  model?: string;
  steps?: number;
  guidance_scale?: number;
  negative_prompt?: string;
  num_images?: number;
}

export interface SecureImageGenerationResponse {
  success: boolean;
  images?: string[];
  error?: string;
  generation_time?: number;
  model_used?: string;
  metadata?: {
    prompt?: string;
    parameters?: any;
    api_response?: any;
    error_code?: string;
    status_code?: number;
  };
}

// Model configurations
export const SECURE_SUPPORTED_MODELS = {
  'black-forest-labs/FLUX.1-dev': {
    name: 'FLUX.1-dev',
    description: 'High-quality image generation',
    maxSteps: 8,
    defaultSteps: 4,
    supportsNegativePrompt: false,
    recommendedGuidanceScale: 3.5,
  },
  'stabilityai/stable-diffusion-xl-base-1.0': {
    name: 'Stable Diffusion XL',
    description: 'Versatile image generation',
    maxSteps: 50,
    defaultSteps: 20,
    supportsNegativePrompt: true,
    recommendedGuidanceScale: 7.5,
  },
  'runwayml/stable-diffusion-v1-5': {
    name: 'Stable Diffusion v1.5',
    description: 'Classic stable diffusion',
    maxSteps: 50,
    defaultSteps: 20,
    supportsNegativePrompt: true,
    recommendedGuidanceScale: 7.5,
  },
} as const;

const DEFAULT_MODEL = 'black-forest-labs/FLUX.1-dev';
const DEFAULT_STEPS = 4;
const DEFAULT_GUIDANCE_SCALE = 3.5;
const DEFAULT_NUM_IMAGES = 1;
const REQUEST_TIMEOUT = 120000; // 2 minutes for backend proxy

class SecureImageGenerationError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode?: number,
    public originalError?: any
  ) {
    super(message);
    this.name = 'SecureImageGenerationError';
  }
}

/**
 * Validate request parameters
 */
function validateSecureRequest(request: SecureImageGenerationRequest): void {
  if (!request.prompt || request.prompt.trim().length === 0) {
    throw new SecureImageGenerationError('Prompt is required', 'MISSING_PROMPT');
  }

  if (request.prompt.length > 1000) {
    throw new SecureImageGenerationError('Prompt too long (max 1000 characters)', 'PROMPT_TOO_LONG');
  }

  const modelConfig = SECURE_SUPPORTED_MODELS[request.model || DEFAULT_MODEL];
  if (!modelConfig) {
    throw new SecureImageGenerationError(`Unsupported model: ${request.model}`, 'UNSUPPORTED_MODEL');
  }

  if (request.steps && (request.steps < 1 || request.steps > modelConfig.maxSteps)) {
    throw new SecureImageGenerationError(
      `Steps must be between 1 and ${modelConfig.maxSteps} for ${modelConfig.name}`,
      'INVALID_STEPS'
    );
  }

  if (request.guidance_scale && (request.guidance_scale < 0 || request.guidance_scale > 20)) {
    throw new SecureImageGenerationError('Guidance scale must be between 0 and 20', 'INVALID_GUIDANCE_SCALE');
  }
}

/**
 * Generate image through secure backend proxy
 */
export async function generateSecureImage(request: SecureImageGenerationRequest): Promise<SecureImageGenerationResponse> {
  const startTime = Date.now();
  const model = request.model || DEFAULT_MODEL;
  
  console.log('🔒 Starting Secure Image Generation:', {
    prompt: request.prompt.substring(0, 100) + (request.prompt.length > 100 ? '...' : ''),
    model,
    steps: request.steps,
    guidance_scale: request.guidance_scale,
  });

  try {
    // Validate request
    validateSecureRequest(request);

    // Get model configuration first
    const modelConfig = SECURE_SUPPORTED_MODELS[model];
    
    // Build request payload for backend
    const payload = {
      prompt: request.prompt.trim(),
      model,
      parameters: {
        num_inference_steps: request.steps || DEFAULT_STEPS,
        guidance_scale: request.guidance_scale || DEFAULT_GUIDANCE_SCALE,
        num_images_per_prompt: request.num_images || DEFAULT_NUM_IMAGES,
        ...(modelConfig.supportsNegativePrompt && request.negative_prompt && { negative_prompt: request.negative_prompt }),
      },
    };

    console.log('📤 Sending to Backend Proxy:', {
      model,
      promptLength: payload.prompt.length,
      hasParameters: Object.keys(payload.parameters).length > 0,
    });

    // Create AbortController for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

    const response = await fetch('/api/generate-image', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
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

      throw new SecureImageGenerationError(
        errorData.error || `Backend error: ${response.status}`,
        errorData.code || 'BACKEND_ERROR',
        response.status,
        errorData
      );
    }

    const data = await response.json();
    const generationTime = Date.now() - startTime;

    console.log('✅ Secure Image Generation Success:', {
      success: data.success,
      imageCount: data.images?.length,
      generationTime,
      model: data.model_used,
    });

    return {
      success: data.success,
      images: data.images,
      error: data.error,
      generation_time: data.generation_time || generationTime,
      model_used: data.model_used,
      metadata: {
        prompt: request.prompt,
        parameters: payload.parameters,
        api_response: data.metadata?.api_response,
      },
    };

  } catch (error) {
    const generationTime = Date.now() - startTime;
    
    console.error('💥 Secure Image Generation Failed:', {
      error: error instanceof Error ? error.message : 'Unknown error',
      code: (error as SecureImageGenerationError).code,
      generationTime,
      model,
    });

    if (error instanceof SecureImageGenerationError) {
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
export async function downloadSecureImage(imageUrl: string, filename: string = 'generated-image.png'): Promise<void> {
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
    throw new SecureImageGenerationError(
      'Failed to download image',
      'DOWNLOAD_ERROR',
      undefined,
      error
    );
  }
}

/**
 * Check backend health
 */
export async function checkBackendHealth(): Promise<{
  healthy: boolean;
  services: {
    huggingFace: boolean;
    replicate: boolean;
    elevenLabs: boolean;
  };
  error?: string;
}> {
  try {
    const response = await fetch('/api/health');
    
    if (!response.ok) {
      throw new Error(`Backend health check failed: ${response.status}`);
    }

    const data = await response.json();
    
    return {
      healthy: data.status === 'healthy',
      services: data.services,
    };
  } catch (error) {
    console.error('Backend health check failed:', error);
    return {
      healthy: false,
      services: {
        huggingFace: false,
        replicate: false,
        elevenLabs: false,
      },
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

// Predefined prompts for inspiration
export const SECURE_IMAGE_PROMPTS = [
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

export const SECURE_IMAGE_STYLES = [
  { label: "Photorealistic", value: "photorealistic" },
  { label: "Digital Art", value: "digital art" },
  { label: "Oil Painting", value: "oil painting" },
  { label: "Watercolor", value: "watercolor" },
  { label: "Anime", value: "anime" },
  { label: "Cartoon", value: "cartoon" },
  { label: "3D Render", value: "3d render" },
  { label: "Pixel Art", value: "pixel art" },
];
