export interface Font {
  id: string;
  family: string;
  category: FontCategory;
  variants: FontVariant[];
  subsets: string[];
  popularity: number;
  favorites: number;
  description: string;
  designer?: string;
  year?: number;
  license: string;
  isGoogle: boolean;
  cssUrl?: string;
  preview: FontPreview;
}

export interface FontVariant {
  weight: number;
  style: 'normal' | 'italic';
  url?: string;
}

export interface FontPreview {
  sample: string;
  sizes: {
    small: string;
    medium: string;
    large: string;
  };
}

export type FontCategory = 
  | 'modern'
  | 'elegant'
  | 'gaming'
  | 'logo'
  | 'handwriting'
  | 'serif'
  | 'sans-serif'
  | 'display'
  | 'technology';

export interface FontFilters {
  category?: FontCategory;
  search?: string;
  sortBy?: 'popularity' | 'name' | 'newest' | 'favorites';
  isGoogle?: boolean;
  hasItalic?: boolean;
  weightRange?: [number, number];
}

// Sample font data - in production, this would come from Google Fonts API
export const SAMPLE_FONTS: Font[] = [
  {
    id: 'inter',
    family: 'Inter',
    category: 'modern',
    variants: [
      { weight: 100, style: 'normal' },
      { weight: 200, style: 'normal' },
      { weight: 300, style: 'normal' },
      { weight: 400, style: 'normal' },
      { weight: 500, style: 'normal' },
      { weight: 600, style: 'normal' },
      { weight: 700, style: 'normal' },
      { weight: 800, style: 'normal' },
      { weight: 900, style: 'normal' },
      { weight: 100, style: 'italic' },
      { weight: 200, style: 'italic' },
      { weight: 300, style: 'italic' },
      { weight: 400, style: 'italic' },
      { weight: 500, style: 'italic' },
      { weight: 600, style: 'italic' },
      { weight: 700, style: 'italic' },
      { weight: 800, style: 'italic' },
      { weight: 900, style: 'italic' },
    ],
    subsets: ['latin', 'latin-ext', 'cyrillic', 'cyrillic-ext', 'greek', 'greek-ext', 'vietnamese'],
    popularity: 98765,
    favorites: 5432,
    description: 'Inter is a variable font family carefully designed & developed for computer screens.',
    designer: 'Rasmus Andersson',
    year: 2016,
    license: 'OFL',
    isGoogle: true,
    cssUrl: 'https://fonts.googleapis.com/css2?family=Inter:wght@100..900&display=swap',
    preview: {
      sample: 'The quick brown fox jumps over the lazy dog',
      sizes: {
        small: '14px',
        medium: '24px',
        large: '48px'
      }
    }
  },
  {
    id: 'playfair-display',
    family: 'Playfair Display',
    category: 'elegant',
    variants: [
      { weight: 400, style: 'normal' },
      { weight: 500, style: 'normal' },
      { weight: 600, style: 'normal' },
      { weight: 700, style: 'normal' },
      { weight: 800, style: 'normal' },
      { weight: 900, style: 'normal' },
      { weight: 400, style: 'italic' },
      { weight: 700, style: 'italic' },
    ],
    subsets: ['latin', 'latin-ext', 'cyrillic'],
    popularity: 87654,
    favorites: 4321,
    description: 'A transitional design inspired by Baskerville and the rationality of the "Scotch Roman" designs.',
    designer: 'Claus Eggers Sørensen',
    year: 2011,
    license: 'OFL',
    isGoogle: true,
    cssUrl: 'https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400..900&display=swap',
    preview: {
      sample: 'Sphinx of black quartz, judge my vow',
      sizes: {
        small: '14px',
        medium: '24px',
        large: '48px'
      }
    }
  },
  {
    id: 'roboto-mono',
    family: 'Roboto Mono',
    category: 'technology',
    variants: [
      { weight: 100, style: 'normal' },
      { weight: 200, style: 'normal' },
      { weight: 300, style: 'normal' },
      { weight: 400, style: 'normal' },
      { weight: 500, style: 'normal' },
      { weight: 600, style: 'normal' },
      { weight: 700, style: 'normal' },
    ],
    subsets: ['latin', 'latin-ext', 'cyrillic', 'cyrillic-ext', 'greek', 'greek-ext', 'vietnamese'],
    popularity: 76543,
    favorites: 3210,
    description: 'Roboto Mono is a monospaced addition to the Roboto type family.',
    designer: 'Christian Robertson',
    year: 2015,
    license: 'Apache',
    isGoogle: true,
    cssUrl: 'https://fonts.googleapis.com/css2?family=Roboto+Mono:wght@100..700&display=swap',
    preview: {
      sample: 'function helloWorld() { return "Hello, World!"; }',
      sizes: {
        small: '14px',
        medium: '20px',
        large: '36px'
      }
    }
  },
  {
    id: 'dancing-script',
    family: 'Dancing Script',
    category: 'handwriting',
    variants: [
      { weight: 400, style: 'normal' },
      { weight: 500, style: 'normal' },
      { weight: 600, style: 'normal' },
      { weight: 700, style: 'normal' },
    ],
    subsets: ['latin', 'latin-ext'],
    popularity: 65432,
    favorites: 2987,
    description: 'Dancing Script is a lively casual script with a bounce and a bit of irregularity.',
    designer: 'Impallari Type',
    year: 2011,
    license: 'OFL',
    isGoogle: true,
    cssUrl: 'https://fonts.googleapis.com/css2?family=Dancing+Script:wght@400..700&display=swap',
    preview: {
      sample: 'Beautiful handwriting for your designs',
      sizes: {
        small: '16px',
        medium: '28px',
        large: '52px'
      }
    }
  },
  {
    id: 'oswald',
    family: 'Oswald',
    category: 'display',
    variants: [
      { weight: 200, style: 'normal' },
      { weight: 300, style: 'normal' },
      { weight: 400, style: 'normal' },
      { weight: 500, style: 'normal' },
      { weight: 600, style: 'normal' },
      { weight: 700, style: 'normal' },
    ],
    subsets: ['latin', 'latin-ext', 'cyrillic', 'cyrillic-ext'],
    popularity: 54321,
    favorites: 2765,
    description: 'Oswald is a reworking of the classic style historically represented by the "Alternate Gothic" sans serif typefaces.',
    designer: 'Vernon Adams',
    year: 2012,
    license: 'OFL',
    isGoogle: true,
    cssUrl: 'https://fonts.googleapis.com/css2?family=Oswald:wght@200..700&display=swap',
    preview: {
      sample: 'BOLD HEADLINES THAT COMMAND ATTENTION',
      sizes: {
        small: '16px',
        medium: '28px',
        large: '56px'
      }
    }
  },
  {
    id: 'merriweather',
    family: 'Merriweather',
    category: 'serif',
    variants: [
      { weight: 300, style: 'normal' },
      { weight: 400, style: 'normal' },
      { weight: 700, style: 'normal' },
      { weight: 900, style: 'normal' },
      { weight: 300, style: 'italic' },
      { weight: 400, style: 'italic' },
      { weight: 700, style: 'italic' },
    ],
    subsets: ['latin', 'latin-ext', 'cyrillic', 'cyrillic-ext'],
    popularity: 43210,
    favorites: 2543,
    description: 'Merriweather was designed to be pleasant to read on screen with strong contrast for legibility.',
    designer: 'Eben Sorkin',
    year: 2013,
    license: 'OFL',
    isGoogle: true,
    cssUrl: 'https://fonts.googleapis.com/css2?family=Merriweather:wght@300;400;700;900&display=swap',
    preview: {
      sample: 'Perfect for long-form reading and articles',
      sizes: {
        small: '14px',
        medium: '22px',
        large: '42px'
      }
    }
  }
];

