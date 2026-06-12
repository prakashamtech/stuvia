import { useState } from "react";
import { motion } from "framer-motion";
import { Search, Filter, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  onFilter?: () => void;
  showFilter?: boolean;
  categories?: string[];
  selectedCategory?: string;
  onCategoryChange?: (category: string) => void;
}

const categories = [
  { id: "all", name: "All", color: "bg-slate-500" },
  { id: "images", name: "Images", color: "bg-blue-500" },
  { id: "videos", name: "Videos", color: "bg-green-500" },
  { id: "music", name: "Music", color: "bg-purple-500" },
  { id: "templates", name: "Templates", color: "bg-orange-500" },
];

export const SearchBar = ({
  value,
  onChange,
  placeholder = "Search for creative assets...",
  onFilter,
  showFilter = true,
  selectedCategory = "all",
  onCategoryChange,
}: SearchBarProps) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Category Pills */}
      {onCategoryChange && (
        <div className="flex flex-wrap gap-2 mb-4 justify-center">
          {categories.map((category) => (
            <motion.button
              key={category.id}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onCategoryChange(category.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                selectedCategory === category.id
                  ? `${category.color} text-white shadow-lg`
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {category.name}
            </motion.button>
          ))}
        </div>
      )}

      {/* Search Input */}
      <div className="relative">
        <motion.div
          className="relative"
          animate={{
            scale: isFocused ? 1.02 : 1,
          }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        >
          <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          
          <Input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder={placeholder}
            className="pl-12 pr-24 h-14 text-lg border-2 border-gray-200 rounded-2xl focus:border-blue-500 focus:shadow-lg transition-all duration-200"
          />
          
          <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex gap-2">
            {value && (
              <motion.button
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0 }}
                onClick={() => onChange("")}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <X className="h-4 w-4 text-gray-500" />
              </motion.button>
            )}
            
            {showFilter && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onFilter}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <Filter className="h-4 w-4 text-gray-500" />
              </Button>
            )}
          </div>
        </motion.div>
      </div>

      {/* Search Suggestions */}
      {isFocused && value.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-lg border border-gray-200 p-4 z-50"
        >
          <div className="text-sm text-gray-500 mb-2">Popular searches</div>
          <div className="flex flex-wrap gap-2">
            {["nature", "business", "technology", "abstract", "people"].map((suggestion) => (
              <Badge
                key={suggestion}
                variant="secondary"
                className="cursor-pointer hover:bg-gray-200"
                onClick={() => onChange(suggestion)}
              >
                {suggestion}
              </Badge>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
};
