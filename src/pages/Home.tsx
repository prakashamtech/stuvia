import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import Navigation from "@/components/Navigation";
import { HeroSection } from "@/components/HeroSection";
import { CategoryGrid } from "@/components/CategoryGrid";
import { AssetCard } from "@/components/AssetCard";
import { VideoCard } from "@/components/VideoCard";
import { MusicCard } from "@/components/MusicCard";
import { TemplateCard } from "@/components/TemplateCard";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { useImages } from "@/hooks/useImages";
import { useVideos } from "@/hooks/useVideos";
import { useMusic } from "@/hooks/useMusic";
import { useTrendingTemplates } from "@/hooks/useTemplates";
import { shuffleArray, getSessionSeed } from "@/utils/randomFeed";
import { Button } from "@/components/ui/button";
import { ArrowRight, TrendingUp } from "lucide-react";

const Home = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");

  // A fresh seed on every page load gives the home feed a different order each visit.
  const [sessionSeed] = useState(() => getSessionSeed());

  // Fetch a larger pool so we can filter and shuffle while still displaying 4 items.
  const { data: popularImages, isLoading: imagesLoading } = useImages({ page: 1, perPage: 12 });
  const { data: popularVideos, isLoading: videosLoading } = useVideos({ page: 1, perPage: 12 });
  const { data: popularMusic, isLoading: musicLoading } = useMusic({ page: 1, perPage: 4 });
  const { data: trendingTemplates, isLoading: templatesLoading } = useTrendingTemplates(1);

  const handleSearch = () => {
    if (searchQuery.trim()) {
      navigate(`/images?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleCategoryClick = (category: string) => {
    navigate(`/${category}`);
  };

  const displayImages = useMemo(() => {
    const photos = popularImages?.photos || [];
    return shuffleArray(photos, sessionSeed).slice(0, 4);
  }, [popularImages, sessionSeed]);

  const displayVideos = useMemo(() => {
    const videos = popularVideos?.videos || [];
    return shuffleArray(videos, sessionSeed + 1).slice(0, 4);
  }, [popularVideos, sessionSeed]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.3,
      },
    },
  };

  const sectionVariants = {
    hidden: { opacity: 0, y: 50 },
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
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      {/* Hero Section */}
      <div className="pt-16">
        <HeroSection
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          onSearchSubmit={handleSearch}
        />
      </div>

      {/* Categories Section */}
      <motion.section
        variants={sectionVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="py-16 px-4 sm:px-6 lg:px-8"
      >
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Explore by Category
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Choose from our vast collection of creative assets, all free to use
            </p>
          </div>
          <CategoryGrid onCategoryClick={handleCategoryClick} />
        </div>
      </motion.section>

      {/* Trending Images */}
      <motion.section
        variants={sectionVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="py-16 px-4 sm:px-6 lg:px-8 bg-white"
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-12">
            <div className="flex items-center gap-3">
              <TrendingUp className="h-6 w-6 text-blue-500" />
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
                Trending Images
              </h2>
            </div>
            <Button
              variant="outline"
              onClick={() => navigate("/images")}
              className="group"
            >
              View All
              <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform duration-300" />
            </Button>
          </div>

          {imagesLoading ? (
            <LoadingSkeleton type="card" count={4} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {displayImages.map((image) => (
                <AssetCard
                  key={image.id}
                  id={image.id}
                  title={image.alt || "Beautiful Image"}
                  thumbnail={image.src.large}
                  author={image.photographer}
                  authorUrl={image.photographer_url}
                  views={Math.floor(Math.random() * 100000)}
                  likes={Math.floor(Math.random() * 10000)}
                  downloads={Math.floor(Math.random() * 5000)}
                  type="image"
                  onDownload={() => window.open(image.src.original, "_blank")}
                  onPreview={() => window.open(image.src.original, "_blank")}
                />
              ))}
            </div>
          )}
        </div>
      </motion.section>

      {/* Trending Videos */}
      <motion.section
        variants={sectionVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="py-16 px-4 sm:px-6 lg:px-8 bg-gray-50"
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-12">
            <div className="flex items-center gap-3">
              <TrendingUp className="h-6 w-6 text-green-500" />
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
                Popular Videos
              </h2>
            </div>
            <Button
              variant="outline"
              onClick={() => navigate("/videos")}
              className="group"
            >
              View All
              <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform duration-300" />
            </Button>
          </div>

          {videosLoading ? (
            <LoadingSkeleton type="card" count={4} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {displayVideos.map((video) => (
                <VideoCard
                  key={video.id}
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
                />
              ))}
            </div>
          )}
        </div>
      </motion.section>

      {/* Trending Music */}
      <motion.section
        variants={sectionVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="py-16 px-4 sm:px-6 lg:px-8 bg-white"
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-12">
            <div className="flex items-center gap-3">
              <TrendingUp className="h-6 w-6 text-purple-500" />
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
                Popular Music
              </h2>
            </div>
            <Button
              variant="outline"
              onClick={() => navigate("/music")}
              className="group"
            >
              View All
              <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform duration-300" />
            </Button>
          </div>

          {musicLoading ? (
            <LoadingSkeleton type="card" count={4} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {popularMusic?.results?.slice(0, 4).map((track) => (
                <MusicCard
                  key={track.id}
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
                />
              ))}
            </div>
          )}
        </div>
      </motion.section>

      {/* Trending Templates */}
      <motion.section
        variants={sectionVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="py-16 px-4 sm:px-6 lg:px-8 bg-gray-50"
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-12">
            <div className="flex items-center gap-3">
              <TrendingUp className="h-6 w-6 text-orange-500" />
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
                Trending Templates
              </h2>
            </div>
            <Button
              variant="outline"
              onClick={() => navigate("/templates")}
              className="group"
            >
              View All
              <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform duration-300" />
            </Button>
          </div>

          {templatesLoading ? (
            <LoadingSkeleton type="card" count={4} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {trendingTemplates?.items?.slice(0, 4).map((template) => (
                <TemplateCard
                  key={template.id}
                  id={template.id}
                  name={template.name}
                  fullName={template.full_name}
                  description={template.description}
                  htmlUrl={template.html_url}
                  stars={template.stargazers_count}
                  language={template.language}
                  updatedAt={template.updated_at}
                  owner={{
                    login: template.owner.login,
                    avatarUrl: template.owner.avatar_url,
                  }}
                  topics={template.topics}
                  onPreview={() => window.open(template.html_url, "_blank")}
                />
              ))}
            </div>
          )}
        </div>
      </motion.section>
    </div>
  );
};

export default Home;
