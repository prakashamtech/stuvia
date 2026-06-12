import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useParams, useNavigate } from "react-router-dom";
import Navigation from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { 
  Download, 
  Heart, 
  Share2, 
  ArrowLeft, 
  Eye, 
  Calendar,
  User,
  ExternalLink,
  Play,
  Volume2,
  Pause
} from "lucide-react";
import { toast } from "sonner";

interface AssetDetailsProps {
  // This would be typed based on the asset type
}

const AssetDetails = () => {
  const { id, type } = useParams();
  const navigate = useNavigate();
  const [asset, setAsset] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLiked, setIsLiked] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    // In a real app, you would fetch asset details based on id and type
    // For now, we'll simulate with mock data
    const mockAsset = {
      id,
      type,
      title: `Amazing ${type} Asset`,
      description: "This is a beautiful asset perfect for your creative projects. High quality and free to use.",
      author: "John Doe",
      authorUrl: "#",
      thumbnail: "https://images.pexels.com/photos/3184418/pexels-photo-3184418.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
      downloadUrl: "#",
      views: 12543,
      likes: 892,
      downloads: 234,
      createdAt: "2024-01-15",
      tags: ["nature", "landscape", "beautiful"],
      resolution: type === "video" ? "1920x1080" : undefined,
      duration: type === "video" ? 120 : undefined,
      audioUrl: type === "music" ? "#" : undefined,
    };

    setTimeout(() => {
      setAsset(mockAsset);
      setIsLoading(false);
    }, 1000);
  }, [id, type]);

  const handleDownload = () => {
    toast.success("Download started!");
    // In a real app, this would trigger the actual download
    window.open(asset?.downloadUrl, "_blank");
  };

  const handleLike = () => {
    setIsLiked(!isLiked);
    toast(isLiked ? "Removed from favorites" : "Added to favorites!");
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success("Link copied to clipboard!");
  };

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const getTypeColor = () => {
    switch (type) {
      case "image": return "bg-blue-500";
      case "video": return "bg-green-500";
      case "music": return "bg-purple-500";
      case "template": return "bg-orange-500";
      default: return "bg-gray-500";
    }
  };

  const getTypeLabel = () => {
    switch (type) {
      case "image": return "Image";
      case "video": return "Video";
      case "music": return "Music";
      case "template": return "Template";
      default: return "Asset";
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading asset details...</p>
        </div>
      </div>
    );
  }

  if (!asset) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Asset not found</h2>
          <p className="text-gray-600 mb-4">The asset you're looking for doesn't exist.</p>
          <Button onClick={() => navigate("/")}>Go Home</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      {/* Header */}
      <div className="pt-16 bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Button
            variant="ghost"
            onClick={() => navigate(-1)}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </div>
      </div>

      {/* Asset Details */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Preview */}
          <div className="lg:col-span-2">
            <Card className="overflow-hidden">
              <CardContent className="p-0">
                <div className="relative aspect-video bg-gray-100">
                  {type === "image" && (
                    <img
                      src={asset.thumbnail}
                      alt={asset.title}
                      className="w-full h-full object-cover"
                    />
                  )}
                  
                  {type === "video" && (
                    <div className="relative">
                      <img
                        src={asset.thumbnail}
                        alt={asset.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                        <Button
                          size="lg"
                          onClick={handlePlayPause}
                          className="p-4 rounded-full bg-white/90 hover:bg-white"
                        >
                          {isPlaying ? (
                            <Pause className="h-8 w-8 text-gray-800" />
                          ) : (
                            <Play className="h-8 w-8 text-gray-800 ml-1" />
                          )}
                        </Button>
                      </div>
                      <div className="absolute bottom-4 right-4">
                        <Badge className="bg-black/70 text-white">
                          {asset.resolution} • {Math.floor(asset.duration / 60)}:{(asset.duration % 60).toString().padStart(2, '0')}
                        </Badge>
                      </div>
                    </div>
                  )}
                  
                  {type === "music" && (
                    <div className="flex items-center justify-center h-full bg-gradient-to-br from-purple-100 to-pink-100">
                      <div className="text-center">
                        <div className="w-32 h-32 mx-auto mb-4 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                          <Volume2 className="h-16 w-16 text-white" />
                        </div>
                        <h3 className="text-xl font-semibold text-gray-800 mb-2">{asset.title}</h3>
                        <p className="text-gray-600">{asset.author}</p>
                      </div>
                    </div>
                  )}
                  
                  {type === "template" && (
                    <div className="flex items-center justify-center h-full bg-gradient-to-br from-orange-100 to-red-100">
                      <div className="text-center">
                        <div className="w-32 h-32 mx-auto mb-4 rounded-full bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                          <ExternalLink className="h-16 w-16 text-white" />
                        </div>
                        <h3 className="text-xl font-semibold text-gray-800 mb-2">{asset.title}</h3>
                        <p className="text-gray-600">{asset.author}</p>
                      </div>
                    </div>
                  )}

                  {/* Type Badge */}
                  <div className="absolute top-4 left-4">
                    <Badge className={`${getTypeColor()} text-white`}>
                      {getTypeLabel()}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-4 mt-6">
              <Button
                onClick={handleDownload}
                size="lg"
                className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
              >
                <Download className="h-5 w-5 mr-2" />
                Download
              </Button>
              
              <Button
                variant="outline"
                size="lg"
                onClick={handleLike}
                className={isLiked ? "border-red-500 text-red-500" : ""}
              >
                <Heart className={`h-5 w-5 mr-2 ${isLiked ? "fill-current" : ""}`} />
                {isLiked ? "Liked" : "Like"}
              </Button>
              
              <Button
                variant="outline"
                size="lg"
                onClick={handleShare}
              >
                <Share2 className="h-5 w-5 mr-2" />
                Share
              </Button>
            </div>
          </div>

          {/* Details Sidebar */}
          <div className="space-y-6">
            {/* Title and Description */}
            <Card>
              <CardContent className="p-6">
                <h1 className="text-2xl font-bold text-gray-900 mb-4">{asset.title}</h1>
                <p className="text-gray-600 mb-4">{asset.description}</p>
                
                {/* Tags */}
                <div className="flex flex-wrap gap-2">
                  {asset.tags.map((tag: string) => (
                    <Badge key={tag} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Author Info */}
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Creator</h3>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                    <User className="h-6 w-6 text-gray-500" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{asset.author}</p>
                    <a
                      href={asset.authorUrl}
                      className="text-sm text-blue-600 hover:text-blue-800"
                    >
                      View Profile
                    </a>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Stats */}
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Statistics</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Eye className="h-4 w-4" />
                      <span>Views</span>
                    </div>
                    <span className="font-medium">{asset.views.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Heart className="h-4 w-4" />
                      <span>Likes</span>
                    </div>
                    <span className="font-medium">{asset.likes.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Download className="h-4 w-4" />
                      <span>Downloads</span>
                    </div>
                    <span className="font-medium">{asset.downloads.toLocaleString()}</span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Calendar className="h-4 w-4" />
                      <span>Created</span>
                    </div>
                    <span className="font-medium">{asset.createdAt}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* License Info */}
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold text-gray-900 mb-4">License</h3>
                <p className="text-sm text-gray-600">
                  This asset is free to use for personal and commercial projects. 
                  No attribution required, but appreciated.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssetDetails;
