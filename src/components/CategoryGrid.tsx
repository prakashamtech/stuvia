import { motion } from "framer-motion";
import { Image, Video, Music, Code, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface Category {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  count?: string;
  gradient: string;
}

interface CategoryGridProps {
  categories?: Category[];
  onCategoryClick?: (category: string) => void;
  className?: string;
}

const defaultCategories: Category[] = [
  {
    id: "images",
    name: "Images",
    description: "High-quality stock photos",
    icon: <Image className="h-8 w-8" />,
    color: "text-blue-600",
    count: "2.5M+",
    gradient: "from-blue-500 to-cyan-500",
  },
  {
    id: "videos",
    name: "Videos",
    description: "Premium stock footage",
    icon: <Video className="h-8 w-8" />,
    color: "text-green-600",
    count: "500K+",
    gradient: "from-green-500 to-emerald-500",
  },
  {
    id: "music",
    name: "Music",
    description: "Royalty-free audio tracks",
    icon: <Music className="h-8 w-8" />,
    color: "text-purple-600",
    count: "100K+",
    gradient: "from-purple-500 to-pink-500",
  },
  {
    id: "templates",
    name: "Templates",
    description: "Website & app templates",
    icon: <Code className="h-8 w-8" />,
    color: "text-orange-600",
    count: "50K+",
    gradient: "from-orange-500 to-red-500",
  },
];

export const CategoryGrid = ({
  categories = defaultCategories,
  onCategoryClick,
  className = "",
}: CategoryGridProps) => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring" as const,
        stiffness: 300,
        damping: 30,
      },
    },
  };

  return (
    <div className={`w-full ${className}`}>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {categories.map((category) => (
          <motion.div
            key={category.id}
            variants={itemVariants}
            whileHover={{ y: -8, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onCategoryClick?.(category.id)}
            className="cursor-pointer"
          >
            <Card className="overflow-hidden border-0 shadow-lg hover:shadow-2xl transition-all duration-300 group">
              <CardContent className="p-0">
                {/* Gradient Background */}
                <div className={`h-32 bg-gradient-to-br ${category.gradient} relative overflow-hidden`}>
                  {/* Animated Background Pattern */}
                  <div className="absolute inset-0 opacity-10">
                    <div className="absolute inset-0 bg-white/20 transform rotate-45 translate-x-1/2 translate-y-1/2" />
                    <div className="absolute inset-0 bg-white/10 transform -rotate-45 -translate-x-1/2 -translate-y-1/2" />
                  </div>

                  {/* Icon */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-white group-hover:scale-110 transition-transform duration-300">
                      {category.icon}
                    </div>
                  </div>

                  {/* Count Badge */}
                  {category.count && (
                    <div className="absolute top-3 right-3">
                      <div className="bg-white/20 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-full">
                        {category.count}
                      </div>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-4 bg-white">
                  <h3 className={`font-semibold text-lg mb-2 ${category.color} group-hover:scale-105 transition-transform duration-300`}>
                    {category.name}
                  </h3>
                  <p className="text-sm text-gray-600 mb-3">
                    {category.description}
                  </p>
                  
                  <div className="flex items-center text-sm text-gray-500 group-hover:text-gray-700 transition-colors duration-300">
                    <span>Explore</span>
                    <ArrowRight className="h-4 w-4 ml-1 group-hover:translate-x-1 transition-transform duration-300" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
};
