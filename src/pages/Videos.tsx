import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { useSearchParams } from "react-router-dom";
import Navigation from "@/components/Navigation";
import { SearchBar } from "@/components/SearchBar";
import { VideoCard } from "@/components/VideoCard";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { useInfiniteVideos } from "@/hooks/useVideos";
import { shuffleArray, getSessionSeed, dedupeById } from "@/utils/randomFeed";
import type { PexelsVideo } from "@/services/pexels";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Grid3X3, List, Filter, Download } from "lucide-react";

const Videos = () => {
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [category, setCategory] = useState("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [sortBy, setSortBy] = useState("popular");
  const [resolution, setResolution] = useState("all");
  const [sessionSeed] = useState(() => getSessionSeed());

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    error,
  } = useInfiniteVideos(searchQuery, 20);

  useEffect(() => {
    const newQuery = searchParams.get("q") || "";
    setSearchQuery(newQuery);
  }, [searchParams]);

  const handleSearch = (value: string) => {
    setSearchQuery(value);
  };

  const handleCategoryChange = (newCategory: string) => {
    setCategory(newCategory);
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

  const allVideos = useMemo(() => {
    const pages = (data?.pages ?? []) as { videos: PexelsVideo[] }[];
    const shuffled = pages.flatMap((page, index) => shuffleArray(page.videos, sessionSeed + index));
    return dedupeById(shuffled);
  }, [data, sessionSeed]);

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Error loading videos</h2>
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
              Free Stock Videos
            </h1>
            <p className="text-lg text-gray-600">
              Discover high-quality video footage for your projects
            </p>
          </div>

          {/* Search Bar */}
          <SearchBar
            value={searchQuery}
            onChange={handleSearch}
            placeholder="Search for videos..."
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
                  <SelectItem value="duration">Duration</SelectItem>
                </SelectContent>
              </Select>

              <Select value={resolution} onValueChange={setResolution}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Resolution" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="4k">4K</SelectItem>
                  <SelectItem value="1080p">1080p</SelectItem>
                  <SelectItem value="720p">720p</SelectItem>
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
            {isLoading ? "Loading..." : `${allVideos.length} videos found`}
          </p>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Download All
          </Button>
        </div>
      </div>

      {/* Videos Grid */}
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
            {allVideos.map((video) => (
              <motion.div
                key={video.id}
                variants={itemVariants}
                className={viewMode === "list" ? "col-span-full" : ""}
              >
                <VideoCard
                  id={video.id}
                  title={`Video by ${video.user.name}`}
                  thumbnail={video.image}
                  videoUrl={video.video_files[0]?.link}
                  duration={Math.floor(video.duration)}
                  author={video.user.name}
                  views={Math.floor(Math.random() * 50000)}
                  likes={Math.floor(Math.random() * 5000)}
                  downloads={Math.floor(Math.random() * 2000)}
                  resolution={`${video.width}x${video.height}`}
                  onDownload={() => window.open(video.video_files[0]?.link, "_blank")}
                  className={viewMode === "list" ? "flex flex-row max-h-48" : ""}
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
              className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600"
            >
              {isFetchingNextPage ? "Loading..." : "Load More Videos"}
            </Button>
          </div>
        )}

        {/* No Results */}
        {!isLoading && allVideos.length === 0 && (
          <div className="text-center py-12">
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No videos found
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

export default Videos;
