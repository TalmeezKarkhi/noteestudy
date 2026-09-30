import type { SummaryContent } from "@/types";

const PAGE_WIDTH = 1000;
const PAGE_HEIGHT = 1400;
const PADDING = 80;
const LEFT_MARGIN = 140;
const LINE_HEIGHT = 36;
const SECTION_GAP = 40;
const TITLE_SIZE = 42;
const SUBJECT_SIZE = 24;
const HEADING_SIZE = 30;
const CONTENT_SIZE = 24;
const ITEM_SIZE = 23;
const SMALL_SIZE = 20;
const FOOTER_SIZE = 18;

const COLORS = {
  bg: "#faf8f3",
  dot: "rgba(45,42,40,0.03)",
  marginLine: "rgba(124,58,237,0.12)",
  ruleLine: "rgba(124,58,237,0.05)",
  title: "#6d28d9",
  heading: "#7c3aed",
  text: "#2d2a28",
  muted: "#7a7672",
  purple: "#7c3aed",
  purpleLight: "rgba(237,233,254,0.4)",
  purpleLightTag: "rgba(237,233,254,0.5)",
  highlight: "rgba(167,139,250,0.25)",
  warning: "#8a7c5a",
  warningBg: "rgba(250,240,200,0.4)",
  warningBorder: "rgba(200,180,100,0.3)",
  sep: "rgba(124,58,237,0.25)",
};

interface RenderCtx {
  ctx: CanvasRenderingContext2D;
  y: number;
  page: number;
  canvases: HTMLCanvasElement[];
}

function createCanvas(): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = PAGE_WIDTH * 2;
  canvas.height = PAGE_HEIGHT * 2;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(2, 2);
  return canvas;
}

