import { BookOpen, ChevronRight } from "lucide-react";
import type { Subject } from "@/types";

interface SubjectCardProps {
  subject: Subject;
  noteCount: number;
  lessonCount: number;
  onClick: () => void;
}

export function SubjectCard({ subject, noteCount, lessonCount, onClick }: SubjectCardProps) {
  const color = subject.color || "#7c3aed";

  return (
    <button
      onClick={onClick}
      className="paper-margin text-left w-full group"
    >
      <div className="flex items-start justify-between mb-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ backgroundColor: `${color}15` }}
        >
          <BookOpen className="w-5 h-5" style={{ color }} />
        </div>
        <ChevronRight className="w-4 h-4 text-charcoal-muted group-hover:text-purple transition-colors" />
      </div>
      <h3 className="font-heading font-600 text-charcoal text-base mb-1">{subject.name}</h3>
      <p className="text-xs text-charcoal-muted font-body">
        {noteCount} {noteCount === 1 ? "note" : "notes"} · {lessonCount} {lessonCount === 1 ? "lesson" : "lessons"}
      </p>
    </button>
  );
}
