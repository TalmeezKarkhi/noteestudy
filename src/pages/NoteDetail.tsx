import { useState, useRef, useCallback, useEffect } from "react";
import { ChevronLeft, Heart, Download, RefreshCw, Trash2, Loader2, FileImage, FolderOpen, Check, Plus, X } from "lucide-react";
import { Modal } from "@/components/Modal";
import { SummaryCanvas } from "@/components/SummaryCanvas";
import { ProcessingState } from "@/components/LoadingState";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";
import { useSubjects } from "@/hooks/useData";
import { toast } from "@/components/Toast";
import { downloadPNG, downloadPDF } from "@/lib/download";
import { SUBJECT_COLORS } from "@/types";
import type { NoteWithRelations, SummaryContent, Subject } from "@/types";

interface NoteDetailProps {
  note: NoteWithRelations;
  onBack: () => void;
  onToggleFavourite: (noteId: string) => void;
  onDelete: (noteId: string) => void;
  onUpdate: (noteId: string, updates: { summary_content: SummaryContent; title: string }) => void;
  onOrganize: (noteId: string, subjectId: string | null, lessonId: string | null) => void;
}

const REGENERATE_STEPS = [
  "Reading your original note...",
  "Understanding the content again...",
  "Writing a fresh summary...",
  "Preparing your handwritten note...",
];

