import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useImageGenerationFeatures } from '../hooks/useImageGeneration';
import { IMAGE_PROMPTS, IMAGE_STYLES } from '../services/ai/image';
import { 
  Palette, 
  Download, 
  Trash2, 
  Sparkles, 
  Image as ImageIcon,
  Loader2,
  Clock,
  Wand2,
  RefreshCw
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';

const AIImages = () => {
  const [prompt, setPrompt] = useState('');
  const [selectedStyle, setSelectedStyle] = useState('');
  const [width, setWidth] = useState([1024]);
  const [height, setHeight] = useState([1024]);
  const [steps, setSteps] = useState([4]);
  const [guidanceScale, setGuidanceScale] = useState([3.5]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const imageFeatures = useImageGenerationFeatures();
  const {
    generateImage: generateImageMutation,
    downloadImage: downloadImageMutation,
    clearHistory: clearHistoryMutation,
    history,
    models,
    envValidation,
    isGenerating,
    isDownloading,
    historyLoading,
    generateError,
    downloadError,
    hasValidEnvironment,
    hasRequiredKeys,
    getModelInfo,
  } = imageFeatures;

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    const enhancedPrompt = selectedStyle ? `${prompt}, ${selectedStyle} style` : prompt;
    
    generateImageMutation.mutate({
      prompt: enhancedPrompt,
      width: width[0],
      height: height[0],
      steps: steps[0],
      guidance_scale: guidanceScale[0],
    });
  };

  const handleDownload = (imageUrl: string, index: number) => {
    downloadImageMutation.mutate({
      imageUrl,
      filename: `ai-generated-image-${Date.now()}-${index}.png`,
    });
  };

  const handlePromptSuggestion = (suggestedPrompt: string) => {
    setPrompt(suggestedPrompt);
  };

  const handleClearHistory = () => {
    clearHistoryMutation.mutate();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="flex items-center justify-center mb-4">
            <div className="p-3 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full">
              <Palette className="h-8 w-8 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
            AI Image Generator
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Create stunning images with AI using FLUX.1-dev model. Transform your ideas into visual masterpieces.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Generator Panel */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-2"
          >
            <Card className="bg-white/80 backdrop-blur-sm border-purple-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wand2 className="h-5 w-5 text-purple-600" />
                  Create Your Image
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Prompt Input */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Describe your image
                  </label>
                  <Textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="A futuristic cityscape at sunset with flying cars..."
                    className="min-h-[100px] border-purple-200 focus:border-purple-500"
                    maxLength={1000}
                  />
                  <div className="text-xs text-gray-500 mt-1">
                    {prompt.length}/1000 characters
                  </div>
                </div>

                {/* Prompt Suggestions */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Quick inspiration
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {IMAGE_PROMPTS.slice(0, 4).map((suggestedPrompt, index) => (
                      <Button
                        key={index}
                        variant="outline"
                        size="sm"
                        onClick={() => handlePromptSuggestion(suggestedPrompt)}
                        className="text-xs h-auto py-2 px-2 border-purple-200 hover:border-purple-400 hover:bg-purple-50"
                      >
                        {suggestedPrompt.slice(0, 30)}...
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Style Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Art Style (Optional)
                  </label>
                  <Select value={selectedStyle} onValueChange={setSelectedStyle}>
                    <SelectTrigger className="border-purple-200">
                      <SelectValue placeholder="Choose a style" />
                    </SelectTrigger>
                    <SelectContent>
                      {IMAGE_STYLES.map((style) => (
                        <SelectItem key={style.value} value={style.value}>
                          {style.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Advanced Settings */}
                <div className="space-y-4">
                  <h3 className="text-sm font-medium text-gray-700">Advanced Settings</h3>
                  
                  {/* Dimensions */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Width</label>
                      <Select value={width[0].toString()} onValueChange={(v) => setWidth([parseInt(v)])}>
                        <SelectTrigger className="border-purple-200">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="512">512px</SelectItem>
                          <SelectItem value="768">768px</SelectItem>
                          <SelectItem value="1024">1024px</SelectItem>
                          <SelectItem value="1280">1280px</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Height</label>
                      <Select value={height[0].toString()} onValueChange={(v) => setHeight([parseInt(v)])}>
                        <SelectTrigger className="border-purple-200">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="512">512px</SelectItem>
                          <SelectItem value="768">768px</SelectItem>
                          <SelectItem value="1024">1024px</SelectItem>
                          <SelectItem value="1280">1280px</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Steps */}
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">
                      Steps: {steps[0]} (Higher = better quality, slower)
                    </label>
                    <Slider
                      value={steps}
                      onValueChange={setSteps}
                      min={1}
                      max={8}
                      step={1}
                      className="w-full"
                    />
                  </div>

                  {/* Guidance Scale */}
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">
                      Guidance Scale: {guidanceScale[0].toFixed(1)} (How closely to follow prompt)
                    </label>
                    <Slider
                      value={guidanceScale}
                      onValueChange={setGuidanceScale}
                      min={1}
                      max={10}
                      step={0.5}
                      className="w-full"
                    />
                  </div>
                </div>

                {/* Generate Button */}
                <Button
                  onClick={handleGenerate}
                  disabled={!prompt.trim() || isGenerating || !hasRequiredKeys}
                  className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 disabled:opacity-50"
                >
                  {generateImageMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 mr-2" />
                      Generate Image
                    </>
                  )}
                </Button>

                {/* API Key Validation Alert */}
                {!hasRequiredKeys && (
                  <Alert className="border-amber-200 bg-amber-50">
                    <AlertDescription className="text-amber-700">
                      <strong>Missing API Key:</strong> Hugging Face API key not found. Please set <code>VITE_HUGGINGFACE_API_KEY</code> in your .env file and restart the development server.
                    </AlertDescription>
                  </Alert>
                )}

                {/* Error Display */}
                {generateImageMutation.error && (
                  <Alert className="border-red-200 bg-red-50">
                    <AlertDescription className="text-red-700">
                      {generateImageMutation.error.message}
                    </AlertDescription>
                  </Alert>
                )}

                {/* Generated Image Display */}
                <AnimatePresence>
                  {generateImageMutation.data?.success && generateImageMutation.data.images && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="space-y-4"
                    >
                      <div className="text-sm text-gray-600 flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        Generated in {Math.round((generateImageMutation.data.generation_time || 0) / 1000)}s
                      </div>
                      
                      <div className="relative group">
                        <img
                          src={generateImageMutation.data.images[0]}
                          alt="Generated image"
                          className="w-full rounded-lg shadow-lg"
                        />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                          <Button
                            onClick={() => handleDownload(generateImageMutation.data!.images![0], 0)}
                            className="bg-white/90 hover:bg-white text-gray-900"
                          >
                            <Download className="h-4 w-4 mr-2" />
                            Download
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>
          </motion.div>

          {/* History Panel */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <Card className="bg-white/80 backdrop-blur-sm border-purple-200">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <ImageIcon className="h-5 w-5 text-purple-600" />
                  History
                </CardTitle>
                {history.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleClearHistory}
                    disabled={clearHistoryMutation.isPending}
                    className="text-red-500 hover:text-red-700"
                  >
                    {clearHistoryMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </Button>
                )}
              </CardHeader>
              <CardContent>
                {historyLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-purple-500" />
                  </div>
                ) : history.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <ImageIcon className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>No images generated yet</p>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-[600px] overflow-y-auto">
                    {history.map((item, index) => (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-2"
                      >
                        <img
                          src={item.images[0]}
                          alt={item.prompt}
                          className="w-full rounded-lg shadow cursor-pointer hover:shadow-lg transition-shadow"
                          onClick={() => handleDownload(item.images[0], index)}
                        />
                        <p className="text-xs text-gray-600 line-clamp-2">{item.prompt}</p>
                        <div className="flex items-center justify-between">
                          <Badge variant="secondary" className="text-xs">
                            {new Date(item.created_at).toLocaleDateString()}
                          </Badge>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDownload(item.images[0], index)}
                            className="border-purple-200 hover:border-purple-400"
                          >
                            <Download className="h-3 w-3" />
                          </Button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default AIImages;
