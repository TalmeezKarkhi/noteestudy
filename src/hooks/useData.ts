import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import type { Subject, Lesson, Note, Favourite, NoteWithRelations } from "@/types";

export function useSubjects() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("subjects")
      .select("*")
      .order("name");
    if (!error && data) setSubjects(data as Subject[]);
    setLoading(false);
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const createSubject = useCallback(async (name: string, color?: string): Promise<Subject | null> => {
    const { data, error } = await supabase
      .from("subjects")
      .insert({ name, color })
      .select()
      .single();
    if (error) return null;
    await fetch();
    return data as Subject;
  }, [fetch]);

  const deleteSubject = useCallback(async (id: string) => {
    await supabase.from("subjects").delete().eq("id", id);
    await fetch();
  }, [fetch]);

  return { subjects, loading, fetch, createSubject, deleteSubject };
}

export function useLessons(subjectId: string | null) {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    if (!subjectId) {
      setLessons([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from("lessons")
      .select("*")
      .eq("subject_id", subjectId)
      .order("name");
    if (!error && data) setLessons(data as Lesson[]);
    setLoading(false);
  }, [subjectId]);

  useEffect(() => { fetch(); }, [fetch]);

  const createLesson = useCallback(async (name: string): Promise<Lesson | null> => {
    if (!subjectId) return null;
    const { data, error } = await supabase
      .from("lessons")
      .insert({ name, subject_id: subjectId })
      .select()
      .single();
    if (error) return null;
    await fetch();
    return data as Lesson;
  }, [subjectId, fetch]);

  return { lessons, loading, fetch, createLesson };
}

export function useNotes() {
  const [notes, setNotes] = useState<NoteWithRelations[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotes = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("notes")
      .select(`
        *,
        subjects:subject_id (id, name, color),
        lessons:lesson_id (id, name)
      `)
      .order("created_at", { ascending: false });
    if (!error && data) setNotes(data as NoteWithRelations[]);
    setLoading(false);
  }, []);

  useEffect(() => { fetchNotes(); }, [fetchNotes]);

  const fetchFavouriteNotes = useCallback(async () => {
    setLoading(true);
    const { data: favs, error: favError } = await supabase
      .from("favourites")
      .select("note_id");
    if (favError) { setLoading(false); return; }
    const noteIds = (favs as Favourite[]).map((f) => f.note_id);
    if (noteIds.length === 0) {
      setNotes([]);
      setLoading(false);
      return;
    }
    const { data, error } = await supabase
      .from("notes")
      .select(`
        *,
        subjects:subject_id (id, name, color),
        lessons:lesson_id (id, name)
      `)
      .in("id", noteIds)
      .order("created_at", { ascending: false });
    if (!error && data) {
      const notesWithFav = (data as NoteWithRelations[]).map((n) => ({ ...n, is_favourite: true }));
      setNotes(notesWithFav);
    }
    setLoading(false);
  }, []);

  const fetchNotesBySubject = useCallback(async (subjectId: string) => {
    setLoading(true);
    const { data, error } = await supabase
      .from("notes")
      .select(`
        *,
        subjects:subject_id (id, name, color),
        lessons:lesson_id (id, name)
      `)
      .eq("subject_id", subjectId)
      .order("created_at", { ascending: false });
    if (!error && data) setNotes(data as NoteWithRelations[]);
    setLoading(false);
  }, []);

  const fetchNotesByLesson = useCallback(async (lessonId: string) => {
    setLoading(true);
    const { data, error } = await supabase
      .from("notes")
      .select(`
        *,
        subjects:subject_id (id, name, color),
        lessons:lesson_id (id, name)
      `)
      .eq("lesson_id", lessonId)
      .order("created_at", { ascending: false });
    if (!error && data) setNotes(data as NoteWithRelations[]);
    setLoading(false);
  }, []);

  const toggleFavourite = useCallback(async (noteId: string) => {
    const { data: existing } = await supabase
      .from("favourites")
      .select("id")
      .eq("note_id", noteId)
      .maybeSingle();

    if (existing) {
      await supabase.from("favourites").delete().eq("note_id", noteId);
    } else {
      await supabase.from("favourites").insert({ note_id: noteId });
    }

    setNotes((prev) =>
      prev.map((n) =>
        n.id === noteId ? { ...n, is_favourite: !n.is_favourite } : n
      )
    );
  }, []);

  const deleteNote = useCallback(async (noteId: string) => {
    const note = notes.find((n) => n.id === noteId);
    if (note?.source_image_url) {
      await supabase.storage.from("note-images").remove([note.source_image_url]);
    }
    await supabase.from("notes").delete().eq("id", noteId);
    setNotes((prev) => prev.filter((n) => n.id !== noteId));
  }, [notes]);

  const updateNote = useCallback(async (noteId: string, updates: Partial<Note>) => {
    const { error } = await supabase.from("notes").update(updates).eq("id", noteId);
    if (!error) {
      setNotes((prev) =>
        prev.map((n) => (n.id === noteId ? { ...n, ...updates } : n))
      );
    }
  }, []);

  return {
    notes,
    loading,
    fetchNotes,
    fetchFavouriteNotes,
    fetchNotesBySubject,
    fetchNotesByLesson,
    toggleFavourite,
    deleteNote,
    updateNote,
  };
}

export function useNoteCounts() {
  const [counts, setCounts] = useState<Record<string, { notes: number; lessons: number }>>({});

  const fetchCounts = useCallback(async (subjectIds: string[]) => {
    if (subjectIds.length === 0) return;

    const { data: lessonData } = await supabase
      .from("lessons")
      .select("subject_id")
      .in("subject_id", subjectIds);

    const { data: noteData } = await supabase
      .from("notes")
      .select("subject_id")
      .in("subject_id", subjectIds);

    const result: Record<string, { notes: number; lessons: number }> = {};
    for (const sid of subjectIds) {
      result[sid] = {
        notes: noteData?.filter((n: { subject_id: string }) => n.subject_id === sid).length ?? 0,
        lessons: lessonData?.filter((l: { subject_id: string }) => l.subject_id === sid).length ?? 0,
      };
    }
    setCounts(result);
  }, []);

  return { counts, fetchCounts };
}
