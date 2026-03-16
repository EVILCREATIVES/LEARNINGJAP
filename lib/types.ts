// Shared TypeScript types for the app

export interface Lesson {
  id: string;
  chapter: number;
  title: string;
  titleJa: string;
  grammar: GrammarPoint[];
  vocabulary: VocabItem[];
  source: 'minna' | 'genki';
  difficulty: 1 | 2 | 3 | 4 | 5;
}

export interface GrammarPoint {
  pattern: string;
  explanation: string;
  examples: { japanese: string; romaji: string; english: string }[];
}

export interface VocabItem {
  japanese: string;
  reading: string;
  english: string;
  partOfSpeech: string;
}

export interface Exercise {
  id: string;
  type: 'fill-blank' | 'translate-to-ja' | 'translate-to-en' | 'conjugation' | 'choose-correct';
  question: string;
  options?: string[];
  answer: string;
  explanation: string;
  grammarPoint?: string;
}

export interface StudyPlan {
  dailyGoalMinutes: number;
  weeks: StudyWeek[];
}

export interface StudyWeek {
  weekNumber: number;
  theme: string;
  days: StudyDay[];
  focusLessons?: number[];
}

export interface StudyDay {
  day: string;
  tasks: StudyTask[];
  estimatedMinutes: number;
}

export interface StudyTask {
  type: 'lesson' | 'exercise' | 'review' | 'pronunciation';
  title: string;
  description: string;
  lessonId?: string;
}

export interface EvaluationResult {
  score: number;
  corrections: Correction[];
  encouragement: string;
  tips: string[];
  correctedText: string;
}

export interface Correction {
  original: string;
  corrected: string;
  explanation: string;
  ruleType: 'grammar' | 'vocab' | 'particle' | 'conjugation' | 'spelling';
}

export interface PronunciationResult {
  score: number;
  feedback: string;
  soundsToImprove: string[];
  modelAudio?: string;
  transcript: string;
  encouragement: string;
}

export interface ParsedPDF {
  source: 'minna' | 'genki';
  totalPages: number;
  text: string;
  chapters: ParsedChapter[];
}

export interface ParsedChapter {
  number: number;
  title: string;
  rawText: string;
}

export interface UserProgress {
  lessonsCompleted: string[];
  exerciseScores: Record<string, number>;
  pronunciationScores: number[];
  currentStreak: number;
  totalStudyMinutes: number;
  startedAt: string;
}
