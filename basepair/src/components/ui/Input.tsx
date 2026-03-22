import { cn } from '../../utils/cn';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: string;
}

export function Input({ label, error, icon, className, ...props }: InputProps) {
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label className="text-xs font-medium text-[#c4c6d0] font-[Inter] uppercase tracking-wide">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#8d9199] text-base pointer-events-none">
            {icon}
          </span>
        )}
        <input
          {...props}
          className={cn(
            'w-full bg-[#252a2e] text-[#e2e2e9] font-[Inter] text-sm',
            'rounded border-0 border-b-2 border-[#434653]',
            'px-3 py-2.5 outline-none transition-colors duration-150',
            'placeholder:text-[#8d9199]',
            'focus:border-[#3cd7ff] focus:bg-[#1b2024]',
            icon && 'pl-9',
            error && 'border-[#ffb4ab]',
            className
          )}
        />
      </div>
      {error && <p className="text-xs text-[#ffb4ab] font-[Inter]">{error}</p>}
    </div>
  );
}
