import { motion } from "framer-motion";
import { Star, GitFork, ExternalLink, Heart, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface TemplateCardProps {
  id: string | number;
  name: string;
  fullName: string;
  description: string;
  htmlUrl: string;
  stars: number;
  language: string;
  updatedAt: string;
  owner: {
    login: string;
    avatarUrl: string;
  };
  topics: string[];
  onPreview?: () => void;
  onLike?: () => void;
  isLiked?: boolean;
  className?: string;
}

export const TemplateCard = ({
  id,
  name,
  fullName,
  description,
  htmlUrl,
  stars,
  language,
  updatedAt,
  owner,
  topics = [],
  onPreview,
  onLike,
  isLiked = false,
  className = "",
}: TemplateCardProps) => {
  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  const getLanguageColor = (lang: string) => {
    const colors: Record<string, string> = {
      JavaScript: "bg-yellow-500",
      TypeScript: "bg-blue-500",
      React: "bg-cyan-500",
      Vue: "bg-green-500",
      Angular: "bg-red-500",
      HTML: "bg-orange-500",
      CSS: "bg-purple-500",
      Python: "bg-blue-600",
      Next: "bg-gray-900",
      Nuxt: "bg-green-600",
      default: "bg-gray-500",
    };
    return colors[lang] || colors.default;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return "Updated yesterday";
    if (diffDays < 7) return `Updated ${diffDays} days ago`;
    if (diffDays < 30) return `Updated ${Math.floor(diffDays / 7)} weeks ago`;
    if (diffDays < 365) return `Updated ${Math.floor(diffDays / 30)} months ago`;
    return `Updated ${Math.floor(diffDays / 365)} years ago`;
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
          {/* Header with Avatar and Language */}
          <div className="p-4 bg-gradient-to-r from-gray-50 to-gray-100">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <img
                  src={owner.avatarUrl}
                  alt={owner.login}
                  className="w-10 h-10 rounded-full"
                />
                <div>
                  <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                    {name}
                  </h3>
                  <p className="text-sm text-gray-600">{owner.login}</p>
                </div>
              </div>
              
              <Badge className={`${getLanguageColor(language)} text-white text-xs`}>
                {language}
              </Badge>
            </div>

            {/* Description */}
            <p className="text-sm text-gray-700 line-clamp-2 mb-3">
              {description}
            </p>

            {/* Topics */}
            {topics.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-3">
                {topics.slice(0, 3).map((topic) => (
                  <Badge
                    key={topic}
                    variant="secondary"
                    className="text-xs px-2 py-0.5"
                  >
                    {topic}
                  </Badge>
                ))}
                {topics.length > 3 && (
                  <Badge variant="secondary" className="text-xs px-2 py-0.5">
                    +{topics.length - 3}
                  </Badge>
                )}
              </div>
            )}
          </div>

          {/* Stats and Actions */}
          <div className="p-4 bg-white">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1 text-sm text-gray-600">
                  <Star className="h-4 w-4 text-yellow-500 fill-current" />
                  <span>{formatNumber(stars)}</span>
                </div>
                
                <div className="flex items-center gap-1 text-sm text-gray-600">
                  <GitFork className="h-4 w-4 text-blue-500" />
                  <span>{formatNumber(Math.floor(stars * 0.3))}</span>
                </div>
              </div>

              <span className="text-xs text-gray-500">
                {formatDate(updatedAt)}
              </span>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={() => window.open(htmlUrl, "_blank")}
              >
                <ExternalLink className="h-4 w-4 mr-2" />
                View Repository
              </Button>

              {onPreview && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onPreview}
                >
                  Preview
                </Button>
              )}

              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={onLike}
                className={`p-2 rounded-lg transition-colors ${
                  isLiked
                    ? "bg-red-500 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                <Heart className={`h-4 w-4 ${isLiked ? "fill-current" : ""}`} />
              </motion.button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};
