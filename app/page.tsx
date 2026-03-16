import Link from 'next/link';
import { BookOpen, Dumbbell, PenLine, Mic, Calendar, ArrowRight, Sparkles } from 'lucide-react';

const features = [
  {
    href: '/plan',
    icon: Calendar,
    title: 'Study Planner',
    titleJa: '学習計画',
    description: 'AI-generates a personalised weekly plan from your textbooks.',
    color: 'from-violet-500 to-purple-600',
    glow: 'hover:shadow-violet-500/20',
  },
  {
    href: '/lessons',
    icon: BookOpen,
    title: 'Lessons',
    titleJa: 'レッスン',
    description: 'Browse chapters from Minna no Nihongo & Genki with grammar & vocab breakdowns.',
    color: 'from-indigo-500 to-blue-600',
    glow: 'hover:shadow-indigo-500/20',
  },
  {
    href: '/exercises',
    icon: Dumbbell,
    title: 'Exercises',
    titleJa: '練習問題',
    description: 'Grammar drills, translation tasks and fill-in-the-blank questions.',
    color: 'from-sky-500 to-cyan-600',
    glow: 'hover:shadow-sky-500/20',
  },
  {
    href: '/writing',
    icon: PenLine,
    title: 'Writing Practice',
    titleJa: '作文練習',
    description: 'Write Japanese sentences – Gemini scores, corrects, and explains every mistake.',
    color: 'from-emerald-500 to-teal-600',
    glow: 'hover:shadow-emerald-500/20',
  },
  {
    href: '/pronunciation',
    icon: Mic,
    title: 'Pronunciation',
    titleJa: '発音練習',
    description: 'Record yourself, send to Gemini Live, get real-time pronunciation feedback.',
    color: 'from-pink-500 to-rose-600',
    glow: 'hover:shadow-pink-500/20',
  },
];

const quickFacts = [
  { label: 'Textbooks loaded', value: '2', sub: 'Minna no Nihongo + Genki' },
  { label: 'AI Model', value: 'Gemini', sub: 'gemini-3.1-flash-lite-preview' },
  { label: 'Skills covered', value: '5', sub: 'Plan · Read · Write · Listen · Speak' },
];

export default function Home() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      {/* Hero */}
      <div className="text-center mb-16">
        <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 rounded-full px-4 py-1.5 text-indigo-400 text-sm mb-6">
          <Sparkles size={14} />
          Powered by Gemini 3.1 Flash Lite Preview
        </div>
        <h1 className="text-5xl md:text-6xl font-bold mb-4">
          <span className="bg-gradient-to-r from-pink-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent">
            日本語を学ぼう
          </span>
        </h1>
        <p className="text-xl text-gray-400 max-w-2xl mx-auto">
          Learn Japanese with your own textbooks. AI-powered grammar guidance, writing evaluation,
          and live pronunciation feedback.
        </p>

        <div className="flex flex-wrap justify-center gap-4 mt-8">
          <Link
            href="/plan"
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-xl font-semibold transition-all hover:shadow-lg hover:shadow-indigo-500/25"
          >
            Start Your Plan <ArrowRight size={16} />
          </Link>
          <Link
            href="/lessons"
            className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-gray-200 px-6 py-3 rounded-xl font-semibold transition-all border border-gray-700"
          >
            Browse Lessons <BookOpen size={16} />
          </Link>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-14">
        {quickFacts.map((f) => (
          <div key={f.label} className="card text-center">
            <div className="text-3xl font-bold bg-gradient-to-r from-pink-400 to-indigo-400 bg-clip-text text-transparent mb-1">
              {f.value}
            </div>
            <div className="text-gray-200 font-medium text-sm">{f.label}</div>
            <div className="text-gray-500 text-xs mt-0.5">{f.sub}</div>
          </div>
        ))}
      </div>

      {/* Feature cards */}
      <h2 className="text-2xl font-bold text-gray-100 mb-6">
        What would you like to do?
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {features.map(({ href, icon: Icon, title, titleJa, description, color, glow }) => (
          <Link
            key={href}
            href={href}
            className={`group card hover:border-gray-700 transition-all hover:shadow-xl ${glow} flex flex-col gap-4`}
          >
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center shadow-lg`}>
              <Icon size={22} className="text-white" />
            </div>
            <div>
              <div className="flex items-baseline gap-2 mb-1">
                <h3 className="font-semibold text-gray-100 group-hover:text-white transition-colors">
                  {title}
                </h3>
                <span className="text-gray-500 text-sm japanese">{titleJa}</span>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed">{description}</p>
            </div>
            <div className="mt-auto flex items-center gap-1 text-sm text-gray-500 group-hover:text-gray-300 transition-colors">
              Open <ArrowRight size={14} />
            </div>
          </Link>
        ))}
      </div>

      {/* Textbook info */}
      <div className="mt-14 card bg-gradient-to-br from-gray-900 to-gray-900/50">
        <h2 className="text-lg font-semibold mb-4 text-gray-100">📚 Your Textbooks</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-gray-800/60 rounded-xl p-4 border border-gray-700">
            <div className="font-semibold text-pink-400 mb-1">みんなの日本語</div>
            <div className="text-gray-300 text-sm">Minna no Nihongo</div>
            <div className="text-gray-500 text-xs mt-1">N5–N4 level · Comprehensive grammar & vocab</div>
          </div>
          <div className="bg-gray-800/60 rounded-xl p-4 border border-gray-700">
            <div className="font-semibold text-indigo-400 mb-1">GENKI</div>
            <div className="text-gray-300 text-sm">An Integrated Course in Elementary Japanese</div>
            <div className="text-gray-500 text-xs mt-1">Beginner–Intermediate · Communicative approach</div>
          </div>
        </div>
      </div>
    </div>
  );
}
