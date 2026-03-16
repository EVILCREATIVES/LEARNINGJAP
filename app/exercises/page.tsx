'use client';

import { useState, useEffect } from 'react';
import { Dumbbell, Loader2, CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import type { Exercise } from '@/lib/types';
import clsx from 'clsx';

type ExerciseType = 'mixed' | 'fill-blank' | 'translate-to-ja' | 'translate-to-en' | 'conjugation' | 'choose-correct';

interface LessonSummary { lessonNumber: number; titleEn: string; jlptLevel: string; }

const exerciseTypeOptions: { value: ExerciseType; label: string }[] = [
  { value: 'mixed', label: 'Mixed' },
  { value: 'fill-blank', label: 'Fill Blank' },
  { value: 'translate-to-ja', label: '→ Japanese' },
  { value: 'translate-to-en', label: '→ English' },
  { value: 'conjugation', label: 'Conjugation' },
  { value: 'choose-correct', label: 'Multiple Choice' },
];

export default function ExercisesPage() {
  const [lessonNumber, setLessonNumber] = useState(1);
  const [exerciseType, setExerciseType] = useState<ExerciseType>('mixed');
  const [count, setCount] = useState(6);
  const [loading, setLoading] = useState(false);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [lessonTitle, setLessonTitle] = useState('');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [lessons, setLessons] = useState<LessonSummary[]>([]);

  useEffect(() => {
    fetch('/api/lesson')
      .then((r) => r.json())
      .then(setLessons)
      .catch(() => {});
  }, []);

  async function loadExercises() {
    setLoading(true);
    setError('');
    setSubmitted(false);
    setAnswers({});
    setChecked({});
    try {
      const res = await fetch('/api/exercises', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lessonNumber, type: exerciseType, count }),
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setExercises(data.exercises);
      setLessonTitle(data.lessonTitle ?? '');
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load exercises');
    } finally {
      setLoading(false);
    }
  }

  function submitAll() {
    const result: Record<string, boolean> = {};
    for (const ex of exercises) {
      result[ex.id] = (answers[ex.id] ?? '').trim().toLowerCase() === ex.answer.trim().toLowerCase();
    }
    setChecked(result);
    setSubmitted(true);
  }

  const correctCount = Object.values(checked).filter(Boolean).length;
  const score = submitted && exercises.length > 0
    ? Math.round((correctCount / exercises.length) * 100)
    : null;

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-100 flex items-center gap-3 mb-2">
          <Dumbbell className="text-sky-400" size={30} />
          Exercises
          <span className="text-gray-500 text-lg font-normal japanese">練習問題</span>
        </h1>
        <p className="text-gray-400 text-sm">AI-generated drills from your actual course lessons.</p>
      </div>

      {/* Config */}
      <div className="card mb-8">
        <div className="grid sm:grid-cols-3 gap-4 mb-4">
          {/* Lesson */}
          <div className="sm:col-span-2">
            <label className="text-xs text-gray-400 mb-1.5 block">Lesson</label>
            <select
              value={lessonNumber}
              onChange={(e) => setLessonNumber(Number(e.target.value))}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-gray-200 text-sm focus:outline-none focus:border-indigo-500"
            >
              {lessons.map((l) => (
                <option key={l.lessonNumber} value={l.lessonNumber}>
                  Lesson {l.lessonNumber}: {l.titleEn}
                </option>
              ))}
              {lessons.length === 0 && <option value={1}>Lesson 1</option>}
            </select>
          </div>
          {/* Count */}
          <div>
            <label className="text-xs text-gray-400 mb-1.5 block">Questions</label>
            <select
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-gray-200 text-sm focus:outline-none focus:border-indigo-500"
            >
              {[4, 6, 8, 10].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
        </div>

        {/* Type pills */}
        <div className="mb-4">
          <label className="text-xs text-gray-400 mb-2 block">Exercise type</label>
          <div className="flex flex-wrap gap-2">
            {exerciseTypeOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setExerciseType(opt.value)}
                className={clsx(
                  'px-3 py-1.5 rounded-full text-sm transition-all',
                  exerciseType === opt.value
                    ? 'bg-sky-600 text-white'
                    : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-gray-200'
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={loadExercises}
          disabled={loading}
          className="w-full bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white py-2.5 rounded-xl font-semibold transition-all flex items-center justify-center gap-2"
        >
          {loading ? <><Loader2 size={16} className="animate-spin" /> Generating from lesson...</> : 'Generate Exercises'}
        </button>
      </div>

      {error && <div className="card border-red-500/30 text-red-400 text-sm p-4 mb-4">{error}</div>}

      {/* Score banner */}
      {submitted && score !== null && (
        <div className={clsx(
          'card mb-6 flex items-center justify-between',
          score >= 80 ? 'border-green-500/30' : score >= 60 ? 'border-yellow-500/30' : 'border-red-500/30'
        )}>
          <div>
            <div className={clsx('text-3xl font-bold', score >= 80 ? 'text-green-400' : score >= 60 ? 'text-yellow-400' : 'text-red-400')}>
              {score}%
            </div>
            <div className="text-gray-400 text-sm">{correctCount}/{exercises.length} correct</div>
          </div>
          <button onClick={loadExercises} className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-200 transition-colors">
            <RefreshCw size={14} /> Try again
          </button>
        </div>
      )}

      {/* Exercises */}
      {exercises.length > 0 && (
        <div className="space-y-4">
          {lessonTitle && (
            <div className="text-xs text-gray-500 uppercase tracking-wider px-1">Lesson {lessonNumber}: {lessonTitle}</div>
          )}
          {exercises.map((ex, i) => (
            <div key={ex.id} className={clsx(
              'card transition-all',
              submitted && (checked[ex.id] ? 'border-green-500/30' : 'border-red-500/30')
            )}>
              <div className="flex items-start justify-between gap-2 mb-3">
                <span className="text-xs bg-gray-800 text-gray-500 px-2 py-0.5 rounded-full">#{i + 1}</span>
                {ex.grammarPoint && (
                  <span className="text-xs bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded-full">{ex.grammarPoint}</span>
                )}
              </div>

              <p className="text-gray-200 japanese text-lg mb-4">{ex.question}</p>

              {/* Multiple choice */}
              {ex.type === 'choose-correct' && ex.options ? (
                <div className="grid sm:grid-cols-2 gap-2">
                  {ex.options.map((opt) => (
                    <button
                      key={opt}
                      disabled={submitted}
                      onClick={() => setAnswers({ ...answers, [ex.id]: opt })}
                      className={clsx(
                        'px-3 py-2.5 rounded-lg text-sm text-left border transition-all japanese',
                        submitted
                          ? opt === ex.answer
                            ? 'bg-green-500/10 border-green-500/40 text-green-300'
                            : answers[ex.id] === opt
                            ? 'bg-red-500/10 border-red-500/40 text-red-300'
                            : 'bg-gray-800/30 border-gray-700/30 text-gray-500'
                          : answers[ex.id] === opt
                          ? 'bg-sky-500/10 border-sky-500/40 text-sky-300'
                          : 'bg-gray-800 border-gray-700 text-gray-300 hover:border-gray-500'
                      )}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              ) : (
                <input
                  type="text"
                  disabled={submitted}
                  placeholder="Your answer..."
                  value={answers[ex.id] ?? ''}
                  onChange={(e) => setAnswers({ ...answers, [ex.id]: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-gray-200 japanese focus:outline-none focus:border-sky-500 disabled:opacity-60 transition-colors"
                />
              )}

              {submitted && (
                <div className="mt-3 pt-3 border-t border-gray-800">
                  <div className="flex items-center gap-2 mb-1">
                    {checked[ex.id]
                      ? <CheckCircle size={14} className="text-green-400" />
                      : <XCircle size={14} className="text-red-400" />}
                    <span className="text-sm font-medium">
                      {checked[ex.id] ? 'Correct!' : <span>Correct answer: <span className="japanese text-amber-300">{ex.answer}</span></span>}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400">{ex.explanation}</p>
                </div>
              )}
            </div>
          ))}

          {!submitted && exercises.length > 0 && (
            <button
              onClick={submitAll}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-3 rounded-xl font-semibold transition-all"
            >
              Submit Answers
            </button>
          )}
        </div>
      )}
    </div>
  );
}
