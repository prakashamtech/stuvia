import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useSearchParams } from "react-router-dom";
import Navigation from "@/components/Navigation";
import { SearchBar } from "@/components/SearchBar";
import { MusicCard } from "@/components/MusicCard";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { useInfiniteMusic, useMusicGenres } from "@/hooks/useMusic";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Grid3X3, List, Filter, Download, Play } from "lucide-react";

const Music = () => {
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [category, setCategory] = useState("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [sortBy, setSortBy] = useState("popular");
  const [selectedGenre, setSelectedGenre] = useState("all");

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    error,
  } = useInfiniteMusic(searchQuery, 20);

  const { data: genres, isLoading: genresLoading } = useMusicGenres();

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

  const allTracks = data?.pages.flatMap((page) => page.results) || [];

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Error loading music</h2>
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
      <div className="pt-16 bg-gradient-to-r from-purple-900 via-purple-800 to-indigo-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <div className="p-3 bg-white/20 rounded-full backdrop-blur-sm">
                <Play className="h-8 w-8" />
              </div>
            </div>
            <h1 className="text-4xl font-bold mb-4">
              Royalty-Free Music
            </h1>
            <p className="text-lg text-purple-200">
              Discover amazing music tracks for your creative projects
            </p>
          </div>

          {/* Search Bar */}
          <SearchBar
            value={searchQuery}
            onChange={handleSearch}
            placeholder="Search for music tracks..."
            selectedCategory={category}
            onCategoryChange={handleCategoryChange}
          />

          {/* Genre Pills */}
          <div className="flex flex-wrap gap-2 mt-6 justify-center">
            <Badge
              variant={selectedGenre === "all" ? "default" : "secondary"}
              className={`cursor-pointer px-4 py-2 ${
                selectedGenre === "all"
                  ? "bg-white text-purple-900"
                  : "bg-white/20 text-white hover:bg-white/30"
              }`}
              onClick={() => setSelectedGenre("all")}
            >
              All Genres
            </Badge>
            {genres?.slice(0, 8).map((genre) => (
              <Badge
                key={genre.id}
                variant={selectedGenre === genre.name ? "default" : "secondary"}
                className={`cursor-pointer px-4 py-2 ${
                  selectedGenre === genre.name
                    ? "bg-white text-purple-900"
                    : "bg-white/20 text-white hover:bg-white/30"
                }`}
                onClick={() => setSelectedGenre(genre.name)}
              >
                {genre.name}
              </Badge>
            ))}
          </div>
        </div>
      </div>

      {/* Filters and Controls */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="popular">Popular</SelectItem>
                  <SelectItem value="latest">Latest</SelectItem>
                  <SelectItem value="duration">Duration</SelectItem>
                  <SelectItem value="artist">Artist</SelectItem>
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
            {isLoading ? "Loading..." : `${allTracks.length} tracks found`}
          </p>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Download All
          </Button>
        </div>
      </div>

      {/* Music Grid */}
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
            {allTracks.map((track) => (
              <motion.div
                key={track.id}
                variants={itemVariants}
                className={viewMode === "list" ? "col-span-full" : ""}
              >
                <MusicCard
                  id={track.id}
                  title={track.name}
                  artist={track.artist_name}
                  albumImage={track.album_image}
                  audioUrl={track.audio}
                  duration={track.duration}
                  genre={track.musicinfo?.genre}
                  likes={Math.floor(Math.random() * 10000)}
                  downloads={Math.floor(Math.random() * 5000)}
                  onDownload={() => window.open(track.audiodownload, "_blank")}
                  className={viewMode === "list" ? "flex flex-row max-h-40" : ""}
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
              className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
            >
              {isFetchingNextPage ? "Loading..." : "Load More Tracks"}
            </Button>
          </div>
        )}

        {/* No Results */}
        {!isLoading && allTracks.length === 0 && (
          <div className="text-center py-12">
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No tracks found
            </h3>
            <p className="text-gray-600 mb-4">
              Try adjusting your search terms or browse our genres
            </p>
            <Button onClick={() => setSearchQuery("")}>Clear Search</Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Music;
