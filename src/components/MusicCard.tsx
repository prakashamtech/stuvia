import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { Play, Pause, Download, Heart, Volume2, VolumeX } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";
import { formatCompactNumber, formatDuration, getInitials } from "@/utils/formatters";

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
  const [imageLoaded, setImageLoaded] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const handlePlayPause = () => {
    if (!audioRef.current || !audioUrl) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(() => {});
    }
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
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6 }}
      transition={{ type: "spring", stiffness: 320, damping: 28 }}
      className={`group relative rounded-3xl bg-card text-card-foreground shadow-soft hover:shadow-glow transition-shadow duration-300 overflow-hidden border border-white/5 ${className}`}
      aria-label={`${title} by ${artist}`}
    >
      {/* Album cover */}
      <div className="relative aspect-square overflow-hidden bg-muted">
        {!imageLoaded && <Skeleton className="absolute inset-0 rounded-none shimmer" />}
        <motion.img
          src={albumImage}
          alt={`${title} by ${artist}`}
          loading="lazy"
          decoding="async"
          onLoad={() => setImageLoaded(true)}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: imageLoaded ? 1 : 0, scale: imageLoaded ? 1 : 1.05 }}
          transition={{ duration: 0.5 }}
        />

        {/* Center play overlay */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/30">
          <motion.button
            whileTap={{ scale: 0.9 }}
            type="button"
            onClick={handlePlayPause}
            className="p-4 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white shadow-control hover:bg-white/25 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? (
              <Pause className="h-7 w-7 fill-current" />
            ) : (
              <Play className="h-7 w-7 fill-current ml-0.5" />
            )}
          </motion.button>
        </div>

        {/* Like */}
        {onLike && (
          <motion.button
            whileTap={{ scale: 0.86 }}
            type="button"
            onClick={onLike}
            className={`absolute top-3 right-3 z-10 p-2.5 rounded-full shadow-control transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              isLiked
                ? "bg-gradient-to-br from-rose-500 to-red-600 text-white"
                : "bg-black/40 text-white/90 hover:bg-black/60"
            }`}
            aria-label={isLiked ? "Unlike" : "Like"}
            aria-pressed={isLiked}
          >
            <Heart className={`h-4 w-4 ${isLiked ? "fill-current" : ""}`} />
          </motion.button>
        )}

        {typeof duration === "number" && duration > 0 && (
          <Badge className="absolute bottom-3 left-3 bg-black/60 text-white border-0 text-xs font-medium px-2 py-1">
            {formatDuration(duration)}
          </Badge>
        )}
      </div>

      {/* Glass player controls */}
      {audioUrl && (
        <div className="glass-strong p-3 space-y-2 border-t-0">
          <div className="space-y-1">
            <Slider
              value={[currentTime]}
              max={duration || 100}
              step={1}
              onValueChange={handleSeek}
              className="w-full"
            />
            <div className="flex justify-between text-[10px] text-muted-foreground font-medium">
              <span>{formatDuration(currentTime)}</span>
              <span>{duration ? formatDuration(duration) : "0:00"}</span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <motion.button
                whileTap={{ scale: 0.9 }}
                type="button"
                onClick={handlePlayPause}
                className="p-2 rounded-full hover:bg-white/10 text-card-foreground transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                aria-label={isPlaying ? "Pause" : "Play"}
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </motion.button>

              <motion.button
                whileTap={{ scale: 0.9 }}
                type="button"
                onClick={handleMuteToggle}
                className="p-2 rounded-full hover:bg-white/10 text-card-foreground transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                aria-label={isMuted ? "Unmute" : "Mute"}
              >
                {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </motion.button>

              <div className="w-20 px-1">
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
              <motion.button
                whileTap={{ scale: 0.9 }}
                type="button"
                onClick={onDownload}
                className="flex items-center gap-1 rounded-xl bg-primary/90 hover:bg-primary text-primary-foreground px-3 py-1.5 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label="Download"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Download</span>
              </motion.button>
            )}
          </div>
        </div>
      )}

      {/* Info */}
      <div className="p-4 space-y-2.5">
        <div className="flex items-start gap-3">
          <div className="h-9 w-9 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-400 flex items-center justify-center text-xs font-bold text-white shrink-0">
            {getInitials(artist)}
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold text-sm leading-snug line-clamp-1 group-hover:text-primary transition-colors">
              {title}
            </h3>
            <p className="text-xs text-muted-foreground truncate">{artist}</p>
          </div>
        </div>

        {genre.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {genre.slice(0, 2).map((g) => (
              <span
                key={g}
                className="inline-flex items-center rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground"
              >
                {g}
              </span>
            ))}
            {genre.length > 2 && (
              <span className="inline-flex items-center rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                +{genre.length - 2}
              </span>
            )}
          </div>
        )}

        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          {typeof likes === "number" && likes > 0 && (
            <span className="flex items-center gap-1">
              <Heart className="h-3 w-3" />
              {formatCompactNumber(likes)}
            </span>
          )}
          {typeof downloads === "number" && downloads > 0 && (
            <span className="flex items-center gap-1">
              <Download className="h-3 w-3" />
              {formatCompactNumber(downloads)}
            </span>
          )}
        </div>
      </div>

      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          onTimeUpdate={handleTimeUpdate}
          onEnded={() => setIsPlaying(false)}
          preload="metadata"
        />
      )}
    </motion.article>
  );
};
