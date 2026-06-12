import { Search, Plus, MessageSquare } from "lucide-react";

export interface Contact {
  id: string;
  name: string;
  status: "online" | "away" | "busy" | "offline";
  lastMessage: string;
  time: string;
  unread?: number;
  initials: string;
  color: string;
}

interface SidebarProps {
  contacts: Contact[];
  activeId: string;
  onSelect: (id: string) => void;
}

const statusColor: Record<Contact["status"], string> = {
  online: "bg-success",
  away: "bg-yellow-400",
  busy: "bg-destructive",
  offline: "bg-muted-foreground",
};

export const Sidebar = ({ contacts, activeId, onSelect }: SidebarProps) => {
  return (
    <aside className="w-full md:w-80 lg:w-96 h-full glass-strong flex flex-col border-r border-border/50">
      {/* Header */}
      <div className="p-5 border-b border-border/40">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-primary grid place-items-center shadow-glow">
              <MessageSquare className="w-5 h-5 text-primary-foreground" />
            </div>
            <h1 className="text-lg font-semibold tracking-tight">Chats</h1>
          </div>
          <button className="w-9 h-9 rounded-xl glass hover:bg-secondary transition-all duration-200 hover:scale-105 grid place-items-center">
            <Plus className="w-4 h-4" />
          </button>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search people"
            className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-secondary/60 border border-border/40 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
          />
        </div>
      </div>

      {/* Contact list */}
      <div className="flex-1 overflow-y-auto scrollbar-thin px-2 py-3">
        {contacts.map((c) => {
          const active = c.id === activeId;
          return (
            <button
              key={c.id}
              onClick={() => onSelect(c.id)}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-2xl mb-1 text-left transition-all duration-200 group ${
                active
                  ? "bg-gradient-to-r from-primary/20 to-primary/5 ring-1 ring-primary/30"
                  : "hover:bg-secondary/60"
              }`}
            >
              <div className="relative shrink-0">
                <div
                  className="w-11 h-11 rounded-full grid place-items-center text-sm font-semibold text-white shadow-soft"
                  style={{ background: c.color }}
                >
                  {c.initials}
                </div>
                <span
                  className={`absolute bottom-0 right-0 w-3 h-3 rounded-full ring-2 ring-card ${statusColor[c.status]}`}
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-sm truncate">{c.name}</span>
                  <span className="text-[10px] text-muted-foreground shrink-0">{c.time}</span>
                </div>
                <div className="flex items-center justify-between gap-2 mt-0.5">
                  <p className="text-xs text-muted-foreground truncate">{c.lastMessage}</p>
                  {c.unread ? (
                    <span className="text-[10px] font-semibold bg-primary text-primary-foreground rounded-full px-2 py-0.5 shrink-0">
                      {c.unread}
                    </span>
                  ) : null}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Footer / current user */}
      <div className="p-4 border-t border-border/40 flex items-center gap-3">
        <div className="relative">
          <div className="w-10 h-10 rounded-full bg-gradient-primary grid place-items-center text-sm font-semibold text-primary-foreground">
            ME
          </div>
          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-success ring-2 ring-card" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">You</p>
          <p className="text-[11px] text-muted-foreground">Available</p>
        </div>
      </div>
    </aside>
  );
};
