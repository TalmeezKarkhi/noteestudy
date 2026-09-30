import { useState, useEffect } from "react";
import { ChevronLeft, BookOpen, Plus, FileText, Trash2 } from "lucide-react";
import { useSubjects, useLessons, useNotes, useNoteCounts } from "@/hooks/useData";
import { SubjectCard } from "@/components/SubjectCard";
import { LessonCard } from "@/components/LessonCard";
import { NoteCard } from "@/components/NoteCard";
import { EmptyState } from "@/components/EmptyState";
import { LoadingState } from "@/components/LoadingState";
import { Modal } from "@/components/Modal";
import { supabase } from "@/lib/supabase";
import { toast } from "@/components/Toast";
import { SUBJECT_COLORS } from "@/types";
import type { NoteWithRelations } from "@/types";

interface SubjectsPageProps {
  onNoteClick: (note: NoteWithRelations) => void;
  onBack?: () => void;
}

export function SubjectsPage({ onNoteClick, onBack }: SubjectsPageProps) {
  const { subjects, loading, createSubject, deleteSubject } = useSubjects();
  const { counts, fetchCounts } = useNoteCounts();
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [showAddSubject, setShowAddSubject] = useState(false);
  const [newSubjectName, setNewSubjectName] = useState("");
  const [showAddLesson, setShowAddLesson] = useState(false);
  const [newLessonName, setNewLessonName] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState<{ type: "subject" | "lesson"; id: string; name: string } | null>(null);

  const selectedSubject = subjects.find((s) => s.id === selectedSubjectId);
  const { lessons, loading: lessonsLoading, createLesson, fetch: fetchLessons } = useLessons(selectedSubjectId);
  const { notes, loading: notesLoading, fetchNotesBySubject, fetchNotesByLesson, toggleFavourite } = useNotes();

  useEffect(() => {
    if (subjects.length > 0) {
      fetchCounts(subjects.map((s) => s.id));
    }
  }, [subjects, fetchCounts]);

  useEffect(() => {
    if (selectedSubjectId) {
      fetchNotesBySubject(selectedSubjectId);
    }
  }, [selectedSubjectId, fetchNotesBySubject]);

  useEffect(() => {
    if (selectedLessonId) {
      fetchNotesByLesson(selectedLessonId);
    }
  }, [selectedLessonId, fetchNotesByLesson]);

  const handleCreateSubject = async () => {
    if (!newSubjectName.trim()) return;
    const color = SUBJECT_COLORS[subjects.length % SUBJECT_COLORS.length];
    const subject = await createSubject(newSubjectName.trim(), color);
    if (subject) {
      setNewSubjectName("");
      setShowAddSubject(false);
      toast("Subject created!", "success");
    }
  };

  const handleCreateLesson = async () => {
    if (!newLessonName.trim() || !selectedSubjectId) return;
    const lesson = await createLesson(newLessonName.trim());
    if (lesson) {
      setNewLessonName("");
      setShowAddLesson(false);
      toast("Lesson created!", "success");
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    if (deleteConfirm.type === "subject") {
      await deleteSubject(deleteConfirm.id);
      setSelectedSubjectId(null);
      toast("Subject deleted.", "info");
    } else {
      await supabase.from("lessons").delete().eq("id", deleteConfirm.id);
      await fetchLessons();
      setSelectedLessonId(null);
      toast("Lesson deleted.", "info");
    }
    setDeleteConfirm(null);
  };

  // Lesson view
  if (selectedLessonId) {
    const selectedLesson = lessons.find((l) => l.id === selectedLessonId);
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 pb-24 animate-fade-in">
        <button
          onClick={() => setSelectedLessonId(null)}
          className="flex items-center gap-1 text-charcoal-muted font-body text-sm hover:text-charcoal transition-colors mb-4"
        >
          <ChevronLeft className="w-5 h-5" /> {selectedSubject?.name}
        </button>

        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-heading font-600 text-2xl text-charcoal">{selectedLesson?.name}</h1>
            <p className="text-sm text-charcoal-muted font-body">{notes.length} {notes.length === 1 ? "note" : "notes"}</p>
          </div>
        </div>

        {notesLoading ? (
          <LoadingState message="Loading notes..." />
        ) : notes.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No notes in this lesson yet."
            description="Upload a study image and assign it to this lesson to get started."
          />
        ) : (
          <div className="columns-1 sm:columns-2 gap-3 space-y-3">
            {notes.map((note, i) => (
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
      </div>
    );
  }

  // Subject detail view
  if (selectedSubjectId && selectedSubject) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 pb-24 animate-fade-in">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => setSelectedSubjectId(null)}
            className="flex items-center gap-1 text-charcoal-muted font-body text-sm hover:text-charcoal transition-colors"
          >
            <ChevronLeft className="w-5 h-5" /> Subjects
          </button>
          <button
            onClick={() => setDeleteConfirm({ type: "subject", id: selectedSubject.id, name: selectedSubject.name })}
            className="p-2 rounded-lg text-charcoal-muted hover:text-red-500 hover:bg-red-50 transition-colors"
            aria-label="Delete subject"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-heading font-600 text-2xl text-charcoal">{selectedSubject.name}</h1>
            <p className="text-sm text-charcoal-muted font-body">
              {counts[selectedSubject.id]?.notes ?? 0} notes · {lessons.length} {lessons.length === 1 ? "lesson" : "lessons"}
            </p>
          </div>
          <button
            onClick={() => setShowAddLesson(true)}
            className="flex items-center gap-1 px-3 py-2 rounded-xl bg-purple-lighter text-purple font-body font-500 text-sm hover:bg-purple-light/30 transition-colors"
          >
            <Plus className="w-4 h-4" /> Lesson
          </button>
        </div>

        {lessonsLoading ? (
          <LoadingState message="Loading lessons..." />
        ) : lessons.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No lessons yet."
            description="Create a lesson to organize your notes within this subject."
            actionLabel="Add Lesson"
            onAction={() => setShowAddLesson(true)}
          />
        ) : (
          <div className="space-y-2.5">
            {lessons.map((lesson) => {
              const lessonNotes = notes.filter((n) => n.lesson_id === lesson.id);
              return (
                <LessonCard
                  key={lesson.id}
                  lesson={lesson}
                  noteCount={lessonNotes.length}
                  onClick={() => setSelectedLessonId(lesson.id)}
                />
              );
            })}
          </div>
        )}

        {/* Add Lesson Modal */}
        <Modal isOpen={showAddLesson} onClose={() => setShowAddLesson(false)} title="Add Lesson">
          <div className="py-2">
            <label className="block text-sm font-body font-500 text-charcoal mb-2">Lesson name</label>
            <input
              type="text"
              value={newLessonName}
              onChange={(e) => setNewLessonName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreateLesson()}
              placeholder="e.g. Algebra, Photosynthesis..."
              className="w-full px-4 py-3 rounded-xl bg-white border border-charcoal/10 text-charcoal placeholder:text-charcoal-muted/50 font-body text-sm focus:outline-none focus:border-purple focus:ring-2 focus:ring-purple/10 transition-all mb-4"
              autoFocus
            />
            <button
              onClick={handleCreateLesson}
              disabled={!newLessonName.trim()}
              className="w-full py-3 bg-purple text-white rounded-xl font-body font-500 text-sm hover:bg-purple-dark transition-colors disabled:opacity-50"
            >
              Create Lesson
            </button>
          </div>
        </Modal>

        {/* Delete confirmation */}
        <Modal isOpen={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete?" showClose={false}>
          <div className="py-2">
            <p className="text-sm text-charcoal-muted font-body mb-6">
              {deleteConfirm?.type === "subject"
                ? `Deleting "${deleteConfirm?.name}" will also delete all its lessons and notes. This cannot be undone.`
                : `Deleting "${deleteConfirm?.name}" will also delete its notes. This cannot be undone.`}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 py-2.5 bg-white border border-charcoal/10 text-charcoal rounded-xl font-body font-500 text-sm hover:border-charcoal/20 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 py-2.5 bg-red-500 text-white rounded-xl font-body font-500 text-sm hover:bg-red-600 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </Modal>
      </div>
    );
  }

  // Subjects list view
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 pb-24 animate-fade-in">
      {onBack && (
        <button
          onClick={onBack}
          className="flex items-center gap-1 text-charcoal-muted font-body text-sm hover:text-charcoal transition-colors mb-4 sm:hidden"
        >
          <ChevronLeft className="w-5 h-5" /> Back
        </button>
      )}

      <div className="flex items-center justify-between mb-6">
        <h1 className="font-heading font-600 text-2xl text-charcoal">Subjects</h1>
        <button
          onClick={() => setShowAddSubject(true)}
          className="flex items-center gap-1 px-3 py-2 rounded-xl bg-purple text-white font-body font-500 text-sm hover:bg-purple-dark transition-colors shadow-purple"
        >
          <Plus className="w-4 h-4" /> Add
        </button>
      </div>

      {loading ? (
        <LoadingState message="Loading subjects..." />
      ) : subjects.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="Your study space is empty."
          description="Add your first subject to organize your notes."
          actionLabel="Add Subject"
          onAction={() => setShowAddSubject(true)}
        />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {subjects.map((subject) => (
            <SubjectCard
              key={subject.id}
              subject={subject}
              noteCount={counts[subject.id]?.notes ?? 0}
              lessonCount={counts[subject.id]?.lessons ?? 0}
              onClick={() => setSelectedSubjectId(subject.id)}
            />
          ))}
        </div>
      )}

      {/* Add Subject Modal */}
      <Modal isOpen={showAddSubject} onClose={() => setShowAddSubject(false)} title="Add Subject">
        <div className="py-2">
          <label className="block text-sm font-body font-500 text-charcoal mb-2">Subject name</label>
          <input
            type="text"
            value={newSubjectName}
            onChange={(e) => setNewSubjectName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleCreateSubject()}
            placeholder="e.g. Mathematics, Physics..."
            className="w-full px-4 py-3 rounded-xl bg-white border border-charcoal/10 text-charcoal placeholder:text-charcoal-muted/50 font-body text-sm focus:outline-none focus:border-purple focus:ring-2 focus:ring-purple/10 transition-all mb-4"
            autoFocus
          />
          <button
            onClick={handleCreateSubject}
            disabled={!newSubjectName.trim()}
            className="w-full py-3 bg-purple text-white rounded-xl font-body font-500 text-sm hover:bg-purple-dark transition-colors disabled:opacity-50"
          >
            Create Subject
          </button>
        </div>
      </Modal>
    </div>
  );
}
