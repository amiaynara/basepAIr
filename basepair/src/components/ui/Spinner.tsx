import { cn } from '../../utils/cn';

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizes = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' };

// DNA-helix inspired loader — two orbiting circles
export function Spinner({ size = 'md', className }: SpinnerProps) {
  return (
    <div className={cn('relative flex items-center justify-center', sizes[size], className)}>
      <div className="absolute inset-0 rounded-full border-2 border-[#b7c4ff]/20 border-t-[#b7c4ff] animate-spin" />
      <div className="absolute inset-1 rounded-full border-2 border-[#3cd7ff]/20 border-b-[#3cd7ff] animate-spin" style={{ animationDirection: 'reverse', animationDuration: '0.8s' }} />
    </div>
  );
}

export function PageLoader() {
  return (
    <div className="flex flex-col items-center justify-center min-h-64 gap-4">
      <Spinner size="lg" />
      <p className="text-sm text-[#8d9199] font-[Inter]">Loading…</p>
    </div>
  );
}
