import { ChevronRight, FileText } from "lucide-react";
import type { Lesson } from "@/types";

interface LessonCardProps {
  lesson: Lesson;
  noteCount: number;
  onClick: () => void;
}

export function LessonCard({ lesson, noteCount, onClick }: LessonCardProps) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-3 w-full px-4 py-3 rounded-xl bg-white border border-charcoal/5 hover:border-purple/20 transition-all text-left group"
    >
      <div className="w-9 h-9 rounded-lg bg-purple-lighter flex items-center justify-center flex-shrink-0">
        <FileText className="w-4 h-4 text-purple" />
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="font-body font-500 text-sm text-charcoal truncate">{lesson.name}</h3>
        <p className="text-xs text-charcoal-muted font-body">
          {noteCount} {noteCount === 1 ? "note" : "notes"}
        </p>
      </div>
      <ChevronRight className="w-4 h-4 text-charcoal-muted group-hover:text-purple transition-colors flex-shrink-0" />
    </button>
  );
}
