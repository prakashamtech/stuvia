export interface ImageGenerationRequest {
  prompt: string;
  model?: string;
  width?: number;
  height?: number;
  steps?: number;
  guidance_scale?: number;
}

export interface ImageGenerationResponse {
  success: boolean;
  images?: string[];
  error?: string;
  generation_time?: number;
}

export interface ImageGenerationHistory {
  id: string;
  prompt: string;
  images: string[];
  created_at: string;
  model: string;
}

// FLUX.1-dev model configuration
const DEFAULT_MODEL = "black-forest-labs/FLUX.1-dev";
const DEFAULT_WIDTH = 1024;
const DEFAULT_HEIGHT = 1024;
const DEFAULT_STEPS = 4;
const DEFAULT_GUIDANCE_SCALE = 3.5;

export async function generateImage(request: ImageGenerationRequest): Promise<ImageGenerationResponse> {
  try {
    const apiKey = import.meta.env.VITE_HUGGINGFACE_API_KEY;
    
    if (!apiKey) {
      throw new Error('Hugging Face API key is not configured');
    }

    console.log('🎨 Image Generation Request:', {
      prompt: request.prompt,
      model: request.model || DEFAULT_MODEL,
      apiKey: apiKey ? '✓ Present' : '✗ Missing'
    });

    const requestBody = {
      inputs: request.prompt,
      parameters: {
        num_inference_steps: request.steps || DEFAULT_STEPS,
        guidance_scale: request.guidance_scale || DEFAULT_GUIDANCE_SCALE,
        num_images_per_prompt: 1,
        max_sequence_length: 512,
      },
    };

    const startTime = Date.now();

    const response = await fetch(
      `https://api-inference.huggingface.co/models/${request.model || DEFAULT_MODEL}`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      }
    );

    console.log('📡 Hugging Face Response Status:', response.status);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('❌ Hugging Face API Error:', {
        status: response.status,
        statusText: response.statusText,
        error: errorData,
        requestBody: requestBody
      });
      
      // Specific error messages
      if (response.status === 401) {
        throw new Error('Invalid Hugging Face API key. Please check your VITE_HUGGINGFACE_API_KEY environment variable.');
      } else if (response.status === 404) {
        throw new Error('Model not found or not available. The FLUX.1-dev model might be loading or unavailable.');
      } else if (response.status === 429) {
        throw new Error('Rate limit exceeded. Please wait a moment and try again.');
      } else if (response.status === 503) {
        throw new Error('Model is currently loading. Please wait a moment and try again.');
      }
      
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }

    // Handle image response
    const contentType = response.headers.get('content-type');
    
    if (contentType?.includes('image')) {
      const imageBlob = await response.blob();
      const imageUrl = URL.createObjectURL(imageBlob);
      
      const endTime = Date.now();
      const generationTime = endTime - startTime;

      return {
        success: true,
        images: [imageUrl],
        generation_time: generationTime,
      };
    } else {
      // Handle JSON response (for models that return JSON)
      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }

      const endTime = Date.now();
      const generationTime = endTime - startTime;

      return {
        success: true,
        images: Array.isArray(data) ? data : [data],
        generation_time: generationTime,
      };
    }
  } catch (error) {
    console.error('Image generation error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to generate image',
    };
  }
}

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
    throw new Error('Failed to download image');
  }
}

export function saveToHistory(request: ImageGenerationRequest, response: ImageGenerationResponse): void {
  if (!response.success || !response.images) return;

  const historyItem: ImageGenerationHistory = {
    id: Date.now().toString(),
    prompt: request.prompt,
    images: response.images,
    created_at: new Date().toISOString(),
    model: request.model || DEFAULT_MODEL,
  };

  const history = getHistory();
  history.unshift(historyItem);
  
  // Keep only last 50 items
  if (history.length > 50) {
    history.splice(50);
  }

  localStorage.setItem('ai-image-history', JSON.stringify(history));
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
  const history = getHistory();
  const filtered = history.filter(item => item.id !== id);
  localStorage.setItem('ai-image-history', JSON.stringify(filtered));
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
