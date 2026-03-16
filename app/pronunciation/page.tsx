'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { Mic, MicOff, Volume2, Loader2, RefreshCw, ChevronRight, ChevronLeft } from 'lucide-react';
import type { PronunciationResult } from '@/lib/types';
import clsx from 'clsx';

interface Phrase { japanese: string; romaji: string; english: string; }
interface LessonSummary { lessonNumber: number; titleEn: string; }

const FALLBACK_PHRASES: Phrase[] = [
  { japanese: 'はじめまして。', romaji: 'Hajimemashite.', english: 'Nice to meet you.' },
  { japanese: 'ありがとうございます。', romaji: 'Arigatou gozaimasu.', english: 'Thank you very much.' },
  { japanese: 'わたしは がくせいです。', romaji: 'Watashi wa gakusei desu.', english: 'I am a student.' },
  { japanese: 'これは なんですか。', romaji: 'Kore wa nan desu ka.', english: 'What is this?' },
  { japanese: 'どこへ いきますか。', romaji: 'Doko e ikimasu ka.', english: 'Where are you going?' },
  { japanese: 'すみません、トイレは どこですか。', romaji: 'Sumimasen, toire wa doko desu ka.', english: 'Excuse me, where is the toilet?' },
  { japanese: 'にほんごを べんきょうしています。', romaji: 'Nihongo o benkyou shite imasu.', english: 'I am studying Japanese.' },
  { japanese: 'いくらですか。', romaji: 'Ikura desu ka.', english: 'How much is it?' },
];

type RecordingState = 'idle' | 'recording' | 'processing';

function speakJa(text: string) {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ja-JP'; u.rate = 0.7;
    window.speechSynthesis.speak(u);
  }
}

