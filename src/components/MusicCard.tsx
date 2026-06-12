import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { Play, Pause, Download, Heart, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";

interface MusicCardProps {
  id: string | number;
  title: string;
  artist: string;
  albumImage: string;
  audioUrl?: string;
  duration?: number;
  genre?: string[];
  likes?: number;
  downloads?: number;
  onDownload?: () => void;
  onLike?: () => void;
  isLiked?: boolean;
  className?: string;
}

export const MusicCard = ({
  id,
  title,
  artist,
  albumImage,
  audioUrl,
  duration,
  genre = [],
  likes,
  downloads,
  onDownload,
  onLike,
  isLiked = false,
  className = "",
}: MusicCardProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const audioRef = useRef<HTMLAudioElement>(null);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  const handlePlayPause = () => {
    if (!audioRef.current || !audioUrl) return;

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleMuteToggle = () => {
    if (!audioRef.current) return;
    audioRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleVolumeChange = (value: number[]) => {
    const newVolume = value[0];
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleSeek = (value: number[]) => {
    const newTime = value[0];
    setCurrentTime(newTime);
    if (audioRef.current) {
      audioRef.current.currentTime = newTime;
    }
  };

  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className={`group cursor-pointer ${className}`}
    >
      <Card className="overflow-hidden border-0 shadow-lg hover:shadow-2xl transition-shadow duration-300">
        <CardContent className="p-0">
          {/* Album Cover and Audio Player */}
          <div className="relative">
            <div className="aspect-square overflow-hidden bg-gray-100">
              <img
                src={albumImage}
                alt={`${title} by ${artist}`}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
              />

              {/* Play/Pause Overlay */}
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={handlePlayPause}
                  className="p-4 rounded-full bg-white/90 hover:bg-white transition-all duration-300"
                >
                  {isPlaying ? (
                    <Pause className="h-8 w-8 text-gray-800" />
                  ) : (
                    <Play className="h-8 w-8 text-gray-800 ml-1" />
                  )}
                </motion.button>
              </div>

              {/* Like Button */}
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={onLike}
                className={`absolute top-3 right-3 p-2 rounded-full transition-colors ${
                  isLiked
                    ? "bg-red-500 text-white"
                    : "bg-white/90 text-gray-700 hover:bg-white"
                }`}
              >
                <Heart className={`h-4 w-4 ${isLiked ? "fill-current" : ""}`} />
              </motion.button>

              {/* Duration Badge */}
              {duration && (
                <div className="absolute bottom-3 left-3">
                  <Badge className="bg-black/70 text-white text-xs">
                    {formatDuration(duration)}
                  </Badge>
                </div>
              )}
            </div>

            {/* Audio Controls */}
            {audioUrl && (
              <div className="p-4 bg-gradient-to-r from-purple-50 to-blue-50">
                {/* Progress Bar */}
                <div className="mb-3">
                  <Slider
                    value={[currentTime]}
                    max={duration || 100}
                    step={1}
                    onValueChange={handleSeek}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>{formatDuration(currentTime)}</span>
                    <span>{duration ? formatDuration(duration) : "0:00"}</span>
                  </div>
                </div>

                {/* Control Buttons */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={handlePlayPause}
                      className="p-2"
                    >
                      {isPlaying ? (
                        <Pause className="h-4 w-4" />
                      ) : (
                        <Play className="h-4 w-4" />
                      )}
                    </Button>

                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={handleMuteToggle}
                      className="p-2"
                    >
                      {isMuted ? (
                        <VolumeX className="h-4 w-4" />
                      ) : (
                        <Volume2 className="h-4 w-4" />
                      )}
                    </Button>

                    <div className="w-20">
                      <Slider
                        value={[volume]}
                        max={1}
                        step={0.1}
                        onValueChange={handleVolumeChange}
                        className="w-full"
                      />
                    </div>
                  </div>

                  {onDownload && (
                    <Button
                      size="sm"
                      onClick={onDownload}
                      className="bg-blue-500 hover:bg-blue-600 text-white"
                    >
                      <Download className="h-4 w-4 mr-1" />
                      Download
                    </Button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Track Info */}
          <div className="p-4">
            <h3 className="font-semibold text-gray-900 mb-1 line-clamp-1 group-hover:text-blue-600 transition-colors">
              {title}
            </h3>
            <p className="text-sm text-gray-600 mb-3">{artist}</p>

            {/* Genres */}
            {genre.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-3">
                {genre.slice(0, 2).map((g) => (
                  <Badge
                    key={g}
                    variant="outline"
                    className="text-xs px-2 py-0.5"
                  >
                    {g}
                  </Badge>
                ))}
                {genre.length > 2 && (
                  <Badge variant="outline" className="text-xs px-2 py-0.5">
                    +{genre.length - 2}
                  </Badge>
                )}
              </div>
            )}

            {/* Stats */}
            <div className="flex items-center gap-4 text-sm text-gray-500">
              {likes && (
                <div className="flex items-center gap-1">
                  <Heart className="h-3 w-3" />
                  <span>{formatNumber(likes)}</span>
                </div>
              )}
              {downloads && (
                <div className="flex items-center gap-1">
                  <Download className="h-3 w-3" />
                  <span>{formatNumber(downloads)}</span>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Hidden Audio Element */}
      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          onTimeUpdate={handleTimeUpdate}
          onEnded={() => setIsPlaying(false)}
          preload="metadata"
        />
      )}
    </motion.div>
  );
};
