import { cn } from '../../utils/cn';
import type { Status } from '../../types/common';
import type { SampleStatus } from '../../types/sample';

type BadgeVariant = Status | SampleStatus | 'default' | 'primary' | 'secondary';

const variantStyles: Record<string, string> = {
  pending:    'bg-[#434653]/40 text-[#c4c6d0] border border-[#434653]/60',
  running:    'bg-[#003ec5]/30 text-[#b7c4ff] border border-[#b7c4ff]/30',
  completed:  'bg-[#1a4a2e]/60 text-[#6dd58c] border border-[#6dd58c]/30',
  failed:     'bg-[#4a1a1a]/60 text-[#ffb4ab] border border-[#ffb4ab]/30',
  queued:     'bg-[#434653]/40 text-[#c4c6d0] border border-[#434653]/60',
  processing: 'bg-[#003ec5]/30 text-[#b7c4ff] border border-[#b7c4ff]/30',
  sequenced:  'bg-[#1a4a2e]/60 text-[#6dd58c] border border-[#6dd58c]/30',
  primary:    'bg-[#b7c4ff]/15 text-[#b7c4ff] border border-[#b7c4ff]/30',
  secondary:  'bg-[#cdbdff]/15 text-[#cdbdff] border border-[#cdbdff]/30',
  default:    'bg-[#252a2e] text-[#c4c6d0] border border-[#434653]/60',
};

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

export function Badge({ variant = 'default', children, className }: BadgeProps) {
  return (
    <span className={cn(
      'inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium font-[Inter]',
      variantStyles[variant] ?? variantStyles.default,
      className
    )}>
      {children}
    </span>
  );
}

export function StatusDot({ status }: { status: Status | SampleStatus }) {
  const colors: Record<string, string> = {
    pending:    'bg-[#c4c6d0]',
    running:    'bg-[#b7c4ff] animate-pulse',
    completed:  'bg-[#6dd58c]',
    failed:     'bg-[#ffb4ab]',
    queued:     'bg-[#c4c6d0]',
    processing: 'bg-[#b7c4ff] animate-pulse',
    sequenced:  'bg-[#6dd58c]',
  };
  return <span className={cn('inline-block w-1.5 h-1.5 rounded-full', colors[status] ?? 'bg-[#c4c6d0]')} />;
}
