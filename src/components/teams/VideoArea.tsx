import { useEffect, useRef } from "react";
import { MonitorUp, Loader2, Radio, VideoOff } from "lucide-react";
import type { Contact } from "./Sidebar";

interface VideoAreaProps {
  stream: MediaStream | null;
  isLoading: boolean;
  isSharing: boolean;
  cameraOn: boolean;
  micOn: boolean;
  contact: Contact;
  onStartShare: () => void;
}

export const VideoArea = ({
  stream,
  isLoading,
  isSharing,
  cameraOn,
  micOn,
  contact,
  onStartShare,
}: VideoAreaProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const pipRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
    if (pipRef.current && stream) {
      pipRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <section className="flex-1 relative flex flex-col p-4 md:p-6 min-h-0">
      {/* Top bar */}
      <header className="flex items-center justify-between mb-4 animate-fade-in">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-full grid place-items-center text-sm font-semibold text-white shadow-soft"
            style={{ background: contact.color }}
          >
            {contact.initials}
          </div>
          <div>
            <h2 className="font-semibold leading-tight">{contact.name}</h2>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
              In a call · 12:42
            </div>
          </div>
        </div>

        {isSharing && (
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-gradient-share text-white text-xs font-medium shadow-glow animate-scale-in">
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            You are sharing your screen
          </div>
        )}
      </header>

      {/* Stage */}
      <div className="relative flex-1 rounded-3xl overflow-hidden glass-strong shadow-soft">
        {/* Background gradient ambience */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-purple-500/10 pointer-events-none" />

        {/* Shared screen */}
        {stream ? (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="relative w-full h-full object-contain bg-black/60 animate-fade-in"
          />
        ) : isLoading ? (
          <div className="absolute inset-0 grid place-items-center">
            <div className="flex flex-col items-center gap-3 animate-scale-in">
              <Loader2 className="w-10 h-10 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Starting screen share…</p>
            </div>
          </div>
        ) : (
          /* Placeholder — participant avatar view */
          <div className="absolute inset-0 grid place-items-center">
            <div className="flex flex-col items-center gap-5 animate-fade-in">
              <div className="relative">
                <div
                  className="w-32 h-32 md:w-40 md:h-40 rounded-full grid place-items-center text-4xl md:text-5xl font-semibold text-white shadow-glow"
                  style={{ background: contact.color }}
                >
                  {contact.initials}
                </div>
                <div className="absolute inset-0 rounded-full ring-2 ring-primary/30 animate-pulse" />
              </div>
              <div className="text-center">
                <h3 className="text-xl font-semibold">{contact.name}</h3>
                <p className="text-sm text-muted-foreground mt-1">Camera is off</p>
              </div>

              <button
                onClick={onStartShare}
                className="mt-4 inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-share text-white font-medium shadow-glow hover:scale-105 active:scale-95 transition-transform duration-200"
              >
                <MonitorUp className="w-4 h-4" />
                Share your screen
              </button>
            </div>
          </div>
        )}

        {/* PIP — your camera preview */}
        <div className="absolute bottom-4 right-4 w-36 h-24 md:w-48 md:h-32 rounded-2xl overflow-hidden glass-strong shadow-soft animate-scale-in">
          {isSharing && stream ? (
            <video
              ref={pipRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />
          ) : cameraOn ? (
            <div className="w-full h-full bg-gradient-to-br from-secondary to-card grid place-items-center">
              <div
                className="w-12 h-12 rounded-full grid place-items-center text-sm font-semibold text-white"
                style={{ background: "hsl(var(--primary))" }}
              >
                ME
              </div>
            </div>
          ) : (
            <div className="w-full h-full bg-card/80 grid place-items-center">
              <VideoOff className="w-5 h-5 text-muted-foreground" />
            </div>
          )}
          <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-black/50 text-[10px] text-white font-medium">
            You {!micOn && "· muted"}
          </div>
        </div>

        {/* Sharing badge mobile */}
        {isSharing && (
          <div className="sm:hidden absolute top-4 left-4 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gradient-share text-white text-[10px] font-medium shadow-glow">
            <Radio className="w-3 h-3 animate-pulse" /> Sharing
          </div>
        )}
      </div>
    </section>
  );
};
