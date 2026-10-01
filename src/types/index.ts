export interface UserSettings {
  dark_mode: boolean;
  larger_text: boolean;
  notifications: boolean;
  language: string;
}

export const DEFAULT_SETTINGS: UserSettings = {
  dark_mode: false,
  larger_text: false,
  notifications: true,
  language: "English",
};

export interface Profile {
  id: string;
  name: string;
  email: string;
  avatar_url: string | null;
  class_level: string | null;
  subjects: string[];
  onboarding_completed: boolean;
  settings: UserSettings | null;
  created_at: string;
  updated_at: string;
}

export interface Subject {
  id: string;
  user_id: string;
  name: string;
  color: string | null;
  created_at: string;
}

export interface Lesson {
  id: string;
  user_id: string;
  subject_id: string;
  name: string;
  created_at: string;
}

export interface SummarySection {
  heading: string;
  content: string;
  bulletPoints: string[];
  /** Legacy field name from older summaries — still supported for rendering */
  items?: string[];
}

export interface DefinitionItem {
  term: string;
  definition: string;
}

export interface FormulaItem {
  name: string;
  formula: string;
  explanation: string;
}

export interface DateItem {
  date: string;
  event: string;
}

export interface StepItem {
  stepNumber: number;
  description: string;
}

export interface ComparisonItem {
  aspect: string;
  optionA: string;
  optionB: string;
}

export interface DiagramNote {
  label: string;
  description: string;
}

export interface SummaryContent {
  title: string;
  subject: string;
  topic: string;
  overview: string;
  sections: SummarySection[];
  keyPoints: string[];
  definitions: DefinitionItem[];
  formulas: FormulaItem[];
  importantDates: DateItem[];
  examples: string[];
  steps: StepItem[];
  comparisons: ComparisonItem[];
  diagramNotes: DiagramNote[];
  keywords: string[];
  imageQuality: string;
}

export interface Note {
  id: string;
  user_id: string;
  subject_id: string | null;
  lesson_id: string | null;
  title: string;
  source_image_url: string;
  summary_content: SummaryContent;
  created_at: string;
  updated_at: string;
}

export interface Favourite {
  id: string;
  user_id: string;
  note_id: string;
  created_at: string;
}

export type NoteWithRelations = Note & {
  subjects?: Subject;
  lessons?: Lesson;
  is_favourite?: boolean;
};

export type ClassLevel =
  | "Class 1"
  | "Class 2"
  | "Class 3"
  | "Class 4"
  | "Class 5"
  | "Class 6"
  | "Class 7"
  | "Class 8"
  | "Class 9"
  | "Class 10"
  | "Class 11"
  | "Class 12";

export const CLASS_LEVELS: ClassLevel[] = [
  "Class 1",
  "Class 2",
  "Class 3",
  "Class 4",
  "Class 5",
  "Class 6",
  "Class 7",
  "Class 8",
  "Class 9",
  "Class 10",
  "Class 11",
  "Class 12",
];

export const DEFAULT_SUBJECTS = [
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "History",
  "Geography",
  "English",
  "Computer Science",
];

export const SUBJECT_COLORS = [
  "#8B5CF6",
  "#6366F1",
  "#0EA5E9",
  "#14B8A6",
  "#F59E0B",
  "#EF4444",
  "#EC4899",
  "#84CC16",
  "#64748B",
  "#A855F7",
];
