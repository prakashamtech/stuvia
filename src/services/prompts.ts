export interface Prompt {
  id: string;
  title: string;
  content: string;
  category: PromptCategory;
  tags: string[];
  author: string;
  rating: number;
  uses: number;
  favorites: number;
  createdAt: string;
  updatedAt: string;
  isPro?: boolean;
  language?: string;
}

export type PromptCategory = 
  | 'chatgpt'
  | 'midjourney'
  | 'image-generation'
  | 'video-generation'
  | 'marketing'
  | 'seo'
  | 'business'
  | 'social-media'
  | 'coding'
  | 'productivity';

export interface PromptFilters {
  category?: PromptCategory;
  tags?: string[];
  search?: string;
  sortBy?: 'trending' | 'most-used' | 'newest' | 'rating' | 'favorites';
  language?: string;
  isPro?: boolean;
}

// Sample data - in production, this would come from an API
export const SAMPLE_PROMPTS: Prompt[] = [
  {
    id: '1',
    title: 'YouTube Video Script Writer',
    content: `Write a compelling YouTube video script about [TOPIC]. The script should be approximately [DURATION] minutes long and include:

1. Hook (0-30 seconds): Grab attention immediately
2. Introduction (30-60 seconds): State the topic and what viewers will learn
3. Main content (2-5 minutes): Deliver value with clear examples
4. Call to action (30 seconds): Encourage likes, comments, and subscription

Make it conversational, engaging, and suitable for [TARGET_AUDIENCE]. Include at least 3 key takeaways and suggest relevant hashtags.`,
    category: 'chatgpt',
    tags: ['youtube', 'script', 'content-creation', 'video'],
    author: 'ContentCreator Pro',
    rating: 4.8,
    uses: 12543,
    favorites: 892,
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-20T15:30:00Z',
    language: 'en'
  },
  {
    id: '2',
    title: 'Midjourney Character Designer',
    content: `Create a detailed character design for [CHARACTER_TYPE] in [STYLE] style.

Character details:
- Name: [CHARACTER_NAME]
- Age: [AGE]
- Personality: [PERSONALITY_TRAITS]
- Setting: [TIME_PERIOD] [LOCATION]
- Special features: [UNIQUE_CHARACTERISTICS]

Art style requirements:
- Ultra detailed, 8K resolution
- Cinematic lighting
- Professional photography style
- Depth of field effect
- Color palette: [COLOR_SCHEME]
- Mood: [EMOTIONAL_TONE]

Additional elements: [ACCESSORIES], [CLOTHING_STYLE], [BACKGROUND_ELEMENTS]

--ar 16:9 --v 6 --style raw --s 250`,
    category: 'midjourney',
    tags: ['character', 'design', 'midjourney', 'art'],
    author: 'AI Artist',
    rating: 4.9,
    uses: 8921,
    favorites: 1203,
    createdAt: '2024-01-10T08:30:00Z',
    updatedAt: '2024-01-18T12:15:00Z',
    language: 'en'
  },
  {
    id: '3',
    title: 'Social Media Campaign Generator',
    content: `Create a comprehensive social media campaign for [PRODUCT/SERVICE] targeting [TARGET_AUDIENCE].

Campaign Overview:
- Campaign goal: [MAIN_OBJECTIVE]
- Duration: [TIMEFRAME]
- Budget range: [BUDGET]
- Key metrics: [SUCCESS_METRICS]

Platform-specific content:

Instagram (3 posts/week):
- Post 1: [CONTENT_TYPE] with [HASHTAGS]
- Post 2: [CONTENT_TYPE] with [HASHTAGS]
- Post 3: [CONTENT_TYPE] with [HASHTAGS]

TikTok (5 videos/week):
- Video 1: [VIDEO_CONCEPT] trending sound
- Video 2: [VIDEO_CONCEPT] challenge format
- Video 3: [VIDEO_CONCEPT] educational content
- Video 4: [VIDEO_CONCEPT] behind the scenes
- Video 5: [VIDEO_CONCEPT] user-generated content

LinkedIn (2 posts/week):
- Post 1: [CONTENT_TYPE] professional insights
- Post 2: [CONTENT_TYPE] industry news

Content calendar included with optimal posting times for each platform.`,
    category: 'social-media',
    tags: ['social-media', 'marketing', 'campaign', 'content-strategy'],
    author: 'Marketing Guru',
    rating: 4.7,
    uses: 6789,
    favorites: 567,
    createdAt: '2024-01-12T14:20:00Z',
    updatedAt: '2024-01-22T09:45:00Z',
    isPro: true,
    language: 'en'
  },
  {
    id: '4',
    title: 'SEO Blog Post Optimizer',
    content: `Optimize this blog post about [TOPIC] for search engines:

Title: Create a compelling, SEO-friendly title under 60 characters
Meta description: Write a persuasive description under 160 characters with target keywords

Content structure:
1. Introduction (150-200 words): Hook readers and include primary keyword naturally
2. Main body (1000-2000 words): 
   - Use H2 and H3 headings with keywords
   - Include LSI keywords: [LSI_KEYWORDS]
   - Add internal links to [RELATED_TOPICS]
   - Incorporate external links to [AUTHORITATIVE_SOURCES]
3. Conclusion (150-200 words): Summarize and include call-to-action

SEO elements:
- Primary keyword: [PRIMARY_KEYWORD]
- Secondary keywords: [SECONDARY_KEYWORDS]
- Keyword density: 1-2%
- Readability score: Aim for 8th-grade level
- Include FAQ section with [NUMBER] questions
- Add schema markup for [CONTENT_TYPE]

Technical SEO:
- Image alt text: [IMAGE_DESCRIPTIONS]
- URL slug: [URL_STRUCTURE]
- Featured image: [IMAGE_SPECIFICATIONS]`,
    category: 'seo',
    tags: ['seo', 'blog', 'content-optimization', 'writing'],
    author: 'SEO Expert',
    rating: 4.6,
    uses: 9876,
    favorites: 743,
    createdAt: '2024-01-08T11:15:00Z',
    updatedAt: '2024-01-25T16:20:00Z',
    language: 'en'
  },
  {
    id: '5',
    title: 'React Component Generator',
    content: `Generate a React TypeScript component for [COMPONENT_PURPOSE]:

Component requirements:
- Name: [COMPONENT_NAME]
- Props: [PROPS_INTERFACE]
- State: [STATE_MANAGEMENT]
- Styling: Tailwind CSS
- Accessibility: WCAG 2.1 AA compliant

Component structure:
\`\`\`typescript
import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface [COMPONENT_NAME]Props {
  [PROPS_DEFINITION]
}

export const [COMPONENT_NAME]: React.FC<[COMPONENT_NAME]Props> = ({
  [DEFAULT_PROPS]
}) => {
  const [state, setState] = useState<[INITIAL_STATE]>();

  useEffect(() => {
    // Side effects here
  }, [dependencies]);

  return (
    <div className={cn(
      "[BASE_STYLES]",
      "[CONDITIONAL_STYLES]"
    )}>
      {/* Component JSX here */}
    </div>
  );
};
\`\`\`

Features to include:
- [FEATURE_1]
- [FEATURE_2]
- [FEATURE_3]

Additional requirements:
- Error boundaries for error handling
- Loading states for async operations
- Responsive design for mobile/tablet/desktop
- Unit tests with Jest and React Testing Library
- Storybook stories for component documentation`,
    category: 'coding',
    tags: ['react', 'typescript', 'component', 'coding'],
    author: 'Dev Master',
    rating: 4.9,
    uses: 5432,
    favorites: 456,
    createdAt: '2024-01-20T13:45:00Z',
    updatedAt: '2024-01-28T10:30:00Z',
    language: 'en'
  }
];

