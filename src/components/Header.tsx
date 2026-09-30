import { Menu, Search } from "lucide-react";
import { Logo } from "@/components/Logo";
import { ProfileAvatar } from "@/components/ProfileAvatar";
import { useAuth } from "@/context/AuthContext";

interface HeaderProps {
  onOpenMenu: () => void;
  onOpenSearch: () => void;
}

export function Header({ onOpenMenu, onOpenSearch }: HeaderProps) {
  const { profile } = useAuth();

  return (
    <header className="sticky top-0 z-30 bg-ivory/90 backdrop-blur-md border-b border-charcoal/5 safe-top">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-14">
          {/* Mobile: Logo + Search + Profile */}
          <div className="flex items-center gap-2 sm:hidden">
            <Logo variant="symbol" symbolClassName="w-7 h-7" />
          </div>

          {/* Desktop: Logo left */}
          <div className="hidden sm:flex items-center gap-2">
            <Logo variant="full" symbolClassName="w-7 h-7" textClassName="text-lg" />
          </div>

          {/* Desktop: Search center */}
          <div className="hidden sm:flex flex-1 max-w-md mx-6">
            <button
              onClick={onOpenSearch}
              className="w-full flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-charcoal/10 text-charcoal-muted font-body text-sm hover:border-purple/20 transition-colors"
            >
              <Search className="w-4 h-4" />
              Search notes, subjects...
            </button>
          </div>

          {/* Right: Profile + Menu */}
          <div className="flex items-center gap-2">
            <button
              onClick={onOpenSearch}
              className="sm:hidden p-2 rounded-lg hover:bg-charcoal/5 transition-colors text-charcoal"
              aria-label="Search"
            >
              <Search className="w-5 h-5" />
            </button>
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