export function NoteDetail({ note, onBack, onToggleFavourite, onDelete, onUpdate, onOrganize }: NoteDetailProps) {
  const { user } = useAuth();
  const { subjects, createSubject } = useSubjects();
  const canvasRef = useRef<HTMLDivElement>(null);
  const [showActions, setShowActions] = useState(false);
  const [downloading, setDownloading] = useState<"png" | "pdf" | null>(null);
  const [regenerating, setRegenerating] = useState(false);
  const [regenStep, setRegenStep] = useState(0);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showImage, setShowImage] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [showOrganize, setShowOrganize] = useState(false);

  // Organize modal state
  const [organizeSubjectId, setOrganizeSubjectId] = useState<string | null>(note.subject_id || null);
  const [organizeLessonId, setOrganizeLessonId] = useState<string | null>(note.lesson_id || null);
  const [organizeLessons, setOrganizeLessons] = useState<{ id: string; name: string }[]>([]);
  const [showNewSubject, setShowNewSubject] = useState(false);
  const [showNewLesson, setShowNewLesson] = useState(false);
  const [newSubjectName, setNewSubjectName] = useState("");
  const [newLessonName, setNewLessonName] = useState("");
  const [organizing, setOrganizing] = useState(false);

  const subjectName = note.subjects?.name || note.summary_content?.subject;
  const lessonName = note.lessons?.name;

  // Load lessons when organize subject changes
  useEffect(() => {
    if (organizeSubjectId) {
      supabase
        .from("lessons")
        .select("id, name")
        .eq("subject_id", organizeSubjectId)
        .order("name")
        .then(({ data }) => setOrganizeLessons(data || []));
    } else {
      setOrganizeLessons([]);
      setOrganizeLessonId(null);
    }
  }, [organizeSubjectId]);

  const handleDownloadPNG = useCallback(async () => {
    setDownloading("png");
    try {
      await downloadPNG(note.summary_content, subjectName, lessonName);
      toast("Summary downloaded as PNG!", "success");
    } catch {
      toast("Could not download the summary. Please try again.", "error");
    }
    setDownloading(null);
  }, [note.summary_content, subjectName, lessonName]);

  const handleDownloadPDF = useCallback(async () => {
    setDownloading("pdf");
    try {
      await downloadPDF(note.summary_content, subjectName, lessonName);
      toast("Summary downloaded as PDF!", "success");
    } catch {
      toast("Could not download the PDF. Please try again.", "error");
    }
    setDownloading(null);
  }, [note.summary_content, subjectName, lessonName]);

  const handleRegenerate = async () => {
    if (!user) return;
    setRegenerating(true);
    setRegenStep(0);

    const stepInterval = setInterval(() => {
      setRegenStep((prev) => Math.min(prev + 1, REGENERATE_STEPS.length - 1));
    }, 2000);

    try {
      const { data } = await supabase.auth.getSession();
      const accessToken = data.session?.access_token;
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-summary`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ imagePaths: [note.source_image_url], userId: user.id }),
        }
      );

      clearInterval(stepInterval);

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        toast(errData.error || "Could not regenerate. Your existing summary is safe.", "error");
        setRegenerating(false);
        return;
      }

      const result = await response.json();
      if (result.error) {
        toast(result.error, "error");
        setRegenerating(false);
        return;
      }

      onUpdate(note.id, {
        summary_content: result as SummaryContent,
        title: (result as SummaryContent).title || note.title,
      });
      toast("Summary regenerated!", "success");
    } catch {
      clearInterval(stepInterval);
      toast("Could not regenerate. Your existing summary is safe.", "error");
    }
    setRegenerating(false);
  };

  const handleDelete = async () => {
    setShowDeleteConfirm(false);
    onDelete(note.id);
    onBack();
  };

  const handleViewImage = async () => {
    const { data } = await supabase.storage.from("note-images").createSignedUrl(note.source_image_url, 3600);
    if (data?.signedUrl) {
      setImageUrl(data.signedUrl);
      setShowImage(true);
    }
  };

  const handleCreateSubjectInOrganize = async () => {
    if (!newSubjectName.trim()) return;
    const color = SUBJECT_COLORS[subjects.length % SUBJECT_COLORS.length];
    const subject = await createSubject(newSubjectName.trim(), color);
    if (subject) {
      setOrganizeSubjectId(subject.id);
      setOrganizeLessonId(null);
      setNewSubjectName("");
      setShowNewSubject(false);
      toast("Subject created!", "success");
    }
  };

  const handleCreateLessonInOrganize = async () => {
    if (!newLessonName.trim() || !organizeSubjectId) return;
    const { data, error } = await supabase
      .from("lessons")
      .insert({ name: newLessonName.trim(), subject_id: organizeSubjectId })
      .select()
      .single();
    if (!error && data) {
      setOrganizeLessons((prev) => [...prev, data]);
      setOrganizeLessonId(data.id);
      setNewLessonName("");
      setShowNewLesson(false);
      toast("Lesson created!", "success");
    }
  };

  const handleSaveOrganize = async () => {
    setOrganizing(true);
    const { error } = await supabase
      .from("notes")
      .update({
        subject_id: organizeSubjectId || null,
        lesson_id: organizeLessonId || null,
      })
      .eq("id", note.id);

    setOrganizing(false);
    if (error) {
      toast("Could not save organization. Please try again.", "error");
    } else {
      onOrganize(note.id, organizeSubjectId, organizeLessonId);
      setShowOrganize(false);
      toast("Note organized!", "success");
    }
  };

  if (regenerating) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <ProcessingState steps={REGENERATE_STEPS} currentStep={regenStep} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ivory animate-fade-in">
      {/* Top bar */}
      <div className="sticky top-0 z-30 bg-ivory/95 backdrop-blur-md border-b border-charcoal/5 px-4 sm:px-6 py-3">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <button
            onClick={onBack}
            className="flex items-center gap-1 text-charcoal-muted font-body text-sm hover:text-charcoal transition-colors"
          >
            <ChevronLeft className="w-5 h-5" /> Back
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowOrganize(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-lighter text-purple font-body font-500 text-xs hover:bg-purple-light/30 transition-colors"
            >
              <FolderOpen className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Organize</span>
            </button>
            <button
              onClick={() => onToggleFavourite(note.id)}
              className="p-2 rounded-lg hover:bg-charcoal/5 transition-colors"
              aria-label={note.is_favourite ? "Unfavourite" : "Favourite"}
            >
              <Heart className={`w-5 h-5 ${note.is_favourite ? "fill-purple text-purple" : "text-charcoal-muted"}`} />
            </button>
            <button
              onClick={() => setShowActions(!showActions)}
              className="p-2 rounded-lg hover:bg-charcoal/5 transition-colors text-charcoal"
              aria-label="More actions"
            >
              <Download className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Action dropdown */}
      {showActions && (
        <div className="absolute right-4 sm:right-6 top-16 z-40 bg-white rounded-xl shadow-soft-lg border border-charcoal/5 py-2 w-48 animate-scale-in">
          <button
            onClick={() => { handleDownloadPNG(); setShowActions(false); }}
            disabled={!!downloading}
            className="w-full flex items-center gap-2 px-4 py-2.5 text-sm font-body text-charcoal hover:bg-purple-lighter transition-colors disabled:opacity-50"
          >
            {downloading === "png" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            Download PNG
          </button>
          <button
            onClick={() => { handleDownloadPDF(); setShowActions(false); }}
            disabled={!!downloading}
            className="w-full flex items-center gap-2 px-4 py-2.5 text-sm font-body text-charcoal hover:bg-purple-lighter transition-colors disabled:opacity-50"
          >
            {downloading === "pdf" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            Download PDF
          </button>
          <button
            onClick={() => { handleRegenerate(); setShowActions(false); }}
            className="w-full flex items-center gap-2 px-4 py-2.5 text-sm font-body text-charcoal hover:bg-purple-lighter transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Regenerate
          </button>
          <button
            onClick={() => { handleViewImage(); setShowActions(false); }}
            className="w-full flex items-center gap-2 px-4 py-2.5 text-sm font-body text-charcoal hover:bg-purple-lighter transition-colors"
          >
            <FileImage className="w-4 h-4" />
            View Original
          </button>
          <hr className="my-1 border-charcoal/5" />
          <button
            onClick={() => { setShowDeleteConfirm(true); setShowActions(false); }}
            className="w-full flex items-center gap-2 px-4 py-2.5 text-sm font-body text-red-500 hover:bg-red-50 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </button>
        </div>
      )}

      {/* Summary Canvas - full screen */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4 pb-24">
        <div className="rounded-2xl overflow-hidden shadow-soft border border-charcoal/5 bg-ivory">
          <SummaryCanvas
            ref={canvasRef}
            content={note.summary_content}
            subjectName={subjectName}
            lessonName={lessonName}
          />
        </div>
      </div>

      {/* Mobile action bar */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-30 bg-ivory-light/95 backdrop-blur-md border-t border-charcoal/5 px-4 py-3 flex items-center justify-around safe-bottom">
        <button
          onClick={() => onToggleFavourite(note.id)}
          className="flex flex-col items-center gap-0.5 text-charcoal-muted"
        >
          <Heart className={`w-5 h-5 ${note.is_favourite ? "fill-purple text-purple" : ""}`} />
          <span className="text-[10px] font-body">Save</span>
        </button>
        <button
          onClick={() => setShowOrganize(true)}
          className="flex flex-col items-center gap-0.5 text-charcoal-muted"
        >
          <FolderOpen className="w-5 h-5" />
          <span className="text-[10px] font-body">Organize</span>
        </button>
        <button
          onClick={handleDownloadPNG}
          disabled={!!downloading}
          className="flex flex-col items-center gap-0.5 text-charcoal-muted disabled:opacity-50"
        >
          {downloading === "png" ? <Loader2 className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
          <span className="text-[10px] font-body">PNG</span>
        </button>
        <button
          onClick={handleDownloadPDF}
          disabled={!!downloading}
          className="flex flex-col items-center gap-0.5 text-charcoal-muted disabled:opacity-50"
        >
          {downloading === "pdf" ? <Loader2 className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
          <span className="text-[10px] font-body">PDF</span>
        </button>
        <button
          onClick={handleRegenerate}
          className="flex flex-col items-center gap-0.5 text-charcoal-muted"
        >
          <RefreshCw className="w-5 h-5" />
          <span className="text-[10px] font-body">Redo</span>
        </button>
        <button
          onClick={() => setShowDeleteConfirm(true)}
          className="flex flex-col items-center gap-0.5 text-red-500"
        >
          <Trash2 className="w-5 h-5" />
          <span className="text-[10px] font-body">Delete</span>
        </button>
      </div>

      {/* Delete confirmation */}
      <Modal isOpen={showDeleteConfirm} onClose={() => setShowDeleteConfirm(false)} title="Delete note?" showClose={false}>
        <div className="py-2">
          <p className="text-sm text-charcoal-muted font-body mb-6">
            This will permanently delete this study note and its summary. This cannot be undone.
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => setShowDeleteConfirm(false)}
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

      {/* Image viewer */}
      <Modal isOpen={showImage} onClose={() => setShowImage(false)} title="Original Image" showClose={true}>
        {imageUrl && (
          <img src={imageUrl} alt="Original study note" className="w-full rounded-xl" />
        )}
      </Modal>

      {/* Organize Modal */}
      <Modal isOpen={showOrganize} onClose={() => setShowOrganize(false)} title="Organize Note">
        <div className="py-2 space-y-5">
          {/* Subject selection */}
          <div>
            <label className="block text-sm font-body font-500 text-charcoal mb-2">Subject</label>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              <button
                onClick={() => { setOrganizeSubjectId(null); setOrganizeLessonId(null); }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border font-body text-sm transition-all ${
                  !organizeSubjectId
                    ? "border-purple bg-purple-lighter text-purple font-500"
                    : "border-charcoal/10 bg-white text-charcoal-muted hover:border-purple/20"
                }`}
              >
                No subject
                {!organizeSubjectId && <Check className="w-4 h-4" />}
              </button>
              {subjects.map((subject: Subject) => (
                <button
                  key={subject.id}
                  onClick={() => setOrganizeSubjectId(subject.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border font-body text-sm transition-all ${
                    organizeSubjectId === subject.id
                      ? "border-purple bg-purple-lighter text-purple font-500"
                      : "border-charcoal/10 bg-white text-charcoal hover:border-purple/20"
                  }`}
                >
                  {subject.name}
                  {organizeSubjectId === subject.id && <Check className="w-4 h-4" />}
                </button>
              ))}
            </div>
            {showNewSubject ? (
              <div className="flex gap-2 mt-2">
                <input
                  type="text"
                  value={newSubjectName}
                  onChange={(e) => setNewSubjectName(e.target.value)}
                  placeholder="New subject name"
                  className="flex-1 px-3 py-2 rounded-lg bg-white border border-charcoal/10 text-charcoal placeholder:text-charcoal-muted/50 font-body text-sm focus:outline-none focus:border-purple transition-all"
                  autoFocus
                />
                <button onClick={handleCreateSubjectInOrganize} className="px-3 py-2 rounded-lg bg-purple text-white text-sm font-body font-500">
                  Add
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowNewSubject(true)}
                className="flex items-center gap-1 text-sm text-purple font-body font-500 mt-2 hover:text-purple-dark transition-colors"
              >
                <Plus className="w-4 h-4" /> Create Subject
              </button>
            )}
          </div>

          {/* Lesson selection */}
          {organizeSubjectId && (
            <div className="animate-fade-in">
              <label className="block text-sm font-body font-500 text-charcoal mb-2">Lesson</label>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                <button
                  onClick={() => setOrganizeLessonId(null)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border font-body text-sm transition-all ${
                    !organizeLessonId
                      ? "border-purple bg-purple-lighter text-purple font-500"
                      : "border-charcoal/10 bg-white text-charcoal-muted hover:border-purple/20"
                  }`}
                >
                  No lesson
                  {!organizeLessonId && <Check className="w-4 h-4" />}
                </button>
                {organizeLessons.map((lesson) => (
                  <button
                    key={lesson.id}
                    onClick={() => setOrganizeLessonId(lesson.id)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border font-body text-sm transition-all ${
                      organizeLessonId === lesson.id
                        ? "border-purple bg-purple-lighter text-purple font-500"
                        : "border-charcoal/10 bg-white text-charcoal hover:border-purple/20"
                    }`}
                  >
                    {lesson.name}
                    {organizeLessonId === lesson.id && <Check className="w-4 h-4" />}
                  </button>
                ))}
                {organizeLessons.length === 0 && !showNewLesson && (
                  <p className="text-xs text-charcoal-muted font-body py-2">No lessons yet in this subject.</p>
                )}
              </div>
              {showNewLesson ? (
                <div className="flex gap-2 mt-2">
                  <input
                    type="text"
                    value={newLessonName}
                    onChange={(e) => setNewLessonName(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleCreateLessonInOrganize()}
                    placeholder="New lesson name"
                    className="flex-1 px-3 py-2 rounded-lg bg-white border border-charcoal/10 text-charcoal placeholder:text-charcoal-muted/50 font-body text-sm focus:outline-none focus:border-purple transition-all"
                    autoFocus
                  />
                  <button onClick={handleCreateLessonInOrganize} className="px-3 py-2 rounded-lg bg-purple text-white text-sm font-body font-500">
                    Add
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowNewLesson(true)}
                  className="flex items-center gap-1 text-sm text-purple font-body font-500 mt-2 hover:text-purple-dark transition-colors"
                >
                  <Plus className="w-4 h-4" /> Create Lesson
                </button>
              )}
            </div>
          )}

          <button
            onClick={handleSaveOrganize}
            disabled={organizing}
            className="w-full py-3 bg-purple text-white rounded-xl font-body font-500 text-sm hover:bg-purple-dark transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {organizing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
            {organizing ? "Saving..." : "Save Organization"}
          </button>
        </div>
      </Modal>
    </div>
  );
}
