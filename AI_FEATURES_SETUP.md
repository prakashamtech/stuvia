# AI Features Setup Guide

## 🚨 **CRITICAL SETUP REQUIRED**

Your AI Image Generation and Video Generation features are now fixed but require proper environment setup to work.

---

## 📋 **STEP 1: Update Your .env File**

Create/update your `.env` file in the project root with the correct variable names:

```bash
# Hugging Face API Key (for Image Generation)
# Get your API key from: https://huggingface.co/settings/tokens
VITE_HUGGINGFACE_API_KEY=hf_your_actual_huggingface_api_key_here
# (Legacy support) VITE_HF_API_KEY=hf_your_actual_huggingface_api_key_here

# Replicate API Key (for Video Generation)  
# Get your API key from: https://replicate.com/account
VITE_REPLICATE_API_KEY=r8_your_actual_replicate_api_key_here
# (Legacy support) VITE_REPLICATE_API_TOKEN=r8_your_actual_replicate_api_key_here

# ElevenLabs API Key (for Voice Generation)
# Get your API key from: https://elevenlabs.io/app/settings/api-keys
VITE_ELEVENLABS_API_KEY=your_elevenlabs_api_key_here

# Other API Keys (if needed)
VITE_PEXELS_API_KEY=your_pexels_api_key_here
VITE_PIXABAY_API_KEY=your_pixabay_api_key_here
VITE_GROQ_API_KEY=your_groq_api_key_here
VITE_JAMENDO_CLIENT_ID=your_jamendo_client_id_here
VITE_FREESOUND_CLIENT_ID=your_freesound_token_here
VITE_FREESOUND_API_KEY=your_freesound_api_key_here
```

---

## 🔑 **STEP 2: Get Your API Keys**

### Hugging Face API Key
1. Go to https://huggingface.co/settings/tokens
2. Click "New token"
3. Select "read" or "write" permissions
4. Copy the token (starts with `hf_`)
5. Add to `.env` as `VITE_HUGGINGFACE_API_KEY` (or `VITE_HF_API_KEY`)

### Replicate API Key  
1. Go to https://replicate.com/account
2. Find your API token
3. Copy the token (starts with `r8_`)
4. Add to `.env` as `VITE_REPLICATE_API_KEY` (or `VITE_REPLICATE_API_TOKEN`)

### ElevenLabs API Key
1. Go to https://elevenlabs.io/app/settings/api-keys
2. Create a new API key
3. Copy the key
4. Add to `.env` as `VITE_ELEVENLABS_API_KEY`

---

## 🔄 **STEP 3: Restart Development Server**

**IMPORTANT:** After updating your `.env` file, you MUST restart your development server:

```bash
# Stop the current server (Ctrl+C)
# Then restart:
npm run dev
```

---

## ✅ **STEP 4: Verify Setup**

1. Open your browser to `http://localhost:8081`
2. Navigate to AI Image Generator or AI Video Generator
3. Check the browser console - you should see:
   - `🔑 API Key Validation: ✓ Present` for all keys
   - No "Missing API Key" warnings

---

## 🐛 **TROUBLESHOOTING**

### Still Not Working?

1. **Check Console Logs**: Open browser DevTools and look for:
   - `🎨 Image Generation Request:` logs
   - `🎬 Video Generation Request:` logs
   - `📡 API Response Status:` logs
   - Any `❌ API Error:` messages

2. **Verify API Key Format**:
   - Hugging Face: Should start with `hf_`
   - Replicate: Should start with `r8_`
   - ElevenLabs: Should be a long string

3. **Check API Key Permissions**:
   - Hugging Face: Ensure token has "read" permission
   - Replicate: Ensure you have credits in your account
   - ElevenLabs: Ensure key is active

4. **Common Error Messages**:
   - `"Invalid Hugging Face API key"` → Check VITE_HUGGINGFACE_API_KEY / VITE_HF_API_KEY
   - `"Invalid Replicate API key"` → Check VITE_REPLICATE_API_KEY / VITE_REPLICATE_API_TOKEN  
   - `"Model not found"` → Model might be loading, try again
   - `"Insufficient credits"` → Add credits to Replicate account

---

## 🔒 **SECURITY NOTES**

⚠️ **Important:** Your API keys are exposed in the frontend code. For production deployment:

1. **Use a backend proxy** to hide API keys
2. **Set up environment variables** in your hosting platform
3. **Never commit .env files** to version control
4. **Regenerate API keys** if they become compromised

---

## 🚀 **TESTING YOUR SETUP**

### Test Image Generation:
1. Go to AI Image Generator page
2. Enter a simple prompt: "A beautiful sunset over mountains"
3. Click "Generate Image"
4. Should see generation progress and result

### Test Video Generation:
1. Go to AI Video Generator page  
2. Upload a simple image
3. Enter motion prompt: "Slow, gentle movement"
4. Click "Generate Video"
5. Should see processing progress (takes 1-3 minutes)

---

## 📞 **SUPPORT**

If you still experience issues:

1. Check the browser console for detailed error logs
2. Verify your API keys are correct and active
3. Ensure you have sufficient credits (Replicate)
4. Check if models are available (Hugging Face models can be loading)

The fixed code now includes comprehensive logging and error handling to help identify any remaining issues.
