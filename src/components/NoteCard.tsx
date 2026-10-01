import { Heart, Image as ImageIcon, FolderOpen } from "lucide-react";
import type { NoteWithRelations } from "@/types";
import { formatRelative, getSummaryPreview } from "@/lib/utils";

interface NoteCardProps {
  note: NoteWithRelations;
  onClick: () => void;
  onToggleFavourite?: () => void;
  index?: number;
}

const ROTATIONS = [
  "-rotate-1.5",
  "rotate-1",
  "-rotate-0.5",
  "rotate-1.5",
  "-rotate-1",
  "rotate-0.5",
];

const ACCENT_BORDERS = [
  "border-l-4 border-l-purple/30",
  "border-r-4 border-r-purple/30",
  "border-l-4 border-l-purple/20",
  "border-r-4 border-r-purple/20",
];

const PADDINGS = [
  "pt-3 pb-4 px-4",
  "pt-5 pb-3 px-3",
  "pt-4 pb-5 px-5",
  "pt-3 pb-4 px-4",
];

export function NoteCard({ note, onClick, onToggleFavourite, index = 0 }: NoteCardProps) {
  const rotation = ROTATIONS[index % ROTATIONS.length];
  const accent = ACCENT_BORDERS[index % ACCENT_BORDERS.length];
  const padding = PADDINGS[index % PADDINGS.length];

  return (
    <div
      onClick={onClick}
      className={`paper-margin cursor-pointer group hover:rotation-0 hover:scale-[1.02] transition-all duration-300 ${rotation} ${accent} ${padding}`}
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-purple-lighter flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
            <ImageIcon className="w-3.5 h-3.5 text-purple" />
          </div>
          <h3 className="font-body font-500 text-sm text-charcoal truncate">{note.title}</h3>
        </div>
        {onToggleFavourite && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavourite();
            }}
            className="flex-shrink-0 p-1 -mr-1 text-charcoal-muted hover:text-purple transition-colors"
            aria-label={note.is_favourite ? "Unfavourite" : "Favourite"}
          >
            <Heart
              className={`w-4 h-4 ${note.is_favourite ? "fill-purple text-purple" : ""}`}
            />
          </button>
        )}
      </div>
      <p className="text-xs text-charcoal-muted font-body line-clamp-2 mb-2">
        {getSummaryPreview(note.summary_content)}
      </p>
      <div className="flex items-center gap-1.5 text-xs text-charcoal-muted font-body flex-wrap">
        {note.subjects ? (
          <span className="truncate">{note.subjects.name}</span>
        ) : (
          <span className="inline-flex items-center gap-0.5 text-purple/70 italic">
            <FolderOpen className="w-3 h-3" /> Unorganized
          </span>
        )}
        {note.lessons && (
          <>
            <span>·</span>
            <span className="truncate">{note.lessons.name}</span>
          </>
        )}
        <span>·</span>
        <span className="flex-shrink-0">{formatRelative(note.created_at)}</span>
      </div>
    </div>
  );
}

// ─── Pinned note card for the playful scattered pinboard layout ───

const PIN_ROTATIONS = [
  "-rotate-2",
  "rotate-1.5",
  "-rotate-1",
  "rotate-2",
  "-rotate-0.5",
  "rotate-1",
  "-rotate-1.5",
  "rotate-0.5",
];

const PIN_WIDTHS = [
  "w-44",
  "w-52",
  "w-48",
  "w-40",
  "w-56",
  "w-44",
  "w-48",
  "w-52",
];

const PIN_COLORS = [
  "#7c3aed",
  "#0EA5E9",
  "#14B8A6",
  "#F59E0B",
  "#EC4899",
  "#EF4444",
  "#6366F1",
  "#84CC16",
];

export function PinnedNoteCard({
  note,
  index,
  onClick,
  onToggleFavourite,
}: {
  note: NoteWithRelations;
  index: number;
  onClick: () => void;
  onToggleFavourite?: () => void;
}) {
  const rotation = PIN_ROTATIONS[index % PIN_ROTATIONS.length];
  const width = PIN_WIDTHS[index % PIN_WIDTHS.length];
  const pinColor = PIN_COLORS[index % PIN_COLORS.length];

  return (
    <div
      onClick={onClick}
      className={`${width} cursor-pointer group transition-all duration-300 hover:rotate-0 hover:scale-105 hover:z-10`}
      style={{ transform: `${rotation.includes("-") ? "-" : ""}rotate(${parseFloat(rotation.replace(/[^0-9.]/g, "")) * (rotation.includes("-") ? -1 : 1)}deg)` }}
    >
      {/* Pin */}
      <div className="flex justify-center -mb-2 relative z-20">
        <div
          className="w-4 h-4 rounded-full shadow-md border-2 border-white/80"
          style={{ backgroundColor: pinColor }}
        >
          <div className="w-1.5 h-1.5 rounded-full bg-white/40 mx-auto mt-0.5" />
        </div>
      </div>

      {/* Card body */}
      <div
        className="rounded-lg bg-white border border-charcoal/10 shadow-soft p-3 pt-4 relative overflow-hidden transition-shadow group-hover:shadow-soft-lg"
        style={{ borderLeft: `3px solid ${pinColor}40` }}
      >
        <div className="flex items-start justify-between mb-1.5 gap-1">
          <h3 className="font-heading font-600 text-sm text-charcoal leading-tight line-clamp-2 flex-1">
            {note.title}
          </h3>
          {onToggleFavourite && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavourite();
              }}
              className="flex-shrink-0 p-0.5 text-charcoal-muted hover:text-purple transition-colors"
              aria-label={note.is_favourite ? "Unfavourite" : "Favourite"}
            >
              <Heart
                className={`w-3.5 h-3.5 ${note.is_favourite ? "fill-purple text-purple" : ""}`}
              />
            </button>
          )}
        </div>

        <p className="text-xs text-charcoal-muted font-body line-clamp-3 mb-2 leading-relaxed">
          {getSummaryPreview(note.summary_content)}
        </p>

        <div className="flex items-center gap-1 text-xs text-charcoal-muted font-body flex-wrap">
          {note.subjects ? (
            <span
              className="px-1.5 py-0.5 rounded-full text-xs font-500"
              style={{ backgroundColor: `${pinColor}15`, color: pinColor }}
            >
              {note.subjects.name}
            </span>
          ) : (
            <span className="inline-flex items-center gap-0.5 text-purple/70 italic text-xs">
              <FolderOpen className="w-3 h-3" /> Unorganized
            </span>
          )}
          <span className="flex-shrink-0">{formatRelative(note.created_at)}</span>
        </div>
      </div>
    </div>
  );
}
