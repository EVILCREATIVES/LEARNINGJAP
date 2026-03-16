'use client';

import { useState, useEffect } from 'react';
import { BookOpen, Loader2, Volume2, ChevronDown, ChevronUp, ChevronRight, ChevronLeft, Star } from 'lucide-react';
import clsx from 'clsx';

interface GrammarPoint {
  pattern: string;
  structure: string;
  explanation: string;
  examples: { japanese: string; romaji: string; english: string }[];
  tip?: string;
}
interface VocabItem {
  japanese: string;
  reading: string;
  romaji: string;
  english: string;
  type: string;
}
interface LessonSummary {
  id: string;
  lessonNumber: number;
  title: string;
  titleEn: string;
  topic: string;
  jlptLevel: string;
}
interface FullLesson extends LessonSummary {
  grammar: GrammarPoint[];
  vocabulary: VocabItem[];
  keyPhrases: { japanese: string; romaji: string; english: string }[];
  culturalNote: string;
  writingPrompt: string;
  pronunciationFocus: string;
  teacherIntro?: string;
  usageWarning?: string;
}

const typeColors: Record<string, string> = {
  noun: 'bg-sky-900/40 text-sky-300 border-sky-700/40',
  verb: 'bg-emerald-900/40 text-emerald-300 border-emerald-700/40',
  adjective: 'bg-violet-900/40 text-violet-300 border-violet-700/40',
  adverb: 'bg-amber-900/40 text-amber-300 border-amber-700/40',
  expression: 'bg-pink-900/40 text-pink-300 border-pink-700/40',
  counter: 'bg-orange-900/40 text-orange-300 border-orange-700/40',
  particle: 'bg-red-900/40 text-red-300 border-red-700/40',
};

function speak(text: string) {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ja-JP';
    u.rate = 0.75;
    window.speechSynthesis.speak(u);
  }
}

