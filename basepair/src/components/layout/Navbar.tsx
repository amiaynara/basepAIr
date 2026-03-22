import { Link } from 'react-router-dom';

export function Navbar() {
  return (
    <header className="glass-nav sticky top-0 z-40 border-b border-[#434653]/30">
      <div className="flex items-center justify-between h-14 px-6">
        <Link to="/dashboard" className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[#3cd7ff]" style={{ fontSize: 22 }}>genetics</span>
          <span className="font-[Space_Grotesk] text-base font-medium text-[#e2e2e9]">
            basep<span className="font-bold text-[#3cd7ff]" style={{ textShadow: '0 0 8px #3cd7ff55' }}>AI</span>r
          </span>
        </Link>

        <div className="flex items-center gap-1 text-sm text-[#c4c6d0] font-[Inter]">
          <span className="material-symbols-outlined text-base text-[#8d9199]">folder</span>
          <span>Project Alpha</span>
          <span className="mx-2 text-[#434653]">|</span>
          <span className="text-[#8d9199]">Genomic Sequence</span>
        </div>

        <div className="flex items-center gap-2">
          <button className="p-2 text-[#8d9199] hover:text-[#e2e2e9] transition-colors rounded-lg hover:bg-[#252a2e]">
            <span className="material-symbols-outlined text-xl">notifications</span>
          </button>
          <button className="p-2 text-[#8d9199] hover:text-[#e2e2e9] transition-colors rounded-lg hover:bg-[#252a2e]">
            <span className="material-symbols-outlined text-xl">settings</span>
          </button>
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#003ec5] to-[#5203d5] flex items-center justify-center ml-1">
            <span className="text-xs font-semibold text-[#b7c4ff] font-[Space_Grotesk]">AN</span>
          </div>
        </div>
      </div>
    </header>
  );
}
