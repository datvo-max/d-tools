import { cn } from '@/lib/utils';

interface LogoProps {
  className?: string;
  showText?: boolean;
  size?: 'sm' | 'md';
}

export function Logo({ className, showText = true, size = 'md' }: LogoProps) {
  const boxSize = size === 'sm' ? 'h-8 w-8 rounded-lg' : 'h-9 w-9 rounded-xl';
  const textSize = size === 'sm' ? 'text-base' : 'text-lg';

  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <span
        className={cn(
          'relative inline-flex shrink-0 items-center justify-center overflow-hidden shadow-xs',
          'bg-gradient-to-br from-lime-300 via-lime-400 to-lime-500 text-lime-950 ring-1 ring-lime-600/20',
          boxSize
        )}
      >
        <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none" aria-hidden="true">
          <path
            d="M8.5 7.5h7.2c5.1 0 8.8 3.5 8.8 8.5s-3.7 8.5-8.8 8.5H8.5V7.5Zm4.8 4.4v8.2h2.4c2.6 0 4.2-1.5 4.2-4.1s-1.6-4.1-4.2-4.1h-2.4Z"
            fill="currentColor"
          />
          <circle cx="25" cy="7.5" r="2.6" fill="#f7fee7" />
        </svg>
      </span>
      {showText ? (
        <span className={cn('font-bold tracking-tight text-ink', textSize)}>
          D-<span className="text-accent-text">Tools</span>
        </span>
      ) : null}
    </span>
  );
}
