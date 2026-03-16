import path from 'path';
import fs from 'fs';
import type { ParsedPDF, ParsedChapter } from './types';

const DOCS_DIR = path.join(process.cwd(), 'DOCS');

export function getPDFPath(source: 'minna' | 'genki'): string {
  const files: Record<string, string> = {
    minna: 'MINNAnoNIHONGO.pdf',
    genki: 'GENKI.pdf',
  };
  return path.join(DOCS_DIR, files[source]);
}

export async function parsePDF(source: 'minna' | 'genki'): Promise<ParsedPDF> {
  const pdfPath = getPDFPath(source);

  if (!fs.existsSync(pdfPath)) {
    throw new Error(`PDF not found: ${pdfPath}`);
  }

  // Dynamic import to avoid SSR issues
  const pdfParse = (await import('pdf-parse')).default;
  const dataBuffer = fs.readFileSync(pdfPath);
  const data = await pdfParse(dataBuffer);

  const chapters = extractChapters(data.text, source);

  return {
    source,
    totalPages: data.numpages,
    text: data.text,
    chapters,
  };
}

function extractChapters(text: string, source: 'minna' | 'genki'): ParsedChapter[] {
  const chapters: ParsedChapter[] = [];

  if (source === 'minna') {
    // Minna no Nihongo chapter pattern: "第１課", "第２課", etc.
    const chapterPattern = /第(\d+)課([^\n]*)/g;
    const matches: { index: number; num: number; title: string }[] = [];
    let m: RegExpExecArray | null;

    while ((m = chapterPattern.exec(text)) !== null) {
      matches.push({ index: m.index, num: parseInt(m[1]), title: m[2].trim() });
    }

    for (let i = 0; i < matches.length; i++) {
      const start = matches[i].index;
      const end = matches[i + 1]?.index ?? text.length;
      chapters.push({
        number: matches[i].num,
        title: matches[i].title || `Lesson ${matches[i].num}`,
        rawText: text.slice(start, end).slice(0, 3000), // Limit to 3k chars per chapter
      });
    }
  } else {
    // Genki chapter pattern: "LESSON 1", "Chapter 1", or "Lesson 1"
    const chapterPattern = /(?:LESSON|Lesson|Chapter)\s+(\d+)[:\s]*([^\n]*)/g;
    const matches: { index: number; num: number; title: string }[] = [];
    let m: RegExpExecArray | null;

    while ((m = chapterPattern.exec(text)) !== null) {
      matches.push({ index: m.index, num: parseInt(m[1]), title: m[2].trim() });
    }

    for (let i = 0; i < Math.min(matches.length, 23); i++) {
      const start = matches[i].index;
      const end = matches[i + 1]?.index ?? text.length;
      chapters.push({
        number: matches[i].num,
        title: matches[i].title || `Lesson ${matches[i].num}`,
        rawText: text.slice(start, end).slice(0, 3000),
      });
    }
  }

  // Fallback: if no chapters found, split by pages (estimated)
  if (chapters.length === 0) {
    const chunkSize = 2000;
    const totalChunks = Math.min(Math.ceil(text.length / chunkSize), 25);
    for (let i = 0; i < totalChunks; i++) {
      chapters.push({
        number: i + 1,
        title: `Section ${i + 1}`,
        rawText: text.slice(i * chunkSize, (i + 1) * chunkSize),
      });
    }
  }

  return chapters;
}

export function getPDFContext(chapters: ParsedChapter[], maxChapters = 3): string {
  return chapters
    .slice(0, maxChapters)
    .map((c) => `=== Chapter ${c.number}: ${c.title} ===\n${c.rawText}`)
    .join('\n\n');
}
