import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGenerateVoice, useDownloadVoice, useVoiceHistory, useClearVoiceHistory } from '../hooks/useAI';
import { AVAILABLE_VOICES, VOICE_TEXT_SAMPLES, VOICE_MODELS, VOICE_SETTINGS } from '../services/ai/voice';
import { 
  Mic, 
  Download, 
  Trash2, 
  Play, 
  Pause, 
  Loader2,
  Clock,
  Volume2,
  RefreshCw,
  User
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const AIVoice = () => {
  const [text, setText] = useState('');
  const [selectedVoice, setSelectedVoice] = useState(AVAILABLE_VOICES[0].voice_id);
  const [model, setModel] = useState('eleven_multilingual_v2');
  const [stability, setStability] = useState([VOICE_SETTINGS.stability.default]);
  const [similarityBoost, setSimilarityBoost] = useState([VOICE_SETTINGS.similarity_boost.default]);
  const [style, setStyle] = useState([VOICE_SETTINGS.style.default]);
  const [useSpeakerBoost, setUseSpeakerBoost] = useState(true);
  const [isPlaying, setIsPlaying] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  
  const generateVoiceMutation = useGenerateVoice();
  const downloadVoiceMutation = useDownloadVoice();
  const { data: history = [], isLoading: historyLoading } = useVoiceHistory();
  const clearHistoryMutation = useClearVoiceHistory();

  const handleGenerate = async () => {
    if (!text.trim()) return;
    
    generateVoiceMutation.mutate({
      text: text.trim(),
      voice_id: selectedVoice,
      model,
      stability: stability[0],
      similarity_boost: similarityBoost[0],
      style: style[0],
      use_speaker_boost: useSpeakerBoost,
    });
  };

  const handleDownload = (audioUrl: string, index: number) => {
    downloadVoiceMutation.mutate({
      audioUrl,
      filename: `ai-generated-voice-${Date.now()}-${index}.mp3`,
    });
  };

  const handlePlayPause = (audioUrl: string, id: string) => {
    if (isPlaying === id) {
      audioRef.current?.pause();
      setIsPlaying(null);
    } else {
      if (audioRef.current) {
        audioRef.current.src = audioUrl;
        audioRef.current.play();
        setIsPlaying(id);
      }
    }
  };

  const handleClearHistory = () => {
    clearHistoryMutation.mutate();
  };

  const handleTextSample = (sample: string) => {
    setText(sample);
  };

  const selectedVoiceData = AVAILABLE_VOICES.find(voice => voice.voice_id === selectedVoice);

  const formatFileSize = (text: string) => {
    // Rough estimation: 1 character ≈ 1 byte
    return `${text.length} bytes`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="flex items-center justify-center mb-4">
            <div className="p-3 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full">
              <Mic className="h-8 w-8 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-2">
            AI Voice Generator
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Convert text to natural-sounding speech using advanced AI voices. Perfect for content creation and narration.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Generator Panel */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-2"
          >
            <Card className="bg-white/80 backdrop-blur-sm border-green-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mic className="h-5 w-5 text-green-600" />
                  Create Your Voice
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Text Input */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Text to Speech
                  </label>
                  <Textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Enter your text here..."
                    className="min-h-[120px] border-green-200 focus:border-green-500"
                    maxLength={5000}
                  />
                  <div className="text-xs text-gray-500 mt-1">
                    {text.length}/5000 characters ({formatFileSize(text)})
                  </div>
                </div>

                {/* Text Samples */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Quick samples
                  </label>
                  <div className="grid grid-cols-1 gap-2">
                    {VOICE_TEXT_SAMPLES.slice(0, 3).map((sample, index) => (
                      <Button
                        key={index}
                        variant="outline"
                        size="sm"
                        onClick={() => handleTextSample(sample)}
                        className="text-xs h-auto py-2 px-3 border-green-200 hover:border-green-400 hover:bg-green-50 text-left"
                      >
                        {sample.slice(0, 60)}...
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Voice Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Voice
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {AVAILABLE_VOICES.slice(0, 4).map((voice) => (
                      <Button
                        key={voice.voice_id}
                        variant={selectedVoice === voice.voice_id ? "default" : "outline"}
                        onClick={() => setSelectedVoice(voice.voice_id)}
                        className="h-auto p-3 border-green-200 hover:border-green-400 hover:bg-green-50"
                      >
                        <div className="text-left">
                          <div className="font-medium text-sm">{voice.name}</div>
                          <div className="text-xs text-gray-500">{voice.gender} • {voice.accent}</div>
                        </div>
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Voice Details */}
                {selectedVoiceData && (
                  <div className="bg-green-50 p-3 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <User className="h-4 w-4 text-green-600" />
                      <span className="font-medium text-green-800">{selectedVoiceData.name}</span>
                    </div>
                    <p className="text-sm text-green-700">{selectedVoiceData.description}</p>
                    <div className="flex gap-2 mt-2">
                      <Badge variant="secondary" className="text-xs">
                        {selectedVoiceData.gender}
                      </Badge>
                      <Badge variant="secondary" className="text-xs">
                        {selectedVoiceData.age}
                      </Badge>
                      <Badge variant="secondary" className="text-xs">
                        {selectedVoiceData.use_case}
                      </Badge>
                    </div>
                  </div>
                )}

                {/* Advanced Settings */}
                <div>
                  <Tabs defaultValue="basic" className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="basic">Basic</TabsTrigger>
                      <TabsTrigger value="advanced">Advanced</TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="basic" className="space-y-4">
                      {/* Model Selection */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Model
                        </label>
                        <Select value={model} onValueChange={setModel}>
                          <SelectTrigger className="border-green-200">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {VOICE_MODELS.map((modelOption) => (
                              <SelectItem key={modelOption.value} value={modelOption.value}>
                                {modelOption.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </TabsContent>
                    
                    <TabsContent value="advanced" className="space-y-4">
                      {/* Stability */}
                      <div>
                        <label className="block text-xs text-gray-600 mb-1">
                          Stability: {stability[0].toFixed(2)}
                        </label>
                        <Slider
                          value={stability}
                          onValueChange={setStability}
                          min={VOICE_SETTINGS.stability.min}
                          max={VOICE_SETTINGS.stability.max}
                          step={VOICE_SETTINGS.stability.step}
                          className="w-full"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          {VOICE_SETTINGS.stability.description}
                        </p>
                      </div>

                      {/* Similarity Boost */}
                      <div>
                        <label className="block text-xs text-gray-600 mb-1">
                          Similarity Boost: {similarityBoost[0].toFixed(2)}
                        </label>
                        <Slider
                          value={similarityBoost}
                          onValueChange={setSimilarityBoost}
                          min={VOICE_SETTINGS.similarity_boost.min}
                          max={VOICE_SETTINGS.similarity_boost.max}
                          step={VOICE_SETTINGS.similarity_boost.step}
                          className="w-full"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          {VOICE_SETTINGS.similarity_boost.description}
                        </p>
                      </div>

                      {/* Style */}
                      <div>
                        <label className="block text-xs text-gray-600 mb-1">
                          Style: {style[0].toFixed(2)}
                        </label>
                        <Slider
                          value={style}
                          onValueChange={setStyle}
                          min={VOICE_SETTINGS.style.min}
                          max={VOICE_SETTINGS.style.max}
                          step={VOICE_SETTINGS.style.step}
                          className="w-full"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          {VOICE_SETTINGS.style.description}
                        </p>
                      </div>

                      {/* Speaker Boost */}
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id="speakerBoost"
                          checked={useSpeakerBoost}
                          onChange={(e) => setUseSpeakerBoost(e.target.checked)}
                          className="rounded border-green-300"
                        />
                        <label htmlFor="speakerBoost" className="text-sm text-gray-700">
                          Use Speaker Boost (Enhanced clarity)
                        </label>
                      </div>
                    </TabsContent>
                  </Tabs>
                </div>

                {/* Generate Button */}
                <Button
                  onClick={handleGenerate}
                  disabled={!text.trim() || generateVoiceMutation.isPending}
                  className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600"
                >
                  {generateVoiceMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Mic className="h-4 w-4 mr-2" />
                      Generate Voice
                    </>
                  )}
                </Button>

                {/* Error Display */}
                {generateVoiceMutation.error && (
                  <Alert className="border-red-200 bg-red-50">
                    <AlertDescription className="text-red-700">
                      {generateVoiceMutation.error.message}
                    </AlertDescription>
                  </Alert>
                )}

                {/* Generated Audio Display */}
                <AnimatePresence>
                  {generateVoiceMutation.data?.success && generateVoiceMutation.data.audio_url && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="space-y-4"
                    >
                      <div className="text-sm text-gray-600 flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        Generated in {Math.round((generateVoiceMutation.data.generation_time || 0) / 1000)}s
                        <span className="ml-auto">
                          {generateVoiceMutation.data.character_count} characters
                        </span>
                      </div>
                      
                      <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <Volume2 className="h-5 w-5 text-green-600" />
                            <span className="font-medium text-green-800">Generated Audio</span>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handlePlayPause(generateVoiceMutation.data!.audio_url!, 'current')}
                              className="border-green-200 hover:border-green-400"
                            >
                              {isPlaying === 'current' ? (
                                <Pause className="h-4 w-4" />
                              ) : (
                                <Play className="h-4 w-4" />
                              )}
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => handleDownload(generateVoiceMutation.data!.audio_url!, 0)}
                              className="bg-green-500 hover:bg-green-600"
                            >
                              <Download className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                        <audio
                          ref={audioRef}
                          onEnded={() => setIsPlaying(null)}
                          className="w-full"
                          controls
                        />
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
            <Card className="bg-white/80 backdrop-blur-sm border-green-200">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Volume2 className="h-5 w-5 text-green-600" />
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
                    <Loader2 className="h-6 w-6 animate-spin text-green-500" />
                  </div>
                ) : history.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Volume2 className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>No voices generated yet</p>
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
                        <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-3 rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <Badge variant="secondary" className="text-xs">
                              {new Date(item.created_at).toLocaleDateString()}
                            </Badge>
                            <div className="flex gap-1">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handlePlayPause(item.audio_url!, item.id)}
                                className="border-green-200 hover:border-green-400"
                              >
                                {isPlaying === item.id ? (
                                  <Pause className="h-3 w-3" />
                                ) : (
                                  <Play className="h-3 w-3" />
                                )}
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleDownload(item.audio_url!, index)}
                                className="border-green-200 hover:border-green-400"
                              >
                                <Download className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                          <p className="text-xs text-gray-600 line-clamp-2 mb-2">{item.text}</p>
                          <div className="text-xs text-gray-500">
                            {item.character_count} characters
                          </div>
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
      
      {/* Hidden audio element for playback */}
      <audio ref={audioRef} className="hidden" />
    </div>
  );
};

export default AIVoice;
