import { cn } from '../../utils/cn';

type ButtonVariant = 'primary' | 'ghost' | 'danger' | 'secondary';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: string;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:   'bg-[#b7c4ff] text-[#001557] hover:bg-[#cdbdff] active:bg-[#a0b0f0] font-semibold',
  ghost:     'bg-transparent text-[#b7c4ff] border border-[#b7c4ff]/30 hover:bg-[#b7c4ff]/10 active:bg-[#b7c4ff]/20',
  secondary: 'bg-[#252a2e] text-[#e2e2e9] hover:bg-[#353a3e] active:bg-[#434653] border border-[#434653]/60',
  danger:    'bg-[#4a1a1a]/60 text-[#ffb4ab] border border-[#ffb4ab]/30 hover:bg-[#ffb4ab]/20',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs gap-1',
  md: 'px-4 py-2 text-sm gap-1.5',
  lg: 'px-6 py-3 text-base gap-2',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  children,
  className,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center rounded-full font-[Inter] transition-all duration-150',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#b7c4ff]/50',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
    >
      {loading ? (
        <span className="material-symbols-outlined text-sm animate-spin">progress_activity</span>
      ) : icon ? (
        <span className="material-symbols-outlined text-base">{icon}</span>
      ) : null}
      {children}
    </button>
  );
}
