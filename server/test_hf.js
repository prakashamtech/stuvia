require('dotenv').config();
const { textToImage } = require('@huggingface/inference');

(async () => {
  try {
    const blob = await textToImage({
      model: 'black-forest-labs/FLUX.1-schnell',
      inputs: 'a cat wearing sunglasses',
      parameters: { num_inference_steps: 4 },
      provider: 'auto',
      accessToken: process.env.HF_API_KEY,
    });
    console.log('success', blob.size, blob.type);
  } catch (err) {
    console.error('error', err.status, err.message);
  }
})();
