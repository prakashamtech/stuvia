import { Mic, MicOff, Video, VideoOff, MonitorUp, MonitorOff, PhoneOff, MoreHorizontal, MessageSquare, Users } from "lucide-react";
import { ReactNode } from "react";

interface ControlsProps {
  micOn: boolean;
  cameraOn: boolean;
  isSharing: boolean;
  isLoading: boolean;
  onToggleMic: () => void;
  onToggleCamera: () => void;
  onToggleShare: () => void;
  onEndCall: () => void;
}

interface BtnProps {
  active?: boolean;
  danger?: boolean;
  highlight?: boolean;
  onClick?: () => void;
  label: string;
  children: ReactNode;
}

const ControlButton = ({ active, danger, highlight, onClick, label, children }: BtnProps) => {
  const base =
    "relative group w-12 h-12 md:w-14 md:h-14 rounded-2xl grid place-items-center transition-all duration-200 shadow-control hover:scale-105 active:scale-95";
  const variant = danger
    ? "bg-gradient-danger text-destructive-foreground shadow-glow animate-pulse-ring"
    : highlight
    ? "bg-gradient-share text-white shadow-glow"
    : active
    ? "bg-secondary text-foreground hover:bg-secondary/80"
    : "bg-destructive/15 text-destructive hover:bg-destructive/25";

  return (
    <button onClick={onClick} aria-label={label} className={`${base} ${variant}`}>
      {children}
      <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 px-2 py-1 rounded-md bg-popover text-popover-foreground text-[10px] font-medium opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-soft border border-border/50">
        {label}
      </span>
    </button>
  );
};

export const Controls = ({
  micOn,
  cameraOn,
  isSharing,
  isLoading,
  onToggleMic,
  onToggleCamera,
  onToggleShare,
  onEndCall,
}: ControlsProps) => {
  return (
    <div className="px-4 pb-4 md:pb-6">
      <div className="mx-auto max-w-3xl glass-strong rounded-3xl px-4 md:px-6 py-3 md:py-4 shadow-soft flex items-center justify-between gap-2 animate-fade-in">
        {/* Left: secondary actions */}
        <div className="hidden md:flex items-center gap-2">
          <ControlButton active label="Chat">
            <MessageSquare className="w-5 h-5" />
          </ControlButton>
          <ControlButton active label="Participants">
            <Users className="w-5 h-5" />
          </ControlButton>
        </div>

        {/* Center: primary controls */}
        <div className="flex items-center gap-2 md:gap-3 mx-auto">
          <ControlButton active={micOn} onClick={onToggleMic} label={micOn ? "Mute" : "Unmute"}>
            {micOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
          </ControlButton>

          <ControlButton active={cameraOn} onClick={onToggleCamera} label={cameraOn ? "Stop video" : "Start video"}>
            {cameraOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
          </ControlButton>

          <ControlButton
            active={!isSharing}
            highlight={isSharing}
            onClick={onToggleShare}
            label={isSharing ? "Stop sharing" : "Share screen"}
          >
            {isLoading ? (
              <span className="w-5 h-5 rounded-full border-2 border-current border-t-transparent animate-spin" />
            ) : isSharing ? (
              <MonitorOff className="w-5 h-5" />
            ) : (
              <MonitorUp className="w-5 h-5" />
            )}
          </ControlButton>

          <ControlButton active label="More">
            <MoreHorizontal className="w-5 h-5" />
          </ControlButton>

          <div className="w-px h-8 bg-border/60 mx-1" />

          <ControlButton danger onClick={onEndCall} label="End call">
            <PhoneOff className="w-5 h-5" />
          </ControlButton>
        </div>

        {/* Right spacer for symmetry on desktop */}
        <div className="hidden md:block w-[120px]" />
      </div>
    </div>
  );
};
