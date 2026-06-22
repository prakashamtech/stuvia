/**
 * Environment Variable Validation Utility
 * Provides comprehensive validation and debugging for API keys
 */

export interface EnvValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  environment: {
    hfApiKey: boolean;
    replicateApiKey: boolean;
    elevenLabsApiKey: boolean;
    nodeEnv: string;
  };
  recommendations: string[];
}

export function validateEnvironmentVariables(): EnvValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const recommendations: string[] = [];

  // Check Hugging Face API Key
  const hfApiKey = import.meta.env.VITE_HUGGINGFACE_API_KEY;
  const hfAltKey = import.meta.env.VITE_HF_API_KEY;
  
  const hasHfKey = !!(hfApiKey || hfAltKey);
  
  if (!hasHfKey) {
    errors.push('❌ Hugging Face API key not found');
    recommendations.push('Set VITE_HUGGINGFACE_API_KEY or VITE_HF_API_KEY in your .env file');
  } else {
    const keyName = hfApiKey ? 'VITE_HUGGINGFACE_API_KEY' : 'VITE_HF_API_KEY';
    const keyValue = hfApiKey || hfAltKey;
    
    if (!keyValue.startsWith('hf_')) {
      errors.push(`❌ Invalid Hugging Face API key format (should start with 'hf_')`);
      recommendations.push(`Check your ${keyName} value - it should start with 'hf_'`);
    }
    
    if (keyValue === 'your_huggingface_api_key_here') {
      warnings.push(`⚠️ Using placeholder or example API key`);
      recommendations.push(`Replace ${keyName} with your actual Hugging Face API key`);
    }
  }

  // Check Replicate API Key
  const replicateApiKey = import.meta.env.VITE_REPLICATE_API_KEY;
  const replicateAltKey = import.meta.env.VITE_REPLICATE_API_TOKEN;
  
  const hasReplicateKey = !!(replicateApiKey || replicateAltKey);
  
  if (!hasReplicateKey) {
    errors.push('❌ Replicate API key not found');
    recommendations.push('Set VITE_REPLICATE_API_KEY or VITE_REPLICATE_API_TOKEN in your .env file');
  } else {
    const keyName = replicateApiKey ? 'VITE_REPLICATE_API_KEY' : 'VITE_REPLICATE_API_TOKEN';
    const keyValue = replicateApiKey || replicateAltKey;
    
    if (!keyValue.startsWith('r8_')) {
      errors.push(`❌ Invalid Replicate API key format (should start with 'r8_')`);
      recommendations.push(`Check your ${keyName} value - it should start with 'r8_'`);
    }
    
    if (keyValue === 'your_replicate_api_key_here') {
      warnings.push(`⚠️ Using placeholder or example API key`);
      recommendations.push(`Replace ${keyName} with your actual Replicate API key`);
    }
  }

  // Check ElevenLabs API Key
  const elevenLabsKey = import.meta.env.VITE_ELEVENLABS_API_KEY;
  
  if (!elevenLabsKey) {
    warnings.push('⚠️ ElevenLabs API key not found (voice generation will not work)');
    recommendations.push('Set VITE_ELEVENLABS_API_KEY in your .env file for voice generation');
  } else if (elevenLabsKey === 'your_elevenlabs_api_key_here') {
    warnings.push('⚠️ Using placeholder ElevenLabs API key');
    recommendations.push('Replace VITE_ELEVENLABS_API_KEY with your actual ElevenLabs API key');
  }

  // Environment checks
  const nodeEnv = import.meta.env.MODE || 'development';
  
  if (nodeEnv === 'development') {
    recommendations.push('🔧 Development mode detected - ensure you restarted the server after updating .env');
  }

  // Final validation
  const isValid = errors.length === 0;

  return {
    isValid,
    errors,
    warnings,
    environment: {
      hfApiKey: hasHfKey,
      replicateApiKey: hasReplicateKey,
      elevenLabsApiKey: !!elevenLabsKey,
      nodeEnv,
    },
    recommendations,
  };
}

/**
 * Get the correct API key names based on what's available
 */
export function getApiKeys() {
  return {
    huggingFace: import.meta.env.VITE_HUGGINGFACE_API_KEY || import.meta.env.VITE_HF_API_KEY,
    replicate: import.meta.env.VITE_REPLICATE_API_KEY || import.meta.env.VITE_REPLICATE_API_TOKEN,
    elevenLabs: import.meta.env.VITE_ELEVENLABS_API_KEY,
  };
}

/**
 * Console log environment variables for debugging
 */
export function debugEnvironmentVariables() {
  console.group('🔍 Environment Variable Debug');
  
  console.log('📋 Environment Variables:');
  console.log('  VITE_HUGGINGFACE_API_KEY:', import.meta.env.VITE_HUGGINGFACE_API_KEY ? '✓ Present' : '✗ Missing');
  console.log('  VITE_HF_API_KEY:', import.meta.env.VITE_HF_API_KEY ? '✓ Present' : '✗ Missing');
  console.log('  VITE_REPLICATE_API_KEY:', import.meta.env.VITE_REPLICATE_API_KEY ? '✓ Present' : '✗ Missing');
  console.log('  VITE_REPLICATE_API_TOKEN:', import.meta.env.VITE_REPLICATE_API_TOKEN ? '✓ Present' : '✗ Missing');
  console.log('  VITE_ELEVENLABS_API_KEY:', import.meta.env.VITE_ELEVENLABS_API_KEY ? '✓ Present' : '✗ Missing');
  
  const validation = validateEnvironmentVariables();
  
  console.log('🎯 Validation Result:', validation.isValid ? '✅ Valid' : '❌ Invalid');
  
  if (validation.errors.length > 0) {
    console.error('❌ Errors:', validation.errors);
  }
  
  if (validation.warnings.length > 0) {
    console.warn('⚠️ Warnings:', validation.warnings);
  }
  
  if (validation.recommendations.length > 0) {
    console.info('💡 Recommendations:', validation.recommendations);
  }
  
  console.groupEnd();
  
  return validation;
}
