import { cn } from '../../utils/cn';

interface PageContainerProps {
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function PageContainer({ title, subtitle, actions, children, className }: PageContainerProps) {
  return (
    <div className={cn('flex flex-col h-full', className)}>
      {(title || actions) && (
        <div className="flex items-start justify-between gap-4 px-8 pt-8 pb-6">
          {title && (
            <div>
              <h1 className="text-2xl font-semibold text-[#e2e2e9] font-[Space_Grotesk] tracking-tight">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-1 text-sm text-[#8d9199] font-[Inter]">{subtitle}</p>
              )}
            </div>
          )}
          {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
        </div>
      )}
      <div className="flex-1 px-8 pb-8 overflow-y-auto">{children}</div>
    </div>
  );
}
