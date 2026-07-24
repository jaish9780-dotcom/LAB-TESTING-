import React from 'react';
import { CategoryId } from '../types';
import { Mountain, Construction, Truck, Layers3, Droplets, Grid } from 'lucide-react';

interface CategoryFilterProps {
  selectedCategory: CategoryId | 'all';
  onSelectCategory: (cat: CategoryId | 'all') => void;
  categoryCounts: Record<string, number>;
}

export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  selectedCategory,
  onSelectCategory,
  categoryCounts,
}) => {
  const categories: { id: CategoryId | 'all'; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'all', label: 'All Lab Tests', icon: Grid },
    { id: 'geotechnical', label: 'Geotechnical & Soils', icon: Mountain },
    { id: 'concrete', label: 'Concrete & Cement', icon: Construction },
    { id: 'bitumen', label: 'Transportation & Bitumen', icon: Truck },
    { id: 'aggregates', label: 'Aggregates', icon: Layers3 },
    { id: 'environmental', label: 'Environmental & Hydraulics', icon: Droplets },
  ];

  return (
    <div className="w-full bg-stone-900/60 border-b border-stone-800 py-3">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.id;
            const count = cat.id === 'all'
              ? Object.values(categoryCounts).reduce<number>((a, b) => a + Number(b), 0)
              : categoryCounts[cat.id] || 0;

            return (
              <button
                key={cat.id}
                onClick={() => onSelectCategory(cat.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                  isSelected
                    ? 'bg-amber-500 text-stone-950 font-bold shadow-md'
                    : 'bg-stone-800/80 text-stone-300 hover:bg-stone-800 hover:text-stone-100 border border-stone-700/60'
                }`}
              >
                <Icon className={`w-4 h-4 ${isSelected ? 'text-stone-950' : 'text-amber-400'}`} />
                <span>{cat.label}</span>
                <span
                  className={`ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-semibold ${
                    isSelected
                      ? 'bg-stone-950/20 text-stone-950'
                      : 'bg-stone-700/80 text-stone-300'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
