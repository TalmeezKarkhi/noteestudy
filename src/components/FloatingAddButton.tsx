import { Plus } from "lucide-react";

interface FloatingAddButtonProps {
  onClick: () => void;
}

export function FloatingAddButton({ onClick }: FloatingAddButtonProps) {
  return (
    <button
      onClick={onClick}
      className="sm:hidden fixed bottom-20 right-4 z-30 w-14 h-14 bg-purple text-white rounded-full flex items-center justify-center shadow-purple-lg hover:bg-purple-dark transition-all active:scale-90 animate-bounce-soft"
      aria-label="Add study note"
    >
      <Plus className="w-6 h-6" />
    </button>
  );
}
