import { useCallback, useEffect, useRef, useState } from "react";
import { Sidebar, type Contact } from "@/components/teams/Sidebar";
import { VideoArea } from "@/components/teams/VideoArea";
import { Controls } from "@/components/teams/Controls";
import { toast } from "sonner";

const contacts: Contact[] = [
  { id: "1", name: "Ava Martinez", status: "online", lastMessage: "Sharing my screen now", time: "12:41", unread: 2, initials: "AM", color: "linear-gradient(135deg,#6366f1,#a855f7)" },
  { id: "2", name: "Liam Chen", status: "busy", lastMessage: "On another call", time: "11:58", initials: "LC", color: "linear-gradient(135deg,#06b6d4,#3b82f6)" },
  { id: "3", name: "Design Team", status: "online", lastMessage: "New mockups uploaded", time: "11:20", unread: 5, initials: "DT", color: "linear-gradient(135deg,#f97316,#ef4444)" },
  { id: "4", name: "Noah Patel", status: "away", lastMessage: "Back in 10", time: "10:42", initials: "NP", color: "linear-gradient(135deg,#10b981,#06b6d4)" },
  { id: "5", name: "Sophie Dubois", status: "online", lastMessage: "Thanks!", time: "Yes", initials: "SD", color: "linear-gradient(135deg,#ec4899,#8b5cf6)" },
  { id: "6", name: "Engineering", status: "offline", lastMessage: "Deploy complete", time: "Mon", initials: "EN", color: "linear-gradient(135deg,#64748b,#475569)" },
  { id: "7", name: "Marcus Wright", status: "online", lastMessage: "👍", time: "Mon", initials: "MW", color: "linear-gradient(135deg,#f59e0b,#ef4444)" },
];

const Index = () => {
  const [activeId, setActiveId] = useState(contacts[0].id);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isSharing, setIsSharing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [micOn, setMicOn] = useState(true);
  const [cameraOn, setCameraOn] = useState(false);
  const streamRef = useRef<MediaStream | null>(null);

  const activeContact = contacts.find((c) => c.id === activeId) ?? contacts[0];

  const stopShare = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setStream(null);
    setIsSharing(false);
  }, []);

  const startShare = useCallback(async () => {
    if (isSharing || isLoading) return;
    setIsLoading(true);
    try {
      const media = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: 30 },
        audio: false,
      });
      streamRef.current = media;
      setStream(media);
      setIsSharing(true);
      toast.success("You're sharing your screen");

      // Listen for the user stopping share via the browser's native UI
      media.getVideoTracks()[0]?.addEventListener("ended", () => {
        stopShare();
        toast("Screen sharing stopped");
      });
    } catch (err) {
      console.error(err);
      toast.error("Screen share was cancelled");
    } finally {
      setIsLoading(false);
    }
  }, [isSharing, isLoading, stopShare]);

  const toggleShare = useCallback(() => {
    if (isSharing) {
      stopShare();
      toast("Screen sharing stopped");
    } else {
      startShare();
    }
  }, [isSharing, startShare, stopShare]);

  const endCall = useCallback(() => {
    stopShare();
    toast("Call ended");
  }, [stopShare]);

  useEffect(() => () => stopShare(), [stopShare]);

  return (
    <div className="h-screen w-full flex flex-col overflow-hidden">
      <div className="flex-1 flex min-h-0">
        <div className="hidden md:flex">
          <Sidebar contacts={contacts} activeId={activeId} onSelect={setActiveId} />
        </div>
        <main className="flex-1 flex flex-col min-w-0">
          <VideoArea
            stream={stream}
            isLoading={isLoading}
            isSharing={isSharing}
            cameraOn={cameraOn}
            micOn={micOn}
            contact={activeContact}
            onStartShare={startShare}
          />
          <Controls
            micOn={micOn}
            cameraOn={cameraOn}
            isSharing={isSharing}
            isLoading={isLoading}
            onToggleMic={() => setMicOn((v) => !v)}
            onToggleCamera={() => setCameraOn((v) => !v)}
            onToggleShare={toggleShare}
            onEndCall={endCall}
          />
        </main>
      </div>
    </div>
  );
};

export default Index;
