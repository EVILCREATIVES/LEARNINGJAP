'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';
import { BookOpen, Calendar, Dumbbell, PenLine, Mic, LayoutDashboard } from 'lucide-react';

const links = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/plan', label: 'Study Plan', icon: Calendar },
  { href: '/lessons', label: 'Lessons', icon: BookOpen },
  { href: '/exercises', label: 'Exercises', icon: Dumbbell },
  { href: '/writing', label: 'Writing', icon: PenLine },
  { href: '/pronunciation', label: 'Pronunciation', icon: Mic },
];

export default function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-gray-950/80 backdrop-blur-md border-b border-gray-800">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <span className="text-2xl">🌸</span>
          <span className="font-bold text-lg bg-gradient-to-r from-pink-400 to-indigo-400 bg-clip-text text-transparent">
            NihongoAI
          </span>
        </Link>

        {/* Nav Links */}
        <div className="hidden md:flex items-center gap-1">
          {links.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={clsx(
                'flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all',
                pathname === href
                  ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/60'
              )}
            >
              <Icon size={15} />
              {label}
            </Link>
          ))}
        </div>

        {/* Mobile menu - simplified */}
        <div className="flex md:hidden items-center gap-2">
          {links.map(({ href, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={clsx(
                'p-2 rounded-lg transition-all',
                pathname === href
                  ? 'bg-indigo-600/20 text-indigo-400'
                  : 'text-gray-500 hover:text-gray-300'
              )}
            >
              <Icon size={18} />
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
