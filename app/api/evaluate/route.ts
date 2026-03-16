import { NextRequest, NextResponse } from 'next/server';
import { getTextModel } from '@/lib/gemini';
import { getLessonByNumber } from '@/lib/course-data';

export async function POST(req: NextRequest) {
  try {
    const { text, lessonNumber, writingPrompt = '' } = await req.json();

    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      return NextResponse.json({ error: 'text is required' }, { status: 400 });
    }

    const lesson = lessonNumber ? getLessonByNumber(lessonNumber) : null;
    const lessonContext = lesson
      ? `This is Lesson ${lesson.lessonNumber}: "${lesson.titleEn}". Grammar taught: ${lesson.grammar.map((g) => g.pattern).join(', ')}.`
      : '';

    const model = getTextModel();

    const prompt = `You are an expert Japanese language teacher.
${lessonContext}

Writing prompt given to student: "${writingPrompt}"

Student wrote:
"""
${text}
"""

Evaluate their writing. Return ONLY valid JSON:
{
  "score": 85,
  "correctedText": "The corrected version",
  "corrections": [
    {
      "original": "wrong part",
      "corrected": "correct version",
      "explanation": "Why this is wrong and what the rule is",
      "ruleType": "particle"
    }
  ],
  "encouragement": "A warm encouraging message",
  "tips": ["Specific tip", "Another tip"],
  "grammarUsed": ["List grammar patterns the student used correctly"]
}

ruleType options: grammar, vocab, particle, conjugation, spelling
Score 0-100. Be encouraging and specific.
Return ONLY valid JSON.`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text().replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const evaluation = JSON.parse(responseText);
    return NextResponse.json(evaluation);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to evaluate writing';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
