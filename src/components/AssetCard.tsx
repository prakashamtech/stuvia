import { motion } from "framer-motion";
import { Download, Heart, Eye, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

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

export const AssetCard = ({
  id,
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
  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  const getTypeColor = () => {
    switch (type) {
      case "image":
        return "bg-blue-500";
      case "video":
        return "bg-green-500";
      case "music":
        return "bg-purple-500";
      case "template":
        return "bg-orange-500";
      default:
        return "bg-gray-500";
    }
  };

  const getTypeLabel = () => {
    switch (type) {
      case "image":
        return "Image";
      case "video":
        return "Video";
      case "music":
        return "Music";
      case "template":
        return "Template";
      default:
        return "Asset";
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
        <div className="relative aspect-video overflow-hidden bg-gray-100">
          {/* Thumbnail */}
          <img
            src={thumbnail}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
            onClick={onPreview}
          />

          {/* Type Badge */}
          <div className="absolute top-2 left-2">
            <Badge className={`${getTypeColor()} text-white text-xs`}>
              {getTypeLabel()}
            </Badge>
          </div>

          {/* Overlay Actions */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <div className="absolute bottom-4 left-4 right-4 flex gap-2">
              <Button
                size="sm"
                variant="secondary"
                className="flex-1 bg-white/90 hover:bg-white"
                onClick={onPreview}
              >
                <Eye className="h-4 w-4 mr-1" />
                Preview
              </Button>
              <Button
                size="sm"
                className="flex-1"
                onClick={onDownload}
              >
                <Download className="h-4 w-4 mr-1" />
                Download
              </Button>
            </div>
          </div>

          {/* Like Button */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onLike}
            className={`absolute top-2 right-2 p-2 rounded-full transition-colors ${
              isLiked
                ? "bg-red-500 text-white"
                : "bg-white/90 text-gray-700 hover:bg-white"
            }`}
          >
            <Heart className={`h-4 w-4 ${isLiked ? "fill-current" : ""}`} />
          </motion.button>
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
              {authorUrl ? (
                <a
                  href={authorUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
                >
                  {author}
                  <ExternalLink className="h-3 w-3" />
                </a>
              ) : (
                <span className="text-sm text-gray-700">{author}</span>
              )}
            </div>
          )}

          {/* Stats */}
          <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
            {views && (
              <div className="flex items-center gap-1">
                <Eye className="h-3 w-3" />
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

          {/* Tags */}
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {tags.slice(0, 3).map((tag) => (
                <Badge
                  key={tag}
                  variant="outline"
                  className="text-xs px-2 py-0.5"
                >
                  {tag}
                </Badge>
              ))}
              {tags.length > 3 && (
                <Badge variant="outline" className="text-xs px-2 py-0.5">
                  +{tags.length - 3}
                </Badge>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};
