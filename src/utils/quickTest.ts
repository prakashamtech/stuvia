/**
 * Quick Test Utility to Diagnose AI Issues
 */

export function testEnvironmentVariables() {
  console.group('🔍 Quick Environment Test');
  
  const hfKey = import.meta.env.VITE_HUGGINGFACE_API_KEY;
  const replicateKey = import.meta.env.VITE_REPLICATE_API_KEY;
  
  console.log('Environment Variables:');
  console.log('  VITE_HUGGINGFACE_API_KEY:', hfKey ? `${hfKey.substring(0, 10)}...` : '❌ MISSING');
  console.log('  VITE_REPLICATE_API_KEY:', replicateKey ? `${replicateKey.substring(0, 10)}...` : '❌ MISSING');
  
  // Test API key formats
  if (hfKey && !hfKey.startsWith('hf_')) {
    console.error('❌ Hugging Face API key format is incorrect (should start with hf_)');
  }
  
  if (replicateKey && !replicateKey.startsWith('r8_')) {
    console.error('❌ Replicate API key format is incorrect (should start with r8_)');
  }
  
  console.groupEnd();
  
  return {
    hasHfKey: !!hfKey,
    hasReplicateKey: !!replicateKey,
    hfKeyFormat: hfKey?.startsWith('hf_') || false,
    replicateKeyFormat: replicateKey?.startsWith('r8_') || false,
  };
}

export async function testHuggingFaceAPI() {
  console.group('🧪 Testing Hugging Face API');
  
  const apiKey = import.meta.env.VITE_HUGGINGFACE_API_KEY;
  
  if (!apiKey) {
    console.error('❌ No Hugging Face API key found');
    console.groupEnd();
    return false;
  }
  
  try {
    console.log('📡 Testing API connectivity...');
    
    const response = await fetch('https://api-inference.huggingface.co/models/black-forest-labs/FLUX.1-dev', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        inputs: "test image",
        parameters: {
          num_inference_steps: 1,
          guidance_scale: 1,
          num_images_per_prompt: 1,
        }
      }),
    });
    
    console.log('📊 Response Status:', response.status);
    console.log('📊 Response Headers:', Object.fromEntries(response.headers.entries()));
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      console.error('❌ API Error:', error);
      console.groupEnd();
      return false;
    }
    
    console.log('✅ API test successful');
    console.groupEnd();
    return true;
    
  } catch (error) {
    console.error('❌ Network Error:', error);
    console.groupEnd();
    return false;
  }
}

export async function testReplicateAPI() {
  console.group('🧪 Testing Replicate API');
  
  const apiKey = import.meta.env.VITE_REPLICATE_API_KEY;
  
  if (!apiKey) {
    console.error('❌ No Replicate API key found');
    console.groupEnd();
    return false;
  }
  
  try {
    console.log('📡 Testing API connectivity...');
    
    const response = await fetch('https://api.replicate.com/v1/predictions', {
      method: 'POST',
      headers: {
        'Authorization': `Token ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        version: "5599ed30f032f1a5bd2384a99833c89ec238d6ab35a1b60616a637e978b67d15",
        input: {
          prompt: "test",
          num_frames: 1,
          fps: 1,
        }
      }),
    });
    
    console.log('📊 Response Status:', response.status);
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      console.error('❌ API Error:', error);
      console.groupEnd();
      return false;
    }
    
    console.log('✅ API test successful');
    console.groupEnd();
    return true;
    
  } catch (error) {
    console.error('❌ Network Error:', error);
    console.groupEnd();
    return false;
  }
}

// Run all tests
export async function runAllTests() {
  console.log('🚀 Running Complete AI Features Test Suite');
  
  const envTest = testEnvironmentVariables();
  const hfTest = await testHuggingFaceAPI();
  const replicateTest = await testReplicateAPI();
  
  console.log('📋 Test Results Summary:');
  console.log('  Environment Variables:', envTest.hasHfKey && envTest.hasReplicateKey ? '✅' : '❌');
  console.log('  Hugging Face API:', hfTest ? '✅' : '❌');
  console.log('  Replicate API:', replicateTest ? '✅' : '❌');
  
  const allPassed = envTest.hasHfKey && envTest.hasReplicateKey && hfTest && replicateTest;
  
  if (allPassed) {
    console.log('🎉 All tests passed! AI features should work.');
  } else {
    console.log('🚨 Some tests failed. Check the logs above for details.');
  }
  
  return allPassed;
}
