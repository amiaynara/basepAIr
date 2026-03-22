import { cn } from '../../utils/cn';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  glass?: boolean;
  onClick?: () => void;
}

export function Card({ children, className, glass = false, onClick }: CardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'rounded-lg p-5',
        glass ? 'glass-panel' : 'bg-[#1b2024]',
        onClick && 'cursor-pointer hover:bg-[#252a2e] transition-colors',
        className
      )}
    >
      {children}
    </div>
  );
}
