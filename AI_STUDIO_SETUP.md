# AI Studio Setup Guide

## Overview
A comprehensive AI Studio integrated into CreatorVerse with three powerful AI generation tools:
- **AI Image Generator** - FLUX.1-dev via Hugging Face
- **AI Video Generator** - Stable Video Diffusion via Replicate  
- **AI Voice Generator** - ElevenLabs TTS

## Features

### 🎨 AI Image Generator
- **Model**: FLUX.1-dev (latest state-of-the-art)
- **Features**: Prompt-based generation, style selection, advanced settings
- **Output**: High-quality images (up to 1280x1280)
- **History**: Persistent generation history with download

### 🎬 AI Video Generator  
- **Model**: Stable Video Diffusion (SVD)
- **Features**: Image-to-video, motion control, duration settings
- **Output**: MP4 videos (1-5 seconds)
- **History**: Video preview and download management

### 🎤 AI Voice Generator
- **Model**: ElevenLabs Multilingual v2
- **Features**: Multiple voices, advanced settings, real-time preview
- **Output**: MP3 audio files
- **History**: Audio playback and download

## Setup Instructions

### 1. Environment Variables
Add these API keys to your `.env` file:

```bash
# Hugging Face API Key (for AI Images)
# Get your API key from: https://huggingface.co/settings/tokens
VITE_HUGGINGFACE_API_KEY=your_huggingface_api_key_here

# Replicate API Key (for AI Videos)  
# Get your API key from: https://replicate.com/account
VITE_REPLICATE_API_KEY=your_replicate_api_key_here

# ElevenLabs API Key (for AI Voice)
# Get your API key from: https://elevenlabs.io/app/settings/api-keys  
VITE_ELEVENLABS_API_KEY=your_elevenlabs_api_key_here
```

### 2. API Key Setup

