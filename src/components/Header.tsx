import React from 'react';
import { HardHat, Compass, FileText, Bot, Search, Layers, RefreshCw } from 'lucide-react';

interface HeaderProps {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  totalTestsCount: number;
  savedReportsCount: number;
  onOpenHistory: () => void;
  onOpenAiAssistant: () => void;
  onResetFilters: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  setSearchQuery,
  totalTestsCount,
  savedReportsCount,
  onOpenHistory,
  onOpenAiAssistant,
  onResetFilters,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-stone-900 border-b border-stone-800 text-stone-100 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between py-3.5 gap-4">
          
          {/* Logo & Title */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={onResetFilters}>
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-stone-950 flex items-center justify-center font-bold shadow-inner">
              <HardHat className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-white">GeoConcrete LabSuite</h1>
                <span className="text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  Civil QA / QC
                </span>
              </div>
              <p className="text-xs text-stone-400">
                Civil Engineering Lab Manual, Automatic Calculations & Standards Checker
              </p>
            </div>
          </div>

          {/* Search bar */}
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
            <input
              type="text"
              placeholder="Search tests (e.g., Proctor, Slump, CBR, Bitumen)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-stone-800/90 border border-stone-700/80 rounded-lg text-stone-100 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-stone-400 hover:text-stone-200"
              >
                ×
              </button>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2.5 w-full md:w-auto justify-end">
            <button
              onClick={onOpenHistory}
              className="relative inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg bg-stone-800 text-stone-200 hover:bg-stone-700 border border-stone-700 transition-all"
              title="Saved Laboratory Reports"
            >
              <FileText className="w-4 h-4 text-amber-400" />
              <span>Lab Reports</span>
              {savedReportsCount > 0 && (
                <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-amber-500 text-stone-950">
                  {savedReportsCount}
                </span>
              )}
            </button>

            <button
              onClick={onOpenAiAssistant}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg bg-amber-500 text-stone-950 hover:bg-amber-400 shadow-sm transition-all"
              title="AI Civil Quality Assistant"
            >
              <Bot className="w-4 h-4" />
              <span>AI Engineering Advisor</span>
            </button>
          </div>

        </div>
      </div>
    </header>
  );
};
