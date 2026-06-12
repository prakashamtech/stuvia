import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useSearchParams } from "react-router-dom";
import Navigation from "@/components/Navigation";
import { SearchBar } from "@/components/SearchBar";
import { TemplateCard } from "@/components/TemplateCard";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { useInfiniteTemplates } from "@/hooks/useTemplates";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Grid3X3, List, Filter, Star, GitFork } from "lucide-react";

const Templates = () => {
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [category, setCategory] = useState("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [sortBy, setSortBy] = useState("stars");
  const [language, setLanguage] = useState("all");

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    error,
  } = useInfiniteTemplates(searchQuery);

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

  const allTemplates = data?.pages.flatMap((page) => page.items) || [];

  const languages = [
    { id: "all", name: "All Languages" },
    { id: "JavaScript", name: "JavaScript" },
    { id: "TypeScript", name: "TypeScript" },
    { id: "React", name: "React" },
    { id: "Vue", name: "Vue" },
    { id: "Angular", name: "Angular" },
    { id: "HTML", name: "HTML" },
    { id: "CSS", name: "CSS" },
    { id: "Python", name: "Python" },
    { id: "Next", name: "Next.js" },
    { id: "Nuxt", name: "Nuxt.js" },
  ];

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Error loading templates</h2>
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
      <div className="pt-16 bg-gradient-to-r from-orange-900 via-orange-800 to-red-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <div className="p-3 bg-white/20 rounded-full backdrop-blur-sm">
                <GitFork className="h-8 w-8" />
              </div>
            </div>
            <h1 className="text-4xl font-bold mb-4">
              Website Templates
            </h1>
            <p className="text-lg text-orange-200">
              Discover amazing website and app templates from GitHub
            </p>
          </div>

          {/* Search Bar */}
          <SearchBar
            value={searchQuery}
            onChange={handleSearch}
            placeholder="Search for templates..."
            selectedCategory={category}
            onCategoryChange={handleCategoryChange}
          />

          {/* Language Pills */}
          <div className="flex flex-wrap gap-2 mt-6 justify-center">
            {languages.slice(0, 6).map((lang) => (
              <Badge
                key={lang.id}
                variant={language === lang.id ? "default" : "secondary"}
                className={`cursor-pointer px-4 py-2 ${
                  language === lang.id
                    ? "bg-white text-orange-900"
                    : "bg-white/20 text-white hover:bg-white/30"
                }`}
                onClick={() => setLanguage(lang.id)}
              >
                {lang.name}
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
                  <SelectItem value="stars">Stars</SelectItem>
                  <SelectItem value="updated">Updated</SelectItem>
                  <SelectItem value="created">Created</SelectItem>
                  <SelectItem value="name">Name</SelectItem>
                </SelectContent>
              </Select>

              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Language" />
                </SelectTrigger>
                <SelectContent>
                  {languages.map((lang) => (
                    <SelectItem key={lang.id} value={lang.id}>
                      {lang.name}
                    </SelectItem>
                  ))}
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
            {isLoading ? "Loading..." : `${allTemplates.length} templates found`}
          </p>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Star className="h-4 w-4 text-yellow-500" />
            <span>Sorted by popularity</span>
          </div>
        </div>
      </div>

      {/* Templates Grid */}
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
            {allTemplates.map((template) => (
              <motion.div
                key={template.id}
                variants={itemVariants}
                className={viewMode === "list" ? "col-span-full" : ""}
              >
                <TemplateCard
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
              className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600"
            >
              {isFetchingNextPage ? "Loading..." : "Load More Templates"}
            </Button>
          </div>
        )}

        {/* No Results */}
        {!isLoading && allTemplates.length === 0 && (
          <div className="text-center py-12">
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No templates found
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

export default Templates;