#### Hugging Face (Images)
1. Go to [https://huggingface.co/settings/tokens](https://huggingface.co/settings/tokens)
2. Click "New token"
3. Select "read" role for basic usage or "write" for advanced features
4. Copy the token and add to `.env`

#### Replicate (Videos)
1. Go to [https://replicate.com/account](https://replicate.com/account)
2. Find your API token on the account page
3. Copy and add to `.env`
4. Add payment method for video generation credits

#### ElevenLabs (Voice)
1. Go to [https://elevenlabs.io/app/settings/api-keys](https://elevenlabs.io/app/settings/api-keys)
2. Click "Create API Key"
3. Choose your subscription tier (Free tier available)
4. Copy and add to `.env`

### 3. Access the AI Studio

1. **Start the development server**:
   ```bash
   npm run dev
   ```

2. **Navigate to AI Studio**:
   - Open your browser to `http://localhost:8081/`
   - Click "AI Studio" in the navigation menu
   - Choose your desired AI tool:
     - **AI Images** - `/ai/images`
     - **AI Videos** - `/ai/videos` 
     - **AI Voice** - `/ai/voice`

## Usage Guide

### 🎨 AI Image Generator

#### Basic Usage
1. **Enter a prompt**: Describe what you want to generate
2. **Select style** (optional): Choose from photorealistic, anime, etc.
3. **Adjust settings** (optional): Width, height, steps, guidance scale
4. **Click "Generate Image"**

#### Advanced Features
- **Prompt suggestions**: Quick inspiration buttons
- **Style presets**: 8 different art styles
- **Resolution control**: 512px to 1280px
- **Quality settings**: Steps (1-8) and guidance scale (1-10)
- **History**: View and download previous generations

#### Example Prompts
```
A futuristic cityscape at sunset with flying cars
A magical forest with glowing mushrooms and fairy lights
A cyberpunk ninja in a neon-lit alley
```

### 🎬 AI Video Generator

#### Basic Usage
1. **Upload an image**: Click to upload or drag-and-drop
2. **Describe motion**: How you want the image to move
3. **Choose preset** (optional): Subtle, dynamic, cinematic, etc.
4. **Adjust settings**: Duration and motion strength
5. **Click "Generate Video"**

#### Advanced Features
- **Motion presets**: 5 pre-defined motion styles
- **Duration control**: 1-5 seconds
- **Motion strength**: Subtle to strong movement
- **Progress tracking**: Real-time generation progress
- **Video preview**: Built-in video player

#### Example Motion Prompts
```
Subtle, gentle movement with smooth transitions
Dynamic motion with energy and movement
Cinematic camera movement with dramatic motion
```

### 🎤 AI Voice Generator

#### Basic Usage
1. **Enter text**: Type or paste your text (up to 5000 characters)
2. **Select voice**: Choose from 6 predefined voices
3. **Adjust settings** (optional): Model, stability, similarity boost
4. **Click "Generate Voice"**

#### Advanced Features
- **Voice selection**: 6 different voices (male/female, various accents)
- **Model options**: Multilingual v2, English v1/v2, Turbo v2
- **Advanced settings**: Stability, similarity boost, style, speaker boost
- **Real-time preview**: Play generated audio immediately
- **Text samples**: Quick inspiration buttons

#### Available Voices
- **Adam** - Calm, professional male voice (American)
- **Domi** - Friendly, warm female voice (American)
- **Sam** - Energetic, engaging male voice (British)
- **Elli** - Soft, gentle female voice (American)
- **Rachel** - Professional, clear female voice (American)
- **Josh** - Deep, authoritative male voice (American)

## File Structure

```
src/
├── pages/
│   ├── AIImages.tsx          # AI Image Generator page
│   ├── AIVideos.tsx          # AI Video Generator page
│   └── AIVoice.tsx           # AI Voice Generator page
├── services/ai/
│   ├── image.ts              # Image generation service
│   ├── video.ts              # Video generation service
│   └── voice.ts              # Voice generation service
├── hooks/
│   └── useAI.ts              # React Query hooks for AI services
└── components/
    └── Navigation.tsx        # Updated with AI Studio menu
```

## Technical Details

### Image Generation (FLUX.1-dev)
- **API**: Hugging Face Inference API
- **Model**: black-forest-labs/FLUX.1-dev
- **Default settings**: 1024x1024, 4 steps, 3.5 guidance
- **Formats**: PNG, JPEG
- **Speed**: ~2-5 seconds per generation

### Video Generation (Stable Video Diffusion)
- **API**: Replicate
- **Model**: stable-video-diffusion-img2vid-xt-1-1
- **Default settings**: 2 seconds, 30fps, 0.5 motion strength
- **Formats**: MP4 (H.264)
- **Speed**: ~60-180 seconds per generation

### Voice Generation (ElevenLabs)
- **API**: ElevenLabs Text-to-Speech
- **Model**: eleven_multilingual_v2 (default)
- **Default settings**: 0.5 stability, 0.8 similarity boost
- **Formats**: MP3 (22050 Hz)
- **Speed**: ~1-3 seconds per generation

## Cost Management

### Free Tiers
- **Hugging Face**: ~30,000 characters/month (free tier)
- **Replicate**: ~$5 free credit (new accounts)
- **ElevenLabs**: ~10,000 characters/month (free tier)

### Usage Tips
- **Images**: Start with lower resolutions (512px) for testing
- **Videos**: Use shorter durations (1-2 seconds) for testing
- **Voice**: Use smaller text samples to conserve credits

## Troubleshooting

### Common Issues

**"API Key Not Found"**
- Ensure all environment variables are set in `.env`
- Restart the development server after adding keys
- Check for typos in variable names

**"Generation Failed"**
- Check API key validity and permissions
- Ensure sufficient credits/balance
- Verify internet connection

**"Upload Failed" (Videos)**
- Check image file size (should be <10MB)
- Ensure file is a valid image format
- Try with a smaller image first

**"Audio Not Playing" (Voice)**
- Check browser audio permissions
- Ensure audio format is supported
- Try downloading the file instead

### Debug Mode
Open browser console to see:
- API request/response details
- Error messages and stack traces
- Generation progress updates

## Performance Optimization

### Image Generation
- Use appropriate resolution (512px for testing, 1024px+ for final)
- Adjust steps based on quality needs (4 steps = fast, 8 steps = high quality)
- Use style presets for consistent results

### Video Generation
- Start with 1-2 second videos for testing
- Use moderate motion strength (0.3-0.7) for best results
- Ensure input images are high quality and clear

### Voice Generation
- Use appropriate model (Multilingual v2 for most cases)
- Adjust stability (0.3-0.7) for consistency vs variability
- Use speaker boost for enhanced clarity

## Security Notes

- API keys are stored in environment variables (not exposed in frontend)
- All API calls are made directly to respective services
- No sensitive data is stored in localStorage except generation history
- History can be cleared from the interface

## Future Enhancements

- **Batch generation**: Generate multiple images/videos at once
- **Custom voice cloning**: Create custom voice profiles
- **Advanced video editing**: Extend videos, add effects
- **Image-to-image**: Transform existing images with AI
- **Voice cloning**: Clone your own voice
- **API rate limiting**: Built-in usage controls
- **Cost tracking**: Monitor API usage and costs

## Support

For API-specific issues:
- **Hugging Face**: [https://huggingface.co/support](https://huggingface.co/support)
- **Replicate**: [https://replicate.com/support](https://replicate.com/support)
- **ElevenLabs**: [https://elevenlabs.io/support](https://elevenlabs.io/support)

For application issues:
1. Check browser console for errors
2. Verify all API keys are correctly set
3. Ensure sufficient API credits/balance
4. Check internet connection and firewall settings

---

**Note**: The AI Studio is designed for creative and educational purposes. Use responsibly and respect copyright and licensing terms for generated content.
