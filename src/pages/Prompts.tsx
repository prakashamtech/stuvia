import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePrompts, useFavoritePrompts, useToggleFavorite, useCopyPrompt, useIncrementUses } from '../hooks/usePrompts';
import { PROMPT_CATEGORIES, TRENDING_TAGS, PromptFilters, PromptCategory } from '../services/prompts';
import { 
  MessageSquare, 
  Copy, 
  Heart, 
  Search, 
  Filter,
  Star,
  TrendingUp,
  Clock,
  User,
  Tag,
  X,
  ExternalLink,
  Download
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const Prompts = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<PromptCategory | ''>('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<'trending' | 'most-used' | 'newest' | 'rating' | 'favorites'>('trending');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedPrompt, setSelectedPrompt] = useState<string | null>(null);

  const filters: PromptFilters = {
    category: selectedCategory || undefined,
    tags: selectedTags.length > 0 ? selectedTags : undefined,
    search: searchTerm || undefined,
    sortBy,
  };

  const { data: prompts = [], isLoading, error } = usePrompts(filters);
  const { data: favoritePrompts = [] } = useFavoritePrompts();
  const toggleFavoriteMutation = useToggleFavorite();
  const copyPromptMutation = useCopyPrompt();
  const incrementUsesMutation = useIncrementUses();

  const handleCopyPrompt = async (promptId: string) => {
    await copyPromptMutation.mutateAsync(promptId);
    await incrementUsesMutation.mutateAsync(promptId);
  };

  const handleToggleFavorite = async (promptId: string) => {
    await toggleFavoriteMutation.mutateAsync(promptId);
  };

  const handleTagToggle = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
    setSelectedTags([]);
    setSortBy('trending');
  };

  const isFavorite = (promptId: string) => favoritePrompts.includes(promptId);

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="flex items-center justify-center mb-4">
            <div className="p-3 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-full">
              <MessageSquare className="h-8 w-8 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent mb-2">
            AI Prompts Marketplace
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Discover and share powerful AI prompts for ChatGPT, Midjourney, and more. Boost your productivity with expert-crafted prompts.
          </p>
        </motion.div>

        {/* Search and Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <Card className="bg-white/80 backdrop-blur-sm border-emerald-200">
            <CardContent className="p-6">
              <div className="flex flex-col lg:flex-row gap-4">
                {/* Search */}
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Search prompts..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 border-emerald-200 focus:border-emerald-500"
                    />
                  </div>
                </div>

                {/* Category Filter */}
                <div className="w-full lg:w-48">
                  <Select value={selectedCategory} onValueChange={(value) => setSelectedCategory(value as PromptCategory | '')}>
                    <SelectTrigger className="border-emerald-200">
                      <SelectValue placeholder="All Categories" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All Categories</SelectItem>
                      {PROMPT_CATEGORIES.map((category) => (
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
                    <SelectTrigger className="border-emerald-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="trending">
                        <div className="flex items-center gap-2">
                          <TrendingUp className="h-4 w-4" />
                          <span>Trending</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="most-used">
                        <div className="flex items-center gap-2">
                          <Download className="h-4 w-4" />
                          <span>Most Used</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="newest">
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          <span>Newest</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="rating">
                        <div className="flex items-center gap-2">
                          <Star className="h-4 w-4" />
                          <span>Top Rated</span>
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
                  className="border-emerald-200 hover:border-emerald-400"
                >
                  <Filter className="h-4 w-4 mr-2" />
                  Filters
                  {selectedTags.length > 0 && (
                    <Badge variant="secondary" className="ml-2">
                      {selectedTags.length}
                    </Badge>
                  )}
                </Button>

                {/* Clear Filters */}
                {(searchTerm || selectedCategory || selectedTags.length > 0) && (
                  <Button
                    variant="ghost"
                    onClick={clearFilters}
                    className="text-emerald-600 hover:text-emerald-700"
                  >
                    <X className="h-4 w-4 mr-2" />
                    Clear
                  </Button>
                )}
              </div>

              {/* Tag Filters */}
              <AnimatePresence>
                {showFilters && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                    className="mt-4 pt-4 border-t border-emerald-200"
                  >
                    <div className="space-y-2">
                      <h3 className="text-sm font-medium text-gray-700">Popular Tags</h3>
                      <div className="flex flex-wrap gap-2">
                        {TRENDING_TAGS.map((tag) => (
                          <Button
                            key={tag}
                            variant={selectedTags.includes(tag) ? "default" : "outline"}
                            size="sm"
                            onClick={() => handleTagToggle(tag)}
                            className={`text-xs ${
                              selectedTags.includes(tag)
                                ? "bg-emerald-500 hover:bg-emerald-600"
                                : "border-emerald-200 hover:border-emerald-400 hover:bg-emerald-50"
                            }`}
                          >
                            <Tag className="h-3 w-3 mr-1" />
                            {tag}
                          </Button>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>
        </motion.div>

        {/* Prompts Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="bg-white/80 backdrop-blur-sm border-emerald-200">
                  <div className="animate-pulse">
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded mb-2"></div>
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
                <p className="text-red-600">Error loading prompts. Please try again.</p>
              </CardContent>
            </Card>
          ) : prompts.length === 0 ? (
            <Card className="bg-white/80 backdrop-blur-sm border-emerald-200">
              <CardContent className="p-8 text-center">
                <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No prompts found matching your criteria.</p>
                <Button
                  variant="outline"
                  onClick={clearFilters}
                  className="mt-4 border-emerald-200 hover:border-emerald-400"
                >
                  Clear Filters
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {prompts.map((prompt, index) => (
                <motion.div
                  key={prompt.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="bg-white/80 backdrop-blur-sm border-emerald-200 hover:border-emerald-300 hover:shadow-lg transition-all duration-300 group">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge 
                              variant="secondary" 
                              className={`${PROMPT_CATEGORIES.find(c => c.value === prompt.category)?.color} text-white text-xs`}
                            >
                              {PROMPT_CATEGORIES.find(c => c.value === prompt.category)?.icon}
                              <span className="ml-1">
                                {PROMPT_CATEGORIES.find(c => c.value === prompt.category)?.label}
                              </span>
                            </Badge>
                            {prompt.isPro && (
                              <Badge variant="outline" className="border-yellow-400 text-yellow-600 text-xs">
                                PRO
                              </Badge>
                            )}
                          </div>
                          <CardTitle className="text-lg line-clamp-2 group-hover:text-emerald-600 transition-colors">
                            {prompt.title}
                          </CardTitle>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleToggleFavorite(prompt.id)}
                          className={`ml-2 ${isFavorite(prompt.id) ? 'text-red-500' : 'text-gray-400'} hover:text-red-500`}
                        >
                          <Heart className={`h-4 w-4 ${isFavorite(prompt.id) ? 'fill-current' : ''}`} />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-sm text-gray-600 line-clamp-3">
                        {prompt.content}
                      </p>
                      
                      {/* Tags */}
                      <div className="flex flex-wrap gap-1">
                        {prompt.tags.slice(0, 3).map((tag) => (
                          <Badge key={tag} variant="outline" className="text-xs border-emerald-200 text-emerald-600">
                            {tag}
                          </Badge>
                        ))}
                        {prompt.tags.length > 3 && (
                          <Badge variant="outline" className="text-xs border-emerald-200 text-emerald-600">
                            +{prompt.tags.length - 3}
                          </Badge>
                        )}
                      </div>

                      {/* Stats */}
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-1">
                            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                            <span>{prompt.rating.toFixed(1)}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Download className="h-3 w-3" />
                            <span>{prompt.uses.toLocaleString()}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Heart className="h-3 w-3" />
                            <span>{prompt.favorites.toLocaleString()}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <User className="h-3 w-3" />
                          <span>{prompt.author}</span>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              className="flex-1 border-emerald-200 hover:border-emerald-400 hover:bg-emerald-50"
                              onClick={() => setSelectedPrompt(prompt.id)}
                            >
                              <ExternalLink className="h-3 w-3 mr-1" />
                              Preview
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                            <DialogHeader>
                              <DialogTitle className="flex items-center gap-2">
                                <MessageSquare className="h-5 w-5 text-emerald-600" />
                                {prompt.title}
                              </DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div className="flex items-center gap-2">
                                <Badge 
                                  variant="secondary" 
                                  className={`${PROMPT_CATEGORIES.find(c => c.value === prompt.category)?.color} text-white`}
                                >
                                  {PROMPT_CATEGORIES.find(c => c.value === prompt.category)?.label}
                                </Badge>
                                {prompt.isPro && (
                                  <Badge variant="outline" className="border-yellow-400 text-yellow-600">
                                    PRO
                                  </Badge>
                                )}
                              </div>
                              
                              <div className="flex flex-wrap gap-1">
                                {prompt.tags.map((tag) => (
                                  <Badge key={tag} variant="outline" className="border-emerald-200 text-emerald-600">
                                    {tag}
                                  </Badge>
                                ))}
                              </div>

                              <div className="bg-gray-50 p-4 rounded-lg">
                                <pre className="whitespace-pre-wrap text-sm text-gray-800 font-mono">
                                  {prompt.content}
                                </pre>
                              </div>

                              <div className="flex items-center justify-between text-sm text-gray-500">
                                <div className="flex items-center gap-4">
                                  <div className="flex items-center gap-1">
                                    <User className="h-3 w-3" />
                                    <span>{prompt.author}</span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                                    <span>{prompt.rating.toFixed(1)}</span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <Download className="h-3 w-3" />
                                    <span>{prompt.uses.toLocaleString()} uses</span>
                                  </div>
                                </div>
                                <div className="flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  <span>{new Date(prompt.createdAt).toLocaleDateString()}</span>
                                </div>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                        
                        <Button
                          size="sm"
                          onClick={() => handleCopyPrompt(prompt.id)}
                          disabled={copyPromptMutation.isPending}
                          className="flex-1 bg-emerald-500 hover:bg-emerald-600"
                        >
                          <Copy className="h-3 w-3 mr-1" />
                          {copyPromptMutation.isPending ? 'Copying...' : 'Copy'}
                        </Button>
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

export default Prompts;
