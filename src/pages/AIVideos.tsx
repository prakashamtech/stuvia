import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVideoGenerationFeatures } from '../hooks/useVideoGeneration';
import { VIDEO_PROMPTS, MOTION_STRENGTHS, VIDEO_DURATIONS } from '../services/ai/video';
import { 
  Film, 
  Download, 
  Trash2, 
  Upload, 
  Loader2,
  Clock,
  Play,
  Pause,
  RefreshCw,
  Video as VideoIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';

const AIVideos = () => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [prompt, setPrompt] = useState('');
  const [duration, setDuration] = useState([2]);
  const [motionStrength, setMotionStrength] = useState([0.5]);
  const [selectedPrompt, setSelectedPrompt] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  
  const videoFeatures = useVideoGenerationFeatures();
  const {
    generateVideo: generateVideoMutation,
    downloadVideo: downloadVideoMutation,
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
  } = videoFeatures;

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type.startsWith('image/')) {
        setImageFile(file);
      } else {
        alert('Please select an image file');
      }
    }
  };

  const handleGenerate = async () => {
    if (!imageFile) return;

    const finalPrompt = selectedPrompt || prompt || 'A cinematic video with smooth motion';
    
    generateVideoMutation.mutate({
      image: imageFile,
      prompt: finalPrompt,
      duration: duration[0],
      motion_strength: motionStrength[0],
    });
  };

  const handleDownload = (videoUrl: string, index: number) => {
    downloadVideoMutation.mutate({
      videoUrl,
      filename: `ai-generated-video-${Date.now()}-${index}.mp4`,
    });
  };

  const handleClearHistory = () => {
    clearHistoryMutation.mutate();
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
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
              <Film className="h-8 w-8 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">
            AI Video Generator
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Transform your images into stunning videos using Stable Video Diffusion. Bring your visuals to life with AI.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Generator Panel */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-2"
          >
            <Card className="bg-white/80 backdrop-blur-sm border-blue-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Film className="h-5 w-5 text-blue-600" />
                  Create Your Video
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Image Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Upload Image
                  </label>
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-blue-200 rounded-lg p-8 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors"
                  >
                    {imageFile ? (
                      <div className="space-y-4">
                        <img
                          src={URL.createObjectURL(imageFile)}
                          alt="Selected image"
                          className="max-h-48 mx-auto rounded-lg shadow"
                        />
                        <div className="text-sm text-gray-600">
                          <p className="font-medium">{imageFile.name}</p>
                          <p>{formatFileSize(imageFile.size)}</p>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setImageFile(null);
                          }}
                        >
                          Remove
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <Upload className="h-12 w-12 text-blue-400 mx-auto" />
                        <div>
                          <p className="text-lg font-medium text-gray-700">Click to upload image</p>
                          <p className="text-sm text-gray-500">PNG, JPG, GIF up to 10MB</p>
                        </div>
                      </div>
                    )}
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </div>

                {/* Motion Prompt */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Motion Description
                  </label>
                  <Textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Describe how you want the image to move..."
                    className="min-h-[80px] border-blue-200 focus:border-blue-500"
                    maxLength={500}
                  />
                  <div className="text-xs text-gray-500 mt-1">
                    {prompt.length}/500 characters
                  </div>
                </div>

                {/* Motion Presets */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Motion Presets
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(VIDEO_PROMPTS).map(([key, value]) => (
                      <Button
                        key={key}
                        variant={selectedPrompt === value ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSelectedPrompt(value)}
                        className="text-xs h-auto py-2 px-2 border-blue-200 hover:border-blue-400 hover:bg-blue-50"
                      >
                        {key.charAt(0).toUpperCase() + key.slice(1)}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Video Settings */}
                <div className="space-y-4">
                  <h3 className="text-sm font-medium text-gray-700">Video Settings</h3>
                  
                  {/* Duration */}
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">
                      Duration: {duration[0]} seconds
                    </label>
                    <Select value={duration[0].toString()} onValueChange={(v) => setDuration([parseInt(v)])}>
                      <SelectTrigger className="border-blue-200">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {VIDEO_DURATIONS.map((dur) => (
                          <SelectItem key={dur.value} value={dur.value.toString()}>
                            {dur.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Motion Strength */}
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">
                      Motion Strength: {motionStrength[0].toFixed(1)}
                    </label>
                    <Slider
                      value={motionStrength}
                      onValueChange={setMotionStrength}
                      min={0.1}
                      max={0.9}
                      step={0.1}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>Subtle</span>
                      <span>Strong</span>
                    </div>
                  </div>
                </div>

                {/* Generate Button */}
                <Button
                  onClick={handleGenerate}
                  disabled={!imageFile || isGenerating || !hasRequiredKeys}
                  className="w-full bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 disabled:opacity-50"
                >
                  {generateVideoMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Generating Video...
                    </>
                  ) : (
                    <>
                      <Film className="h-4 w-4 mr-2" />
                      Generate Video
                    </>
                  )}
                </Button>

                {/* Generation Progress */}
                {generateVideoMutation.isPending && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-blue-600">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Processing your video...
                    </div>
                    <Progress value={66} className="w-full" />
                    <p className="text-xs text-gray-500">
                      This usually takes 1-3 minutes. Please be patient.
                    </p>
                  </div>
                )}

                {/* API Key Validation Alert */}
                {!hasRequiredKeys && (
                  <Alert className="border-amber-200 bg-amber-50">
                    <AlertDescription className="text-amber-700">
                      <strong>Missing API Key:</strong> Replicate API key not found. Please set <code>VITE_REPLICATE_API_KEY</code> in your .env file and restart the development server.
                    </AlertDescription>
                  </Alert>
                )}

                {/* Error Display */}
                {generateVideoMutation.error && (
                  <Alert className="border-red-200 bg-red-50">
                    <AlertDescription className="text-red-700">
                      {generateVideoMutation.error.message}
                    </AlertDescription>
                  </Alert>
                )}

                {/* Generated Video Display */}
                <AnimatePresence>
                  {generateVideoMutation.data?.success && generateVideoMutation.data.video_url && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="space-y-4"
                    >
                      <div className="text-sm text-gray-600 flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        Generated in {Math.round((generateVideoMutation.data.generation_time || 0) / 1000)}s
                      </div>
                      
                      <div className="relative group">
                        <video
                          ref={videoRef}
                          src={generateVideoMutation.data.video_url}
                          controls
                          className="w-full rounded-lg shadow-lg"
                          muted
                        />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                          <Button
                            onClick={() => handleDownload(generateVideoMutation.data!.video_url!, 0)}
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
            <Card className="bg-white/80 backdrop-blur-sm border-blue-200">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <VideoIcon className="h-5 w-5 text-blue-600" />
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
                    <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
                  </div>
                ) : history.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <VideoIcon className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>No videos generated yet</p>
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
                        {item.video_url ? (
                          <>
                            <video
                              src={item.video_url}
                              className="w-full rounded-lg shadow cursor-pointer hover:shadow-lg transition-shadow"
                              muted
                              onClick={() => handleDownload(item.video_url!, index)}
                            />
                            <div className="flex items-center justify-between">
                              <Badge variant="secondary" className="text-xs">
                                {new Date(item.created_at).toLocaleDateString()}
                              </Badge>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleDownload(item.video_url!, index)}
                                className="border-blue-200 hover:border-blue-400"
                              >
                                <Download className="h-3 w-3" />
                              </Button>
                            </div>
                          </>
                        ) : (
                          <div className="text-center py-4 border rounded-lg">
                            <Loader2 className="h-6 w-6 animate-spin text-blue-500 mx-auto mb-2" />
                            <p className="text-sm text-gray-600">Processing...</p>
                          </div>
                        )}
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

export default AIVideos;
