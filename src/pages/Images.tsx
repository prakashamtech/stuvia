import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { useSearchParams } from "react-router-dom";
import Navigation from "@/components/Navigation";
import { SearchBar } from "@/components/SearchBar";
import { AssetCard } from "@/components/AssetCard";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { useInfiniteImages } from "@/hooks/useImages";
import { shuffleArray, getSessionSeed, dedupeById } from "@/utils/randomFeed";
import type { PexelsImage } from "@/services/pexels";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Grid3X3, List, Filter, Download } from "lucide-react";

const Images = () => {
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [category, setCategory] = useState("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [sortBy, setSortBy] = useState("popular");
  const [sessionSeed] = useState(() => getSessionSeed());

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    error,
  } = useInfiniteImages(searchQuery, 20);

  useEffect(() => {
    const newQuery = searchParams.get("q") || "";
    setSearchQuery(newQuery);
  }, [searchParams]);

  const handleSearch = (value: string) => {
    setSearchQuery(value);
  };

  const handleCategoryChange = (newCategory: string) => {
    setCategory(newCategory);
    // In a real app, you would filter by category here
  };

  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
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

  const allImages = useMemo(() => {
    const pages = (data?.pages ?? []) as { photos: PexelsImage[] }[];
    const shuffled = pages.flatMap((page, index) => shuffleArray(page.photos, sessionSeed + index));
    return dedupeById(shuffled);
  }, [data, sessionSeed]);

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Error loading images</h2>
          <p className="text-gray-600 mb-4">Please try again later</p>
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      {/* Header */}
      <div className="pt-16 bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Free Stock Images
            </h1>
            <p className="text-lg text-gray-600">
              Discover beautiful, high-quality images for your projects
            </p>
          </div>

          {/* Search Bar */}
          <SearchBar
            value={searchQuery}
            onChange={handleSearch}
            placeholder="Search for images..."
            selectedCategory={category}
            onCategoryChange={handleCategoryChange}
          />

          {/* Filters and Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4 mt-6">
            <div className="flex items-center gap-4">
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="popular">Popular</SelectItem>
                  <SelectItem value="latest">Latest</SelectItem>
                  <SelectItem value="trending">Trending</SelectItem>
                </SelectContent>
              </Select>

              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                More Filters
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant={viewMode === "grid" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("grid")}
              >
                <Grid3X3 className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("list")}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center justify-between">
          <p className="text-gray-600">
            {isLoading ? "Loading..." : `${allImages.length} images found`}
          </p>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Download All
          </Button>
        </div>
      </div>

      {/* Images Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        {isLoading ? (
          <LoadingSkeleton type="card" count={12} />
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className={`grid gap-6 ${
              viewMode === "grid"
                ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                : "grid-cols-1"
            }`}
          >
            {allImages.map((image) => (
              <motion.div
                key={image.id}
                variants={itemVariants}
                className={viewMode === "list" ? "col-span-full" : ""}
              >
                <AssetCard
                  id={image.id}
                  title={image.alt || "Beautiful Image"}
                  thumbnail={image.src.large}
                  author={image.photographer}
                  authorUrl={image.photographer_url}
                  views={Math.floor(Math.random() * 100000)}
                  likes={Math.floor(Math.random() * 10000)}
                  downloads={Math.floor(Math.random() * 5000)}
                  tags={image.alt?.split(" ").slice(0, 3)}
                  type="image"
                  onDownload={() => window.open(image.src.original, "_blank")}
                  onPreview={() => window.open(image.src.original, "_blank")}
                  className={viewMode === "list" ? "flex flex-row max-h-32" : ""}
                />
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Load More Button */}
        {!isLoading && hasNextPage && (
          <div className="text-center mt-12">
            <Button
              onClick={handleLoadMore}
              disabled={isFetchingNextPage}
              size="lg"
              className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
            >
              {isFetchingNextPage ? "Loading..." : "Load More Images"}
            </Button>
          </div>
        )}

        {/* No Results */}
        {!isLoading && allImages.length === 0 && (
          <div className="text-center py-12">
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No images found
            </h3>
            <p className="text-gray-600 mb-4">
              Try adjusting your search terms or browse our categories
            </p>
            <Button onClick={() => setSearchQuery("")}>Clear Search</Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Images;
