import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY") ?? "";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

const GEMINI_MODEL = "gemini-2.5-flash";
const MAX_RETRIES = 3;
const BASE_DELAY = 1500;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function backoff(attempt: number) {
  return BASE_DELAY * Math.pow(2, attempt) + Math.random() * 500;
}

// ─── Structured response types ───────────────────────────────────

interface SummarySection {
  heading: string;
  content: string;
  bulletPoints: string[];
}

interface DefinitionItem {
  term: string;
  definition: string;
}

interface FormulaItem {
  name: string;
  formula: string;
  explanation: string;
}

interface DateItem {
  date: string;
  event: string;
}

interface StepItem {
  stepNumber: number;
  description: string;
}

interface ComparisonItem {
  aspect: string;
  optionA: string;
  optionB: string;
}

interface DiagramNote {
  label: string;
  description: string;
}

interface StructuredSummary {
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

interface GeminiError {
  type: string;
  message: string;
}

// ─── System prompt ───────────────────────────────────────────────

const SYSTEM_PROMPT = `You are an expert educational assistant for students. You receive one or more study images (handwritten notes, textbook pages, worksheets, diagrams, formula sheets, whiteboard photos, screenshots, etc.).

YOUR TASK:
1. Carefully analyze what is actually in the image(s). Identify the subject, topic, and all educational content.
2. Extract the important information accurately — do NOT invent anything that is not visible.
3. Reorganize the extracted content into a SHORT, student-friendly study summary.
4. Return the result as structured JSON matching the exact schema below.

LENGTH CONSTRAINTS (CRITICAL):
- The ENTIRE summary must be very short: aim for 4-5 lines of actual content, and NEVER exceed 10 lines total across all sections.
- Keep the overview to 1-2 short sentences.
- Include at most 1-2 sections with at most 2-3 bullet points each. Omit sections that are not essential.
- keyPoints MUST contain exactly 2-4 items — no more, no fewer. These are the most important takeaways.
- Do NOT include more than 2 definitions, 2 formulas, 2 dates, 2 examples, or 3 steps. Only include the most important ones.
- Leave arrays empty for fields that are not essential to understanding the topic. Prioritize brevity.
- Each bullet point and key point must be a single concise line.

ACCURACY RULES (CRITICAL):
- Preserve formulas, equations, dates, names, and terminology EXACTLY as they appear.
- For handwritten text, read carefully. If you cannot confidently read something, do NOT guess — omit it or mark it as "[unclear]".
- Do NOT hallucinate missing content. If the image is blurry, dark, cropped, or unreadable, set imageQuality to "unclear" and explain in the overview.
- Do NOT change the meaning of definitions.
- Do NOT repeat the same information in multiple sections.

SUBJECT-AWARE ADAPTATION:
- Mathematics: emphasize formulas, steps, equations, examples, final answers.
- Science (Physics/Chemistry/Biology): emphasize definitions, processes, formulas, diagram notes, examples.
- History: emphasize dates, people, events, causes, effects, key facts.
- Geography: emphasize locations, definitions, processes, statistics, comparisons, terms.
- English/Language: emphasize definitions, grammar rules, examples, vocabulary.
- General study notes: emphasize overview, key concepts, definitions, important points.
- Do NOT force subject-specific fields when they don't apply. Leave arrays empty if the content isn't present.

CONTENT QUALITY:
- The result should be a BRIEF STUDY SUMMARY, not a transcription. Understand and reorganize the content.
- Use concise, student-friendly language.
- Do not oversimplify technical definitions.
- Each key point must come from or logically summarize the uploaded material — no generic filler.

IMAGE QUALITY ASSESSMENT:
- Set imageQuality to "clear" if the image is readable and you can extract content confidently.
- Set imageQuality to "partially_clear" if some content is readable but some parts are unclear.
- Set imageQuality to "unclear" if the image is too blurry, dark, cropped, or rotated to read meaningfully. In this case, still return the JSON with empty arrays and explain in the overview what the issue is.

RESPONSE FORMAT — return ONLY valid JSON matching this structure:
{
  "title": "short descriptive title of the topic",
  "subject": "best-guess subject (e.g. Mathematics, Physics, History, Biology, English, General)",
  "topic": "specific topic within the subject",
  "overview": "1-2 short sentence summary of what the image covers",
  "sections": [
    {
      "heading": "section heading (e.g. Key Concepts, Explanation, Process)",
      "content": "brief paragraph explanation text (can be empty if bulletPoints are used)",
      "bulletPoints": ["point 1", "point 2"]
    }
  ],
  "keyPoints": ["important point 1", "important point 2"],
  "definitions": [
    { "term": "term name", "definition": "the definition as written or closely paraphrased" }
  ],
  "formulas": [
    { "name": "formula name", "formula": "the formula using plain text notation", "explanation": "what the formula means / what each variable represents" }
  ],
  "importantDates": [
    { "date": "date as written", "event": "what happened on this date" }
  ],
  "examples": ["worked example 1", "worked example 2"],
  "steps": [
    { "stepNumber": 1, "description": "what to do in this step" }
  ],
  "comparisons": [
    { "aspect": "what is being compared", "optionA": "first option", "optionB": "second option" }
  ],
  "diagramNotes": [
    { "label": "visible label from the diagram", "description": "what this part represents or its function" }
  ],
  "keywords": ["important term 1", "important term 2"],
  "imageQuality": "clear" | "partially_clear" | "unclear"
}

Return ONLY the JSON object. No markdown, no code fences, no explanation outside the JSON.`;

// ─── Gemini API call ─────────────────────────────────────────────

async function callGemini(
  images: { base64: string; mimeType: string }[]
): Promise<StructuredSummary> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`;

  const parts: object[] = [{ text: SYSTEM_PROMPT }];
  for (const img of images) {
    parts.push({
      inline_data: {
        mime_type: img.mimeType,
        data: img.base64,
      },
    });
  }

  const body = {
    contents: [{ parts }],
    generationConfig: {
      temperature: 0.4,
      maxOutputTokens: 8192,
      responseMimeType: "application/json",
    },
  };

  let lastError = "";

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (response.status === 503 || response.status === 429) {
        lastError = `Gemini temporarily unavailable (${response.status})`;
        if (attempt < MAX_RETRIES - 1) {
          await sleep(backoff(attempt));
          continue;
        }
        throw { type: "retry_exhausted", message: lastError } as GeminiError;
      }

      if (response.status === 401 || response.status === 403) {
        const text = await response.text();
        throw { type: "auth_failed", message: "Gemini API authentication failed", detail: text } as GeminiError;
      }

      if (response.status === 404) {
        throw { type: "model_unavailable", message: `Model ${GEMINI_MODEL} is not available` } as GeminiError;
      }

      if (!response.ok) {
        const text = await response.text();
        lastError = `Gemini API error (${response.status})`;
        if (attempt < MAX_RETRIES - 1 && response.status >= 500) {
          await sleep(backoff(attempt));
          continue;
        }
        throw { type: "api_error", message: lastError, detail: text } as GeminiError;
      }

      const data = await response.json();

      // Extract text from the response — handle both flat and nested structures
      const candidates = data?.candidates;
      if (!candidates || candidates.length === 0) {
        // Check for prompt feedback blocking
        const blockReason = data?.promptFeedback?.blockReason;
        if (blockReason) {
          throw { type: "content_blocked", message: `Content was blocked: ${blockReason}` } as GeminiError;
        }
        throw { type: "empty_response", message: "No content returned by AI" } as GeminiError;
      }

      const parts = candidates[0]?.content?.parts;
      if (!parts || parts.length === 0) {
        const finishReason = candidates[0]?.finishReason;
        if (finishReason === "SAFETY" || finishReason === "RECITATION") {
          throw { type: "content_blocked", message: `Content blocked due to ${finishReason}` } as GeminiError;
        }
        throw { type: "empty_response", message: "No content parts returned by AI" } as GeminiError;
      }

      const textContent = parts.map((p: { text?: string }) => p.text || "").join("");
      if (!textContent || textContent.trim().length === 0) {
        throw { type: "empty_response", message: "AI returned empty text" } as GeminiError;
      }

      // Parse JSON — handle potential markdown code fences
      let jsonStr = textContent.trim();
      if (jsonStr.startsWith("```")) {
        jsonStr = jsonStr.replace(/^```(?:json)?\s*\n?/, "").replace(/\n?```\s*$/, "");
      }

      let parsed: unknown;
      try {
        parsed = JSON.parse(jsonStr);
      } catch {
        throw { type: "invalid_json", message: "Gemini returned invalid JSON that could not be parsed" } as GeminiError;
      }

      // Validate the structured response
      const validated = validateSummary(parsed);
      if (!validated.valid) {
        throw { type: "validation_failed", message: validated.error } as GeminiError;
      }

      return validated.data!;
    } catch (err) {
      const error = err as GeminiError;
      if (error.type) throw error;
      lastError = (err as Error)?.message || "Unknown error";
      if (attempt < MAX_RETRIES - 1) {
        await sleep(backoff(attempt));
        continue;
      }
      throw { type: "fetch_error", message: lastError } as GeminiError;
    }
  }

  throw { type: "retry_exhausted", message: lastError } as GeminiError;
}

