import { NextRequest, NextResponse } from 'next/server';
import { getTextModel } from '@/lib/gemini';
import { getLessons, getLessonByNumber } from '@/lib/course-data';

export async function GET() {
  const lessons = getLessons();
  return NextResponse.json(
    lessons.map((l) => ({
      id: l.id,
      lessonNumber: l.lessonNumber,
      title: l.title,
      titleEn: l.titleEn,
      topic: l.topic,
      jlptLevel: l.jlptLevel,
    }))
  );
}

export async function POST(req: NextRequest) {
  try {
    const { lessonNumber = 1 } = await req.json();
    const lesson = getLessonByNumber(lessonNumber);

    if (!lesson) {
      return NextResponse.json({ error: `Lesson ${lessonNumber} not found` }, { status: 404 });
    }

    // Use Gemini to enrich the lesson with extra explanations and cultural depth
    const model = getTextModel();
    const prompt = `You are a Japanese language teacher. Enrich the following lesson with richer explanations.

Lesson: ${lesson.titleEn} (${lesson.title})
Topic: ${lesson.topic}

Grammar points: ${lesson.grammar.map((g) => g.pattern).join(', ')}
Vocabulary count: ${lesson.vocabulary.length} words

Provide a JSON response with:
{
  "teacherIntro": "A warm 2-3 sentence introduction to this lesson as a teacher would give",
  "grammarTips": [
    { "pattern": "same pattern as input", "tip": "A practical memory tip or common mistake warning" }
  ],
  "listeningTip": "One specific advice for listening/pronunciation in this lesson",
  "usageWarning": "One common mistake beginners make with the grammar in this lesson"
}
Return ONLY valid JSON.`;

    const result = await model.generateContent(prompt);
    const text = result.response.text().replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    let enrichment = {};
    try { enrichment = JSON.parse(text); } catch { /* non-fatal */ }

    return NextResponse.json({ ...lesson, ...enrichment });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to load lesson';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