export const FONT_CATEGORIES = [
  { value: 'modern', label: 'Modern', icon: '🎯', color: 'bg-blue-500' },
  { value: 'elegant', label: 'Elegant', icon: '✨', color: 'bg-purple-500' },
  { value: 'gaming', label: 'Gaming', icon: '🎮', color: 'bg-red-500' },
  { value: 'logo', label: 'Logo Fonts', icon: '🏷️', color: 'bg-orange-500' },
  { value: 'handwriting', label: 'Handwriting', icon: '✍️', color: 'bg-pink-500' },
  { value: 'serif', label: 'Serif', icon: '📖', color: 'bg-indigo-500' },
  { value: 'sans-serif', label: 'Sans Serif', icon: '📝', color: 'bg-green-500' },
  { value: 'display', label: 'Display', icon: '🎨', color: 'bg-yellow-500' },
  { value: 'technology', label: 'Technology', icon: '💻', color: 'bg-cyan-500' },
] as const;

export const FONT_WEIGHTS = [
  { value: 100, label: 'Thin' },
  { value: 200, label: 'Extra Light' },
  { value: 300, label: 'Light' },
  { value: 400, label: 'Regular' },
  { value: 500, label: 'Medium' },
  { value: 600, label: 'Semi Bold' },
  { value: 700, label: 'Bold' },
  { value: 800, label: 'Extra Bold' },
  { value: 900, label: 'Black' },
];