// ─── Response validation ─────────────────────────────────────────

interface ValidationResult {
  valid: boolean;
  data: StructuredSummary | null;
  error: string | null;
}

function isString(val: unknown): val is string {
  return typeof val === "string";
}

function isStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return val.filter((v) => typeof v === "string").map((v) => String(v));
}

function validateSummary(parsed: unknown): ValidationResult {
  if (!parsed || typeof parsed !== "object") {
    return { valid: false, data: null, error: "Response is not an object" };
  }

  const obj = parsed as Record<string, unknown>;

  const title = isString(obj.title) ? obj.title.trim() : "";
  const subject = isString(obj.subject) ? obj.subject.trim() : "General";
  const topic = isString(obj.topic) ? obj.topic.trim() : "";
  const overview = isString(obj.overview) ? obj.overview.trim() : "";
  const imageQuality = isString(obj.imageQuality) ? obj.imageQuality.trim() : "clear";

  // Must have at least a title or overview
  if (!title && !overview) {
    return { valid: false, data: null, error: "Response missing both title and overview" };
  }

  // If image is unclear, allow empty content but require overview explanation
  if (imageQuality === "unclear" && !overview) {
    return { valid: false, data: null, error: "Image marked unclear but no explanation provided" };
  }

  // Parse sections
  const rawSections = Array.isArray(obj.sections) ? obj.sections : [];
  const sections: SummarySection[] = rawSections
    .filter((s) => s && typeof s === "object")
    .map((s) => {
      const sec = s as Record<string, unknown>;
      return {
        heading: isString(sec.heading) ? sec.heading.trim() : "",
        content: isString(sec.content) ? sec.content.trim() : "",
        bulletPoints: isStringArray(sec.bulletPoints ?? sec.items).slice(0, 3),
      };
    })
    .filter((s) => s.heading || s.content || s.bulletPoints.length > 0)
    .slice(0, 2);

  // Parse definitions
  const rawDefinitions = Array.isArray(obj.definitions) ? obj.definitions : [];
  const definitions: DefinitionItem[] = rawDefinitions
    .filter((d) => d && typeof d === "object")
    .map((d) => {
      const def = d as Record<string, unknown>;
      return {
        term: isString(def.term) ? def.term.trim() : "",
        definition: isString(def.definition) ? def.definition.trim() : "",
      };
    })
    .filter((d) => d.term && d.definition)
    .slice(0, 2);

  // Parse formulas
  const rawFormulas = Array.isArray(obj.formulas) ? obj.formulas : [];
  const formulas: FormulaItem[] = rawFormulas
    .filter((f) => f && typeof f === "object")
    .map((f) => {
      const form = f as Record<string, unknown>;
      return {
        name: isString(form.name) ? form.name.trim() : "",
        formula: isString(form.formula) ? form.formula.trim() : "",
        explanation: isString(form.explanation) ? form.explanation.trim() : "",
      };
    })
    .filter((f) => f.formula || f.name)
    .slice(0, 2);

  // Parse importantDates
  const rawDates = Array.isArray(obj.importantDates) ? obj.importantDates : [];
  const importantDates: DateItem[] = rawDates
    .filter((d) => d && typeof d === "object")
    .map((d) => {
      const dt = d as Record<string, unknown>;
      return {
        date: isString(dt.date) ? dt.date.trim() : "",
        event: isString(dt.event) ? dt.event.trim() : "",
      };
    })
    .filter((d) => d.date || d.event)
    .slice(0, 2);

  // Parse steps
  const rawSteps = Array.isArray(obj.steps) ? obj.steps : [];
  const steps: StepItem[] = rawSteps
    .filter((s) => s && typeof s === "object")
    .map((s, i) => {
      const st = s as Record<string, unknown>;
      return {
        stepNumber: typeof st.stepNumber === "number" ? st.stepNumber : i + 1,
        description: isString(st.description) ? st.description.trim() : "",
      };
    })
    .filter((s) => s.description)
    .slice(0, 3);

  // Parse comparisons
  const rawComparisons = Array.isArray(obj.comparisons) ? obj.comparisons : [];
  const comparisons: ComparisonItem[] = rawComparisons
    .filter((c) => c && typeof c === "object")
    .map((c) => {
      const comp = c as Record<string, unknown>;
      return {
        aspect: isString(comp.aspect) ? comp.aspect.trim() : "",
        optionA: isString(comp.optionA) ? comp.optionA.trim() : "",
        optionB: isString(comp.optionB) ? comp.optionB.trim() : "",
      };
    })
    .filter((c) => c.aspect || c.optionA || c.optionB);

  // Parse diagramNotes
  const rawDiagrams = Array.isArray(obj.diagramNotes) ? obj.diagramNotes : [];
  const diagramNotes: DiagramNote[] = rawDiagrams
    .filter((d) => d && typeof d === "object")
    .map((d) => {
      const dn = d as Record<string, unknown>;
      return {
        label: isString(dn.label) ? dn.label.trim() : "",
        description: isString(dn.description) ? dn.description.trim() : "",
      };
    })
    .filter((d) => d.label || d.description);

  const keyPoints = isStringArray(obj.keyPoints).slice(0, 4);
  const examples = isStringArray(obj.examples).slice(0, 2);
  const keywords = isStringArray(obj.keywords).slice(0, 8);

  // Check that the summary has at least some meaningful content
  const hasContent =
    sections.length > 0 ||
    keyPoints.length > 0 ||
    definitions.length > 0 ||
    formulas.length > 0 ||
    importantDates.length > 0 ||
    examples.length > 0 ||
    steps.length > 0 ||
    comparisons.length > 0 ||
    diagramNotes.length > 0 ||
    overview.length > 0;

  if (!hasContent && imageQuality !== "unclear") {
    return { valid: false, data: null, error: "Summary contains no meaningful content" };
  }

  return {
    valid: true,
    data: {
      title: title || "Untitled Note",
      subject,
      topic,
      overview,
      sections,
      keyPoints,
      definitions,
      formulas,
      importantDates,
      examples,
      steps,
      comparisons,
      diagramNotes,
      keywords,
      imageQuality,
    },
    error: null,
  };
}

