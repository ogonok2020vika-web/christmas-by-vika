import { AppView } from '../types/quiz';

interface TopBarProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  onStartQuiz: () => void;
}

export function TopBar({ currentView, onNavigate, onStartQuiz }: TopBarProps) {
  const navItems: { id: AppView; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'quiz', label: 'Quiz' },
    { id: 'vocabulary', label: 'Vocabulary' },
  ];

  return (
    <header className="relative z-20 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/90 backdrop-blur-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3 sm:gap-8">
        {/* Zone 1: Single-element Brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="font-display text-base sm:text-xl font-semibold tracking-tight text-[var(--accent-pine)] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-pine)] rounded-sm"
        >
          Christmas Quiz
        </button>

        {/* Zone 2: Clean single-line text nav links */}
        <nav aria-label="Primary navigation" className="flex items-center gap-3 sm:gap-7">
          {navItems.map((item) => {
            const isActive =
              currentView === item.id || (item.id === 'quiz' && currentView === 'results');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-pine)] rounded-sm ${
                  isActive
                    ? 'text-[var(--accent-pine)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute left-0 right-0 -bottom-[1px] h-[2px] bg-[var(--accent-pine)] rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onStartQuiz}
            className="px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[var(--accent-pine)] hover:bg-[var(--accent-pine-hover)] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[var(--accent-pine)]"
          >
            {currentView === 'quiz' ? 'Restart' : 'Start Quiz'}
          </button>
        </div>
      </div>
    </header>
  );
}
