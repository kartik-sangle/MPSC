import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  CUSTOM_SUBJECT_LABELS,
  customTrickRowToCard,
  parseRawPdfTextToTrickCards,
  SUBJECT_ID_TO_LABEL,
  SUBJECT_LABEL_TO_ID,
} from '../../../server/src/services/pdfTrickParser.ts';
import type { PdfTrickCardDraft, TrickSubjectId } from '../types';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export {
  CUSTOM_SUBJECT_LABELS,
  customTrickRowToCard,
  parseRawPdfTextToTrickCards,
  SUBJECT_ID_TO_LABEL,
  SUBJECT_LABEL_TO_ID,
};

/**
 * Extracts plain text from an uploaded PDF completely in browser memory.
 * Never persists, embeds, or displays the PDF binary.
 */
export async function extractTextFromPdfFile(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
  const pdfDoc = await loadingTask.promise;

  try {
    const pages: string[] = [];
    for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
      const page = await pdfDoc.getPage(pageNum);
      const textContent = await page.getTextContent();
      const lines: string[] = [];
      let currentLine = '';
      let lastY: number | null = null;

      for (const item of textContent.items) {
        if (!('str' in item)) continue;
        const text = item.str;
        const y = Array.isArray(item.transform) ? Number(item.transform[5]) : null;
        if (lastY !== null && y !== null && Math.abs(y - lastY) > 4 && currentLine.trim()) {
          lines.push(currentLine.trim());
          currentLine = text;
        } else {
          currentLine += currentLine && text && !currentLine.endsWith(' ') ? ` ${text}` : text;
        }
        if (y !== null) lastY = y;
      }
      if (currentLine.trim()) lines.push(currentLine.trim());
      if (lines.length > 0) pages.push(lines.join('\n'));
    }

    return pages.join('\n\n').trim();
  } finally {
    await loadingTask.destroy().catch(() => {});
  }
}

export async function extractTrickCardsInBrowser(
  file: File,
  subjectFilter?: TrickSubjectId | 'all'
): Promise<PdfTrickCardDraft[]> {
  const rawText = await extractTextFromPdfFile(file);
  if (rawText.trim().length < 30) {
    throw new Error(
      'Could not extract selectable text from this PDF. Please upload a text-based PDF.'
    );
  }
  const cards = parseRawPdfTextToTrickCards(rawText, subjectFilter);
  if (cards.length === 0) {
    throw new Error('No structured tricks or study notes could be extracted from this PDF.');
  }
  return cards;
}
