import { NavLink } from 'react-router-dom';
import { cn } from '../../utils/cn';

const navItems = [
  { to: '/dashboard', icon: 'dashboard', label: 'Dashboard' },
  { to: '/samples',   icon: 'biotech',   label: 'Samples' },
  { to: '/modules',   icon: 'extension', label: 'Modules' },
  { to: '/pipelines', icon: 'account_tree', label: 'Pipelines' },
  { to: '/analysis/new', icon: 'play_circle', label: 'New Analysis' },
];

export function Sidebar() {
  return (
    <aside className="w-56 shrink-0 bg-[#171c20] border-r border-[#434653]/30 flex flex-col">
      <nav className="flex flex-col gap-0.5 p-3 pt-4">
        {navItems.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/dashboard'}
            className={({ isActive }) => cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-[Inter] transition-all duration-150',
              isActive
                ? 'bg-[#b7c4ff]/15 text-[#b7c4ff] shadow-[0_0_0_1px_rgba(183,196,255,0.15)]'
                : 'text-[#8d9199] hover:text-[#c4c6d0] hover:bg-[#252a2e]'
            )}
          >
            {({ isActive }) => (
              <>
                <span
                  className="material-symbols-outlined text-base"
                  style={{
                    fontVariationSettings: isActive ? "'FILL' 1, 'wght' 400" : "'FILL' 0, 'wght' 400",
                  }}
                >
                  {icon}
                </span>
                {label}
                {isActive && (
                  <span className="ml-auto w-1 h-4 rounded-full bg-[#3cd7ff]" />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto p-3 border-t border-[#434653]/30">
        <div className="px-3 py-2">
          <p className="text-xs text-[#434653] font-[Inter]">v0.1.0-alpha</p>
        </div>
      </div>
    </aside>
  );
}
