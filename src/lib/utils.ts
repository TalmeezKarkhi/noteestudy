import type { SummaryContent, SummarySection } from "@/types";

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatRelative(date: string): string {
  const now = new Date();
  const past = new Date(date);
  const diffMs = now.getTime() - past.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDate(date);
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  if (hour < 21) return "Good evening";
  return "Good night";
}

export function getInitials(name: string): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

export function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  return text.slice(0, max).trimEnd() + "...";
}

export function getSummaryPreview(content: SummaryContent): string {
  if (!content) return "";
  if (content.overview) return truncate(content.overview, 120);
  if (content.sections?.length > 0) {
    const firstSection = content.sections[0];
    if (firstSection.content) return truncate(firstSection.content, 120);
    const bullets = firstSection.bulletPoints?.length > 0 ? firstSection.bulletPoints : firstSection.items ?? [];
    if (bullets.length > 0) return truncate(bullets.join(", "), 120);
  }
  if (content.keyPoints?.length > 0) return truncate(content.keyPoints.join(", "), 120);
  if (content.definitions?.length > 0) return truncate(content.definitions.map((d) => d.term).join(", "), 120);
  return "";
}

export function getSectionCount(content: SummaryContent): number {
  return content?.sections?.length ?? 0;
}

export function searchSummary(content: SummaryContent, query: string): boolean {
  if (!content) return false;
  const q = query.toLowerCase();

  if (content.title?.toLowerCase().includes(q)) return true;
  if (content.subject?.toLowerCase().includes(q)) return true;
  if (content.topic?.toLowerCase().includes(q)) return true;
  if (content.overview?.toLowerCase().includes(q)) return true;

  if (content.keywords?.some((kw: string) => kw.toLowerCase().includes(q))) return true;
  if (content.keyPoints?.some((kp: string) => kp.toLowerCase().includes(q))) return true;
  if (content.examples?.some((ex: string) => ex.toLowerCase().includes(q))) return true;

  if (content.definitions?.some((d) =>
    d.term?.toLowerCase().includes(q) || d.definition?.toLowerCase().includes(q)
  )) return true;

  if (content.formulas?.some((f) =>
    f.name?.toLowerCase().includes(q) || f.formula?.toLowerCase().includes(q) || f.explanation?.toLowerCase().includes(q)
  )) return true;

  if (content.importantDates?.some((d) =>
    d.date?.toLowerCase().includes(q) || d.event?.toLowerCase().includes(q)
  )) return true;

  if (content.steps?.some((s) => s.description?.toLowerCase().includes(q))) return true;

  if (content.comparisons?.some((c) =>
    c.aspect?.toLowerCase().includes(q) || c.optionA?.toLowerCase().includes(q) || c.optionB?.toLowerCase().includes(q)
  )) return true;

  if (content.diagramNotes?.some((d) =>
    d.label?.toLowerCase().includes(q) || d.description?.toLowerCase().includes(q)
  )) return true;

  return content.sections?.some((s: SummarySection) => {
    if (s.heading?.toLowerCase().includes(q)) return true;
    if (s.content?.toLowerCase().includes(q)) return true;
    const bullets = s.bulletPoints?.length > 0 ? s.bulletPoints : s.items ?? [];
    return bullets.some((item: string) => item.toLowerCase().includes(q));
  }) ?? false;
}
