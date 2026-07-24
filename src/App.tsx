import React, { useState, useEffect, useMemo } from 'react';
import { LAB_TESTS } from './data/labTestsData';
import { LabTestDefinition, CategoryId, SavedReport } from './types';
import { Header } from './components/Header';
import { CategoryFilter } from './components/CategoryFilter';
import { TestCard } from './components/TestCard';
import { TestWorkspaceModal } from './components/TestWorkspaceModal';
import { ReportHistoryModal } from './components/ReportHistoryModal';
import { AIAssistantDrawer } from './components/AIAssistantDrawer';
import { BookOpen, ShieldCheck, Cpu, HardHat, FileText, CheckCircle2 } from 'lucide-react';

export default function App() {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeWorkspaceTest, setActiveWorkspaceTest] = useState<LabTestDefinition | null>(null);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isAiAssistantOpen, setIsAiAssistantOpen] = useState(false);

  // Local storage for saved reports
  const [savedReports, setSavedReports] = useState<SavedReport[]>(() => {
    try {
      const saved = localStorage.getItem('geoconcrete_lab_reports');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('geoconcrete_lab_reports', JSON.stringify(savedReports));
    } catch (e) {
      console.error('Failed to save reports to localStorage:', e);
    }
  }, [savedReports]);

  // Compute category counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      geotechnical: 0,
      concrete: 0,
      bitumen: 0,
      aggregates: 0,
      environmental: 0,
    };
    LAB_TESTS.forEach((t) => {
      if (counts[t.category] !== undefined) {
        counts[t.category]++;
      }
    });
    return counts;
  }, []);

  // Filter tests based on category & search query
  const filteredTests = useMemo(() => {
    return LAB_TESTS.filter((t) => {
      const matchesCategory = selectedCategory === 'all' || t.category === selectedCategory;
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        t.title.toLowerCase().includes(q) ||
        t.shortDescription.toLowerCase().includes(q) ||
        t.standards.some((s) => s.code.toLowerCase().includes(q) || s.title.toLowerCase().includes(q));
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const handleSaveReport = (report: SavedReport) => {
    setSavedReports((prev) => [report, ...prev]);
  };

  const handleDeleteReport = (id: string) => {
    setSavedReports((prev) => prev.filter((r) => r.id !== id));
  };

  const handleClearAllReports = () => {
    if (confirm('Are you sure you want to delete all saved reports?')) {
      setSavedReports([]);
    }
  };

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 font-sans selection:bg-amber-500 selection:text-stone-950">

      {/* Navigation Header */}
      <Header
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        totalTestsCount={LAB_TESTS.length}
        savedReportsCount={savedReports.length}
        onOpenHistory={() => setIsHistoryOpen(true)}
        onOpenAiAssistant={() => setIsAiAssistantOpen(true)}
        onResetFilters={() => {
          setSelectedCategory('all');
          setSearchQuery('');
        }}
      />

      {/* Category Discipline Tabs */}
      <CategoryFilter
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        categoryCounts={categoryCounts}
      />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* Hero Quality Standard Banner */}
        <div className="relative overflow-hidden bg-gradient-to-r from-stone-900 via-stone-900/90 to-stone-800 border border-stone-800 rounded-2xl p-6 sm:p-8 shadow-xl">
          <div className="relative z-10 max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-bold">
              <ShieldCheck className="w-4 h-4 text-amber-500" />
              <span>IS 2720 • IS 456 • IS 516 • IS 1203 • ASTM C39 • ASTM D422 Compliant</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight">
              Civil Engineering Laboratory Manual & Automatic Report Suite
            </h2>
            <p className="text-sm text-stone-300 leading-relaxed">
              Standardized step-by-step testing procedures, equipment specifications, automatic mathematical calculations, interactive semi-log curves & Proctor compaction charts, pass/fail quality compliance, and exportable lab certificates.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-stone-400">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Auto Formula Computation</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Recharts Curve Plotting</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Gemini AI Quality Review</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Printable Certificates</span>
              </div>
            </div>
          </div>
        </div>

        {/* Test Grid Section Header */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-stone-100 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-amber-400" />
              <span>
                {selectedCategory === 'all'
                  ? 'All Laboratory Tests Catalogue'
                  : `${selectedCategory.toUpperCase()} Laboratory Tests`}
              </span>
            </h3>
            <p className="text-xs text-stone-400">
              Select any test to access step-by-step procedures, equipment checklists, and interactive calculation forms.
            </p>
          </div>

          <span className="text-xs font-semibold px-3 py-1 rounded-lg bg-stone-900 text-amber-400 border border-stone-800">
            Showing {filteredTests.length} Tests
          </span>
        </div>

        {/* Laboratory Tests Grid */}
        {filteredTests.length === 0 ? (
          <div className="bg-stone-900 border border-stone-800 rounded-2xl p-12 text-center space-y-3">
            <HardHat className="w-12 h-12 text-stone-600 mx-auto" />
            <h4 className="text-sm font-bold text-stone-200">No Laboratory Tests Found</h4>
            <p className="text-xs text-stone-400">
              No tests match your current search query "{searchQuery}". Try clearing your search.
            </p>
            <button
              onClick={() => setSearchQuery('')}
              className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg bg-amber-500 text-stone-950 hover:bg-amber-400"
            >
              Clear Search
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredTests.map((test) => (
              <TestCard
                key={test.id}
                test={test}
                onOpenWorkspace={(t) => setActiveWorkspaceTest(t)}
              />
            ))}
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="mt-16 border-t border-stone-800 bg-stone-900 py-8 text-stone-400 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-amber-500 text-stone-950 flex items-center justify-center font-bold text-xs">
              <HardHat className="w-4 h-4" />
            </div>
            <span className="font-bold text-stone-200">Civil Engineering LabSuite</span>
            <span>• Standards Compliant Software</span>
          </div>

          <div className="text-stone-500 text-[11px]">
            IS 2720 • IS 456 • IS 516 • IS 1203 • IS 1199 • ASTM C39 • ASTM D422 • ASTM D698
          </div>
        </div>
      </footer>

      {/* Workspace Modal */}
      {activeWorkspaceTest && (
        <TestWorkspaceModal
          test={activeWorkspaceTest}
          onClose={() => setActiveWorkspaceTest(null)}
          onSaveReport={handleSaveReport}
        />
      )}

      {/* History Modal */}
      {isHistoryOpen && (
        <ReportHistoryModal
          reports={savedReports}
          onClose={() => setIsHistoryOpen(false)}
          onDeleteReport={handleDeleteReport}
          onClearAll={handleClearAllReports}
        />
      )}

      {/* AI Assistant Drawer */}
      <AIAssistantDrawer
        isOpen={isAiAssistantOpen}
        onClose={() => setIsAiAssistantOpen(false)}
      />

    </div>
  );
}
