import { useState } from "react";
import { motion } from "framer-motion";
import { Play, Download, Heart, Volume2, VolumeX, Maximize } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface VideoCardProps {
  id: string | number;
  title: string;
  thumbnail: string;
  videoUrl?: string;
  duration?: number;
  author?: string;
  authorUrl?: string;
  views?: number;
  likes?: number;
  downloads?: number;
  resolution?: string;
  onDownload?: () => void;
  onLike?: () => void;
  isLiked?: boolean;
  className?: string;
}

export const VideoCard = ({
  id,
  title,
  thumbnail,
  videoUrl,
  duration,
  author,
  authorUrl,
  views,
  likes,
  downloads,
  resolution,
  onDownload,
  onLike,
  isLiked = false,
  className = "",
}: VideoCardProps) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  const handlePlayToggle = () => {
    setIsPlaying(!isPlaying);
  };

  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className={`group cursor-pointer ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Card className="overflow-hidden border-0 shadow-lg hover:shadow-2xl transition-shadow duration-300">
        <div className="relative aspect-video overflow-hidden bg-gray-100">
          {/* Video Thumbnail */}
          <img
            src={thumbnail}
            alt={title}
            className={`w-full h-full object-cover transition-transform duration-300 ${
              isHovered ? "scale-110" : ""
            }`}
          />

          {/* Video Preview (if available) */}
          {videoUrl && isHovered && (
            <video
              className="absolute inset-0 w-full h-full object-cover"
              src={videoUrl}
              autoPlay
              muted={isMuted}
              loop
              playsInline
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
            />
          )}

          {/* Duration Badge */}
          {duration && (
            <div className="absolute bottom-2 right-2">
              <Badge className="bg-black/70 text-white text-xs">
                {formatDuration(duration)}
              </Badge>
            </div>
          )}

          {/* Resolution Badge */}
          {resolution && (
            <div className="absolute top-2 left-2">
              <Badge className="bg-green-500 text-white text-xs">
                {resolution}
              </Badge>
            </div>
          )}

          {/* Play/Pause Button */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={handlePlayToggle}
            className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 p-3 rounded-full bg-white/90 hover:bg-white transition-all duration-300"
          >
            <Play className={`h-6 w-6 ${isPlaying ? "hidden" : "block"}`} />
            <div className={`h-6 w-6 ${isPlaying ? "block" : "hidden"} flex items-center justify-center`}>
              <div className="h-4 w-1 bg-gray-800 mr-1" />
              <div className="h-4 w-1 bg-gray-800" />
            </div>
          </motion.button>

          {/* Mute/Unmute Button */}
          {videoUrl && isHovered && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setIsMuted(!isMuted)}
              className="absolute top-2 right-2 p-2 rounded-full bg-white/90 hover:bg-white transition-all duration-300"
            >
              {isMuted ? (
                <VolumeX className="h-4 w-4 text-gray-700" />
              ) : (
                <Volume2 className="h-4 w-4 text-gray-700" />
              )}
            </motion.button>
          )}

          {/* Like Button */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onLike}
            className={`absolute bottom-2 left-2 p-2 rounded-full transition-colors ${
              isLiked
                ? "bg-red-500 text-white"
                : "bg-white/90 text-gray-700 hover:bg-white"
            }`}
          >
            <Heart className={`h-4 w-4 ${isLiked ? "fill-current" : ""}`} />
          </motion.button>

          {/* Download Button */}
          {onDownload && isHovered && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute bottom-4 right-4"
            >
              <Button
                size="sm"
                onClick={onDownload}
                className="bg-blue-500 hover:bg-blue-600 text-white"
              >
                <Download className="h-4 w-4 mr-1" />
                Download
              </Button>
            </motion.div>
          )}
        </div>

        <CardContent className="p-4">
          {/* Title */}
          <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
            {title}
          </h3>

          {/* Author */}
          {author && (
            <div className="flex items-center gap-2 mb-3">
              <span className="text-sm text-gray-600">by</span>
              <span className="text-sm text-gray-700">{author}</span>
            </div>
          )}

          {/* Stats */}
          <div className="flex items-center gap-4 text-sm text-gray-500">
            {views && (
              <div className="flex items-center gap-1">
                <span className="text-blue-500">▶</span>
                <span>{formatNumber(views)}</span>
              </div>
            )}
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
        </CardContent>
      </Card>
    </motion.div>
  );
};
