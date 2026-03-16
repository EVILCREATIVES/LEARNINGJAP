import { NextRequest, NextResponse } from 'next/server';
import { getTextModel } from '@/lib/gemini';
import { getCourseData } from '@/lib/course-data';

export async function POST(req: NextRequest) {
  try {
    const { dailyMinutes = 30, weeks = 4, startLesson = 1 } = await req.json();

    const course = getCourseData();
    const relevantLessons = course.lessons.slice(startLesson - 1, startLesson - 1 + weeks * 3);

    const lessonSummary = relevantLessons
      .map((l) => `Lesson ${l.lessonNumber}: ${l.titleEn} — ${l.topic} (${l.grammar.length} grammar points, ${l.vocabulary.length} vocab words)`)
      .join('\n');

    const model = getTextModel();

    const prompt = `You are a Japanese language teacher creating a personalised study plan.

The student can study ${dailyMinutes} minutes per day.
Course sources: ${course.sources.join(', ')}

Lessons to cover over ${weeks} weeks:
${lessonSummary}

Create a realistic, motivating ${weeks}-week plan. Return ONLY valid JSON:
{
  "dailyGoalMinutes": ${dailyMinutes},
  "weeks": [
    {
      "weekNumber": 1,
      "theme": "Theme headline for this week",
      "focusLessons": [1, 2],
      "days": [
        {
          "day": "Monday",
          "estimatedMinutes": ${dailyMinutes},
          "tasks": [
            {
              "type": "lesson",
              "title": "Short task title",
              "description": "What specifically to do — reference exact grammar/vocab from the lesson",
              "lessonNumber": 1
            }
          ]
        }
      ]
    }
  ]
}

Task types: "lesson" (new content), "exercise" (drills), "review" (flashcards/recall), "pronunciation" (speaking practice), "writing" (composition).
Saturday = lighter load. Sunday = full review of the week.
Each task description should be SPECIFIC — name the grammar pattern or vocabulary set.
Return ONLY valid JSON, no markdown.`;

    const result = await model.generateContent(prompt);
    const text = result.response.text().replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const plan = JSON.parse(text);
    return NextResponse.json(plan);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to generate study plan';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