export const PROMPT_CATEGORIES = [
  { value: 'chatgpt', label: 'ChatGPT Prompts', icon: '💬', color: 'bg-green-500' },
  { value: 'midjourney', label: 'Midjourney Prompts', icon: '🎨', color: 'bg-purple-500' },
  { value: 'image-generation', label: 'Image Generation', icon: '🖼️', color: 'bg-blue-500' },
  { value: 'video-generation', label: 'Video Generation', icon: '🎬', color: 'bg-red-500' },
  { value: 'marketing', label: 'Marketing', icon: '📈', color: 'bg-orange-500' },
  { value: 'seo', label: 'SEO', icon: '🔍', color: 'bg-indigo-500' },
  { value: 'business', label: 'Business', icon: '💼', color: 'bg-gray-500' },
  { value: 'social-media', label: 'Social Media', icon: '📱', color: 'bg-pink-500' },
  { value: 'coding', label: 'Coding', icon: '💻', color: 'bg-cyan-500' },
  { value: 'productivity', label: 'Productivity', icon: '⚡', color: 'bg-yellow-500' },
] as const;

export const TRENDING_TAGS = [
  'content-creation', 'marketing', 'seo', 'social-media', 'video',
  'writing', 'coding', 'design', 'productivity', 'automation',
  'ai-tools', 'chatgpt', 'midjourney', 'react', 'typescript'
];

