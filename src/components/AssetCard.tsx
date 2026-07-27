import { useState } from "react";
import { motion } from "framer-motion";
import { Download, Heart, Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCompactNumber, getInitials } from "@/utils/formatters";

interface AssetCardProps {
  id: string | number;
  title: string;
  thumbnail: string;
  author?: string;
  authorUrl?: string;
  views?: number;
  likes?: number;
  downloads?: number;
  tags?: string[];
  type: "image" | "video" | "music" | "template";
  onDownload?: () => void;
  onPreview?: () => void;
  onLike?: () => void;
  isLiked?: boolean;
  className?: string;
}

const typeMeta: Record<AssetCardProps["type"], { label: string; gradient: string }> = {
  image: { label: "Image", gradient: "from-blue-500/80 to-cyan-400/80" },
  video: { label: "Video", gradient: "from-emerald-500/80 to-teal-400/80" },
  music: { label: "Music", gradient: "from-violet-500/80 to-fuchsia-400/80" },
  template: { label: "Template", gradient: "from-amber-500/80 to-orange-400/80" },
};

export const AssetCard = ({
  title,
  thumbnail,
  author,
  authorUrl,
  views,
  likes,
  downloads,
  tags = [],
  type,
  onDownload,
  onPreview,
  onLike,
  isLiked = false,
  className = "",
}: AssetCardProps) => {
  const [loaded, setLoaded] = useState(false);
  const typeStyle = typeMeta[type];

  const avatar = (
    <div className="flex items-center gap-2 min-w-0">
      <div className="h-7 w-7 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-[10px] font-semibold text-primary-foreground shrink-0">
        {author ? getInitials(author) : "?"}
      </div>
      {author && (
        <span className="text-xs font-medium text-white/90 truncate">
          {authorUrl ? (
            <a
              href={authorUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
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
  );

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6 }}
      transition={{ type: "spring", stiffness: 320, damping: 28 }}
      className={`group relative rounded-3xl bg-card text-card-foreground shadow-soft hover:shadow-glow transition-shadow duration-300 overflow-hidden border border-white/5 ${className}`}
      aria-label={title}
    >
      {/* Media */}
      <button
        type="button"
        onClick={onPreview}
        className="relative block w-full aspect-[4/5] overflow-hidden bg-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
        aria-label={`Preview ${title}`}
      >
        {!loaded && <Skeleton className="absolute inset-0 rounded-none shimmer" />}
        <motion.img
          src={thumbnail}
          alt={title}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: loaded ? 1 : 0, scale: loaded ? 1 : 1.05 }}
          transition={{ duration: 0.5 }}
        />

        {/* Top glass bar: avatar + type */}
        <div className="absolute top-0 left-0 right-0 p-3 flex items-start justify-between gap-2">
          <div className="glass rounded-full px-2 py-1.5 min-w-0 flex-1">
            {avatar}
          </div>
          <Badge className={`bg-gradient-to-r ${typeStyle.gradient} text-white border-0 text-[10px] font-semibold px-2 py-0.5`}>
            {typeStyle.label}
          </Badge>
        </div>

        {/* Bottom gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" aria-hidden="true" />

        {/* Hover actions */}
        <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
          <div className="flex items-center gap-2">
            {onPreview && (
              <motion.button
                whileTap={{ scale: 0.92 }}
                type="button"
                onClick={(event) => { event.stopPropagation(); onPreview(); }}
                className="flex-1 flex items-center justify-center gap-1.5 rounded-xl glass px-3 py-2 text-xs font-semibold text-white hover:bg-white/15 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                aria-label="Preview"
              >
                <Eye className="h-3.5 w-3.5" />
                Preview
              </motion.button>
            )}
            {onDownload && (
              <motion.button
                whileTap={{ scale: 0.92 }}
                type="button"
                onClick={(event) => { event.stopPropagation(); onDownload(); }}
                className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-primary/90 hover:bg-primary text-primary-foreground px-3 py-2 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label="Download"
              >
                <Download className="h-3.5 w-3.5" />
                Download
              </motion.button>
            )}
          </div>
        </div>
      </button>

      {/* Like button */}
      {onLike && (
        <motion.button
          whileTap={{ scale: 0.86 }}
          type="button"
          onClick={onLike}
          className={`absolute top-[3.25rem] right-3 z-10 p-2.5 rounded-full shadow-control transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            isLiked
              ? "bg-gradient-to-br from-rose-500 to-red-600 text-white"
              : "bg-black/40 text-white/80 hover:bg-black/60 hover:text-white"
          }`}
          aria-label={isLiked ? "Unlike" : "Like"}
          aria-pressed={isLiked}
        >
          <Heart className={`h-4 w-4 transition-transform ${isLiked ? "fill-current scale-110" : ""}`} />
        </motion.button>
      )}

      {/* Body */}
      <div className="p-4 space-y-2.5">
        <h3 className="font-semibold text-sm leading-snug line-clamp-2 group-hover:text-primary transition-colors">
          {title}
        </h3>

        {/* Stats */}
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          {typeof views === "number" && views > 0 && (
            <span className="flex items-center gap-1">
              <Eye className="h-3 w-3" />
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

        {/* Tags */}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground"
              >
                {tag}
              </span>
            ))}
            {tags.length > 3 && (
              <span className="inline-flex items-center rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                +{tags.length - 3}
              </span>
            )}
          </div>
        )}
      </div>
    </motion.article>
  );
};
