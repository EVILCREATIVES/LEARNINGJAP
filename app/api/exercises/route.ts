import { NextRequest, NextResponse } from 'next/server';
import { getExerciseModel } from '@/lib/gemini';
import { getLessonByNumber } from '@/lib/course-data';

export async function POST(req: NextRequest) {
  try {
    const { lessonNumber = 1, count = 6, type = 'mixed' } = await req.json();

    const lesson = getLessonByNumber(lessonNumber);
    if (!lesson) {
      return NextResponse.json({ error: `Lesson ${lessonNumber} not found` }, { status: 404 });
    }

    const model = getExerciseModel();

    const grammarSummary = lesson.grammar
      .map((g) => `${g.pattern}: ${g.explanation}\nExamples: ${g.examples.map((e) => e.japanese).join(' / ')}`)
      .join('\n\n');

    const vocabList = lesson.vocabulary
      .map((v) => `${v.japanese} (${v.romaji}) = ${v.english} [${v.type}]`)
      .join(', ');

    const keyPhraseList = lesson.keyPhrases
      .map((p) => `${p.japanese} = ${p.english}`)
      .join(' | ');

    const typeInstructions: Record<string, string> = {
      mixed: 'Mix of: fill-blank, translate-to-ja, translate-to-en, choose-correct.',
      'fill-blank': 'All fill-in-the-blank. Use ___ for the blank. Draw blanks from the grammar patterns.',
      'translate-to-ja': 'All: translate English → Japanese using this lesson\'s content.',
      'translate-to-en': 'All: translate Japanese → English using this lesson\'s content.',
      conjugation: 'All focus on inflecting the verbs/adjectives from this lesson.',
      'choose-correct': 'Multiple choice — exactly 4 options each.',
    };

    const prompt = `You are a Japanese language teacher writing exercises for a lesson.

LESSON ${lesson.lessonNumber}: ${lesson.titleEn} (${lesson.title})
TOPIC: ${lesson.topic}

GRAMMAR TAUGHT:
${grammarSummary}

VOCABULARY:
${vocabList}

KEY PHRASES:
${keyPhraseList}

Generate EXACTLY ${count} exercises. ${typeInstructions[type] ?? typeInstructions.mixed}

Rules:
- Use ONLY vocabulary and grammar from this lesson.
- Exercises must be learnable with just what was taught in this lesson.
- Vary difficulty from easy to slightly challenging.
- For fill-blank: use ___ for the blank.
- For choose-correct: provide exactly 4 options as an array.

Return ONLY a JSON array:
[
  {
    "id": "ex1",
    "type": "fill-blank",
    "question": "これ___ほんです。",
    "options": null,
    "answer": "は",
    "explanation": "は (wa) is the topic marker particle. This follows the Nは Nです pattern.",
    "grammarPoint": "Nは Nです"
  }
]

Return ONLY valid JSON array, no markdown.`;

    const result = await model.generateContent(prompt);
    const text = result.response.text().replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const exercises = JSON.parse(text);
    return NextResponse.json({ exercises, lessonTitle: lesson.titleEn, lessonNumber });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to generate exercises';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
