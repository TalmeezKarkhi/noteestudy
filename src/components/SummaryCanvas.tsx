import { forwardRef } from "react";
import type {
  SummaryContent,
  SummarySection,
  DefinitionItem,
  FormulaItem,
  DateItem,
  StepItem,
  ComparisonItem,
  DiagramNote,
} from "@/types";

interface SummaryCanvasProps {
  content: SummaryContent;
  subjectName?: string;
  lessonName?: string;
}

export const SummaryCanvas = forwardRef<HTMLDivElement, SummaryCanvasProps>(
  ({ content, subjectName, lessonName }, ref) => {
    const hasRichContent =
      content.keyPoints?.length > 0 ||
      content.definitions?.length > 0 ||
      content.formulas?.length > 0 ||
      content.importantDates?.length > 0 ||
      content.examples?.length > 0 ||
      content.steps?.length > 0 ||
      content.comparisons?.length > 0 ||
      content.diagramNotes?.length > 0;

    return (
      <div
        ref={ref}
        className="summary-canvas p-8 sm:p-12"
        style={{ minHeight: "400px" }}
      >
        {/* Title */}
        <div className="pl-16 relative z-10">
          <h1 className="handwritten-title mb-1">{content.title}</h1>
          {(subjectName || content.subject) && (
            <p className="font-handwritten text-charcoal-muted text-lg">
              {subjectName || content.subject}
              {lessonName && ` · ${lessonName}`}
            </p>
          )}
          <hr className="handwritten-separator mt-3" />
        </div>

        <div className="pl-16 relative z-10 space-y-5 mt-4">
          {/* Overview */}
          {content.overview && (
            <div className="animate-fade-in">
              <p className="handwritten-text">{content.overview}</p>
            </div>
          )}

          {/* Image quality warning */}
          {content.imageQuality === "unclear" && (
            <div className="animate-fade-in bg-yellow-50/60 border border-yellow-200/40 rounded-lg px-4 py-3">
              <p className="font-handwritten text-charcoal-muted text-base">
                The image was difficult to read. Try uploading a clearer photo for a better summary.
              </p>
            </div>
          )}

          {/* General Sections */}
          {content.sections?.map((section: SummarySection, i: number) => (
            <SectionBlock key={`sec-${i}`} section={section} index={i} />
          ))}

          {/* Definitions */}
          {content.definitions?.length > 0 && (
            <div className="animate-fade-in">
              <h2 className="handwritten-heading mb-2">
                <span className="handwritten-underline">Definitions</span>
              </h2>
              <div className="space-y-2">
                {content.definitions.map((def: DefinitionItem, i: number) => (
                  <div key={i} className="ml-2">
                    <p className="handwritten-text">
                      <span className="handwritten-highlight font-600">{def.term}:</span>{" "}
                      {def.definition}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Formulas */}
          {content.formulas?.length > 0 && (
            <div className="animate-fade-in">
              <h2 className="handwritten-heading mb-2">
                <span className="handwritten-underline">Formulas</span>
              </h2>
              <div className="space-y-3">
                {content.formulas.map((f: FormulaItem, i: number) => (
                  <div key={i} className="ml-2">
                    {f.name && (
                      <p className="handwritten-text font-600 mb-0.5">{f.name}</p>
                    )}
                    <p className="handwritten-text text-lg bg-purple-lighter/40 inline-block px-3 py-1 rounded">
                      {f.formula}
                    </p>
                    {f.explanation && (
                      <p className="handwritten-item text-charcoal-muted mt-0.5">
                        {f.explanation}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Steps */}
          {content.steps?.length > 0 && (
            <div className="animate-fade-in">
              <h2 className="handwritten-heading mb-2">
                <span className="handwritten-underline">Steps</span>
              </h2>
              <ol className="space-y-1.5 ml-2">
                {content.steps.map((step: StepItem, i: number) => (
                  <li key={i} className="handwritten-item flex items-start gap-2">
                    <span className="text-purple font-700 mt-0.5">{step.stepNumber || i + 1}.</span>
                    <span>{step.description}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Important Dates */}
          {content.importantDates?.length > 0 && (
            <div className="animate-fade-in">
              <h2 className="handwritten-heading mb-2">
                <span className="handwritten-underline">Important Dates</span>
              </h2>
              <ul className="space-y-1 ml-2">
                {content.importantDates.map((d: DateItem, i: number) => (
                  <li key={i} className="handwritten-item flex items-start gap-2">
                    <span className="text-purple mt-1">•</span>
                    <span>
                      <span className="font-600">{d.date}</span>
                      {d.event && ` — ${d.event}`}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Comparisons */}
          {content.comparisons?.length > 0 && (
            <div className="animate-fade-in">
              <h2 className="handwritten-heading mb-2">
                <span className="handwritten-underline">Comparisons</span>
              </h2>
              <div className="space-y-2 ml-2">
                {content.comparisons.map((c: ComparisonItem, i: number) => (
                  <div key={i}>
                    <p className="handwritten-text font-600 mb-0.5">{c.aspect}</p>
                    <div className="flex gap-4 handwritten-item">
                      <span><span className="text-purple font-600">A:</span> {c.optionA}</span>
                      <span><span className="text-purple font-600">B:</span> {c.optionB}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Diagram Notes */}
          {content.diagramNotes?.length > 0 && (
            <div className="animate-fade-in">
              <h2 className="handwritten-heading mb-2">
                <span className="handwritten-underline">Diagram Notes</span>
              </h2>
              <ul className="space-y-1 ml-2">
                {content.diagramNotes.map((d: DiagramNote, i: number) => (
                  <li key={i} className="handwritten-item flex items-start gap-2">
                    <span className="text-purple mt-1">•</span>
                    <span>
                      <span className="font-600">{d.label}</span>
                      {d.description && `: ${d.description}`}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Examples */}
          {content.examples?.length > 0 && (
            <div className="animate-fade-in">
              <h2 className="handwritten-heading mb-2">
                <span className="handwritten-underline">Examples</span>
              </h2>
              <ul className="space-y-1 ml-2">
                {content.examples.map((ex: string, i: number) => (
                  <li key={i} className="handwritten-item flex items-start gap-2">
                    <span className="text-purple mt-1">•</span>
                    <span>{ex}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Important Points / Key Points */}
          {content.keyPoints?.length > 0 && (
            <div className="animate-fade-in">
              <h2 className="handwritten-heading mb-2">
                <span className="handwritten-underline">Important Points</span>
              </h2>
              <ul className="space-y-1 ml-2">
                {content.keyPoints.map((point: string, i: number) => (
                  <li key={i} className="handwritten-item flex items-start gap-2">
                    <span className="text-purple mt-1">★</span>
                    <span className="handwritten-highlight">{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Keywords */}
          {content.keywords?.length > 0 && (
            <div className="animate-fade-in">
              <h2 className="handwritten-heading mb-2">
                <span className="handwritten-underline">Keywords</span>
              </h2>
              <div className="flex flex-wrap gap-2 ml-2">
                {content.keywords.map((kw: string, i: number) => (
                  <span
                    key={i}
                    className="handwritten-item bg-purple-lighter/50 px-2 py-0.5 rounded text-base"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Fallback: if no rich content and no sections, show overview as the content */}
          {!hasRichContent && (!content.sections || content.sections.length === 0) && content.overview && (
            <div className="animate-fade-in">
              <p className="handwritten-text">{content.overview}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pl-16 mt-8 relative z-10">
          <hr className="handwritten-separator" />
          <p className="font-handwritten text-charcoal-muted text-sm">
            ~ Notee revision sheet ~
          </p>
        </div>
      </div>
    );
  }
);

function SectionBlock({ section, index }: { section: SummarySection; index: number }) {
  const bullets = section.bulletPoints?.length > 0 ? section.bulletPoints : section.items ?? [];
  return (
    <div className="animate-fade-in" style={{ animationDelay: `${index * 100}ms` }}>
      <h2 className="handwritten-heading mb-1">
        <span className="handwritten-underline">{section.heading}</span>
      </h2>
      {section.content && (
        <p className="handwritten-text mb-2" dangerouslySetInnerHTML={{ __html: section.content }} />
      )}
      {bullets.length > 0 && (
        <ul className="space-y-1 ml-2">
          {bullets.map((item: string, j: number) => (
            <li key={j} className="handwritten-item flex items-start gap-2">
              <span className="text-purple mt-1">•</span>
              <span dangerouslySetInnerHTML={{ __html: item }} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

SummaryCanvas.displayName = "SummaryCanvas";
