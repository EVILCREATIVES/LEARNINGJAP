import { NextRequest, NextResponse } from 'next/server';
import { getAudioModel } from '@/lib/gemini';
import { getLessonByNumber } from '@/lib/course-data';

export async function POST(req: NextRequest) {
  try {
    const { audioBase64, mimeType = 'audio/webm', targetPhrase, targetRomaji, lessonNumber } = await req.json();

    if (!audioBase64 || !targetPhrase) {
      return NextResponse.json({ error: 'audioBase64 and targetPhrase are required' }, { status: 400 });
    }

    const lesson = lessonNumber ? getLessonByNumber(lessonNumber) : null;
    const lessonContext = lesson
      ? `This phrase is from Lesson ${lesson.lessonNumber}: "${lesson.titleEn}". Pronunciation focus for this lesson: ${lesson.pronunciationFocus}`
      : '';

    const model = getAudioModel();

    const prompt = `You are a Japanese pronunciation coach.
${lessonContext}

The student was asked to say: "${targetPhrase}"${targetRomaji ? ` (${targetRomaji})` : ''}.

Listen to their recording and give constructive pronunciation feedback. Return ONLY valid JSON:
{
  "score": 78,
  "transcript": "What you heard them say (in Japanese script)",
  "feedback": "Detailed pronunciation feedback — what was good, what needs work",
  "soundsToImprove": [
    "Specific mora/sound that needs work with explanation of how to fix it"
  ],
  "encouragement": "Warm encouraging message",
  "tips": [
    "Practical tip for improving a specific sound in this phrase"
  ],
  "nativeComparison": "How a native speaker would pronounce this differently"
}

Score 0-100. 90+=near-native. 70-89=good. 50-69=understandable. Below 50=needs work.
If audio is unclear, give score 50 with general tips.
Return ONLY valid JSON.`;

    const result = await model.generateContent([
      { inlineData: { mimeType, data: audioBase64 } },
      { text: prompt },
    ]);

    const responseText = result.response.text().replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const evaluation = JSON.parse(responseText);
    return NextResponse.json(evaluation);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to evaluate pronunciation';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