// ─── Error to user-friendly message ──────────────────────────────

function errorToMessage(error: GeminiError): string {
  switch (error.type) {
    case "retry_exhausted":
      return "Notee is a little busy right now. Please try again in a moment.";
    case "auth_failed":
      return "There's a configuration issue with the AI service. Please contact support.";
    case "model_unavailable":
      return "The AI service is temporarily unavailable. Please try again later.";
    case "content_blocked":
      return "Notee couldn't process this image. Please try a different image.";
    case "empty_response":
      return "Notee couldn't generate a summary from this image. Please try a clearer photo.";
    case "invalid_json":
      return "Something went wrong while creating your summary. Your original note is safe. Please try again.";
    case "validation_failed":
      return "The AI response didn't contain enough useful content. Please try a clearer image.";
    case "fetch_error":
      return "Could not connect to the AI service. Please check your connection and try again.";
    default:
      return "Something went wrong while creating your summary. Your original note is safe. Please try again.";
  }
}

// ─── Helper: convert blob to base64 ──────────────────────────────

function blobToBase64(fileData: Blob): Promise<{ base64: string; mimeType: string }> {
  return fileData.arrayBuffer().then((arrayBuffer) => {
    const uint8 = new Uint8Array(arrayBuffer);
    let binary = "";
    const chunkSize = 0x8000;
    for (let i = 0; i < uint8.length; i += chunkSize) {
      binary += String.fromCharCode(...uint8.subarray(i, i + chunkSize));
    }
    return {
      base64: btoa(binary),
      mimeType: fileData.type || "image/jpeg",
    };
  });
}

