import { Menu, Search } from "lucide-react";
import { Logo } from "@/components/Logo";
import { ProfileAvatar } from "@/components/ProfileAvatar";
import { useAuth } from "@/context/AuthContext";

interface HeaderProps {
  onOpenMenu: () => void;
  onOpenSearch: () => void;
  onLogoClick: () => void;
}

export function Header({ onOpenMenu, onOpenSearch, onLogoClick }: HeaderProps) {
  const { profile } = useAuth();

  return (
    <header className="sticky top-0 z-30 bg-ivory/90 backdrop-blur-md border-b border-charcoal/5 safe-top">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-14 gap-4">
          {/* Logo — always full, all screen sizes */}
          <button onClick={onLogoClick} className="flex items-center gap-2 flex-shrink-0" aria-label="Notee home">
            <Logo variant="full" symbolClassName="w-7 h-7" textClassName="text-lg" />
          </button>

          {/* Search — visible on all screen sizes */}
          <div className="flex-1 max-w-md mx-auto">
            <button
              onClick={onOpenSearch}
              className="w-full flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-charcoal/10 text-charcoal-muted font-body text-sm hover:border-purple/20 transition-colors"
            >
              <Search className="w-4 h-4 flex-shrink-0" />
              <span className="truncate hidden sm:inline">Search notes, subjects...</span>
              <span className="truncate sm:hidden">Search...</span>
            </button>
          </div>

          {/* Right: Profile + Menu */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <button onClick={onOpenMenu} className="rounded-full" aria-label="Open menu">
              <ProfileAvatar name={profile?.name || ""} avatarUrl={profile?.avatar_url} size="sm" />
            </button>
            <button
              onClick={onOpenMenu}
              className="hidden sm:flex p-2 rounded-lg hover:bg-charcoal/5 transition-colors text-charcoal"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
