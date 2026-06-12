import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useFonts, useFavoriteFonts, useToggleFavorite, useLoadFont, useDownloadFont, useGenerateFontCSS } from '../hooks/useFonts';
import { FONT_CATEGORIES, FONT_WEIGHTS, SAMPLE_TEXTS, FontCategory, FontFilters } from '../services/fonts';
import { 
  Type, 
  Heart, 
  Search, 
  Filter,
  Star,
  Download,
  Copy,
  Eye,
  Sliders,
  X,
  User,
  Calendar,
  Palette
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Switch } from '@/components/ui/switch';

const Fonts = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<FontCategory | ''>('');
  const [sortBy, setSortBy] = useState<'popularity' | 'name' | 'newest' | 'favorites'>('popularity');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedFont, setSelectedFont] = useState<any>(null);
  const [previewText, setPreviewText] = useState(SAMPLE_TEXTS[0]);
  const [selectedWeight, setSelectedWeight] = useState(400);
  const [selectedStyle, setSelectedStyle] = useState<'normal' | 'italic'>('normal');
  const [weightRange, setWeightRange] = useState([100, 900]);
  const [showItalicOnly, setShowItalicOnly] = useState(false);
  const [googleFontsOnly, setGoogleFontsOnly] = useState(false);

  const filters: FontFilters = {
    category: selectedCategory || undefined,
    search: searchTerm || undefined,
    sortBy,
    isGoogle: googleFontsOnly || undefined,
    hasItalic: showItalicOnly || undefined,
    weightRange: weightRange[0] === 100 && weightRange[1] === 900 ? undefined : [weightRange[0], weightRange[1]] as [number, number],
  };

  const { data: fonts = [], isLoading, error } = useFonts(filters);
  const { data: favoriteFonts = [] } = useFavoriteFonts();
  const toggleFavoriteMutation = useToggleFavorite();
  const loadFontMutation = useLoadFont();
  const downloadFontMutation = useDownloadFont();
  const generateCSSMutation = useGenerateFontCSS();

  // Load fonts for preview
  useEffect(() => {
    fonts.slice(0, 10).forEach(font => {
      if (font.isGoogle && font.cssUrl) {
        loadFontMutation.mutate({ fontFamily: font.family, weights: [400, 700] });
      }
    });
  }, [fonts]);

  const handleToggleFavorite = async (fontId: string) => {
    await toggleFavoriteMutation.mutateAsync(fontId);
  };

  const handleLoadFont = async (font: any) => {
    if (font.isGoogle) {
      const weights = font.variants.map((v: any) => v.weight).filter((w: number, i: number, arr: number[]) => arr.indexOf(w) === i);
      await loadFontMutation.mutateAsync({ fontFamily: font.family, weights });
    }
    setSelectedFont(font);
  };

  const handleDownloadFont = async (font: any) => {
    await downloadFontMutation.mutateAsync(font);
  };

  const handleCopyCSS = async (font: any) => {
    const css = await generateCSSMutation.mutateAsync({ font, weight: selectedWeight, style: selectedStyle });
    try {
      await navigator.clipboard.writeText(css);
    } catch (error) {
      console.error('Failed to copy CSS:', error);
    }
  };

  const isFavorite = (fontId: string) => favoriteFonts.includes(fontId);

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
    setSortBy('popularity');
    setWeightRange([100, 900]);
    setShowItalicOnly(false);
    setGoogleFontsOnly(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="flex items-center justify-center mb-4">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-full">
              <Type className="h-8 w-8 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">
            Fonts Library
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Discover and preview beautiful fonts for your projects. Google Fonts integration with live preview and CSS generation.
          </p>
        </motion.div>

        {/* Search and Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <Card className="bg-white/80 backdrop-blur-sm border-blue-200">
            <CardContent className="p-6">
              <div className="flex flex-col lg:flex-row gap-4">
                {/* Search */}
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Search fonts..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 border-blue-200 focus:border-blue-500"
                    />
                  </div>
                </div>

                {/* Category Filter */}
                <div className="w-full lg:w-48">
                  <Select value={selectedCategory} onValueChange={(value) => setSelectedCategory(value as FontCategory | '')}>
                    <SelectTrigger className="border-blue-200">
                      <SelectValue placeholder="All Categories" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All Categories</SelectItem>
                      {FONT_CATEGORIES.map((category) => (
                        <SelectItem key={category.value} value={category.value}>
                          <div className="flex items-center gap-2">
                            <span>{category.icon}</span>
                            <span>{category.label}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Sort */}
                <div className="w-full lg:w-48">
                  <Select value={sortBy} onValueChange={(value) => setSortBy(value as any)}>
                    <SelectTrigger className="border-blue-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="popularity">
                        <div className="flex items-center gap-2">
                          <Star className="h-4 w-4" />
                          <span>Popular</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="name">
                        <div className="flex items-center gap-2">
                          <Type className="h-4 w-4" />
                          <span>Name</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="newest">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4" />
                          <span>Newest</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="favorites">
                        <div className="flex items-center gap-2">
                          <Heart className="h-4 w-4" />
                          <span>Most Favorited</span>
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Filter Toggle */}
                <Button
                  variant="outline"
                  onClick={() => setShowFilters(!showFilters)}
                  className="border-blue-200 hover:border-blue-400"
                >
                  <Filter className="h-4 w-4 mr-2" />
                  Filters
                  {(showItalicOnly || googleFontsOnly || weightRange[0] > 100 || weightRange[1] < 900) && (
                    <Badge variant="secondary" className="ml-2">
                      Active
                    </Badge>
                  )}
                </Button>

                {/* Clear Filters */}
                {(searchTerm || selectedCategory || showItalicOnly || googleFontsOnly) && (
                  <Button
                    variant="ghost"
                    onClick={clearFilters}
                    className="text-blue-600 hover:text-blue-700"
                  >
                    <X className="h-4 w-4 mr-2" />
                    Clear
                  </Button>
                )}
              </div>

              {/* Advanced Filters */}
              <AnimatePresence>
                {showFilters && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                    className="mt-4 pt-4 border-t border-blue-200"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      {/* Weight Range */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Weight Range: {weightRange[0]} - {weightRange[1]}
                        </label>
                        <Slider
                          value={weightRange}
                          onValueChange={setWeightRange}
                          min={100}
                          max={900}
                          step={100}
                          className="w-full"
                        />
                      </div>

                      {/* Italic Only */}
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="italic-only"
                          checked={showItalicOnly}
                          onCheckedChange={setShowItalicOnly}
                        />
                        <label htmlFor="italic-only" className="text-sm font-medium text-gray-700">
                          Italic variants only
                        </label>
                      </div>

                      {/* Google Fonts Only */}
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="google-only"
                          checked={googleFontsOnly}
                          onCheckedChange={setGoogleFontsOnly}
                        />
                        <label htmlFor="google-only" className="text-sm font-medium text-gray-700">
                          Google Fonts only
                        </label>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>
        </motion.div>

        {/* Fonts Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="bg-white/80 backdrop-blur-sm border-blue-200">
                  <div className="animate-pulse">
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-20 bg-gray-200 rounded mb-2"></div>
                    <div className="flex justify-between">
                      <div className="h-3 bg-gray-200 rounded w-20"></div>
                      <div className="h-3 bg-gray-200 rounded w-16"></div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : error ? (
            <Card className="bg-white/80 backdrop-blur-sm border-red-200">
              <CardContent className="p-8 text-center">
                <p className="text-red-600">Error loading fonts. Please try again.</p>
              </CardContent>
            </Card>
          ) : fonts.length === 0 ? (
            <Card className="bg-white/80 backdrop-blur-sm border-blue-200">
              <CardContent className="p-8 text-center">
                <Type className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No fonts found matching your criteria.</p>
                <Button
                  variant="outline"
                  onClick={clearFilters}
                  className="mt-4 border-blue-200 hover:border-blue-400"
                >
                  Clear Filters
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {fonts.map((font, index) => (
                <motion.div
                  key={font.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="bg-white/80 backdrop-blur-sm border-blue-200 hover:border-blue-300 hover:shadow-lg transition-all duration-300 group">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge 
                              variant="secondary" 
                              className={`${FONT_CATEGORIES.find(c => c.value === font.category)?.color} text-white text-xs`}
                            >
                              {FONT_CATEGORIES.find(c => c.value === font.category)?.icon}
                              <span className="ml-1">
                                {FONT_CATEGORIES.find(c => c.value === font.category)?.label}
                              </span>
                            </Badge>
                            {font.isGoogle && (
                              <Badge variant="outline" className="border-blue-400 text-blue-600 text-xs">
                                Google
                              </Badge>
                            )}
                          </div>
                          <CardTitle className="text-lg group-hover:text-blue-600 transition-colors">
                            {font.family}
                          </CardTitle>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleToggleFavorite(font.id)}
                          className={`ml-2 ${isFavorite(font.id) ? 'text-red-500' : 'text-gray-400'} hover:text-red-500`}
                        >
                          <Heart className={`h-4 w-4 ${isFavorite(font.id) ? 'fill-current' : ''}`} />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* Font Preview */}
                      <div className="space-y-2">
                        <div 
                          className="text-lg leading-relaxed"
                          style={{ 
                            fontFamily: font.family,
                            fontWeight: 400,
                            color: '#1f2937'
                          }}
                        >
                          {font.preview.sample.slice(0, 60)}...
                        </div>
                        <div 
                          className="text-sm text-gray-600"
                          style={{ 
                            fontFamily: font.family,
                            fontWeight: 700,
                          }}
                        >
                          {font.family} Bold
                        </div>
                      </div>

                      {/* Description */}
                      <p className="text-sm text-gray-600 line-clamp-2">
                        {font.description}
                      </p>

                      {/* Stats */}
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-1">
                            <Star className="h-3 w-3" />
                            <span>{font.popularity.toLocaleString()}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Heart className="h-3 w-3" />
                            <span>{font.favorites.toLocaleString()}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <Palette className="h-3 w-3" />
                          <span>{font.variants.length} variants</span>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              className="flex-1 border-blue-200 hover:border-blue-400 hover:bg-blue-50"
                              onClick={() => handleLoadFont(font)}
                            >
                              <Eye className="h-3 w-3 mr-1" />
                              Preview
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                            <DialogHeader>
                              <DialogTitle className="flex items-center gap-2">
                                <Type className="h-5 w-5 text-blue-600" />
                                {font.family}
                              </DialogTitle>
                            </DialogHeader>
                            <div className="space-y-6">
                              <div className="flex items-center gap-2">
                                <Badge 
                                  variant="secondary" 
                                  className={`${FONT_CATEGORIES.find(c => c.value === font.category)?.color} text-white`}
                                >
                                  {FONT_CATEGORIES.find(c => c.value === font.category)?.label}
                                </Badge>
                                {font.isGoogle && (
                                  <Badge variant="outline" className="border-blue-400 text-blue-600">
                                    Google Fonts
                                  </Badge>
                                )}
                              </div>

                              {/* Font Tester */}
                              <div className="space-y-4">
                                <h3 className="text-lg font-semibold">Font Tester</h3>
                                
                                {/* Controls */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                  <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                      Weight
                                    </label>
                                    <Select 
                                      value={selectedWeight.toString()} 
                                      onValueChange={(value) => setSelectedWeight(parseInt(value))}
                                    >
                                      <SelectTrigger>
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {font.variants
                                          .filter(v => v.style === selectedStyle)
                                          .map((variant) => (
                                            <SelectItem key={variant.weight} value={variant.weight.toString()}>
                                              {FONT_WEIGHTS.find(w => w.value === variant.weight)?.label || variant.weight}
                                            </SelectItem>
                                          ))}
                                      </SelectContent>
                                    </Select>
                                  </div>
                                  
                                  <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                      Style
                                    </label>
                                    <Select 
                                      value={selectedStyle} 
                                      onValueChange={(value) => setSelectedStyle(value as 'normal' | 'italic')}
                                    >
                                      <SelectTrigger>
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {font.variants.some(v => v.style === 'normal') && (
                                          <SelectItem value="normal">Normal</SelectItem>
                                        )}
                                        {font.variants.some(v => v.style === 'italic') && (
                                          <SelectItem value="italic">Italic</SelectItem>
                                        )}
                                      </SelectContent>
                                    </Select>
                                  </div>

                                  <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                      Sample Text
                                    </label>
                                    <Select value={previewText} onValueChange={setPreviewText}>
                                      <SelectTrigger>
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {SAMPLE_TEXTS.map((text) => (
                                          <SelectItem key={text} value={text}>
                                            {text.slice(0, 30)}...
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                  </div>
                                </div>

                                {/* Preview Sizes */}
                                <div className="space-y-4">
                                  <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Small (14px)</label>
                                    <div 
                                      style={{ 
                                        fontFamily: font.family,
                                        fontWeight: selectedWeight,
                                        fontStyle: selectedStyle,
                                        fontSize: '14px',
                                        lineHeight: '1.4'
                                      }}
                                    >
                                      {previewText}
                                    </div>
                                  </div>
                                  
                                  <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Medium (24px)</label>
                                    <div 
                                      style={{ 
                                        fontFamily: font.family,
                                        fontWeight: selectedWeight,
                                        fontStyle: selectedStyle,
                                        fontSize: '24px',
                                        lineHeight: '1.3'
                                      }}
                                    >
                                      {previewText}
                                    </div>
                                  </div>
                                  
                                  <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Large (48px)</label>
                                    <div 
                                      style={{ 
                                        fontFamily: font.family,
                                        fontWeight: selectedWeight,
                                        fontStyle: selectedStyle,
                                        fontSize: '48px',
                                        lineHeight: '1.2'
                                      }}
                                    >
                                      {previewText}
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* Font Info */}
                              <div className="space-y-2">
                                <h3 className="text-lg font-semibold">Font Information</h3>
                                <div className="grid grid-cols-2 gap-2 text-sm">
                                  <div>
                                    <span className="font-medium">Designer:</span> {font.designer || 'Unknown'}
                                  </div>
                                  <div>
                                    <span className="font-medium">Year:</span> {font.year || 'Unknown'}
                                  </div>
                                  <div>
                                    <span className="font-medium">License:</span> {font.license}
                                  </div>
                                  <div>
                                    <span className="font-medium">Variants:</span> {font.variants.length}
                                  </div>
                                  <div>
                                    <span className="font-medium">Subsets:</span> {font.subsets.join(', ')}
                                  </div>
                                </div>
                              </div>

                              {/* Actions */}
                              <div className="flex gap-2">
                                <Button
                                  onClick={() => handleCopyCSS(font)}
                                  disabled={generateCSSMutation.isPending}
                                  className="flex-1"
                                >
                                  <Copy className="h-4 w-4 mr-2" />
                                  {generateCSSMutation.isPending ? 'Copying...' : 'Copy CSS'}
                                </Button>
                                <Button
                                  onClick={() => handleDownloadFont(font)}
                                  disabled={downloadFontMutation.isPending}
                                  variant="outline"
                                  className="flex-1"
                                >
                                  <Download className="h-4 w-4 mr-2" />
                                  {downloadFontMutation.isPending ? 'Downloading...' : 'Download'}
                                </Button>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Fonts;