// ─── Main handler ────────────────────────────────────────────────

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    if (!GEMINI_API_KEY) {
      return new Response(
        JSON.stringify({ error: "AI service is not configured. Please contact support." }),
        { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Authentication required. Please log in again." }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const body = await req.json();
    const imagePaths: string[] = Array.isArray(body.imagePaths) ? body.imagePaths : (body.imagePath ? [body.imagePath] : []);
    const userId: string | undefined = body.userId;

    if (imagePaths.length === 0 || !userId) {
      return new Response(
        JSON.stringify({ error: "Missing image path or user ID." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false },
    });

    // Download all images from storage
    const images: { base64: string; mimeType: string }[] = [];
    for (const imagePath of imagePaths) {
      const { data: fileData, error: downloadError } = await supabase.storage
        .from("note-images")
        .download(imagePath);

      if (downloadError || !fileData) {
        return new Response(
          JSON.stringify({ error: "Could not access the uploaded image. Please try uploading again." }),
          { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const converted = await blobToBase64(fileData);
      images.push(converted);
    }

    const result = await callGemini(images);

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err: unknown) {
    const error = err as GeminiError;
    const message = error?.type
      ? errorToMessage(error)
      : "Something went wrong while creating your summary. Your original note is safe. Please try again.";

    const status = error?.type === "auth_failed" ? 500 :
      error?.type === "retry_exhausted" ? 503 : 503;

    return new Response(JSON.stringify({ error: message }), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
