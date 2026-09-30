import { useState, useEffect } from "react";
import { Heart } from "lucide-react";
import { useNotes } from "@/hooks/useData";
import { NoteCard } from "@/components/NoteCard";
import { EmptyState } from "@/components/EmptyState";
import { LoadingState } from "@/components/LoadingState";
import type { NoteWithRelations } from "@/types";

interface FavouritesPageProps {
  onNoteClick: (note: NoteWithRelations) => void;
}

export function FavouritesPage({ onNoteClick }: FavouritesPageProps) {
  const { notes, loading, fetchFavouriteNotes, toggleFavourite } = useNotes();
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetchFavouriteNotes().finally(() => setLoaded(true));
  }, [fetchFavouriteNotes]);

  if (loading && !loaded) {
    return <LoadingState message="Loading favourites..." />;
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 pb-24 animate-fade-in">
      <div className="mb-6">
        <h1 className="font-heading font-600 text-2xl text-charcoal flex items-center gap-2">
          <Heart className="w-6 h-6 text-purple" /> Favourites
        </h1>
        <p className="text-sm text-charcoal-muted font-body mt-1">
          {notes.length} {notes.length === 1 ? "saved note" : "saved notes"}
        </p>
      </div>

      {notes.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Nothing saved yet."
          description="Favourite important notes so you can find them quickly."
        />
      ) : (
        <div className="columns-1 sm:columns-2 gap-3 space-y-3">
          {notes.map((note, i) => (
            <div key={note.id} className="break-inside-avoid">
              <NoteCard
                note={note}
                index={i}
                onClick={() => onNoteClick(note)}
                onToggleFavourite={() => {
                  toggleFavourite(note.id);
                  fetchFavouriteNotes();
                }}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
