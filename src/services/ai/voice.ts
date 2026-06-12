export interface VoiceGenerationRequest {
  text: string;
  voice_id?: string;
  model?: string;
  stability?: number;
  similarity_boost?: number;
  style?: number;
  use_speaker_boost?: boolean;
}

export interface VoiceGenerationResponse {
  success: boolean;
  audio_url?: string;
  audio_base64?: string;
  error?: string;
  generation_time?: number;
  character_count?: number;
}

export interface VoiceGenerationHistory {
  id: string;
  text: string;
  voice_id: string;
  audio_url?: string;
  created_at: string;
  model: string;
  character_count: number;
  generation_time?: number;
}

export interface Voice {
  voice_id: string;
  name: string;
  category: string;
  description: string;
  gender: 'male' | 'female' | 'neutral';
  age: 'young' | 'middle' | 'old';
  accent: string;
  use_case: string;
}

// ElevenLabs configuration
const DEFAULT_MODEL = "eleven_multilingual_v2";
const DEFAULT_STABILITY = 0.5;
const DEFAULT_SIMILARITY_BOOST = 0.8;
const DEFAULT_STYLE = 0.0;
const DEFAULT_SPEAKER_BOOST = true;

// Available voices (predefined for demo - in production, fetch from API)
export const AVAILABLE_VOICES: Voice[] = [
  {
    voice_id: "21m00Tcm4TlvDq8ikWAM",
    name: "Adam",
    category: "premade",
    description: "Calm, professional male voice",
    gender: "male",
    age: "middle",
    accent: "American",
    use_case: "Narration, presentations"
  },
  {
    voice_id: "29vD33N1CtxoEq6b6W9x",
    name: "Domi",
    category: "premade",
    description: "Friendly, warm female voice",
    gender: "female",
    age: "young",
    accent: "American",
    use_case: "Conversational, educational"
  },
  {
    voice_id: "AZnzlk1XvdvUeBnXmlld",
    name: "Sam",
    category: "premade",
    description: "Energetic, engaging male voice",
    gender: "male",
    age: "young",
    accent: "British",
    use_case: "Marketing, entertainment"
  },
  {
    voice_id: "D38z5RcW5p3yGjVmx1ei",
    name: "Elli",
    category: "premade",
    description: "Soft, gentle female voice",
    gender: "female",
    age: "middle",
    accent: "American",
    use_case: "Meditation, storytelling"
  },
  {
    voice_id: "EXAVITGu4q4IYz04X5R0",
    name: "Rachel",
    category: "premade",
    description: "Professional, clear female voice",
    gender: "female",
    age: "middle",
    accent: "American",
    use_case: "News, corporate"
  },
  {
    voice_id: "G2iWp3V6q5gX5T5W5J5W",
    name: "Josh",
    category: "premade",
    description: "Deep, authoritative male voice",
    gender: "male",
    age: "middle",
    accent: "American",
    use_case: "Documentaries, audiobooks"
  }
];

