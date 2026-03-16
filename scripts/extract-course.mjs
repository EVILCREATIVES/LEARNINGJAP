/**
 * One-time course extraction script.
 * Uploads both PDFs to Gemini Files API, extracts full structured course data,
 * and writes it to lib/course-data.json which the app loads at runtime.
 *
 * Run ONCE after setting your API key:
 *   node scripts/extract-course.mjs
 *
 * Requires: GOOGLE_API_KEY in .env.local
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import { GoogleAIFileManager } from '@google/generative-ai/server';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

// Load .env.local
const envFile = path.join(ROOT, '.env.local');
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split('\n')) {
    const [k, ...v] = line.split('=');
    if (k && v.length) process.env[k.trim()] = v.join('=').trim();
  }
}

const API_KEY = process.env.GOOGLE_API_KEY;
if (!API_KEY) {
  console.error('❌ GOOGLE_API_KEY not found. Add it to .env.local first.');
  process.exit(1);
}

const genAI = new GoogleGenerativeAI(API_KEY);
const fileManager = new GoogleAIFileManager(API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-3.1-flash-lite-preview' });

async function uploadPDF(filePath, displayName) {
  const exists = fs.existsSync(filePath);
  if (!exists) {
    console.warn(`⚠️  ${displayName} not found at ${filePath}, skipping.`);
    return null;
  }
  console.log(`📤 Uploading ${displayName}...`);
  const response = await fileManager.uploadFile(filePath, {
    mimeType: 'application/pdf',
    displayName,
  });
  console.log(`✅ Uploaded: ${response.file.uri}`);
  return response.file;
}

async function extractLessonsFromPDF(file, bookName) {
  if (!file) return [];

  console.log(`\n🔍 Analyzing ${bookName} with Gemini...`);

  const prompt = `You are analyzing the Japanese textbook "${bookName}".

Read through this entire textbook PDF and extract ALL lessons/chapters. For each lesson/chapter output a structured JSON object.

Return a JSON array of lessons in this exact format:
[
  {
    "lessonNumber": 1,
    "title": "Japanese title if present",
    "titleEn": "English equivalent",
    "topic": "One sentence describing what this lesson teaches",
    "jlptLevel": "N5",
    "grammar": [
      {
        "pattern": "NはNです",
        "structure": "Topic は Predicate です",
        "explanation": "Full English explanation of when and how to use this",
        "examples": [
          { "japanese": "わたしは がくせいです。", "romaji": "Watashi wa gakusei desu.", "english": "I am a student." },
          { "japanese": "これは ほんです。", "romaji": "Kore wa hon desu.", "english": "This is a book." }
        ]
      }
    ],
    "vocabulary": [
      { "japanese": "がくせい", "reading": "がくせい", "romaji": "gakusei", "english": "student", "type": "noun" }
    ],
    "keyPhrases": [
      { "japanese": "はじめまして。", "romaji": "Hajimemashite.", "english": "Nice to meet you." }
    ],
    "culturalNote": "Brief cultural context relevant to this lesson",
    "writingPrompt": "A writing exercise prompt for this lesson's content",
    "pronunciationFocus": "Which sounds or patterns to focus on for pronunciation practice"
  }
]

Include ALL lessons from the book.
For grammar: include every grammar point introduced in the lesson, with 2-3 examples each.
For vocabulary: include ALL vocabulary words from the lesson (typically 15-30 words per lesson).
Return ONLY valid JSON array, no markdown wrapper.`;

  const result = await model.generateContent([
    {
      fileData: {
        mimeType: 'application/pdf',
        fileUri: file.uri,
      },
    },
    { text: prompt },
  ]);

  const text = result.response.text().replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

  try {
    const lessons = JSON.parse(text);
    console.log(`✅ Extracted ${lessons.length} lessons from ${bookName}`);
    return lessons;
  } catch (e) {
    console.error(`❌ Failed to parse ${bookName} response:`, e.message);
    console.error('Raw response (first 500 chars):', text.slice(0, 500));
    return [];
  }
}

async function mergeCourses(minnaLessons, genkiLessons) {
  console.log('\n🔀 Merging and deduplicating lessons...');

  // Use Minna as primary, enrich with Genki insights
  const merged = minnaLessons.map((lesson, i) => {
    const genkiLesson = genkiLessons[i];
    if (!genkiLesson) return { ...lesson, source: 'minna' };

    // Merge vocabulary (deduplicate by japanese)
    const vocabMap = new Map();
    for (const v of [...(lesson.vocabulary || []), ...(genkiLesson.vocabulary || [])]) {
      vocabMap.set(v.japanese, v);
    }

    // Merge grammar (deduplicate by pattern)
    const grammarMap = new Map();
    for (const g of [...(lesson.grammar || []), ...(genkiLesson.grammar || [])]) {
      grammarMap.set(g.pattern, g);
    }

    return {
      ...lesson,
      source: 'minna+genki',
      vocabulary: Array.from(vocabMap.values()),
      grammar: Array.from(grammarMap.values()),
      genkiNotes: genkiLesson.culturalNote,
    };
  });

  // Append any extra Genki-only lessons
  if (genkiLessons.length > minnaLessons.length) {
    const extras = genkiLessons.slice(minnaLessons.length).map((l) => ({
      ...l,
      source: 'genki',
    }));
    merged.push(...extras);
  }

  return merged;
}

async function main() {
  console.log('🌸 NihongoAI — Course Extraction Script');
  console.log('========================================\n');

  const minnePath = path.join(ROOT, 'DOCS', 'MINNAnoNIHONGO.pdf');
  const genkiPath = path.join(ROOT, 'DOCS', 'GENKI.pdf');

  const [minnaFile, genkiFile] = await Promise.all([
    uploadPDF(minnePath, 'Minna no Nihongo'),
    uploadPDF(genkiPath, 'Genki'),
  ]);

  const [minnaLessons, genkiLessons] = await Promise.all([
    extractLessonsFromPDF(minnaFile, 'Minna no Nihongo'),
    extractLessonsFromPDF(genkiFile, 'Genki'),
  ]);

  if (minnaLessons.length === 0 && genkiLessons.length === 0) {
    console.error('❌ No lessons extracted from either book. Check your API key and PDFs.');
    process.exit(1);
  }

  const lessons = await mergeCourses(minnaLessons, genkiLessons);

  const courseData = {
    extractedAt: new Date().toISOString(),
    totalLessons: lessons.length,
    sources: ['Minna no Nihongo I & II', 'Genki I & II'],
    lessons: lessons.map((l, i) => ({ ...l, id: `lesson-${i + 1}` })),
  };

  const outPath = path.join(ROOT, 'lib', 'course-data.json');
  fs.writeFileSync(outPath, JSON.stringify(courseData, null, 2), 'utf8');

  console.log(`\n🎉 Done! Course data saved to lib/course-data.json`);
  console.log(`   ${courseData.totalLessons} lessons extracted`);
  console.log(`   Restart the dev server to apply: npm run dev`);

  // Clean up uploaded files
  try {
    if (minnaFile) await fileManager.deleteFile(minnaFile.name);
    if (genkiFile) await fileManager.deleteFile(genkiFile.name);
    console.log('\n🧹 Cleaned up uploaded files from Gemini.');
  } catch {
    // Non-fatal
  }
}

main().catch((e) => {
  console.error('Fatal error:', e);
  process.exit(1);
});
