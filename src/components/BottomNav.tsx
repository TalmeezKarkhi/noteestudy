import { Home, BookOpen, Heart, User, Plus } from "lucide-react";

export type NavPage = "home" | "subjects" | "favourites" | "profile";

interface BottomNavProps {
  active: NavPage;
  onNavigate: (page: NavPage) => void;
  onAdd: () => void;
}

export function BottomNav({ active, onNavigate, onAdd }: BottomNavProps) {
  const items: { page: NavPage; icon: typeof Home; label: string }[] = [
    { page: "home", icon: Home, label: "Home" },
    { page: "subjects", icon: BookOpen, label: "Subjects" },
    { page: "favourites", icon: Heart, label: "Saved" },
    { page: "profile", icon: User, label: "Profile" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 bg-ivory-light/95 backdrop-blur-md border-t border-charcoal/5 safe-bottom">
      <div className="max-w-5xl mx-auto px-4 flex items-center justify-around h-16 relative">
        {items.slice(0, 2).map((item) => (
          <NavItem key={item.page} {...item} active={active === item.page} onClick={() => onNavigate(item.page)} />
        ))}

        {/* Floating Add Button in center */}
        <button
          onClick={onAdd}
          className="absolute -top-5 left-1/2 -translate-x-1/2 w-12 h-12 bg-purple text-white rounded-full flex items-center justify-center shadow-purple-lg hover:bg-purple-dark transition-colors active:scale-90"
          aria-label="Add study note"
        >
          <Plus className="w-6 h-6" />
        </button>

        {items.slice(2).map((item) => (
          <NavItem key={item.page} {...item} active={active === item.page} onClick={() => onNavigate(item.page)} />
        ))}
      </div>
    </nav>
  );
}

function NavItem({
  icon: Icon,
  label,
  active,
  onClick,
}: {
  icon: typeof Home;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center gap-0.5 px-3 py-1.5 transition-colors ${
        active ? "text-purple" : "text-charcoal-muted"
      }`}
    >
      <Icon className="w-5 h-5" strokeWidth={active ? 2.5 : 2} />
      <span className="text-[10px] font-body font-500">{label}</span>
    </button>
  );
}