// Service functions
export async function getPrompts(filters?: PromptFilters): Promise<Prompt[]> {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 500));
  
  let filteredPrompts = [...SAMPLE_PROMPTS];
  
  if (filters?.category) {
    filteredPrompts = filteredPrompts.filter(p => p.category === filters.category);
  }
  
  if (filters?.search) {
    const searchLower = filters.search.toLowerCase();
    filteredPrompts = filteredPrompts.filter(p => 
      p.title.toLowerCase().includes(searchLower) ||
      p.content.toLowerCase().includes(searchLower) ||
      p.tags.some(tag => tag.toLowerCase().includes(searchLower))
    );
  }
  
  if (filters?.tags && filters.tags.length > 0) {
    filteredPrompts = filteredPrompts.filter(p =>
      filters.tags!.some(tag => p.tags.includes(tag))
    );
  }
  
  if (filters?.isPro !== undefined) {
    filteredPrompts = filteredPrompts.filter(p => p.isPro === filters.isPro);
  }
  
  // Sort results
  switch (filters?.sortBy) {
    case 'trending':
      filteredPrompts.sort((a, b) => b.uses - a.uses);
      break;
    case 'most-used':
      filteredPrompts.sort((a, b) => b.uses - a.uses);
      break;
    case 'newest':
      filteredPrompts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      break;
    case 'rating':
      filteredPrompts.sort((a, b) => b.rating - a.rating);
      break;
    case 'favorites':
      filteredPrompts.sort((a, b) => b.favorites - a.favorites);
      break;
    default:
      filteredPrompts.sort((a, b) => b.uses - a.uses);
  }
  
  return filteredPrompts;
}

export async function getPromptById(id: string): Promise<Prompt | null> {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 300));
  return SAMPLE_PROMPTS.find(p => p.id === id) || null;
}

export async function getFavoritePrompts(): Promise<string[]> {
  // Get from localStorage
  try {
    const stored = localStorage.getItem('favorite-prompts');
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export async function toggleFavoritePrompt(promptId: string): Promise<string[]> {
  const favorites = await getFavoritePrompts();
  const index = favorites.indexOf(promptId);
  
  if (index > -1) {
    favorites.splice(index, 1);
  } else {
    favorites.push(promptId);
  }
  
  localStorage.setItem('favorite-prompts', JSON.stringify(favorites));
  return favorites;
}

export async function copyPromptToClipboard(promptId: string): Promise<void> {
  const prompt = await getPromptById(promptId);
  if (prompt) {
    try {
      await navigator.clipboard.writeText(prompt.content);
    } catch (error) {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = prompt.content;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
    }
  }
}

export async function incrementPromptUses(promptId: string): Promise<void> {
  // In production, this would update the database
  const prompt = SAMPLE_PROMPTS.find(p => p.id === promptId);
  if (prompt) {
    prompt.uses += 1;
  }
}
