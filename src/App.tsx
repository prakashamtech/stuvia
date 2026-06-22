import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { runAllTests } from "./utils/quickTest";
import Home from "./pages/Home.tsx";
import Images from "./pages/Images.tsx";
import Videos from "./pages/Videos.tsx";
import Music from "./pages/Music.tsx";
import Templates from "./pages/Templates.tsx";
import AssetDetails from "./pages/AssetDetails.tsx";
import NotFound from "./pages/NotFound.tsx";
import AIChatbot from "./components/chat/AIChatbot.tsx";
import AIImages from "./pages/AIImages.tsx";
import AIVideos from "./pages/AIVideos.tsx";
import AIVoice from "./pages/AIVoice.tsx";
import Prompts from "./pages/Prompts.tsx";
import Fonts from "./pages/Fonts.tsx";

const queryClient = new QueryClient();

const App = () => {
  // Run diagnostic tests on app load
  React.useEffect(() => {
    if (import.meta.env.DEV) {
      runAllTests();
    }
  }, []);

  return (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/images" element={<Images />} />
          <Route path="/videos" element={<Videos />} />
          <Route path="/music" element={<Music />} />
          <Route path="/templates" element={<Templates />} />
          <Route path="/ai/images" element={<AIImages />} />
          <Route path="/ai/videos" element={<AIVideos />} />
          <Route path="/ai/voice" element={<AIVoice />} />
          <Route path="/prompts" element={<Prompts />} />
          <Route path="/fonts" element={<Fonts />} />
          <Route path="/asset/:type/:id" element={<AssetDetails />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
      <AIChatbot />
    </TooltipProvider>
  </QueryClientProvider>
  );
};

export default App;
