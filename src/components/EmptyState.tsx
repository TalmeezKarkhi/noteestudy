import type { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon: Icon, title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6 animate-fade-in">
      <div className="w-20 h-20 rounded-full bg-purple-lighter flex items-center justify-center mb-5">
        <Icon className="w-10 h-10 text-purple-light" strokeWidth={1.5} />
      </div>
      <h3 className="font-heading font-600 text-xl text-charcoal mb-2">{title}</h3>
      <p className="text-charcoal-muted text-sm max-w-xs mb-6 font-body">{description}</p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="px-6 py-2.5 bg-purple text-white rounded-xl font-body font-500 text-sm hover:bg-purple-dark transition-colors shadow-purple active:scale-95"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
