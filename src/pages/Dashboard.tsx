import { useState, useEffect } from "react";
import { BookOpen, Heart, Clock, ChevronRight, Sparkles } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useSubjects, useNotes, useNoteCounts } from "@/hooks/useData";
import { SubjectCard } from "@/components/SubjectCard";
import { NoteCard } from "@/components/NoteCard";
import { EmptyState } from "@/components/EmptyState";
import { LoadingState } from "@/components/LoadingState";
import { getGreeting } from "@/lib/utils";
import type { NoteWithRelations } from "@/types";

interface DashboardProps {
  onNavigate: (page: "subjects" | "favourites" | "profile") => void;
  onSubjectClick: (subjectId: string) => void;
  onNoteClick: (note: NoteWithRelations) => void;
  onAddSubject: () => void;
}

export function Dashboard({ onNavigate, onSubjectClick, onNoteClick, onAddSubject }: DashboardProps) {
  const { profile } = useAuth();
  const { subjects, loading: subjectsLoading } = useSubjects();
  const { notes, fetchNotes, fetchFavouriteNotes, toggleFavourite } = useNotes();
  const { counts, fetchCounts } = useNoteCounts();
  const [favouriteNotes, setFavouriteNotes] = useState<NoteWithRelations[]>([]);

  useEffect(() => {
    fetchNotes();
    fetchFavouriteNotes();
  }, [fetchNotes, fetchFavouriteNotes]);

  useEffect(() => {
    if (subjects.length > 0) {
      fetchCounts(subjects.map((s) => s.id));
    }
  }, [subjects, fetchCounts]);

  useEffect(() => {
    const favs = notes.filter((n) => n.is_favourite);
    setFavouriteNotes(favs);
  }, [notes]);

  const recentNotes = notes.slice(0, 4);
  const topFavourites = favouriteNotes.slice(0, 2);

  if (subjectsLoading) {
    return <LoadingState message="Loading your study space..." />;
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 pb-24 animate-fade-in">
      {/* Welcome */}
      <div className="mb-8">
        <h1 className="font-heading font-600 text-2xl sm:text-3xl text-charcoal">
          {getGreeting()}, {profile?.name?.split(" ")[0] || "Student"} <span className="inline-block animate-bounce-soft">👋</span>
        </h1>
        <p className="text-charcoal-muted text-sm font-body mt-1">Ready to study?</p>
      </div>

      {/* Subjects */}
      <section className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-heading font-600 text-lg text-charcoal flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-purple" /> Subjects
          </h2>
          {subjects.length > 0 && (
            <button
              onClick={() => onNavigate("subjects")}
              className="text-sm text-purple font-body font-500 hover:text-purple-dark transition-colors flex items-center gap-0.5"
            >
              View all <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {subjects.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="Your study space is empty."
            description="Add your first subject to organize your notes and get started."
            actionLabel="Add Subject"
            onAction={onAddSubject}
          />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {subjects.slice(0, 6).map((subject) => (
              <SubjectCard
                key={subject.id}
                subject={subject}
                noteCount={counts[subject.id]?.notes ?? 0}
                lessonCount={counts[subject.id]?.lessons ?? 0}
                onClick={() => onSubjectClick(subject.id)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Favourites */}
      {topFavourites.length > 0 && (
        <section className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading font-600 text-lg text-charcoal flex items-center gap-2">
              <Heart className="w-5 h-5 text-purple" /> Favourites
            </h2>
            <button
              onClick={() => onNavigate("favourites")}
              className="text-sm text-purple font-body font-500 hover:text-purple-dark transition-colors flex items-center gap-0.5"
            >
              View all <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="columns-1 sm:columns-2 gap-3 space-y-3">
            {topFavourites.map((note, i) => (
              <div key={note.id} className="break-inside-avoid">
                <NoteCard
                  note={note}
                  index={i}
                  onClick={() => onNoteClick(note)}
                  onToggleFavourite={() => toggleFavourite(note.id)}
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Recent Notes */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-heading font-600 text-lg text-charcoal flex items-center gap-2">
            <Clock className="w-5 h-5 text-purple" /> Recent Notes
          </h2>
        </div>

        {recentNotes.length === 0 ? (
          <div className="paper-margin text-center py-8">
            <Sparkles className="w-8 h-8 text-purple-light mx-auto mb-3" />
            <h3 className="font-heading font-600 text-base text-charcoal mb-1">No study notes yet.</h3>
            <p className="text-sm text-charcoal-muted font-body">
              Upload your first page and let Notee turn it into a revision note.
            </p>
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 gap-3 space-y-3">
            {recentNotes.map((note, i) => (
              <div key={note.id} className="break-inside-avoid">
                <NoteCard
                  note={note}
                  index={i}
                  onClick={() => onNoteClick(note)}
                  onToggleFavourite={() => toggleFavourite(note.id)}
                />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
