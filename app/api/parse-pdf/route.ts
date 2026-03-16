import { NextResponse } from 'next/server';
import { getCourseData } from '@/lib/course-data';

export async function GET() {
  const course = getCourseData();
  return NextResponse.json({
    totalLessons: course.totalLessons,
    sources: course.sources,
    extractedAt: course.extractedAt,
    lessons: course.lessons.map((l) => ({
      id: l.id,
      lessonNumber: l.lessonNumber,
      title: l.title,
      titleEn: l.titleEn,
      topic: l.topic,
      jlptLevel: l.jlptLevel,
      vocabCount: l.vocabulary.length,
      grammarCount: l.grammar.length,
    })),
  });
}