export async function generateVoice(request: VoiceGenerationRequest): Promise<VoiceGenerationResponse> {
  try {
    const apiKey = import.meta.env.VITE_ELEVENLABS_API_KEY;
    
    if (!apiKey) {
      throw new Error('ElevenLabs API key is not configured');
    }

    const voiceId = request.voice_id || "21m00Tcm4TlvDq8ikWAM"; // Default to Adam
    
    const requestBody = {
      model_id: request.model || DEFAULT_MODEL,
      text: request.text,
      voice_settings: {
        stability: request.stability ?? DEFAULT_STABILITY,
        similarity_boost: request.similarity_boost ?? DEFAULT_SIMILARITY_BOOST,
        style: request.style ?? DEFAULT_STYLE,
        use_speaker_boost: request.use_speaker_boost ?? DEFAULT_SPEAKER_BOOST,
      },
    };

    const startTime = Date.now();

    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
      {
        method: 'POST',
        headers: {
          'xi-api-key': apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
    }

    // Get audio as blob
    const audioBlob = await response.blob();
    const audioUrl = URL.createObjectURL(audioBlob);
    
    // Convert to base64 for storage
    const reader = new FileReader();
    const audioBase64 = await new Promise<string>((resolve, reject) => {
      reader.onload = () => {
        const result = reader.result as string;
        resolve(result.split(',')[1]); // Remove data URL prefix
      };
      reader.onerror = reject;
      reader.readAsDataURL(audioBlob);
    });

    const endTime = Date.now();
    const generationTime = endTime - startTime;

    return {
      success: true,
      audio_url: audioUrl,
      audio_base64: audioBase64,
      generation_time: generationTime,
      character_count: request.text.length,
    };
  } catch (error) {
    console.error('Voice generation error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to generate voice',
    };
  }
}

export async function downloadAudio(audioUrl: string, filename: string = 'generated-voice.mp3'): Promise<void> {
  try {
    const response = await fetch(audioUrl);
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
    throw new Error('Failed to download audio');
  }
}

export function saveToHistory(request: VoiceGenerationRequest, response: VoiceGenerationResponse): void {
  if (!response.success || !response.audio_url) return;

  const historyItem: VoiceGenerationHistory = {
    id: Date.now().toString(),
    text: request.text,
    voice_id: request.voice_id || "21m00Tcm4TlvDq8ikWAM",
    audio_url: response.audio_url,
    created_at: new Date().toISOString(),
    model: request.model || DEFAULT_MODEL,
    character_count: response.character_count || request.text.length,
    generation_time: response.generation_time,
  };

  const history = getHistory();
  history.unshift(historyItem);
  
  // Keep only last 30 items
  if (history.length > 30) {
    history.splice(30);
  }

  localStorage.setItem('ai-voice-history', JSON.stringify(history));
}

export function getHistory(): VoiceGenerationHistory[] {
  try {
    const stored = localStorage.getItem('ai-voice-history');
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.warn('Failed to load voice generation history:', error);
    return [];
  }
}

export function clearHistory(): void {
  localStorage.removeItem('ai-voice-history');
}

export function deleteFromHistory(id: string): void {
  const history = getHistory();
  const filtered = history.filter(item => item.id !== id);
  localStorage.setItem('ai-voice-history', JSON.stringify(filtered));
}

export function getVoiceById(voiceId: string): Voice | undefined {
  return AVAILABLE_VOICES.find(voice => voice.voice_id === voiceId);
}

// Predefined text samples
export const VOICE_TEXT_SAMPLES = [
  "Welcome to our innovative platform where creativity meets technology.",
  "In a world of endless possibilities, we bring your imagination to life.",
  "The future of content creation is here, powered by artificial intelligence.",
  "Transform your ideas into stunning visuals with just a few clicks.",
  "Experience the magic of AI-generated content like never before.",
  "Discover a new way to create, share, and inspire with our tools.",
];

export const VOICE_MODELS = [
  { label: "Multilingual v2 (Recommended)", value: "eleven_multilingual_v2" },
  { label: "English v1", value: "eleven_monolingual_v1" },
  { label: "English v2", value: "eleven_english_v2" },
  { label: "Turbo v2", value: "eleven_turbo_v2" },
];

export const VOICE_SETTINGS = {
  stability: {
    min: 0,
    max: 1,
    step: 0.01,
    default: DEFAULT_STABILITY,
    description: "Stability - Lower values increase variability"
  },
  similarity_boost: {
    min: 0,
    max: 1,
    step: 0.01,
    default: DEFAULT_SIMILARITY_BOOST,
    description: "Similarity Boost - Higher values enhance clarity"
  },
  style: {
    min: 0,
    max: 1,
    step: 0.01,
    default: DEFAULT_STYLE,
    description: "Style - Expressiveness of the speech"
  },
};