export default function PronunciationPage() {
  const [lessonNumber, setLessonNumber] = useState<number | null>(null);
  const [phrases, setPhrases] = useState<Phrase[]>(FALLBACK_PHRASES);
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [recordingState, setRecordingState] = useState<RecordingState>('idle');
  const [result, setResult] = useState<PronunciationResult | null>(null);
  const [error, setError] = useState('');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [lessons, setLessons] = useState<LessonSummary[]>([]);
  const [loadingPhrases, setLoadingPhrases] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    fetch('/api/lesson').then((r) => r.json()).then(setLessons).catch(() => {});
  }, []);

  async function loadLessonPhrases(num: number) {
    setLessonNumber(num);
    setLoadingPhrases(true);
    setPhraseIndex(0);
    setResult(null);
    setAudioUrl(null);
    setError('');
    try {
      const res = await fetch('/api/lesson', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lessonNumber: num }),
      });
      const data = await res.json();
      const loaded: Phrase[] = [
        ...(data.keyPhrases ?? []),
        ...(data.grammar ?? []).flatMap((g: { examples: Phrase[] }) => g.examples.slice(0, 2)),
      ].slice(0, 12);
      setPhrases(loaded.length > 0 ? loaded : FALLBACK_PHRASES);
    } catch { setPhrases(FALLBACK_PHRASES); }
    finally { setLoadingPhrases(false); }
  }

  const currentPhrase = phrases[phraseIndex] ?? FALLBACK_PHRASES[0];

  const startRecording = useCallback(async () => {
    setError(''); setResult(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus' : MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4';
      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;
      recorder.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      recorder.start(100);
      setRecordingState('recording');
    } catch (e: unknown) { setError(e instanceof Error ? e.message : 'Mic access denied'); }
  }, []);

  const stopRecording = useCallback(async () => {
    const recorder = mediaRecorderRef.current;
    if (!recorder) return;
    setRecordingState('processing');
    recorder.onstop = async () => {
      const mimeType = recorder.mimeType;
      const blob = new Blob(chunksRef.current, { type: mimeType });
      setAudioUrl(URL.createObjectURL(blob));
      streamRef.current?.getTracks().forEach((t) => t.stop());
      const arrayBuffer = await blob.arrayBuffer();
      const uint8 = new Uint8Array(arrayBuffer);
      let binary = '';
      for (let i = 0; i < uint8.byteLength; i++) binary += String.fromCharCode(uint8[i]);
      const base64 = btoa(binary);
      try {
        const res = await fetch('/api/pronunciation', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ audioBase64: base64, mimeType, targetPhrase: currentPhrase.japanese, targetRomaji: currentPhrase.romaji, lessonNumber }),
        });
        if (!res.ok) throw new Error(await res.text());
        setResult(await res.json());
      } catch (e: unknown) { setError(e instanceof Error ? e.message : 'Evaluation failed'); }
      finally { setRecordingState('idle'); }
    };
    recorder.stop();
  }, [currentPhrase, lessonNumber]);

  const scoreColor = !result ? '' : result.score >= 80 ? 'text-green-400' : result.score >= 60 ? 'text-yellow-400' : 'text-red-400';
  const circum = 251.2;
  const scoreOffset = result ? circum - (result.score / 100) * circum : circum;

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-100 flex items-center gap-3 mb-2">
          <Mic className="text-pink-400" size={30} />
          Pronunciation Practice
          <span className="text-gray-500 text-lg font-normal japanese">発音練習</span>
        </h1>
        <p className="text-gray-400 text-sm">Record a phrase from your lesson — Gemini gives real-time pronunciation coaching.</p>
      </div>

      {/* Lesson picker */}
      <div className="card mb-6">
        <label className="text-xs text-gray-400 uppercase tracking-wider mb-2 block">Learn phrases from lesson</label>
        <div className="flex gap-2 items-center">
          <select
            value={lessonNumber ?? ''}
            onChange={(e) => e.target.value ? loadLessonPhrases(Number(e.target.value)) : (setLessonNumber(null), setPhrases(FALLBACK_PHRASES), setPhraseIndex(0))}
            className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-gray-200 text-sm focus:outline-none focus:border-pink-500"
          >
            <option value="">General phrases</option>
            {lessons.map((l) => <option key={l.lessonNumber} value={l.lessonNumber}>Lesson {l.lessonNumber}: {l.titleEn}</option>)}
          </select>
          {loadingPhrases && <Loader2 size={16} className="animate-spin text-pink-400" />}
        </div>
      </div>

      {/* Phrase card */}
      <div className="card mb-6 bg-gradient-to-br from-pink-900/20 to-gray-900">
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs text-pink-400 font-medium uppercase tracking-wider">Phrase {phraseIndex + 1}/{phrases.length}</span>
          <div className="flex gap-1">
            <button onClick={() => { setPhraseIndex((i) => (i - 1 + phrases.length) % phrases.length); setResult(null); setAudioUrl(null); }} className="p-1.5 rounded-lg text-gray-500 hover:text-gray-300 hover:bg-gray-800 transition-colors"><ChevronLeft size={16} /></button>
            <button onClick={() => { setPhraseIndex((i) => (i + 1) % phrases.length); setResult(null); setAudioUrl(null); }} className="p-1.5 rounded-lg text-gray-500 hover:text-gray-300 hover:bg-gray-800 transition-colors"><ChevronRight size={16} /></button>
          </div>
        </div>
        <div className="text-center py-4">
          <p className="japanese text-4xl font-bold text-gray-100 mb-3">{currentPhrase.japanese}</p>
          <p className="text-indigo-300 text-lg italic mb-2">{currentPhrase.romaji}</p>
          <p className="text-gray-500 text-sm">{currentPhrase.english}</p>
        </div>
        <div className="flex justify-center mt-2">
          <button onClick={() => speakJa(currentPhrase.japanese)} className="flex items-center gap-2 text-sm text-gray-400 hover:text-indigo-400 bg-gray-800 hover:bg-gray-700 px-4 py-2 rounded-lg transition-colors">
            <Volume2 size={15} /> Model pronunciation
          </button>
        </div>
      </div>

      {/* Pills */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
        {phrases.map((p, i) => (
          <button key={i} onClick={() => { setPhraseIndex(i); setResult(null); setAudioUrl(null); setError(''); }} className={clsx('flex-shrink-0 px-3 py-1.5 rounded-lg text-xs border transition-all', phraseIndex === i ? 'bg-pink-600/20 border-pink-500 text-pink-300' : 'bg-gray-800/60 border-gray-700 text-gray-500 hover:border-gray-600')}>
            {(p.romaji ?? '').split(' ')[0]}
          </button>
        ))}
      </div>

      {/* Record button */}
      <div className="flex flex-col items-center gap-4 mb-8">
        {recordingState === 'idle' && (
          <button onClick={startRecording} className="w-20 h-20 rounded-full bg-pink-600 hover:bg-pink-500 flex items-center justify-center shadow-lg shadow-pink-500/25 transition-all active:scale-95">
            <Mic size={32} className="text-white" />
          </button>
        )}
        {recordingState === 'recording' && (
          <button onClick={stopRecording} className="w-20 h-20 rounded-full bg-red-600 flex items-center justify-center shadow-lg shadow-red-500/30 pulse-record transition-all active:scale-95">
            <MicOff size={32} className="text-white" />
          </button>
        )}
        {recordingState === 'processing' && (
          <div className="w-20 h-20 rounded-full bg-gray-800 border-2 border-gray-700 flex items-center justify-center">
            <Loader2 size={32} className="text-indigo-400 animate-spin" />
          </div>
        )}
        <p className="text-sm text-gray-500">
          {recordingState === 'idle' && 'Tap to start recording'}
          {recordingState === 'recording' && '🔴 Recording… tap to stop'}
          {recordingState === 'processing' && 'Gemini is analyzing your pronunciation…'}
        </p>
        {error && <p className="text-red-400 text-sm text-center">{error}</p>}
      </div>

      {audioUrl && (
        <div className="card mb-6">
          <p className="text-sm text-gray-400 mb-2">Your recording:</p>
          <audio src={audioUrl} controls className="w-full accent-pink-500" />
        </div>
      )}

      {result && (
        <div className="space-y-4">
          <div className="card flex items-center gap-6">
            <div className="relative w-24 h-24 flex-shrink-0">
              <svg viewBox="0 0 88 88" className="w-24 h-24 -rotate-90">
                <circle cx="44" cy="44" r="40" fill="none" stroke="#1f2937" strokeWidth="8" />
                <circle cx="44" cy="44" r="40" fill="none" stroke={result.score >= 80 ? '#22c55e' : result.score >= 60 ? '#eab308' : '#ef4444'} strokeWidth="8" strokeLinecap="round" strokeDasharray={circum} strokeDashoffset={scoreOffset} style={{ transition: 'stroke-dashoffset 1.2s ease-out' }} />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className={`text-2xl font-bold ${scoreColor}`}>{result.score}</span>
              </div>
            </div>
            <div>
              <p className="text-gray-200 font-medium mb-1">{result.encouragement}</p>
              {result.transcript && <p className="text-gray-500 text-sm japanese">Heard: &ldquo;{result.transcript}&rdquo;</p>}
            </div>
          </div>

          <div className="card">
            <h3 className="font-semibold text-sm text-gray-200 mb-2">Feedback</h3>
            <p className="text-gray-300 text-sm leading-relaxed">{result.feedback}</p>
          </div>

          {result.soundsToImprove?.length > 0 && (
            <div className="card">
              <h3 className="font-semibold text-sm text-gray-200 mb-2">Sounds to Improve</h3>
              <ul className="space-y-2">
                {result.soundsToImprove.map((s, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-300 bg-gray-800/60 rounded-lg p-3">
                    <span className="text-pink-400 flex-shrink-0">→</span>{s}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {'nativeComparison' in result && (result as {nativeComparison: string}).nativeComparison && (
            <div className="card border-indigo-500/20">
              <h3 className="font-semibold text-sm text-indigo-400 mb-2">Native Speaker Note</h3>
              <p className="text-gray-300 text-sm">{(result as {nativeComparison: string}).nativeComparison}</p>
            </div>
          )}

          <button onClick={() => { setResult(null); setAudioUrl(null); }} className="w-full flex items-center justify-center gap-2 bg-gray-800 hover:bg-gray-700 text-gray-200 py-3 rounded-xl font-semibold transition-all border border-gray-700">
            <RefreshCw size={16} /> Try Again
          </button>
        </div>
      )}
    </div>
  );
}
