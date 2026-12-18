import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Flame,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { QuizQuestion, QuizSettings, UserAnswerRecord } from '../types/quiz';
import { speakEnglish, stopSpeaking } from '../utils/audio';
import { HolidayIllustration } from './HolidayIllustrations';

interface QuizViewProps {
  questions: QuizQuestion[];
  currentIndex: number;
  answers: Record<number, UserAnswerRecord>;
  streak: number;
  settings: QuizSettings;
  onSelectOption: (question: QuizQuestion, optionId: string, usedHint: boolean) => void;
  onNext: () => void;
  onPrevious: () => void;
  onJumpTo: (index: number) => void;
  onRestart: () => void;
  onFinish: () => void;
  onUpdateSettings: (patch: Partial<QuizSettings>) => void;
}

export function QuizView({
  questions,
  currentIndex,
  answers,
  streak,
  settings,
  onSelectOption,
  onNext,
  onPrevious,
  onJumpTo,
  onRestart,
  onFinish,
  onUpdateSettings,
}: QuizViewProps) {
  const question = questions[currentIndex];
  const answer = question ? answers[question.id] : undefined;
  const [hintRevealedMap, setHintRevealedMap] = useState<Record<number, boolean>>({});
  const [speaking, setSpeaking] = useState(false);
  const speakTimerRef = useRef<number | null>(null);

  const clearSpeakTimer = () => {
    if (speakTimerRef.current !== null) {
      window.clearTimeout(speakTimerRef.current);
      speakTimerRef.current = null;
    }
  };

  const isAnswered = Boolean(answer);
  const showPicture =
    isAnswered ||
    settings.revealMode === 'always-show' ||
    Boolean(question && hintRevealedMap[question.id]);

  const answeredCount = Object.keys(answers).length;
  const correctCount = Object.values(answers).filter((a) => a.isCorrect).length;
  const wrongCount = answeredCount - correctCount;
  const progressPercent = questions.length > 0 ? Math.round((answeredCount / questions.length) * 100) : 0;

  const isLastQuestion = currentIndex === questions.length - 1;
  const allAnswered = answeredCount === questions.length;

  useEffect(() => {
    // Stop any previous utterance and reset speaking indicator on question change
    clearSpeakTimer();
    stopSpeaking();
    setSpeaking(false);
  }, [currentIndex]);

  useEffect(() => {
    return () => {
      clearSpeakTimer();
      stopSpeaking();
    };
  }, []);

  useEffect(() => {
    if (!question) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      const key = e.key.toLowerCase();

      if (!isAnswered) {
        if (question.type === 'mcq') {
          const map: Record<string, string> = {
            '1': 'a',
            a: 'a',
            '2': 'b',
            b: 'b',
            '3': 'c',
            c: 'c',
            '4': 'd',
            d: 'd',
          };
          const optId = map[key];
          if (optId && question.options.some((o) => o.id === optId)) {
            e.preventDefault();
            onSelectOption(question, optId, Boolean(hintRevealedMap[question.id]));
          }
        } else {
          if (key === '1' || key === 't') {
            e.preventDefault();
            onSelectOption(question, 'true', Boolean(hintRevealedMap[question.id]));
          } else if (key === '2' || key === 'f') {
            e.preventDefault();
            onSelectOption(question, 'false', Boolean(hintRevealedMap[question.id]));
          }
        }
      } else if (key === 'enter' || key === 'arrowright') {
        e.preventDefault();
        if (isLastQuestion) {
          onFinish();
        } else {
          onNext();
        }
      }
      if (key === 'arrowleft' && currentIndex > 0) {
        e.preventDefault();
        onPrevious();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    question,
    isAnswered,
    isLastQuestion,
    currentIndex,
    hintRevealedMap,
    onSelectOption,
    onNext,
    onPrevious,
    onFinish,
  ]);

  if (!question) return null;

  const handleSpeak = () => {
    clearSpeakTimer();
    setSpeaking(true);
    const finishSpeaking = () => {
      clearSpeakTimer();
      setSpeaking(false);
    };
    const ok = speakEnglish(question.speechText, finishSpeaking);
    if (!ok) {
      finishSpeaking();
      return;
    }
    // Fallback timeout in case a browser never fires utterance.onend
    speakTimerRef.current = window.setTimeout(finishSpeaking, 3500);
  };

  const handleRevealHint = () => {
    setHintRevealedMap((prev) => ({ ...prev, [question.id]: true }));
  };

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-6 sm:py-10">
      {/* Top compact progress bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 text-sm text-[var(--text-secondary)]">
          <span className="font-mono-nums font-semibold text-[var(--text-primary)]">
            Question {currentIndex + 1} of {questions.length}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {question.part === 'part1' ? 'Part 1: Choose the correct answer' : 'Part 2: True or False'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              onUpdateSettings({
                revealMode:
                  settings.revealMode === 'always-show' ? 'after-answer' : 'always-show',
              })
            }
            className="min-h-[38px] px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
          >
            {settings.revealMode === 'always-show' ? (
              <Eye className="w-3.5 h-3.5" />
            ) : (
              <EyeOff className="w-3.5 h-3.5" />
            )}
            <span>{settings.revealMode === 'always-show' ? 'Pictures On' : 'Reveal After'}</span>
          </button>

          <button
            type="button"
            onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
            className="min-h-[38px] px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
            aria-label={settings.soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          >
            {settings.soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5" />
            ) : (
              <VolumeX className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">{settings.soundEnabled ? 'Sound' : 'Muted'}</span>
          </button>
        </div>
      </div>

      {/* Slim full-width progress track */}
      <div className="mb-8 h-1.5 w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden">
        <div
          className="h-full bg-[var(--accent-pine)] transition-all duration-300 ease-out rounded-full"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Two-zone stage: Question Card + Side Navigation Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Main Question Card */}
        <div
          key={question.id}
          className="lg:col-span-8 bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl overflow-hidden animate-card-pop"
        >
          {/* Visual Stage (Illustration or Sealed Hint Card) */}
          <div className="grid grid-cols-1 md:grid-cols-12 border-b border-[var(--border-hairline)]">
            <div className="md:col-span-5 aspect-[4/3] md:aspect-auto md:min-h-[210px] border-b md:border-b-0 md:border-r border-[var(--border-hairline)] bg-[#f4f1ea] relative overflow-hidden">
              {showPicture ? (
                <HolidayIllustration
                  visualKey={question.visualKey}
                  alt={isAnswered ? question.targetTerm : 'Christmas vocabulary picture hint'}
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#f3f0e8] to-[#e9efe9]">
                  <span className="font-mono-nums text-xs font-medium text-[var(--text-muted)] mb-2">
                    #{String(question.id).padStart(2, '0')}
                  </span>
                  <p className="font-display text-lg font-medium text-[var(--accent-pine)]">
                    Picture reveals after answer
                  </p>
                  <button
                    type="button"
                    onClick={handleRevealHint}
                    className="mt-4 min-h-[38px] px-4 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-strong)] text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-pine)] hover:text-[var(--accent-pine)] flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Show Picture Hint</span>
                  </button>
                </div>
              )}
            </div>

            {/* Prompt Area */}
            <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
              <div className="flex items-center justify-between gap-3 mb-3">
                <span className="text-xs font-semibold text-[var(--accent-crimson)]">
                  {question.part === 'part1' ? 'Part 1 · Choice' : 'Part 2 · True / False'}
                </span>
                <button
                  type="button"
                  onClick={handleSpeak}
                  className={`min-h-[34px] px-3 py-1 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-pine)] ${
                    speaking
                      ? 'border-[var(--accent-pine)] bg-[var(--bg-pine-soft)] text-[var(--accent-pine)]'
                      : 'border-[var(--border-hairline)] text-[var(--text-secondary)] hover:border-[var(--accent-pine)] hover:text-[var(--accent-pine)]'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5 shrink-0" />
                  <span>{speaking ? 'Playing...' : 'Listen'}</span>
                </button>
              </div>

              <h2 className="font-display text-2xl sm:text-3xl font-semibold leading-snug text-[var(--text-primary)] text-balance">
                {question.prompt}
              </h2>

              <p className="mt-3 text-xs text-[var(--text-muted)]">
                {question.type === 'mcq'
                  ? 'Select one answer (shortcuts: A–D or 1–4)'
                  : 'Is this translation right or wrong? (shortcuts: T / F)'}
              </p>
            </div>
          </div>

          {/* Options Section */}
          <div className="p-6 sm:p-8">
            <div
              className={
                question.type === 'mcq'
                  ? 'grid grid-cols-1 sm:grid-cols-2 gap-3'
                  : 'grid grid-cols-2 gap-4'
              }
            >
              {question.options.map((opt) => {
                const isSelected = answer?.selectedOptionId === opt.id;
                const isCorrectOption = opt.id === question.correctOptionId;

                let stateClasses =
                  'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-pine)] hover:bg-[var(--bg-pine-soft)]/50';
                let badgeClasses =
                  'border-[var(--border-strong)] text-[var(--text-secondary)] bg-[var(--bg-canvas)]';

                if (isAnswered) {
                  if (isCorrectOption) {
                    stateClasses =
                      'border-[var(--accent-pine)] bg-[var(--bg-pine-soft)] text-[var(--accent-pine)]';
                    badgeClasses =
                      'border-[var(--accent-pine)] bg-[var(--accent-pine)] text-white';
                  } else if (isSelected && !isCorrectOption) {
                    stateClasses =
                      'border-[var(--accent-crimson)] bg-[var(--bg-crimson-soft)] text-[var(--accent-crimson)]';
                    badgeClasses =
                      'border-[var(--accent-crimson)] bg-[var(--accent-crimson)] text-white';
                  } else {
                    stateClasses =
                      'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-muted)] opacity-65';
                  }
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isAnswered}
                    onClick={() =>
                      onSelectOption(question, opt.id, Boolean(hintRevealedMap[question.id]))
                    }
                    className={`min-h-[60px] px-4 py-3.5 rounded-xl border text-left flex items-center justify-between gap-3 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-pine)] ${
                      isAnswered ? 'cursor-default' : 'cursor-pointer active:scale-[0.99]'
                    } ${stateClasses}`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-7 h-7 rounded-md border text-xs font-mono-nums font-semibold flex items-center justify-center shrink-0 transition-colors ${badgeClasses}`}
                      >
                        {isAnswered && isCorrectOption ? (
                          <Check className="w-4 h-4" />
                        ) : isAnswered && isSelected && !isCorrectOption ? (
                          <X className="w-4 h-4" />
                        ) : (
                          opt.label
                        )}
                      </span>
                      <span className="text-sm sm:text-base font-semibold truncate">
                        {opt.text}
                      </span>
                    </div>

                    {isAnswered && isCorrectOption && (
                      <span className="text-xs font-semibold shrink-0">Correct</span>
                    )}
                    {isAnswered && isSelected && !isCorrectOption && (
                      <span className="text-xs font-semibold shrink-0">Incorrect</span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Dual-coded explanation feedback after answering */}
            {isAnswered && answer && (
              <div
                role="status"
                aria-live="polite"
                className={`mt-6 rounded-xl border p-4 sm:p-5 animate-fade-up ${
                  answer.isCorrect
                    ? 'border-[#b9d4c9] bg-[var(--bg-pine-soft)]'
                    : 'border-[#e3b9bf] bg-[var(--bg-crimson-soft)]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2">
                    {answer.isCorrect ? (
                      <Check className="w-4 h-4 text-[var(--accent-pine)] shrink-0" />
                    ) : (
                      <X className="w-4 h-4 text-[var(--accent-crimson)] shrink-0" />
                    )}
                    <span
                      className={`text-sm font-bold ${
                        answer.isCorrect ? 'text-[var(--accent-pine)]' : 'text-[var(--accent-crimson)]'
                      }`}
                    >
                      {answer.isCorrect ? 'Correct answer!' : 'Not quite right'}
                    </span>
                  </div>
                  <span className="text-xs font-mono-nums text-[var(--text-secondary)]">
                    {question.targetTerm} · {question.phonetic}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-[var(--text-primary)]">
                  {question.explanation}
                </p>
              </div>
            )}

            {/* Navigation Footer */}
            <div className="mt-6 pt-5 border-t border-[var(--border-hairline)] flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={onPrevious}
                disabled={currentIndex === 0}
                className="min-h-[42px] px-4 py-2 rounded-lg border border-[var(--border-hairline)] text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>

              <div className="flex items-center gap-2.5">
                {isLastQuestion || allAnswered ? (
                  <button
                    type="button"
                    onClick={onFinish}
                    className={`min-h-[42px] px-5 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[var(--accent-pine)] ${
                      allAnswered
                        ? 'bg-[var(--accent-pine)] hover:bg-[var(--accent-pine-hover)] text-white'
                        : 'bg-[var(--bg-subtle)] hover:bg-[#e5dfd3] text-[var(--text-primary)]'
                    }`}
                  >
                    <span>See Results</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onNext}
                    className={`min-h-[42px] px-5 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[var(--accent-pine)] ${
                      isAnswered
                        ? 'bg-[var(--accent-pine)] hover:bg-[var(--accent-pine-hover)] text-white'
                        : 'bg-[var(--bg-subtle)] hover:bg-[#e5dfd3] text-[var(--text-primary)]'
                    }`}
                  >
                    <span>{isAnswered ? 'Next Question' : 'Skip'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Side Progress & Jumpable Question Map */}
        <aside className="lg:col-span-4 space-y-5">
          {/* Score Tally */}
          <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-5">
            <h3 className="text-xs font-semibold text-[var(--text-muted)] mb-4">
              Live Progress
            </h3>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-2.5 rounded-xl bg-[var(--bg-pine-soft)]">
                <div className="font-mono-nums text-xl font-semibold text-[var(--accent-pine)]">
                  {correctCount}
                </div>
                <div className="text-[11px] font-medium text-[var(--accent-pine)] mt-0.5">
                  Correct
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-[var(--bg-crimson-soft)]">
                <div className="font-mono-nums text-xl font-semibold text-[var(--accent-crimson)]">
                  {wrongCount}
                </div>
                <div className="text-[11px] font-medium text-[var(--accent-crimson)] mt-0.5">
                  Missed
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-[var(--bg-gold-soft)]">
                <div className="font-mono-nums text-xl font-semibold text-[#7d5c24] flex items-center justify-center gap-1">
                  <Flame className="w-4 h-4 text-[var(--accent-gold)]" />
                  <span>{streak}</span>
                </div>
                <div className="text-[11px] font-medium text-[#7d5c24] mt-0.5">
                  Streak
                </div>
              </div>
            </div>
          </div>

          {/* Question Navigator Grid */}
          <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold text-[var(--text-muted)]">
                Question Map
              </h3>
              <span className="font-mono-nums text-xs text-[var(--text-muted)]">
                {answeredCount}/{questions.length}
              </span>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {questions.map((q, idx) => {
                const rec = answers[q.id];
                const isCurrent = idx === currentIndex;
                let cls =
                  'bg-[var(--bg-canvas)] border-[var(--border-hairline)] text-[var(--text-secondary)] hover:border-[var(--accent-pine)]';
                if (rec) {
                  cls = rec.isCorrect
                    ? 'bg-[var(--bg-pine-soft)] border-[#a6c9bc] text-[var(--accent-pine)]'
                    : 'bg-[var(--bg-crimson-soft)] border-[#e0aeb6] text-[var(--accent-crimson)]';
                }
                if (isCurrent) {
                  cls += ' ring-2 ring-[var(--accent-pine)] ring-offset-1 font-bold';
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => onJumpTo(idx)}
                    aria-label={`Jump to question ${idx + 1}${rec ? (rec.isCorrect ? ' (correct)' : ' (missed)') : ''}`}
                    className={`h-9 rounded-lg border font-mono-nums text-xs font-medium flex items-center justify-center transition-all cursor-pointer ${cls}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 pt-4 border-t border-[var(--border-hairline)] flex items-center justify-between text-xs text-[var(--text-muted)]">
              <button
                type="button"
                onClick={onRestart}
                className="flex items-center gap-1.5 font-medium text-[var(--text-secondary)] hover:text-[var(--accent-pine)] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restart</span>
              </button>

              {answeredCount > 0 && (
                <button
                  type="button"
                  onClick={onFinish}
                  className="font-semibold text-[var(--accent-pine)] hover:underline cursor-pointer"
                >
                  Finish &amp; Review
                </button>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
