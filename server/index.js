/**
 * Node.js Express Server for AI Features
 * Provides secure proxy for Hugging Face and Replicate APIs
 */

const express = require('express');
const cors = require('cors');
const multer = require('multer');
const fetch = require('node-fetch');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:8081',
  credentials: true,
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// File upload configuration
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  },
});

// API Keys (server-side environment variables)
const HF_API_KEY = process.env.HF_API_KEY;
const REPLICATE_API_KEY = process.env.REPLICATE_API_KEY;
const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY;

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    services: {
      huggingFace: !!HF_API_KEY,
      replicate: !!REPLICATE_API_KEY,
      elevenLabs: !!ELEVENLABS_API_KEY,
    },
  });
});

// Image Generation Endpoint
app.post('/api/generate-image', async (req, res) => {
  try {
    // Validate API key
    if (!HF_API_KEY) {
      console.error('❌ Hugging Face API key not configured on server');
      return res.status(500).json({
        success: false,
        error: 'Image generation service not configured',
        code: 'SERVICE_NOT_CONFIGURED',
      });
    }

    const { prompt, model = 'black-forest-labs/FLUX.1-dev', parameters = {} } = req.body;

    // Validate request
    if (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Prompt is required and must be a non-empty string',
        code: 'MISSING_PROMPT',
      });
    }

    if (prompt.length > 1000) {
      return res.status(400).json({
        success: false,
        error: 'Prompt too long (max 1000 characters)',
        code: 'PROMPT_TOO_LONG',
      });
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
    const response = await fetch(`https://api-inference.huggingface.co/models/${model}`, {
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
          return res.status(400).json({
            success: false,
            error: 'Invalid request parameters. Please check your prompt and settings.',
            code: 'BAD_REQUEST',
          });
        case 401:
          return res.status(500).json({
            success: false,
            error: 'Image generation service authentication failed.',
            code: 'SERVICE_AUTH_ERROR',
          });
        case 404:
          return res.status(404).json({
            success: false,
            error: `Model "${model}" not found or not available. The model might be loading or temporarily unavailable.`,
            code: 'MODEL_NOT_FOUND',
          });
        case 429:
          return res.status(429).json({
            success: false,
            error: 'Rate limit exceeded. Please wait a moment and try again.',
            code: 'RATE_LIMIT',
          });
        case 503:
          return res.status(503).json({
            success: false,
            error: 'Model is currently loading. Please wait a moment and try again.',
            code: 'MODEL_LOADING',
          });
        default:
          return res.status(response.status).json({
            success: false,
            error: errorData.error || `HTTP error! status: ${response.status}`,
            code: 'UNKNOWN_ERROR',
          });
      }
    }

    // Handle successful response
    const contentType = response.headers.get('content-type');
    
    if (contentType?.includes('image')) {
      // Return image as base64
      const imageBuffer = await response.buffer();
      const base64Image = imageBuffer.toString('base64');
      const imageUrl = `data:image/png;base64,${base64Image}`;

      console.log('✅ Image Generation Success:', {
        generationTime,
        imageSize: imageBuffer.length,
        model,
      });

      return res.json({
        success: true,
        images: [imageUrl],
        generation_time: generationTime,
        model_used: model,
        metadata: {
          contentType,
          size: imageBuffer.length,
        },
      });
    }

    // Handle JSON response (for models that return URLs)
    const data = await response.json();
    
    if (data.error) {
      return res.status(400).json({
        success: false,
        error: data.error,
        code: 'MODEL_ERROR',
      });
    }

    // Handle different response formats
    let images = [];
    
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
      return res.status(500).json({
        success: false,
        error: 'Unexpected response format from AI service',
        code: 'INVALID_RESPONSE',
      });
    }

    console.log('✅ Image Generation Success:', {
      generationTime,
      imageCount: images.length,
      model,
    });

    return res.json({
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
      error: error.message,
      stack: error.stack,
    });

    return res.status(500).json({
      success: false,
      error: 'Failed to generate image. Please try again.',
      code: 'INTERNAL_ERROR',
    });
  }
});

