/**
 * Backend API Route for Image Generation
 * Secures Hugging Face API keys and provides proxy functionality
 */

import { NextRequest, NextResponse } from 'next/server';

// Hugging Face API configuration
const HF_API_URL = 'https://api-inference.huggingface.co/models';
const HF_API_KEY = process.env.HF_API_KEY; // Server-side environment variable

export async function POST(request: NextRequest) {
  try {
    // Validate API key
    if (!HF_API_KEY) {
      console.error('❌ Hugging Face API key not configured on server');
      return NextResponse.json(
        { 
          success: false, 
          error: 'Image generation service not configured' 
        },
        { status: 500 }
      );
    }

    // Parse request body
    const body = await request.json();
    const { prompt, model = 'black-forest-labs/FLUX.1-dev', parameters = {} } = body;

    // Validate request
    if (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Prompt is required and must be a non-empty string' 
        },
        { status: 400 }
      );
    }

    if (prompt.length > 1000) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Prompt too long (max 1000 characters)' 
        },
        { status: 400 }
      );
    }

    console.log('🎨 Backend Image Generation Request:', {
      prompt: prompt.substring(0, 100) + (prompt.length > 100 ? '...' : ''),
      model,
      hasParameters: Object.keys(parameters).length > 0,
    });

    // Build request payload for Hugging Face API
    const requestBody = {
      inputs: prompt.trim(),
      parameters: {
        num_inference_steps: parameters.steps || 4,
        guidance_scale: parameters.guidance_scale || 3.5,
        num_images_per_prompt: 1,
        ...parameters,
      },
    };

    const startTime = Date.now();

    // Make request to Hugging Face API
    const response = await fetch(`${HF_API_URL}/${model}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${HF_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    const generationTime = Date.now() - startTime;

    console.log('📡 Hugging Face Response:', {
      status: response.status,
      statusText: response.statusText,
      generationTime,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      
      console.error('❌ Hugging Face API Error:', {
        status: response.status,
        statusText: response.statusText,
        error: errorData,
      });

      // Map HTTP status codes to user-friendly errors
      switch (response.status) {
        case 400:
          return NextResponse.json(
            { 
              success: false, 
              error: 'Invalid request parameters. Please check your prompt and settings.',
              code: 'BAD_REQUEST'
            },
            { status: 400 }
          );
        case 401:
          return NextResponse.json(
            { 
              success: false, 
              error: 'Image generation service authentication failed.',
              code: 'SERVICE_AUTH_ERROR'
            },
            { status: 500 }
          );
        case 404:
          return NextResponse.json(
            { 
              success: false, 
              error: `Model "${model}" not found or not available. The model might be loading or temporarily unavailable.`,
              code: 'MODEL_NOT_FOUND'
            },
            { status: 404 }
          );
        case 429:
          return NextResponse.json(
            { 
              success: false, 
              error: 'Rate limit exceeded. Please wait a moment and try again.',
              code: 'RATE_LIMIT'
            },
            { status: 429 }
          );
        case 503:
          return NextResponse.json(
            { 
              success: false, 
              error: 'Model is currently loading. Please wait a moment and try again.',
              code: 'MODEL_LOADING'
            },
            { status: 503 }
          );
        default:
          return NextResponse.json(
            { 
              success: false, 
              error: errorData.error || `HTTP error! status: ${response.status}`,
              code: 'UNKNOWN_ERROR'
            },
            { status: response.status }
          );
      }
    }

    // Handle successful response
    const contentType = response.headers.get('content-type');
    
    if (contentType?.includes('image')) {
      // Return image as base64
      const imageBuffer = await response.arrayBuffer();
      const base64Image = Buffer.from(imageBuffer).toString('base64');
      const imageUrl = `data:image/png;base64,${base64Image}`;

      console.log('✅ Image Generation Success:', {
        generationTime,
        imageSize: imageBuffer.byteLength,
        model,
      });

      return NextResponse.json({
        success: true,
        images: [imageUrl],
        generation_time: generationTime,
        model_used: model,
        metadata: {
          contentType,
          size: imageBuffer.byteLength,
        },
      });
    }

    // Handle JSON response (for models that return URLs)
    const data = await response.json();
    
    if (data.error) {
      return NextResponse.json(
        { 
          success: false, 
          error: data.error,
          code: 'MODEL_ERROR'
        },
        { status: 400 }
      );
    }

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
      return NextResponse.json(
        { 
          success: false, 
          error: 'Unexpected response format from AI service',
          code: 'INVALID_RESPONSE'
        },
        { status: 500 }
      );
    }

    console.log('✅ Image Generation Success:', {
      generationTime,
      imageCount: images.length,
      model,
    });

    return NextResponse.json({
      success: true,
      images,
      generation_time: generationTime,
      model_used: model,
      metadata: {
        api_response: data,
      },
    });

  } catch (error) {
    console.error('💥 Backend Image Generation Error:', {
      error: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
    });

    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to generate image. Please try again.',
        code: 'INTERNAL_ERROR'
      },
      { status: 500 }
    );
  }
}

// Health check endpoint
export async function GET() {
  return NextResponse.json({
    status: 'healthy',
    service: 'image-generation',
    hasApiKey: !!HF_API_KEY,
    supportedModels: [
      'black-forest-labs/FLUX.1-dev',
      'stabilityai/stable-diffusion-xl-base-1.0',
      'runwayml/stable-diffusion-v1-5',
    ],
  });
}
