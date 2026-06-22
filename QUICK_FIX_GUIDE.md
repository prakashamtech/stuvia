# 🚨 IMMEDIATE FIX FOR AI FEATURES

## **QUICK DIAGNOSIS**

The FLUX.1-dev errors you're seeing are caused by **environment variable issues**. Let's fix this immediately.

---

## **STEP 1: IMMEDIATE TEST**

Open this URL in your browser to test your setup:
```
http://localhost:8081/test.html
```

This will show you exactly what's wrong with your environment variables and API connectivity.

---

## **STEP 2: CHECK YOUR .env FILE**

Your `.env` file MUST contain these EXACT variable names:

```bash
# Hugging Face API Key (starts with hf_)
VITE_HUGGINGFACE_API_KEY=hf_your_actual_key_here

# Replicate API Key (starts with r8_)  
VITE_REPLICATE_API_KEY=r8_your_actual_key_here
```

**COMMON MISTAKES:**
- ❌ Using `VITE_HF_API_KEY` instead of `VITE_HUGGINGFACE_API_KEY`
- ❌ Using `VITE_REPLICATE_API_TOKEN` instead of `VITE_REPLICATE_API_KEY`
- ❌ Missing `VITE_` prefix
- ❌ Using placeholder keys instead of real ones

---

## **STEP 3: GET REAL API KEYS**

### **Hugging Face:**
1. Go to https://huggingface.co/settings/tokens
2. Click "New token"
3. Select "read" permission
4. Copy the token (starts with `hf_`)
5. Replace `hf_your_actual_key_here` with your real token

### **Replicate:**
1. Go to https://replicate.com/account
2. Find your API token
3. Copy the token (starts with `r8_`)
4. Replace `r8_your_actual_key_here` with your real token

---

## **STEP 4: RESTART SERVER**

**IMPORTANT:** After updating `.env`, you MUST restart:

```bash
# Stop current server (Ctrl+C)
npm run dev
```

---

## **STEP 5: VERIFY IN BROWSER**

Open browser console (F12) and look for:

**✅ GOOD:**
```
🔑 API Key Validation: ✓ Present
🎨 Image Generation Request: ...
✅ Hugging Face API test successful
```

**❌ BAD:**
```
🔑 API Key Validation: ✗ Missing
❌ No Hugging Face API key found
```

---

## **STEP 6: TEST IMAGE GENERATION**

1. Go to http://localhost:8081/ai-images
2. Enter simple prompt: "a cat"
3. Click "Generate Image"
4. Should work in 10-30 seconds

---

## **STEP 7: TEST VIDEO GENERATION**

1. Go to http://localhost:8081/ai-videos
2. Upload a small image (under 1MB)
3. Enter prompt: "slow movement"
4. Click "Generate Video"
5. Should work in 1-3 minutes

---

## **IF STILL NOT WORKING**

### **Check Browser Console:**
1. Open DevTools (F12)
2. Go to Console tab
3. Look for red error messages
4. Screenshot and share the errors

### **Common Issues:**

| Error | Fix |
|---|---|
| `401 Unauthorized` | API key is wrong or missing |
| `404 Not Found` | Model is loading, wait 2 minutes |
| `429 Rate Limit` | Wait 30 seconds before retry |
| `503 Model Loading` | Model is starting, wait 1-2 minutes |
| `CORS Error` | Use backend proxy (advanced) |

---

## **QUICK WORKAROUND**

If FLUX.1-dev keeps failing, try this alternative model:

Edit `src/services/ai/image.ts` line 26:
```typescript
const DEFAULT_MODEL = "runwayml/stable-diffusion-v1-5";
```

This model is more reliable and should work immediately.

---

## **IMMEDIATE HELP**

If you need help right now:

1. **Check the test page:** http://localhost:8081/test.html
2. **Share your browser console errors**
3. **Confirm your .env file contents**
4. **Verify you restarted the server**

The diagnostic test will tell you exactly what's wrong and how to fix it.
