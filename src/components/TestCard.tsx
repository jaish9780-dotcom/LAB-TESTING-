import React from 'react';
import { LabTestDefinition } from '../types';
import { Wrench, ClipboardList, Calculator, ArrowRight, ShieldCheck } from 'lucide-react';

interface TestCardProps {
  test: LabTestDefinition;
  onOpenWorkspace: (test: LabTestDefinition) => void;
}

export const TestCard: React.FC<TestCardProps> = ({ test, onOpenWorkspace }) => {
  return (
    <div
      onClick={() => onOpenWorkspace(test)}
      className="group relative bg-stone-800/90 border border-stone-700/80 hover:border-amber-500/60 rounded-xl p-5 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer flex flex-col justify-between"
    >
      <div>
        {/* Category Badge & Standards */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold tracking-wide uppercase px-2.5 py-0.5 rounded-md bg-stone-700/70 text-amber-400 border border-stone-600/50">
            {test.category}
          </span>
          <div className="flex flex-wrap gap-1">
            {test.standards.slice(0, 2).map((std, idx) => (
              <span
                key={idx}
                className="text-[10px] font-medium px-2 py-0.5 rounded bg-stone-900/80 text-stone-300 border border-stone-700/80"
              >
                {std.code}
              </span>
            ))}
          </div>
        </div>

        {/* Title */}
        <h3 className="text-base font-bold text-stone-100 group-hover:text-amber-400 transition-colors mb-2 line-clamp-1">
          {test.title}
        </h3>

        {/* Description */}
        <p className="text-xs text-stone-300/90 line-clamp-2 mb-4 leading-relaxed">
          {test.shortDescription}
        </p>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-2 py-2.5 px-3 bg-stone-900/60 rounded-lg border border-stone-800 text-[11px] text-stone-300 mb-4">
          <div className="flex items-center gap-1.5">
            <Wrench className="w-3.5 h-3.5 text-amber-400" />
            <span>{test.equipment.length} Items</span>
          </div>
          <div className="flex items-center gap-1.5">
            <ClipboardList className="w-3.5 h-3.5 text-amber-400" />
            <span>{test.procedureSteps.length} Steps</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Calculator className="w-3.5 h-3.5 text-amber-400" />
            <span>Auto Calc</span>
          </div>
        </div>
      </div>

      {/* CTA Footer */}
      <div className="pt-2 border-t border-stone-700/60 flex items-center justify-between">
        <span className="text-xs font-semibold text-stone-300 group-hover:text-amber-400 transition-colors flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-amber-500" />
          <span>IS / ASTM Compliant</span>
        </span>
        <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-400 group-hover:translate-x-0.5 transition-transform">
          <span>Run Test</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </div>
  );
};
