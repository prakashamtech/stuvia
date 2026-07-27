import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, Download, Heart, Volume2, VolumeX } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCompactNumber, formatDuration, getInitials } from "@/utils/formatters";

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
  const [imageLoaded, setImageLoaded] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const togglePlay = () => {
    if (!videoRef.current || !videoUrl) return;
    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play().catch(() => {});
    }
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6 }}
      transition={{ type: "spring", stiffness: 320, damping: 28 }}
      className={`group relative rounded-3xl bg-card text-card-foreground shadow-soft hover:shadow-glow transition-shadow duration-300 overflow-hidden border border-white/5 ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      aria-label={title}
    >
      {/* Media */}
      <div className="relative aspect-video overflow-hidden bg-muted">
        {!imageLoaded && <Skeleton className="absolute inset-0 rounded-none shimmer" />}

        <motion.img
          src={thumbnail}
          alt={title}
          loading="lazy"
          decoding="async"
          onLoad={() => setImageLoaded(true)}
          className={`absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out ${
            isHovered ? "scale-110" : "scale-100"
          }`}
          initial={{ opacity: 0 }}
          animate={{ opacity: imageLoaded ? (isHovered && videoUrl ? 0 : 1) : 0 }}
          transition={{ duration: 0.4 }}
        />

        <AnimatePresence>
          {videoUrl && isHovered && (
            <motion.video
              ref={videoRef}
              key={videoUrl}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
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
        </AnimatePresence>

        {/* Top glass bar */}
        <div className="absolute top-0 left-0 right-0 p-3 flex items-start justify-between gap-2 pointer-events-none">
          <div className="glass rounded-full px-2 py-1.5 min-w-0 flex items-center gap-2">
            <div className="h-6 w-6 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-[10px] font-semibold text-primary-foreground shrink-0">
              {author ? getInitials(author) : "?"}
            </div>
            {author && (
              <span className="text-xs font-medium text-white/90 truncate">
                {authorUrl ? (
                  <a
                    href={authorUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pointer-events-auto hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
                    onClick={(event) => event.stopPropagation()}
                  >
                    {author}
                  </a>
                ) : (
                  author
                )}
              </span>
            )}
          </div>

          <div className="flex flex-col items-end gap-1.5">
            {resolution && (
              <Badge className="bg-emerald-500/90 text-white border-0 text-[10px] font-semibold px-2 py-0.5">
                {resolution}
              </Badge>
            )}
          </div>
        </div>

        {/* Center play */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <motion.button
            whileTap={{ scale: 0.9 }}
            type="button"
            onClick={togglePlay}
            className="p-4 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white shadow-control hover:bg-white/25 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label={isPlaying ? "Pause preview" : "Play preview"}
          >
            {isPlaying ? (
              <Pause className="h-6 w-6 fill-current" />
            ) : (
              <Play className="h-6 w-6 fill-current ml-0.5" />
            )}
          </motion.button>
        </div>

        {/* Bottom controls */}
        <div className="absolute bottom-0 left-0 right-0 p-3 flex items-end justify-between gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="flex items-center gap-2">
            {onLike && (
              <motion.button
                whileTap={{ scale: 0.86 }}
                type="button"
                onClick={onLike}
                className={`p-2.5 rounded-full shadow-control transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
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
            {onDownload && (
              <motion.button
                whileTap={{ scale: 0.9 }}
                type="button"
                onClick={onDownload}
                className="p-2.5 rounded-full bg-black/40 text-white/90 hover:bg-black/60 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label="Download"
              >
                <Download className="h-4 w-4" />
              </motion.button>
            )}
          </div>

          {videoUrl && isHovered && (
            <motion.button
              whileTap={{ scale: 0.9 }}
              type="button"
              onClick={() => setIsMuted(!isMuted)}
              className="p-2.5 rounded-full bg-black/40 text-white/90 hover:bg-black/60 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label={isMuted ? "Unmute" : "Mute"}
            >
              {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </motion.button>
          )}

          {typeof duration === "number" && duration > 0 && (
            <Badge className="bg-black/60 text-white border-0 text-xs font-medium px-2 py-1">
              {formatDuration(duration)}
            </Badge>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="p-4 space-y-2.5">
        <h3 className="font-semibold text-sm leading-snug line-clamp-2 group-hover:text-primary transition-colors">
          {title}
        </h3>

        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          {typeof views === "number" && views > 0 && (
            <span className="flex items-center gap-1">
              <Play className="h-3 w-3" />
              {formatCompactNumber(views)}
            </span>
          )}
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
    </motion.article>
  );
};
