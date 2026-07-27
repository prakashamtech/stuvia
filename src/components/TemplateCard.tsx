import { motion } from "framer-motion";
import { Star, GitFork, ExternalLink, Heart } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatCompactNumber, formatRelativeDate } from "@/utils/formatters";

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

const languageGradients: Record<string, string> = {
  JavaScript: "from-yellow-500 to-amber-400",
  TypeScript: "from-blue-500 to-cyan-400",
  React: "from-cyan-500 to-blue-400",
  Vue: "from-emerald-500 to-green-400",
  Angular: "from-red-500 to-rose-400",
  HTML: "from-orange-500 to-amber-400",
  CSS: "from-purple-500 to-violet-400",
  Python: "from-blue-600 to-indigo-400",
  Next: "from-slate-700 to-slate-500",
  Nuxt: "from-green-600 to-emerald-400",
};

export const TemplateCard = ({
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
  const langStyle = languageGradients[language] || "from-slate-500 to-slate-400";

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6 }}
      transition={{ type: "spring", stiffness: 320, damping: 28 }}
      className={`group relative rounded-3xl bg-card text-card-foreground shadow-soft hover:shadow-glow transition-shadow duration-300 overflow-hidden border border-white/5 ${className}`}
      aria-label={`${name} by ${owner.login}`}
    >
      <div className="p-5 space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={owner.avatarUrl}
              alt={owner.login}
              loading="lazy"
              className="h-10 w-10 rounded-full ring-2 ring-white/10 object-cover"
            />
            <div className="min-w-0">
              <h3 className="font-semibold text-sm leading-snug line-clamp-1 group-hover:text-primary transition-colors">
                {name}
              </h3>
              <p className="text-xs text-muted-foreground truncate">{owner.login}</p>
            </div>
          </div>

          <Badge className={`bg-gradient-to-r ${langStyle} text-white border-0 text-[10px] font-semibold px-2 py-0.5 shrink-0`}>
            {language}
          </Badge>
        </div>

        {/* Description */}
        <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed min-h-[3.5rem]">
          {description}
        </p>

        {/* Topics */}
        {topics.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {topics.slice(0, 3).map((topic) => (
              <span
                key={topic}
                className="inline-flex items-center rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground"
              >
                {topic}
              </span>
            ))}
            {topics.length > 3 && (
              <span className="inline-flex items-center rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                +{topics.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Stats */}
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <Star className="h-3.5 w-3.5 text-yellow-500 fill-current" />
              {formatCompactNumber(stars)}
            </span>
            <span className="flex items-center gap-1">
              <GitFork className="h-3.5 w-3.5 text-primary" />
              {formatCompactNumber(Math.floor(stars * 0.3))}
            </span>
          </div>
          <span>{formatRelativeDate(updatedAt)}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="p-5 pt-0 flex items-center gap-2">
        <motion.button
          whileTap={{ scale: 0.95 }}
          type="button"
          onClick={() => window.open(htmlUrl, "_blank")}
          className="flex-1 flex items-center justify-center gap-1.5 rounded-xl glass px-3 py-2 text-xs font-semibold text-card-foreground hover:bg-white/10 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Repository
        </motion.button>

        {onPreview && (
          <motion.button
            whileTap={{ scale: 0.95 }}
            type="button"
            onClick={onPreview}
            className="flex-1 rounded-xl bg-primary/90 hover:bg-primary text-primary-foreground px-3 py-2 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Preview
          </motion.button>
        )}

        {onLike && (
          <motion.button
            whileTap={{ scale: 0.86 }}
            type="button"
            onClick={onLike}
            className={`p-2.5 rounded-xl shadow-control transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              isLiked
                ? "bg-gradient-to-br from-rose-500 to-red-600 text-white"
                : "bg-muted text-muted-foreground hover:bg-white/10"
            }`}
            aria-label={isLiked ? "Unlike" : "Like"}
            aria-pressed={isLiked}
          >
            <Heart className={`h-4 w-4 ${isLiked ? "fill-current" : ""}`} />
          </motion.button>
        )}
      </div>
    </motion.article>
  );
};