function drawBackground(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, PAGE_WIDTH, PAGE_HEIGHT);

  // Dot grid
  ctx.fillStyle = COLORS.dot;
  for (let x = 0; x < PAGE_WIDTH; x += 20) {
    for (let y = 0; y < PAGE_HEIGHT; y += 20) {
      ctx.beginPath();
      ctx.arc(x, y, 1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Left margin line
  ctx.strokeStyle = COLORS.marginLine;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(LEFT_MARGIN - 20, 0);
  ctx.lineTo(LEFT_MARGIN - 20, PAGE_HEIGHT);
  ctx.stroke();

  // Ruled lines
  ctx.strokeStyle = COLORS.ruleLine;
  ctx.lineWidth = 1;
  for (let y = 36; y < PAGE_HEIGHT; y += 36) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(PAGE_WIDTH, y);
    ctx.stroke();
  }
}

function newPage(rc: RenderCtx) {
  // Footer
  rc.ctx.strokeStyle = COLORS.sep;
  rc.ctx.lineWidth = 2;
  rc.ctx.setLineDash([4, 4]);
  rc.ctx.beginPath();
  rc.ctx.moveTo(LEFT_MARGIN, rc.y);
  rc.ctx.lineTo(PAGE_WIDTH - PADDING, rc.y);
  rc.ctx.stroke();
  rc.ctx.setLineDash([]);

  rc.ctx.font = `${FOOTER_SIZE}px Caveat, cursive`;
  rc.ctx.fillStyle = COLORS.muted;
  rc.ctx.textAlign = "center";
  rc.ctx.fillText("~ Notee revision sheet ~", PAGE_WIDTH / 2, rc.y + 24);
  rc.ctx.textAlign = "left";

  // Start new canvas
  const canvas = createCanvas();
  const ctx = canvas.getContext("2d")!;
  drawBackground(ctx);
  rc.ctx = ctx;
  rc.y = PADDING;
  rc.page++;
  rc.canvases.push(canvas);

  // "continued" header
  rc.ctx.font = `${SMALL_SIZE}px Caveat, cursive`;
  rc.ctx.fillStyle = COLORS.muted;
  rc.ctx.textAlign = "center";
  rc.ctx.fillText("~ continued ~", PAGE_WIDTH / 2, rc.y);
  rc.ctx.textAlign = "left";
  rc.y += 30;

  rc.ctx.strokeStyle = COLORS.sep;
  rc.ctx.lineWidth = 2;
  rc.ctx.setLineDash([4, 4]);
  rc.ctx.beginPath();
  rc.ctx.moveTo(LEFT_MARGIN, rc.y);
  rc.ctx.lineTo(PAGE_WIDTH - PADDING, rc.y);
  rc.ctx.stroke();
  rc.ctx.setLineDash([]);
  rc.y += SECTION_GAP;
}

function ensureSpace(rc: RenderCtx, needed: number) {
  if (rc.y + needed > PAGE_HEIGHT - PADDING) {
    newPage(rc);
  }
}

function drawTitlePage(rc: RenderCtx, content: SummaryContent, subjectName?: string, lessonName?: string) {
  rc.ctx.font = `700 ${TITLE_SIZE}px Caveat, cursive`;
  rc.ctx.fillStyle = COLORS.title;
  rc.ctx.fillText(content.title, LEFT_MARGIN, rc.y);
  rc.y += TITLE_SIZE + 6;

  if (subjectName || content.subject) {
    rc.ctx.font = `${SUBJECT_SIZE}px Caveat, cursive`;
    rc.ctx.fillStyle = COLORS.muted;
    const subjText = subjectName || content.subject || "";
    const lessonSuffix = lessonName ? ` · ${lessonName}` : "";
    rc.ctx.fillText(subjText + lessonSuffix, LEFT_MARGIN, rc.y);
    rc.y += SUBJECT_SIZE + 10;
  }

  // Separator
  rc.ctx.strokeStyle = COLORS.sep;
  rc.ctx.lineWidth = 2;
  rc.ctx.setLineDash([4, 4]);
  rc.ctx.beginPath();
  rc.ctx.moveTo(LEFT_MARGIN, rc.y);
  rc.ctx.lineTo(PAGE_WIDTH - PADDING, rc.y);
  rc.ctx.stroke();
  rc.ctx.setLineDash([]);
  rc.y += SECTION_GAP;
}

function drawHeading(rc: RenderCtx, text: string) {
  ensureSpace(rc, HEADING_SIZE + 10);
  rc.ctx.font = `700 ${HEADING_SIZE}px Caveat, cursive`;
  rc.ctx.fillStyle = COLORS.heading;
  rc.ctx.fillText(text, LEFT_MARGIN, rc.y);
  // Underline
  const metrics = rc.ctx.measureText(text);
  rc.ctx.strokeStyle = "rgba(124,58,237,0.4)";
  rc.ctx.lineWidth = 2;
  rc.ctx.beginPath();
  rc.ctx.moveTo(LEFT_MARGIN, rc.y + 4);
  rc.ctx.lineTo(LEFT_MARGIN + metrics.width, rc.y + 4);
  rc.ctx.stroke();
  rc.y += HEADING_SIZE + 8;
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const test = current ? current + " " + word : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawParagraph(rc: RenderCtx, text: string, size = CONTENT_SIZE, color = COLORS.text) {
  rc.ctx.font = `500 ${size}px Caveat, cursive`;
  rc.ctx.fillStyle = color;
  const maxWidth = PAGE_WIDTH - PADDING - LEFT_MARGIN;
  const lines = wrapText(rc.ctx, text, maxWidth);
  for (const line of lines) {
    ensureSpace(rc, LINE_HEIGHT);
    rc.ctx.fillText(line, LEFT_MARGIN, rc.y);
    rc.y += LINE_HEIGHT;
  }
}

function drawBulletItem(rc: RenderCtx, text: string, bullet = "•", highlight = false) {
  rc.ctx.font = `500 ${ITEM_SIZE}px Caveat, cursive`;
  const maxWidth = PAGE_WIDTH - PADDING - LEFT_MARGIN - 20;
  const lines = wrapText(rc.ctx, text, maxWidth);
  for (let i = 0; i < lines.length; i++) {
    ensureSpace(rc, LINE_HEIGHT);
    if (i === 0) {
      rc.ctx.fillStyle = COLORS.purple;
      rc.ctx.fillText(bullet, LEFT_MARGIN, rc.y);
      if (highlight) {
        // Draw highlight behind text
        const m = rc.ctx.measureText(lines[i]);
        rc.ctx.fillStyle = COLORS.highlight;
        rc.ctx.fillRect(LEFT_MARGIN + 20, rc.y - ITEM_SIZE + 4, m.width, ITEM_SIZE);
      }
      rc.ctx.fillStyle = highlight ? COLORS.text : COLORS.text;
      rc.ctx.fillText(lines[i], LEFT_MARGIN + 20, rc.y);
    } else {
      rc.ctx.fillStyle = COLORS.text;
      rc.ctx.fillText(lines[i], LEFT_MARGIN + 20, rc.y);
    }
    rc.y += LINE_HEIGHT;
  }
}

function drawNumberedItem(rc: RenderCtx, num: string, text: string) {
  rc.ctx.font = `500 ${ITEM_SIZE}px Caveat, cursive`;
  const maxWidth = PAGE_WIDTH - PADDING - LEFT_MARGIN - 30;
  const lines = wrapText(rc.ctx, text, maxWidth);
  for (let i = 0; i < lines.length; i++) {
    ensureSpace(rc, LINE_HEIGHT);
    if (i === 0) {
      rc.ctx.fillStyle = COLORS.purple;
      rc.ctx.font = `700 ${ITEM_SIZE}px Caveat, cursive`;
      rc.ctx.fillText(num, LEFT_MARGIN, rc.y);
      rc.ctx.font = `500 ${ITEM_SIZE}px Caveat, cursive`;
      rc.ctx.fillStyle = COLORS.text;
      rc.ctx.fillText(lines[i], LEFT_MARGIN + 30, rc.y);
    } else {
      rc.ctx.fillStyle = COLORS.text;
      rc.ctx.fillText(lines[i], LEFT_MARGIN + 30, rc.y);
    }
    rc.y += LINE_HEIGHT;
  }
}

function drawSeparator(rc: RenderCtx) {
  ensureSpace(rc, 20);
  rc.y += 10;
  rc.ctx.strokeStyle = COLORS.sep;
  rc.ctx.lineWidth = 2;
  rc.ctx.setLineDash([4, 4]);
  rc.ctx.beginPath();
  rc.ctx.moveTo(LEFT_MARGIN, rc.y);
  rc.ctx.lineTo(PAGE_WIDTH - PADDING, rc.y);
  rc.ctx.stroke();
  rc.ctx.setLineDash([]);
  rc.y += SECTION_GAP;
}

function renderContent(content: SummaryContent, subjectName?: string, lessonName?: string): HTMLCanvasElement[] {
  const canvas = createCanvas();
  const ctx = canvas.getContext("2d")!;
  drawBackground(ctx);

  const rc: RenderCtx = {
    ctx,
    y: PADDING,
    page: 0,
    canvases: [canvas],
  };

  drawTitlePage(rc, content, subjectName, lessonName);

  // Overview
  if (content.overview) {
    drawParagraph(rc, content.overview);
    rc.y += 10;
  }

  // Warning
  if (content.imageQuality === "unclear") {
    ensureSpace(rc, 60);
    rc.ctx.fillStyle = COLORS.warningBg;
    rc.ctx.strokeStyle = COLORS.warningBorder;
    rc.ctx.lineWidth = 1;
    const warningText = "The image was difficult to read. Try uploading a clearer photo for a better summary.";
    rc.ctx.font = `${CONTENT_SIZE}px Caveat, cursive`;
    const lines = wrapText(rc.ctx, warningText, PAGE_WIDTH - PADDING - LEFT_MARGIN - 32);
    const boxH = lines.length * LINE_HEIGHT + 24;
    rc.ctx.fillRect(LEFT_MARGIN, rc.y - 8, PAGE_WIDTH - PADDING - LEFT_MARGIN, boxH);
    rc.ctx.strokeRect(LEFT_MARGIN, rc.y - 8, PAGE_WIDTH - PADDING - LEFT_MARGIN, boxH);
    rc.ctx.fillStyle = COLORS.warning;
    for (const line of lines) {
      rc.ctx.fillText(line, LEFT_MARGIN + 16, rc.y + 8);
      rc.y += LINE_HEIGHT;
    }
    rc.y += SECTION_GAP;
  }

  // Sections
  for (const section of content.sections || []) {
    drawHeading(rc, section.heading);
    if (section.content) {
      drawParagraph(rc, section.content);
      rc.y += 4;
    }
    const bullets = section.bulletPoints?.length > 0 ? section.bulletPoints : section.items ?? [];
    for (const bullet of bullets) {
      drawBulletItem(rc, bullet);
    }
    rc.y += SECTION_GAP / 2;
  }

  // Definitions
  if (content.definitions?.length > 0) {
    drawHeading(rc, "Definitions");
    for (const def of content.definitions) {
      const text = `${def.term}: ${def.definition}`;
      rc.ctx.font = `500 ${ITEM_SIZE}px Caveat, cursive`;
      const maxWidth = PAGE_WIDTH - PADDING - LEFT_MARGIN;
      // Draw term with highlight
      const termPart = `${def.term}:`;
      const defPart = ` ${def.definition}`;
      const termLines = wrapText(rc.ctx, termPart, maxWidth);
      for (let i = 0; i < termLines.length; i++) {
        ensureSpace(rc, LINE_HEIGHT);
        if (i === termLines.length - 1) {
          // Draw term with highlight then definition on same line
          const termW = rc.ctx.measureText(termLines[i]).width;
          rc.ctx.fillStyle = COLORS.highlight;
          rc.ctx.fillRect(LEFT_MARGIN, rc.y - ITEM_SIZE + 4, termW, ITEM_SIZE);
        }
        rc.ctx.fillStyle = COLORS.text;
        rc.ctx.font = `700 ${ITEM_SIZE}px Caveat, cursive`;
        rc.ctx.fillText(termLines[i], LEFT_MARGIN, rc.y);
        rc.y += LINE_HEIGHT;
      }
      // Draw definition part continuing
      rc.ctx.font = `500 ${ITEM_SIZE}px Caveat, cursive`;
      const defLines = wrapText(rc.ctx, defPart.trim(), maxWidth);
      for (const dl of defLines) {
        ensureSpace(rc, LINE_HEIGHT);
        rc.ctx.fillStyle = COLORS.text;
        rc.ctx.fillText(dl, LEFT_MARGIN, rc.y);
        rc.y += LINE_HEIGHT;
      }
    }
    rc.y += SECTION_GAP / 2;
  }

  // Formulas
  if (content.formulas?.length > 0) {
    drawHeading(rc, "Formulas");
    for (const f of content.formulas) {
      if (f.name) {
        drawParagraph(rc, f.name, CONTENT_SIZE, COLORS.text);
      }
      // Formula box
      rc.ctx.font = `600 26px Caveat, cursive`;
      const formulaW = rc.ctx.measureText(f.formula).width + 28;
      ensureSpace(rc, 40);
      rc.ctx.fillStyle = COLORS.purpleLight;
      rc.ctx.fillRect(LEFT_MARGIN, rc.y - 22, formulaW, 32);
      rc.ctx.fillStyle = COLORS.text;
      rc.ctx.fillText(f.formula, LEFT_MARGIN + 14, rc.y);
      rc.y += 36;
      if (f.explanation) {
        drawParagraph(rc, f.explanation, SMALL_SIZE, COLORS.muted);
      }
      rc.y += 8;
    }
    rc.y += SECTION_GAP / 2;
  }

  // Steps
  if (content.steps?.length > 0) {
    drawHeading(rc, "Steps");
    for (const step of content.steps) {
      drawNumberedItem(rc, `${step.stepNumber || 0}.`, step.description);
    }
    rc.y += SECTION_GAP / 2;
  }

  // Important Dates
  if (content.importantDates?.length > 0) {
    drawHeading(rc, "Important Dates");
    for (const d of content.importantDates) {
      drawBulletItem(rc, `${d.date}${d.event ? " — " + d.event : ""}`);
    }
    rc.y += SECTION_GAP / 2;
  }

  // Comparisons
  if (content.comparisons?.length > 0) {
    drawHeading(rc, "Comparisons");
    for (const c of content.comparisons) {
      drawParagraph(rc, c.aspect, CONTENT_SIZE, COLORS.text);
      drawParagraph(rc, `A: ${c.optionA}   B: ${c.optionB}`, SMALL_SIZE, COLORS.muted);
    }
    rc.y += SECTION_GAP / 2;
  }

  // Diagram Notes
  if (content.diagramNotes?.length > 0) {
    drawHeading(rc, "Diagram Notes");
    for (const d of content.diagramNotes) {
      drawBulletItem(rc, `${d.label}${d.description ? ": " + d.description : ""}`);
    }
    rc.y += SECTION_GAP / 2;
  }

  // Examples
  if (content.examples?.length > 0) {
    drawHeading(rc, "Examples");
    for (const ex of content.examples) {
      drawBulletItem(rc, ex);
    }
    rc.y += SECTION_GAP / 2;
  }

  // Key Points
  if (content.keyPoints?.length > 0) {
    drawHeading(rc, "Important Points");
    for (const point of content.keyPoints) {
      drawBulletItem(rc, point, "★", true);
    }
    rc.y += SECTION_GAP / 2;
  }

  // Keywords
  if (content.keywords?.length > 0) {
    drawHeading(rc, "Keywords");
    let x = LEFT_MARGIN;
    rc.ctx.font = `${ITEM_SIZE}px Caveat, cursive`;
    for (const kw of content.keywords) {
      const w = rc.ctx.measureText(kw).width + 20;
      if (x + w > PAGE_WIDTH - PADDING) {
        x = LEFT_MARGIN;
        rc.y += ITEM_SIZE + 12;
      }
      ensureSpace(rc, ITEM_SIZE + 12);
      rc.ctx.fillStyle = COLORS.purpleLightTag;
      rc.ctx.fillRect(x, rc.y - ITEM_SIZE + 4, w, ITEM_SIZE + 4);
      rc.ctx.fillStyle = COLORS.text;
      rc.ctx.fillText(kw, x + 10, rc.y);
      x += w + 8;
    }
    rc.y += SECTION_GAP;
  }

  // Footer on last page
  ensureSpace(rc, 40);
  rc.y += 10;
  rc.ctx.strokeStyle = COLORS.sep;
  rc.ctx.lineWidth = 2;
  rc.ctx.setLineDash([4, 4]);
  rc.ctx.beginPath();
  rc.ctx.moveTo(LEFT_MARGIN, rc.y);
  rc.ctx.lineTo(PAGE_WIDTH - PADDING, rc.y);
  rc.ctx.stroke();
  rc.ctx.setLineDash([]);
  rc.y += 24;
  rc.ctx.font = `${FOOTER_SIZE}px Caveat, cursive`;
  rc.ctx.fillStyle = COLORS.muted;
  rc.ctx.textAlign = "center";
  rc.ctx.fillText("~ Notee revision sheet ~", PAGE_WIDTH / 2, rc.y);
  rc.ctx.textAlign = "left";

  return rc.canvases;
}

export async function downloadPNG(
  content: SummaryContent,
  subjectName?: string,
  lessonName?: string
): Promise<void> {
  await document.fonts.ready;
  const canvases = renderContent(content, subjectName, lessonName);

  for (let i = 0; i < canvases.length; i++) {
    const canvas = canvases[i];
    const link = document.createElement("a");
    link.download = canvases.length === 1 ? "Notee-Summary.png" : `Notee-Summary-${i + 1}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
}

export async function downloadPDF(
  content: SummaryContent,
  subjectName?: string,
  lessonName?: string
): Promise<void> {
  await document.fonts.ready;
  const canvases = renderContent(content, subjectName, lessonName);

  const images: { dataUrl: string; width: number; height: number }[] = [];
  for (const canvas of canvases) {
    images.push({
      dataUrl: canvas.toDataURL("image/jpeg", 0.92),
      width: canvas.width,
      height: canvas.height,
    });
  }

  const pdfBytes = buildSimplePDF(images);
  const blob = new Blob([pdfBytes], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.download = "Notee-Summary.pdf";
  link.href = url;
  link.click();
  URL.revokeObjectURL(url);
}

function buildSimplePDF(images: { dataUrl: string; width: number; height: number }[]): ArrayBuffer {
  const catalogNum = 1;
  const pagesNum = 2;
  const pageRefs: string[] = [];

  for (let i = 0; i < images.length; i++) {
    pageRefs.push(`${5 + i * 3} 0 R`);
  }

  const encoder = new TextEncoder();
  const parts: Uint8Array[] = [];
  let offset = 0;

  function addText(text: string) {
    const bytes = encoder.encode(text);
    parts.push(bytes);
    offset += bytes.length;
  }

  addText("%PDF-1.4\n%\xff\xff\xff\xff\n");

  const objOffsets: number[] = [];

  objOffsets[catalogNum] = offset;
  addText(`${catalogNum} 0 obj\n<< /Type /Catalog /Pages ${pagesNum} 0 R >>\nendobj\n`);

  objOffsets[pagesNum] = offset;
  addText(`${pagesNum} 0 obj\n<< /Type /Pages /Kids [${pageRefs.join(" ")}] /Count ${pageRefs.length} >>\nendobj\n`);

  for (let i = 0; i < images.length; i++) {
    const img = images[i];
    const base64 = img.dataUrl.split(",")[1];
    const imgBytes = atob(base64);
    const imgArray = new Uint8Array(imgBytes.length);
    for (let j = 0; j < imgBytes.length; j++) imgArray[j] = imgBytes.charCodeAt(j);

    const pageWidth = img.width * 0.375;
    const pageHeight = img.height * 0.375;

    objOffsets[3 + i * 3] = offset;
    addText(`${3 + i * 3} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${img.width} /Height ${img.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imgArray.length} >>\nstream\n`);
    parts.push(imgArray);
    offset += imgArray.length;
    addText("\nendstream\nendobj\n");

    objOffsets[4 + i * 3] = offset;
    const contentStr = `q\n${pageWidth} 0 0 ${pageHeight} 0 0 cm\n/Im${3 + i * 3} Do\nQ\n`;
    addText(`${4 + i * 3} 0 obj\n<< /Length ${contentStr.length} >>\nstream\n${contentStr}endstream\nendobj\n`);

    objOffsets[5 + i * 3] = offset;
    addText(`${5 + i * 3} 0 obj\n<< /Type /Page /Parent ${pagesNum} 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /XObject << /Im${3 + i * 3} ${3 + i * 3} 0 R >> >> /Contents ${4 + i * 3} 0 R >>\nendobj\n`);
  }

  const xrefOffset = offset;
  const totalObjs = 2 + images.length * 3;
  addText(`xref\n0 ${totalObjs + 1}\n0000000000 65535 f \n`);
  for (let i = 1; i <= totalObjs; i++) {
    addText(`${String(objOffsets[i] || 0).padStart(10, "0")} 00000 n \n`);
  }

  addText(`trailer\n<< /Size ${totalObjs + 1} /Root ${catalogNum} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`);

  const totalLength = parts.reduce((sum, p) => sum + p.length, 0);
  const result = new Uint8Array(totalLength);
  let pos = 0;
  for (const part of parts) {
    result.set(part, pos);
    pos += part.length;
  }

  return result.buffer;
}