export default function LessonsPage() {
  const [lessons, setLessons] = useState<LessonSummary[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [lesson, setLesson] = useState<FullLesson | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingList, setLoadingList] = useState(true);
  const [expandedGrammar, setExpandedGrammar] = useState<number>(0);
  const [showVocab, setShowVocab] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/lesson')
      .then((r) => r.json())
      .then((data) => { setLessons(data); setLoadingList(false); })
      .catch(() => setLoadingList(false));
  }, []);

  async function loadLesson(num: number) {
    setSelected(num);
    setLesson(null);
    setLoading(true);
    setError('');
    setExpandedGrammar(0);
    setShowVocab(false);
    try {
      const res = await fetch('/api/lesson', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lessonNumber: num }),
      });
      if (!res.ok) throw new Error(await res.text());
      setLesson(await res.json());
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load lesson');
    } finally {
      setLoading(false);
    }
  }

  const currentIndex = lessons.findIndex((l) => l.lessonNumber === selected);

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 flex gap-6">
      {/* Sidebar — lesson list */}
      <aside className="w-64 shrink-0 hidden lg:block">
        <div className="sticky top-20">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Course Lessons</h2>
          {loadingList ? (
            <div className="flex items-center gap-2 text-gray-500 text-sm"><Loader2 size={14} className="animate-spin" /> Loading...</div>
          ) : (
            <div className="space-y-1 max-h-[75vh] overflow-y-auto pr-1">
              {lessons.map((l) => (
                <button
                  key={l.id}
                  onClick={() => loadLesson(l.lessonNumber)}
                  className={clsx(
                    'w-full text-left px-3 py-2.5 rounded-lg text-sm transition-all',
                    selected === l.lessonNumber
                      ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                      : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/60'
                  )}
                >
                  <div className="font-medium">Lesson {l.lessonNumber}</div>
                  <div className="text-xs opacity-70 truncate">{l.titleEn}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 min-w-0">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-100 flex items-center gap-3 mb-2">
            <BookOpen className="text-indigo-400" size={30} />
            Lessons
            <span className="text-gray-500 text-lg font-normal japanese">レッスン</span>
          </h1>
          <p className="text-gray-400 text-sm">Select a lesson — grammar, vocabulary, key phrases, and cultural notes, all from your textbooks.</p>
        </div>

        {/* Mobile lesson picker */}
        <div className="lg:hidden mb-6">
          <select
            className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-2.5 text-gray-200 focus:outline-none focus:border-indigo-500"
            value={selected ?? ''}
            onChange={(e) => e.target.value && loadLesson(Number(e.target.value))}
          >
            <option value="">Select a lesson...</option>
            {lessons.map((l) => (
              <option key={l.id} value={l.lessonNumber}>Lesson {l.lessonNumber}: {l.titleEn}</option>
            ))}
          </select>
        </div>

        {!selected && (
          <div className="card text-center py-16 text-gray-500">
            <BookOpen size={40} className="mx-auto mb-3 opacity-30" />
            <p>Select a lesson from the sidebar to begin.</p>
          </div>
        )}

        {loading && (
          <div className="card text-center py-16">
            <Loader2 size={32} className="animate-spin mx-auto text-indigo-400 mb-3" />
            <p className="text-gray-400">Loading lesson...</p>
          </div>
        )}

        {error && <div className="card border-red-500/30 text-red-400 p-4">{error}</div>}

        {lesson && !loading && (
          <div className="space-y-6">
            {/* Lesson header */}
            <div className="card">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded-full">Lesson {lesson.lessonNumber}</span>
                    <span className="text-xs bg-gray-700 text-gray-400 px-2 py-0.5 rounded-full">{lesson.jlptLevel}</span>
                  </div>
                  <h2 className="text-2xl font-bold text-gray-100 japanese mb-1">{lesson.title}</h2>
                  <p className="text-lg text-indigo-300 font-medium">{lesson.titleEn}</p>
                  <p className="text-gray-400 text-sm mt-2">{lesson.topic}</p>
                </div>
                <div className="flex gap-2">
                  {currentIndex > 0 && (
                    <button onClick={() => loadLesson(lessons[currentIndex - 1].lessonNumber)} className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-400 transition-colors">
                      <ChevronLeft size={18} />
                    </button>
                  )}
                  {currentIndex < lessons.length - 1 && (
                    <button onClick={() => loadLesson(lessons[currentIndex + 1].lessonNumber)} className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-400 transition-colors">
                      <ChevronRight size={18} />
                    </button>
                  )}
                </div>
              </div>
              {lesson.teacherIntro && (
                <div className="mt-4 pt-4 border-t border-gray-800 text-gray-300 text-sm italic">
                  “{lesson.teacherIntro}”
                </div>
              )}
            </div>

            {/* Grammar */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-100 mb-4 flex items-center gap-2">
                <Star size={18} className="text-amber-400" /> Grammar Points
              </h3>
              <div className="space-y-3">
                {lesson.grammar.map((g, i) => (
                  <div key={i} className="border border-gray-800 rounded-xl overflow-hidden">
                    <button
                      className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-gray-800/50 transition-colors"
                      onClick={() => setExpandedGrammar(expandedGrammar === i ? -1 : i)}
                    >
                      <div>
                        <span className="font-mono text-indigo-300 font-semibold">{g.pattern}</span>
                        <span className="text-gray-500 text-sm ml-3">{g.structure}</span>
                      </div>
                      {expandedGrammar === i ? <ChevronUp size={16} className="text-gray-500" /> : <ChevronDown size={16} className="text-gray-500" />}
                    </button>
                    {expandedGrammar === i && (
                      <div className="px-4 pb-4 border-t border-gray-800">
                        <p className="text-gray-300 text-sm mt-3 mb-4">{g.explanation}</p>
                        {g.tip && <div className="mb-4 text-xs bg-amber-500/10 border border-amber-500/20 text-amber-300 rounded-lg px-3 py-2">⚠️ {g.tip}</div>}
                        <div className="space-y-2">
                          {g.examples.map((ex, j) => (
                            <div key={j} className="bg-gray-800/60 rounded-lg p-3 flex items-start justify-between gap-3">
                              <div>
                                <div className="japanese text-gray-100 text-base mb-0.5">{ex.japanese}</div>
                                <div className="text-xs text-gray-500 mb-0.5">{ex.romaji}</div>
                                <div className="text-sm text-gray-400">{ex.english}</div>
                              </div>
                              <button onClick={() => speak(ex.japanese)} className="shrink-0 p-1.5 text-gray-500 hover:text-indigo-400 transition-colors">
                                <Volume2 size={14} />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Key Phrases */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-100 mb-4">Key Phrases</h3>
              <div className="grid gap-2">
                {lesson.keyPhrases.map((p, i) => (
                  <div key={i} className="flex items-center justify-between gap-3 bg-gray-800/60 rounded-xl px-4 py-3">
                    <div>
                      <div className="japanese text-gray-100">{p.japanese}</div>
                      <div className="text-xs text-gray-500">{p.romaji}</div>
                      <div className="text-sm text-gray-400">{p.english}</div>
                    </div>
                    <button onClick={() => speak(p.japanese)} className="p-2 text-gray-500 hover:text-pink-400 transition-colors shrink-0">
                      <Volume2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Vocabulary */}
            <div className="card">
              <button
                className="w-full flex items-center justify-between text-left"
                onClick={() => setShowVocab(!showVocab)}
              >
                <h3 className="text-lg font-semibold text-gray-100">Vocabulary ({lesson.vocabulary.length} words)</h3>
                {showVocab ? <ChevronUp size={18} className="text-gray-500" /> : <ChevronDown size={18} className="text-gray-500" />}
              </button>
              {showVocab && (
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {lesson.vocabulary.map((v, i) => (
                    <div key={i} className="flex items-center justify-between bg-gray-800/50 rounded-xl px-3 py-2.5 gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="japanese text-gray-100 font-medium">{v.japanese}</span>
                          <span className="text-xs text-gray-500">{v.romaji}</span>
                        </div>
                        <div className="text-sm text-gray-400">{v.english}</div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <span className={clsx('text-xs border px-1.5 py-0.5 rounded-full', typeColors[v.type] ?? typeColors.noun)}>{v.type}</span>
                        <button onClick={() => speak(v.japanese)} className="p-1 text-gray-600 hover:text-indigo-400 transition-colors">
                          <Volume2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Cultural note + Pronunciation focus */}
            <div className="grid md:grid-cols-2 gap-4">
              <div className="card border-amber-500/20">
                <h3 className="text-sm font-semibold text-amber-400 mb-2">Cultural Note 🇯🇵</h3>
                <p className="text-gray-300 text-sm">{lesson.culturalNote}</p>
              </div>
              <div className="card border-pink-500/20">
                <h3 className="text-sm font-semibold text-pink-400 mb-2">Pronunciation Focus 🎤</h3>
                <p className="text-gray-300 text-sm">{lesson.pronunciationFocus}</p>
              </div>
            </div>

            {/* Writing prompt */}
            <div className="card border-emerald-500/20">
              <h3 className="text-sm font-semibold text-emerald-400 mb-2">Writing Practice ✏️</h3>
              <p className="text-gray-300 text-sm mb-3">{lesson.writingPrompt}</p>
              <a href="/writing" className="inline-flex items-center gap-1.5 text-sm text-emerald-400 hover:text-emerald-300 transition-colors">
                Open Writing Practice <ChevronRight size={14} />
              </a>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
