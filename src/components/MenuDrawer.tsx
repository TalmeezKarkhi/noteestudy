import { Home, BookOpen, Heart, User, Settings, LogOut, X } from "lucide-react";
import { Logo } from "@/components/Logo";
import { ProfileAvatar } from "@/components/ProfileAvatar";
import { useAuth } from "@/context/AuthContext";

export type NavPage = "home" | "subjects" | "favourites" | "profile" | "settings";

interface MenuDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (page: NavPage) => void;
  onSignOut: () => void;
}

export function MenuDrawer({ isOpen, onClose, onNavigate, onSignOut }: MenuDrawerProps) {
  const { profile } = useAuth();

  if (!isOpen) return null;

  const items: { page: NavPage; icon: typeof Home; label: string }[] = [
    { page: "home", icon: Home, label: "Home" },
    { page: "subjects", icon: BookOpen, label: "Subjects" },
    { page: "favourites", icon: Heart, label: "Favourites" },
    { page: "profile", icon: User, label: "Profile" },
    { page: "settings", icon: Settings, label: "Settings" },
  ];

  return (
    <div className="fixed inset-0 z-50 animate-fade-in" onClick={onClose}>
      <div className="absolute inset-0 bg-charcoal/40 backdrop-blur-sm" />
      <div
        className="absolute right-0 top-0 bottom-0 w-72 bg-ivory-light shadow-soft-lg animate-slide-in-right safe-top flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 border-b border-charcoal/5">
          <div className="flex items-center justify-between mb-4">
            <Logo variant="full" symbolClassName="w-7 h-7" textClassName="text-base" />
            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-charcoal/5 text-charcoal-muted" aria-label="Close menu">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex items-center gap-3">
            <ProfileAvatar name={profile?.name || ""} avatarUrl={profile?.avatar_url} size="md" />
            <div className="min-w-0">
              <p className="font-body font-500 text-sm text-charcoal truncate">{profile?.name || "Student"}</p>
              <p className="text-xs text-charcoal-muted font-body truncate">{profile?.email}</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {items.map((item) => (
            <button
              key={item.page}
              onClick={() => {
                onNavigate(item.page);
                onClose();
              }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-charcoal font-body font-500 text-sm hover:bg-purple-lighter hover:text-purple transition-colors"
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-3 border-t border-charcoal/5 safe-bottom">
          <button
            onClick={() => {
              onSignOut();
              onClose();
            }}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-500 font-body font-500 text-sm hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Log out
          </button>
        </div>
      </div>
    </div>
  );
}
