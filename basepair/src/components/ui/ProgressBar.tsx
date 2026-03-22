import { cn } from '../../utils/cn';

interface ProgressBarProps {
  value: number; // 0–100
  className?: string;
  showLabel?: boolean;
  color?: 'primary' | 'tertiary' | 'success';
}

const colorMap = {
  primary: 'bg-[#b7c4ff]',
  tertiary: 'bg-[#3cd7ff]',
  success: 'bg-[#6dd58c]',
};

export function ProgressBar({ value, className, showLabel = false, color = 'primary' }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div className="flex-1 h-1.5 bg-[#252a2e] rounded-full overflow-hidden">
        <div
          className={cn('h-full rounded-full transition-all duration-500', colorMap[color])}
          style={{ width: `${clamped}%` }}
        />
      </div>
      {showLabel && (
        <span className="text-xs text-[#8d9199] font-[Inter] w-8 text-right">{clamped}%</span>
      )}
    </div>
  );
}
