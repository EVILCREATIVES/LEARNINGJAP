'use client';

import { useState, useEffect } from 'react';
import { PenLine, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import type { EvaluationResult, Correction } from '@/lib/types';
import clsx from 'clsx';

interface LessonSummary { lessonNumber: number; titleEn: string; writingPrompt?: string; }

const ruleColors: Record<string, string> = {
  grammar: 'bg-violet-500/10 text-violet-400 border-violet-500/20',
  particle: 'bg-pink-500/10 text-pink-400 border-pink-500/20',
  conjugation: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  vocab: 'bg-sky-500/10 text-sky-400 border-sky-500/20',
  spelling: 'bg-red-500/10 text-red-400 border-red-500/20',
};

export default function WritingPage() {
  const [lessonNumber, setLessonNumber] = useState<number | null>(null);
  const [customPrompt, setCustomPrompt] = useState('');
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [error, setError] = useState('');
  const [lessons, setLessons] = useState<LessonSummary[]>([]);
  const [lessonDetail, setLessonDetail] = useState<LessonSummary | null>(null);

  useEffect(() => {
    fetch('/api/lesson')
      .then((r) => r.json())
      .then(setLessons)
      .catch(() => {});
  }, []);

  async function pickLesson(num: number) {
    setLessonNumber(num);
    setResult(null);
    setText('');
    try {
      const res = await fetch('/api/lesson', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lessonNumber: num }),
      });
      const data = await res.json();
      setLessonDetail(data);
      setCustomPrompt(data.writingPrompt ?? '');
    } catch { /* non-fatal */ }
  }

  const activePrompt = customPrompt.trim() || 'Write freely in Japanese.';

  async function evaluate() {
    if (!text.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await fetch('/api/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, lessonNumber, writingPrompt: activePrompt }),
      });
      if (!res.ok) throw new Error(await res.text());
      setResult(await res.json());
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to evaluate');
    } finally {
      setLoading(false);
    }
  }

  const scoreColor =
    !result ? ''
      : result.score >= 80 ? 'text-green-400'
        : result.score >= 60 ? 'text-yellow-400'
          : 'text-red-400';

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-100 flex items-center gap-3 mb-2">
          <PenLine className="text-emerald-400" size={30} />
          Writing Practice
          <span className="text-gray-500 text-lg font-normal japanese">作文練習</span>
        </h1>
        <p className="text-gray-400 text-sm">Write in Japanese — Gemini evaluates using your lesson’s grammar and vocabulary.</p>
      </div>

      {/* Lesson selector */}
      <div className="card mb-6">
        <label className="text-xs text-gray-400 uppercase tracking-wider mb-2 block">Choose a lesson (optional)</label>
        <select
          value={lessonNumber ?? ''}
          onChange={(e) => e.target.value ? pickLesson(Number(e.target.value)) : (setLessonNumber(null), setLessonDetail(null))}
          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-gray-200 text-sm focus:outline-none focus:border-emerald-500 mb-4"
        >
          <option value="">Free write (no specific lesson)</option>
          {lessons.map((l) => (
            <option key={l.lessonNumber} value={l.lessonNumber}>Lesson {l.lessonNumber}: {l.titleEn}</option>
          ))}
        </select>

        <label className="text-xs text-gray-400 uppercase tracking-wider mb-2 block">Writing prompt</label>
        <textarea
          rows={2}
          value={customPrompt}
          onChange={(e) => setCustomPrompt(e.target.value)}
          placeholder={lessonDetail ? 'Loaded from lesson...' : 'E.g. Introduce yourself in Japanese.'}
          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-gray-300 text-sm focus:outline-none focus:border-emerald-500 resize-none"
        />
      </div>

      {/* Prompt display */}
      {activePrompt && (
        <div className="mb-4 px-4 py-3 bg-emerald-500/5 border border-emerald-500/20 rounded-xl text-sm text-emerald-300">
          ✏️ {activePrompt}
        </div>
      )}

      {/* Text area */}
      <div className="card mb-4">
        <label className="text-xs text-gray-400 mb-2 block">Your Japanese writing</label>
        <textarea
          rows={6}
          value={text}
          onChange={(e) => { setText(e.target.value); setResult(null); }}
          placeholder="ここに日本語を書いてください。。。"
          className="w-full bg-transparent text-gray-200 japanese text-base focus:outline-none resize-none placeholder:text-gray-600"
        />
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-800">
          <span className="text-xs text-gray-500">{text.length} characters</span>
          <button
            onClick={evaluate}
            disabled={loading || !text.trim()}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white px-5 py-2 rounded-lg text-sm font-semibold transition-all"
          >
            {loading ? <><Loader2 size={14} className="animate-spin" /> Evaluating...</> : 'Evaluate →'}
          </button>
        </div>
      </div>

      {error && <div className="card border-red-500/30 text-red-400 text-sm p-4 mb-4">{error}</div>}

      {/* Results */}
      {result && (
        <div className="space-y-4">
          {/* Score */}
          <div className="card flex items-center gap-6">
            <div className="text-center">
              <div className={clsx('text-5xl font-bold', scoreColor)}>{result.score}</div>
              <div className="text-xs text-gray-500 mt-1">/ 100</div>
            </div>
            <div className="flex-1">
              <p className="text-gray-300 text-sm mb-2">{result.encouragement}</p>
              {'grammarUsed' in result && Array.isArray((result as {grammarUsed: string[]}).grammarUsed) && (
                <div className="flex flex-wrap gap-1">
                  {(result as {grammarUsed: string[]}).grammarUsed.map((g: string, i: number) => (
                    <span key={i} className="text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full">✓ {g}</span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Corrected text */}
          {result.correctedText && result.correctedText !== text && (
            <div className="card border-emerald-500/20">
              <h3 className="text-sm font-semibold text-emerald-400 mb-2">✓ Corrected version</h3>
              <p className="japanese text-gray-200 text-base">{result.correctedText}</p>
            </div>
          )}

          {/* Corrections */}
          {result.corrections.length > 0 && (
            <div className="card">
              <h3 className="text-sm font-semibold text-gray-300 mb-3">Corrections</h3>
              <div className="space-y-3">
                {result.corrections.map((c: Correction, i: number) => (
                  <div key={i} className="border-l-2 border-gray-700 pl-3">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="japanese text-red-400 line-through text-sm">{c.original}</span>
                      <span className="text-gray-600">→</span>
                      <span className="japanese text-green-400 text-sm">{c.corrected}</span>
                      <span className={clsx('text-xs border px-1.5 py-0.5 rounded-full', ruleColors[c.ruleType])}>{c.ruleType}</span>
                    </div>
                    <p className="text-xs text-gray-400">{c.explanation}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tips */}
          {result.tips.length > 0 && (
            <div className="card border-indigo-500/20">
              <h3 className="text-sm font-semibold text-indigo-400 mb-2">Tips to improve</h3>
              <ul className="space-y-1">
                {result.tips.map((tip: string, i: number) => (
                  <li key={i} className="text-sm text-gray-400 flex items-start gap-2">
                    <span className="text-indigo-500 mt-0.5">‣</span>{tip}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
