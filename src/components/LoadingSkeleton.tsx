import { motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";

interface LoadingSkeletonProps {
  type?: "card" | "list" | "hero" | "category";
  count?: number;
  className?: string;
}

export const LoadingSkeleton = ({
  type = "card",
  count = 1,
  className = "",
}: LoadingSkeletonProps) => {
  const renderCardSkeleton = () => (
    <div className="border-0 shadow-lg rounded-xl overflow-hidden">
      <Skeleton className="aspect-video w-full" />
      <div className="p-4 space-y-3">
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <div className="flex gap-2">
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-6 w-16 rounded-full" />
        </div>
      </div>
    </div>
  );

  const renderListSkeleton = () => (
    <div className="flex items-center space-x-4 p-4 border rounded-lg">
      <Skeleton className="h-12 w-12 rounded-full" />
      <div className="space-y-2 flex-1">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
      </div>
      <Skeleton className="h-8 w-20" />
    </div>
  );

  const renderHeroSkeleton = () => (
    <div className="text-center space-y-6">
      <Skeleton className="h-8 w-48 mx-auto rounded-full" />
      <div className="space-y-2">
        <Skeleton className="h-16 w-3/4 mx-auto" />
        <Skeleton className="h-8 w-1/2 mx-auto" />
      </div>
      <Skeleton className="h-16 w-full max-w-2xl mx-auto rounded-2xl" />
      <div className="flex justify-center gap-4">
        <Skeleton className="h-12 w-32 rounded-xl" />
        <Skeleton className="h-12 w-32 rounded-xl" />
      </div>
    </div>
  );

  const renderCategorySkeleton = () => (
    <div className="border-0 shadow-lg rounded-xl overflow-hidden">
      <Skeleton className="h-32 w-full" />
      <div className="p-4 space-y-3">
        <Skeleton className="h-6 w-1/2" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-16" />
      </div>
    </div>
  );

  const renderSkeleton = () => {
    switch (type) {
      case "list":
        return renderListSkeleton();
      case "hero":
        return renderHeroSkeleton();
      case "category":
        return renderCategorySkeleton();
      default:
        return renderCardSkeleton();
    }
  };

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

  if (count === 1) {
    return (
      <motion.div
        variants={itemVariants}
        initial="hidden"
        animate="visible"
        className={className}
      >
        {renderSkeleton()}
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 ${className}`}
    >
      {Array.from({ length: count }).map((_, index) => (
        <motion.div
          key={index}
          variants={itemVariants}
        >
          {renderSkeleton()}
        </motion.div>
      ))}
    </motion.div>
  );
};