export const SAMPLE_TEXTS = [
  'The quick brown fox jumps over the lazy dog',
  'Pack my box with five dozen liquor jugs',
  'Sphinx of black quartz, judge my vow',
  'How vexingly quick daft zebras jump',
  'The five boxing wizards jump quickly',
  'Beautiful fonts make beautiful designs',
  'Typography is the craft of endowing human language with a durable visual form',
];

// Service functions
export async function getFonts(filters?: FontFilters): Promise<Font[]> {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 500));
  
  let filteredFonts = [...SAMPLE_FONTS];
  
  if (filters?.category) {
    filteredFonts = filteredFonts.filter(f => f.category === filters.category);
  }
  
  if (filters?.search) {
    const searchLower = filters.search.toLowerCase();
    filteredFonts = filteredFonts.filter(f => 
      f.family.toLowerCase().includes(searchLower) ||
      f.description.toLowerCase().includes(searchLower) ||
      f.designer?.toLowerCase().includes(searchLower)
    );
  }
  
  if (filters?.isGoogle !== undefined) {
    filteredFonts = filteredFonts.filter(f => f.isGoogle === filters.isGoogle);
  }
  
  if (filters?.hasItalic) {
    filteredFonts = filteredFonts.filter(f => 
      f.variants.some(v => v.style === 'italic')
    );
  }
  
  if (filters?.weightRange) {
    filteredFonts = filteredFonts.filter(f => 
      f.variants.some(v => 
        v.weight >= filters.weightRange![0] && 
        v.weight <= filters.weightRange![1]
      )
    );
  }
  
  // Sort results
  switch (filters?.sortBy) {
    case 'popularity':
      filteredFonts.sort((a, b) => b.popularity - a.popularity);
      break;
    case 'name':
      filteredFonts.sort((a, b) => a.family.localeCompare(b.family));
      break;
    case 'newest':
      filteredFonts.sort((a, b) => (b.year || 0) - (a.year || 0));
      break;
    case 'favorites':
      filteredFonts.sort((a, b) => b.favorites - a.favorites);
      break;
    default:
      filteredFonts.sort((a, b) => b.popularity - a.popularity);
  }
  
  return filteredFonts;
}

export async function getFontById(id: string): Promise<Font | null> {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 300));
  return SAMPLE_FONTS.find(f => f.id === id) || null;
}

export async function getFavoriteFonts(): Promise<string[]> {
  // Get from localStorage
  try {
    const stored = localStorage.getItem('favorite-fonts');
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export async function toggleFavoriteFont(fontId: string): Promise<string[]> {
  const favorites = await getFavoriteFonts();
  const index = favorites.indexOf(fontId);
  
  if (index > -1) {
    favorites.splice(index, 1);
  } else {
    favorites.push(fontId);
  }
  
  localStorage.setItem('favorite-fonts', JSON.stringify(favorites));
  return favorites;
}

export async function loadGoogleFont(fontFamily: string, weights: number[] = [400]): Promise<void> {
  const fontUrl = `https://fonts.googleapis.com/css2?family=${fontFamily.replace(/ /g, '+')}:wght@${weights.join(';')}&display=swap`;
  
  return new Promise((resolve, reject) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = fontUrl;
    link.onload = () => resolve();
    link.onerror = () => reject(new Error(`Failed to load font: ${fontFamily}`));
    document.head.appendChild(link);
  });
}

export function generateFontCSS(font: Font, weight: number = 400, style: 'normal' | 'italic' = 'normal'): string {
  const variant = font.variants.find(v => v.weight === weight && v.style === style);
  if (!variant) return '';
  
  return `@import url('https://fonts.googleapis.com/css2?family=${font.family.replace(/ /g, '+')}:wght@${weight}&display=swap');

.font-${font.id} {
  font-family: '${font.family}', ${font.category === 'serif' ? 'serif' : 'sans-serif'};
  font-weight: ${weight};
  font-style: ${style};
}`;
}

export function downloadFont(font: Font): void {
  // In a real implementation, this would download the font files
  // For now, we'll create a CSS file
  const css = generateFontCSS(font);
  const blob = new Blob([css], { type: 'text/css' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = `${font.family.replace(/ /g, '-')}.css`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function incrementFontFavorites(fontId: string): Promise<void> {
  // In production, this would update the database
  const font = SAMPLE_FONTS.find(f => f.id === fontId);
  if (font) {
    font.favorites += 1;
  }
}
