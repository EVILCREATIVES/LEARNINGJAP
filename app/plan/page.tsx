'use client';

import { useState } from 'react';
import { Calendar, Loader2, CheckCircle, Clock, BookOpen, Dumbbell, Mic, RotateCcw } from 'lucide-react';
import type { StudyPlan, StudyTask } from '@/lib/types';

const taskIcons: Record<string, React.ReactNode> = {
  lesson: <BookOpen size={14} />,
  exercise: <Dumbbell size={14} />,
  review: <RotateCcw size={14} />,
  pronunciation: <Mic size={14} />,
};

const taskColors: Record<string, string> = {
  lesson: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
  exercise: 'bg-sky-500/10 text-sky-400 border-sky-500/20',
  review: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  pronunciation: 'bg-pink-500/10 text-pink-400 border-pink-500/20',
};

export default function PlanPage() {
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<StudyPlan | null>(null);
  const [error, setError] = useState('');
  const [startLesson, setStartLesson] = useState(1);
  const [dailyMinutes, setDailyMinutes] = useState(30);
  const [weeks, setWeeks] = useState(4);
  const [activeWeek, setActiveWeek] = useState(0);

  async function generatePlan() {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/study-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ startLesson, dailyMinutes, weeks }),
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setPlan(data);
      setActiveWeek(0);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to generate plan');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-gray-100 flex items-center gap-3 mb-2">
          <Calendar className="text-violet-400" size={32} />
          Study Planner
          <span className="text-gray-500 text-lg font-normal japanese">学習計画</span>
        </h1>
        <p className="text-gray-400">Generate a personalised study schedule from your course curriculum.</p>
      </div>

      {/* Config */}
      <div className="card mb-8">
        <h2 className="font-semibold text-gray-200 mb-5">Configure your plan</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Start lesson */}
          <div>
            <label className="text-sm text-gray-400 mb-2 block">
              Start from lesson: <span className="text-white">{startLesson}</span>
            </label>
            <input
              type="range"
              min={1}
              max={25}
              value={startLesson}
              onChange={(e) => setStartLesson(Number(e.target.value))}
              className="w-full accent-indigo-500"
            />
            <div className="flex justify-between text-xs text-gray-600 mt-1">
              <span>L1</span><span>L25</span>
            </div>
          </div>

          {/* Daily time */}
          <div>
            <label className="text-sm text-gray-400 mb-2 block">
              Daily study time: <span className="text-white">{dailyMinutes} min</span>
            </label>
            <input
              type="range"
              min={15}
              max={120}
              step={15}
              value={dailyMinutes}
              onChange={(e) => setDailyMinutes(Number(e.target.value))}
              className="w-full accent-indigo-500"
            />
            <div className="flex justify-between text-xs text-gray-600 mt-1">
              <span>15m</span><span>2h</span>
            </div>
          </div>

          {/* Weeks */}
          <div>
            <label className="text-sm text-gray-400 mb-2 block">
              Plan length: <span className="text-white">{weeks} weeks</span>
            </label>
            <input
              type="range"
              min={1}
              max={8}
              value={weeks}
              onChange={(e) => setWeeks(Number(e.target.value))}
              className="w-full accent-indigo-500"
            />
            <div className="flex justify-between text-xs text-gray-600 mt-1">
              <span>1w</span><span>8w</span>
            </div>
          </div>
        </div>

        <button
          onClick={generatePlan}
          disabled={loading}
          className="mt-6 flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-2.5 rounded-xl font-semibold transition-all"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Calendar size={16} />}
          {loading ? 'Generating plan…' : 'Generate My Plan'}
        </button>

        {error && <p className="text-red-400 text-sm mt-3">{error}</p>}
      </div>

      {/* Plan output */}
      {plan && (
        <div>
          {/* Week tabs */}
          <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
            {plan.weeks.map((w, i) => (
              <button
                key={i}
                onClick={() => setActiveWeek(i)}
                className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium border transition-all ${
                  activeWeek === i
                    ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300'
                    : 'bg-gray-800/60 border-gray-700 text-gray-400 hover:border-gray-600'
                }`}
              >
                Week {w.weekNumber}
                {w.focusLessons?.length ? (
                  <span className="block text-xs opacity-60">Lessons {w.focusLessons.join(', ')}</span>
                ) : (
                  <span className="block text-xs opacity-60 truncate max-w-[120px]">{w.theme}</span>
                )}
              </button>
            ))}
          </div>

          {/* Active week */}
          {plan.weeks[activeWeek] && (
            <div>
              <div className="mb-4 flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-xl font-semibold text-gray-100">
                    Week {plan.weeks[activeWeek].weekNumber}: {plan.weeks[activeWeek].theme}
                  </h3>
                  {plan.weeks[activeWeek].focusLessons?.length ? (
                    <p className="text-sm text-indigo-400 mt-1">
                      Focus: Lessons {plan.weeks[activeWeek].focusLessons!.join(', ')}
                    </p>
                  ) : null}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {plan.weeks[activeWeek].days.map((day, di) => (
                  <div key={di} className="card">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-semibold text-gray-200">{day.day}</h4>
                      <div className="flex items-center gap-1 text-gray-500 text-xs">
                        <Clock size={12} />
                        {day.estimatedMinutes} min
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      {day.tasks.map((task: StudyTask, ti: number) => (
                        <div
                          key={ti}
                          className={`flex items-start gap-2 p-2.5 rounded-lg border text-sm ${taskColors[task.type] || taskColors.lesson}`}
                        >
                          <div className="mt-0.5 flex-shrink-0">{taskIcons[task.type]}</div>
                          <div>
                            <div className="font-medium">{task.title}</div>
                            <div className="opacity-70 text-xs mt-0.5">{task.description}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {!plan && !loading && (
        <div className="text-center py-20 text-gray-600">
          <CheckCircle size={48} className="mx-auto mb-4 opacity-30" />
          <p>Configure your preferences and click &ldquo;Generate My Plan&rdquo;</p>
        </div>
      )}
    </div>
  );
}
