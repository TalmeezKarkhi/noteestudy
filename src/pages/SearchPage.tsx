import { useState, useEffect, useMemo } from "react";
import { Search as SearchIcon, BookOpen, FileText, FileImage } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { SearchBar } from "@/components/SearchBar";
import { LoadingState } from "@/components/LoadingState";
import { EmptyState } from "@/components/EmptyState";
import { searchSummary, formatRelative, getSummaryPreview } from "@/lib/utils";
import type { Subject, Lesson, NoteWithRelations } from "@/types";

interface SearchPageProps {
  onBack: () => void;
  onNoteClick: (note: NoteWithRelations) => void;
  onSubjectClick: (subjectId: string) => void;
}

interface SearchResult {
  notes: NoteWithRelations[];
  lessons: Lesson[];
  subjects: Subject[];
}

export function SearchPage({ onBack, onNoteClick, onSubjectClick }: SearchPageProps) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResult>({ notes: [], lessons: [], subjects: [] });
  const [allNotes, setAllNotes] = useState<NoteWithRelations[]>([]);
  const [allLessons, setAllLessons] = useState<Lesson[]>([]);
  const [allSubjects, setAllSubjects] = useState<Subject[]>([]);

  useEffect(() => {
    (async () => {
      const [{ data: notes }, { data: lessons }, { data: subjects }] = await Promise.all([
        supabase.from("notes").select(`*, subjects:subject_id (id, name, color), lessons:lesson_id (id, name)`).order("created_at", { ascending: false }),
        supabase.from("lessons").select("*").order("name"),
        supabase.from("subjects").select("*").order("name"),
      ]);
      setAllNotes((notes as NoteWithRelations[]) || []);
      setAllLessons((lessons as Lesson[]) || []);
      setAllSubjects((subjects as Subject[]) || []);
    })();
  }, []);

  const filtered = useMemo(() => {
    if (!query.trim()) return { notes: [], lessons: [], subjects: [] };
    const q = query.toLowerCase();

    const matchedNotes = allNotes.filter((n) => {
      if (n.title?.toLowerCase().includes(q)) return true;
      if (n.subjects?.name?.toLowerCase().includes(q)) return true;
      if (n.lessons?.name?.toLowerCase().includes(q)) return true;
      return searchSummary(n.summary_content, q);
    });

    const matchedLessons = allLessons.filter((l) => l.name.toLowerCase().includes(q));
    const matchedSubjects = allSubjects.filter((s) => s.name.toLowerCase().includes(q));

    return { notes: matchedNotes, lessons: matchedLessons, subjects: matchedSubjects };
  }, [query, allNotes, allLessons, allSubjects]);

  useEffect(() => {
    if (query.trim()) {
      setLoading(true);
      const timer = setTimeout(() => {
        setResults(filtered);
        setLoading(false);
      }, 200);
      return () => clearTimeout(timer);
    } else {
      setResults({ notes: [], lessons: [], subjects: [] });
    }
  }, [query, filtered]);

  const hasResults = results.notes.length > 0 || results.lessons.length > 0 || results.subjects.length > 0;

  return (
    <div className="min-h-screen bg-ivory safe-top">
      <div className="sticky top-0 z-30 bg-ivory/90 backdrop-blur-md border-b border-charcoal/5 px-4 py-3">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <button onClick={onBack} className="text-charcoal-muted hover:text-charcoal transition-colors flex-shrink-0" aria-label="Back">
            <SearchIcon className="w-5 h-5 rotate-90" />
          </button>
          <div className="flex-1">
            <SearchBar value={query} onChange={setQuery} onClear={() => setQuery("")} placeholder="Search notes, subjects, lessons..." autoFocus />
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-4 pb-24">
        {loading && <LoadingState message="Searching..." />}

        {!loading && query.trim() && !hasResults && (
          <EmptyState icon={SearchIcon} title="No results found." description={`Nothing matched "${query}". Try a different search term.`} />
        )}

        {!loading && !query.trim() && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-full bg-purple-lighter flex items-center justify-center mb-4">
              <SearchIcon className="w-8 h-8 text-purple-light" />
            </div>
            <h3 className="font-heading font-600 text-lg text-charcoal mb-1">Search your notes</h3>
            <p className="text-sm text-charcoal-muted font-body max-w-xs">Find notes by title, subject, lesson, or content.</p>
          </div>
        )}

        {!loading && hasResults && (
          <div className="space-y-6 animate-fade-in">
            {results.subjects.length > 0 && (
              <section>
                <h2 className="font-heading font-600 text-sm text-charcoal-muted uppercase tracking-wide mb-3 flex items-center gap-2">
                  <BookOpen className="w-4 h-4" /> Subjects
                </h2>
                <div className="space-y-2">
                  {results.subjects.map((subject) => (
                    <button key={subject.id} onClick={() => onSubjectClick(subject.id)} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-white border border-charcoal/5 hover:border-purple/20 transition-all text-left">
                      <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${subject.color || "#7c3aed"}15` }}>
                        <BookOpen className="w-4 h-4" style={{ color: subject.color || "#7c3aed" }} />
                      </div>
                      <span className="font-body font-500 text-sm text-charcoal">{subject.name}</span>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {results.lessons.length > 0 && (
              <section>
                <h2 className="font-heading font-600 text-sm text-charcoal-muted uppercase tracking-wide mb-3 flex items-center gap-2">
                  <FileText className="w-4 h-4" /> Lessons
                </h2>
                <div className="space-y-2">
                  {results.lessons.map((lesson) => (
                    <div key={lesson.id} className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white border border-charcoal/5">
                      <div className="w-9 h-9 rounded-lg bg-purple-lighter flex items-center justify-center">
                        <FileText className="w-4 h-4 text-purple" />
                      </div>
                      <span className="font-body font-500 text-sm text-charcoal">{lesson.name}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {results.notes.length > 0 && (
              <section>
                <h2 className="font-heading font-600 text-sm text-charcoal-muted uppercase tracking-wide mb-3 flex items-center gap-2">
                  <FileImage className="w-4 h-4" /> Notes
                </h2>
                <div className="space-y-2">
                  {results.notes.map((note) => (
                    <button key={note.id} onClick={() => onNoteClick(note)} className="w-full flex items-start gap-3 px-4 py-3 rounded-xl bg-white border border-charcoal/5 hover:border-purple/20 transition-all text-left">
                      <div className="w-9 h-9 rounded-lg bg-purple-lighter flex items-center justify-center flex-shrink-0">
                        <FileImage className="w-4 h-4 text-purple" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-body font-500 text-sm text-charcoal truncate">{note.title}</h3>
                        <p className="text-xs text-charcoal-muted font-body line-clamp-1">{getSummaryPreview(note.summary_content)}</p>
                        <p className="text-xs text-charcoal-muted font-body mt-0.5">{note.subjects?.name} · {formatRelative(note.created_at)}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