// Video Generation Endpoint
app.post('/api/generate-video', upload.single('image'), async (req, res) => {
  try {
    // Validate API key
    if (!REPLICATE_API_KEY) {
      console.error('❌ Replicate API key not configured on server');
      return res.status(500).json({
        success: false,
        error: 'Video generation service not configured',
        code: 'SERVICE_NOT_CONFIGURED',
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'Image file is required',
        code: 'MISSING_IMAGE',
      });
    }

    const { prompt = 'A cinematic video with smooth motion', model = 'stability-ai/stable-video-diffusion', parameters = {} } = req.body;

    console.log('🎬 Backend Video Generation Request:', {
      prompt,
      model,
      imageSize: req.file.size,
      hasParameters: Object.keys(parameters).length > 0,
    });

    // Convert image to base64
    const imageBase64 = req.file.buffer.toString('base64');
    const imageDataUrl = `data:${req.file.mimetype};base64,${imageBase64}`;

    // Model configurations
    const modelVersions = {
      'stability-ai/stable-video-diffusion': '5599ed30f032f1a5bd2384a99833c89ec238d6ab35a1b60616a637e978b67d15',
      'stability-ai/stable-video-diffusion-img2vid-xt': 'aa1ab1792e10d821c552018c97748c20eddb218817c623675bffb30b29c74ea7',
      'lucataco/animated-stable-video-diffusion': 'bda5ad61-b755-4ee9-b926-6d591a2c5a7b',
    };

    const version = modelVersions[model];
    if (!version) {
      return res.status(400).json({
        success: false,
        error: `Unsupported model: ${model}`,
        code: 'UNSUPPORTED_MODEL',
      });
    }

    // Build request payload for Replicate API
    const requestBody = {
      version,
      input: {
        image: imageDataUrl,
        prompt,
        num_frames: (parameters.fps || 30) * (parameters.duration || 2),
        fps: parameters.fps || 30,
        motion_bucket_id: parameters.motion_strength || 127,
        decode_latents: true,
      },
    };

    const startTime = Date.now();

    // Create prediction
    console.log('📤 Creating Replicate Prediction...');
    const predictionResponse = await fetch('https://api.replicate.com/v1/predictions', {
      method: 'POST',
      headers: {
        'Authorization': `Token ${REPLICATE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    if (!predictionResponse.ok) {
      const errorData = await predictionResponse.json().catch(() => ({}));
      
      console.error('❌ Replicate Create Error:', {
        status: predictionResponse.status,
        statusText: predictionResponse.statusText,
        error: errorData,
      });

      switch (predictionResponse.status) {
        case 400:
          return res.status(400).json({
            success: false,
            error: 'Invalid request parameters. Please check your image and settings.',
            code: 'BAD_REQUEST',
          });
        case 401:
          return res.status(500).json({
            success: false,
            error: 'Video generation service authentication failed.',
            code: 'SERVICE_AUTH_ERROR',
          });
        case 402:
          return res.status(402).json({
            success: false,
            error: 'Insufficient credits in your Replicate account. Please add credits to continue.',
            code: 'INSUFFICIENT_CREDITS',
          });
        case 404:
          return res.status(404).json({
            success: false,
            error: 'Model version not found. The video generation model might be unavailable.',
            code: 'MODEL_NOT_FOUND',
          });
        case 429:
          return res.status(429).json({
            success: false,
            error: 'Rate limit exceeded. Please wait a moment and try again.',
            code: 'RATE_LIMIT',
          });
        default:
          return res.status(predictionResponse.status).json({
            success: false,
            error: errorData.detail || `HTTP error! status: ${predictionResponse.status}`,
            code: 'UNKNOWN_ERROR',
          });
      }
    }

    const prediction = await predictionResponse.json();
    console.log('✅ Prediction created:', { id: prediction.id, status: prediction.status });

    // Poll for completion (simplified for demo - in production, use WebSocket or long polling)
    const maxPollingTime = 300000; // 5 minutes
    const pollingInterval = 5000; // 5 seconds
    let attempts = 0;
    const maxAttempts = maxPollingTime / pollingInterval;

    while (attempts < maxAttempts) {
      attempts++;
      
      try {
        console.log(`📊 Polling attempt ${attempts}/${maxAttempts} for prediction ${prediction.id}`);

        const statusResponse = await fetch(`https://api.replicate.com/v1/predictions/${prediction.id}`, {
          headers: {
            'Authorization': `Token ${REPLICATE_API_KEY}`,
          },
        });

        if (!statusResponse.ok) {
          throw new Error(`Failed to poll prediction status: ${statusResponse.status}`);
        }

        const statusData = await statusResponse.json();

        console.log(`📈 Prediction Status (${attempts}):`, {
          id: statusData.id,
          status: statusData.status,
        });

        if (statusData.status === 'succeeded') {
          const generationTime = Date.now() - startTime;
          
          // Extract video URL from output
          let videoUrl;
          if (Array.isArray(statusData.output) && statusData.output.length > 0) {
            videoUrl = statusData.output[0];
          } else if (typeof statusData.output === 'string') {
            videoUrl = statusData.output;
          } else if (statusData.output?.url) {
            videoUrl = statusData.output.url;
          }

          if (!videoUrl) {
            return res.status(500).json({
              success: false,
              error: 'No video URL returned from API',
              code: 'NO_VIDEO_URL',
            });
          }

          console.log('✅ Video Generation Success:', {
            predictionId: prediction.id,
            videoUrl,
            generationTime,
            model,
          });

          return res.json({
            success: true,
            video_url: videoUrl,
            generation_time: generationTime,
            status: 'completed',
            prediction_id: prediction.id,
            model_used: model,
            metadata: {
              prompt,
              parameters: requestBody.input,
              api_response: statusData,
            },
          });
        } else if (statusData.status === 'failed') {
          console.error('❌ Prediction failed:', statusData.error);
          return res.status(500).json({
            success: false,
            error: statusData.error || 'Video generation failed',
            code: 'PREDICTION_FAILED',
          });
        } else if (statusData.status === 'canceled') {
          return res.status(500).json({
            success: false,
            error: 'Video generation was canceled',
            code: 'PREDICTION_CANCELED',
          });
        }

        // Still processing, wait and retry
        await new Promise(resolve => setTimeout(resolve, pollingInterval));

      } catch (error) {
        console.error(`❌ Polling attempt ${attempts} failed:`, error);
        
        if (attempts >= maxAttempts) {
          break;
        }
        
        await new Promise(resolve => setTimeout(resolve, pollingInterval));
      }
    }

    return res.status(500).json({
      success: false,
      error: 'Video generation timed out',
      code: 'TIMEOUT',
    });

  } catch (error) {
    console.error('💥 Backend Video Generation Error:', {
      error: error.message,
      stack: error.stack,
    });

    return res.status(500).json({
      success: false,
      error: 'Failed to generate video. Please try again.',
      code: 'INTERNAL_ERROR',
    });
  }
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('❌ Server Error:', error);
  
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        error: 'File too large. Maximum size is 10MB.',
        code: 'FILE_TOO_LARGE',
      });
    }
  }
  
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    code: 'INTERNAL_ERROR',
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    code: 'NOT_FOUND',
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 AI Features Server running on port ${PORT}`);
  console.log(`📡 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🎨 Image generation: http://localhost:${PORT}/api/generate-image`);
  console.log(`🎬 Video generation: http://localhost:${PORT}/api/generate-video`);
  console.log(`🔑 Services configured:`);
  console.log(`   - Hugging Face: ${HF_API_KEY ? '✅' : '❌'}`);
  console.log(`   - Replicate: ${REPLICATE_API_KEY ? '✅' : '❌'}`);
  console.log(`   - ElevenLabs: ${ELEVENLABS_API_KEY ? '✅' : '❌'}`);
});

module.exports = app;
