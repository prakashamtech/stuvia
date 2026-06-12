export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface ChatResponse {
  message: string;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

const SYSTEM_PROMPT = `You are CreatorVerse AI Assistant, a helpful AI assistant for content creators and digital artists.

You help users with:
- Content ideas for YouTube, Instagram, TikTok, and other platforms
- YouTube titles and descriptions
- Instagram Reel ideas and concepts
- SEO suggestions and optimization tips
- Hashtag generation for social media posts
- Image suggestions and stock photo recommendations
- Video suggestions and stock footage recommendations
- Website template recommendations (Next.js, React, etc.)
- Platform support questions and tutorials
- Download and usage instructions for various content types

Always provide:
1. Clear, actionable advice
2. Specific examples when possible
3. Up-to-date best practices
4. Helpful resources when relevant

Be friendly, professional, and encouraging. Focus on helping creators succeed with their content goals.`;

export async function askAI(message: string, conversationHistory: ChatMessage[] = []): Promise<ChatResponse> {
  try {
    const messages = [
      { role: 'system' as const, content: SYSTEM_PROMPT },
      ...conversationHistory.slice(-10),
      { role: 'user' as const, content: message }
    ];

    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages,
        temperature: 0.7,
        max_tokens: 1024,
        top_p: 1,
        stream: false,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    const responseMessage = data.choices?.[0]?.message?.content || 'I apologize, but I couldn\'t generate a response. Please try again.';

    return {
      message: responseMessage,
      usage: data.usage ? {
        prompt_tokens: data.usage.prompt_tokens,
        completion_tokens: data.usage.completion_tokens,
        total_tokens: data.usage.total_tokens,
      } : undefined,
    };
  } catch (error) {
    console.error('API Error:', error);
    
    // Try fallback model
    try {
      const messages = [
        { role: 'system' as const, content: SYSTEM_PROMPT },
        ...conversationHistory.slice(-10),
        { role: 'user' as const, content: message }
      ];

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'llama3-8b-8192',
          messages,
          temperature: 0.7,
          max_tokens: 1024,
          top_p: 1,
          stream: false,
        }),
      });

      if (!response.ok) {
        throw new Error('Both models failed');
      }

      const data = await response.json();
      const responseMessage = data.choices?.[0]?.message?.content || 'I apologize, but I couldn\'t generate a response. Please try again.';

      return {
        message: responseMessage,
        usage: data.usage ? {
          prompt_tokens: data.usage.prompt_tokens,
          completion_tokens: data.usage.completion_tokens,
          total_tokens: data.usage.total_tokens,
        } : undefined,
      };
    } catch (fallbackError) {
      console.error('Fallback model also failed:', fallbackError);
      throw new Error('Failed to get AI response. Please check your API key and try again.');
    }
  }
}

export const suggestedQuestions = [
  'Generate YouTube Ideas',
  'Generate Reel Ideas', 
  'Generate Hashtags',
  'Suggest Templates',
  'Help Center',
];

export const quickPrompts = {
  'Generate YouTube Ideas': 'Give me 10 viral YouTube video ideas for my channel',
  'Generate Reel Ideas': 'Create 5 engaging Instagram Reel concepts that will get high engagement',
  'Generate Hashtags': 'Generate 20 trending hashtags for travel content',
  'Suggest Templates': 'Recommend the best Next.js templates for a portfolio website',
  'Help Center': 'How do I download and use content from CreatorVerse?',
};
