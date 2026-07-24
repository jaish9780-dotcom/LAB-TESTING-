import React, { useState } from 'react';
import { SavedReport, CategoryId } from '../types';
import { X, FileText, Search, Trash2, Printer, Download, CheckCircle2, AlertTriangle } from 'lucide-react';

interface ReportHistoryModalProps {
  reports: SavedReport[];
  onClose: () => void;
  onDeleteReport: (id: string) => void;
  onClearAll: () => void;
}

export const ReportHistoryModal: React.FC<ReportHistoryModalProps> = ({
  reports,
  onClose,
  onDeleteReport,
  onClearAll,
}) => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all'>('all');
  const [activeReport, setActiveReport] = useState<SavedReport | null>(reports[0] || null);

  const filteredReports = reports.filter((r) => {
    const matchesSearch =
      r.testTitle.toLowerCase().includes(search.toLowerCase()) ||
      r.sampleMeta.projectName.toLowerCase().includes(search.toLowerCase()) ||
      r.sampleMeta.sampleId.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || r.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(reports, null, 2));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute("href", dataStr);
    dlAnchorElem.setAttribute("download", `civil-lab-reports-backup-${Date.now()}.json`);
    dlAnchorElem.click();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div className="bg-stone-900 border border-stone-800 rounded-2xl w-full max-w-5xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-stone-100">

        {/* Header */}
        <div className="px-6 py-4 bg-stone-900 border-b border-stone-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-bold text-white">Saved Laboratory Reports History</h2>
            <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 font-bold border border-amber-500/30">
              {reports.length} Reports
            </span>
          </div>

          <div className="flex items-center gap-2">
            {reports.length > 0 && (
              <button
                onClick={handleExportJSON}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded bg-stone-800 hover:bg-stone-700 text-stone-300 border border-stone-700"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Backup JSON</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-stone-400 hover:text-stone-100 hover:bg-stone-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="p-4 bg-stone-900/80 border-b border-stone-800 flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-stone-400" />
            <input
              type="text"
              placeholder="Search reports or sample ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-stone-950 border border-stone-800 rounded-lg text-stone-100 focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
          </div>

          {reports.length > 0 && (
            <button
              onClick={onClearAll}
              className="text-xs text-rose-400 hover:text-rose-300 inline-flex items-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear History</span>
            </button>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 bg-stone-950/60">
          {reports.length === 0 ? (
            <div className="text-center py-16">
              <FileText className="w-12 h-12 text-stone-600 mx-auto mb-3" />
              <p className="text-stone-300 font-bold text-sm">No Saved Reports Yet</p>
              <p className="text-stone-500 text-xs mt-1">
                Run any lab test calculator and click "Save Report" to archive results here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredReports.map((r) => (
                <div
                  key={r.id}
                  className="bg-stone-900 border border-stone-800 hover:border-amber-500/50 rounded-xl p-4 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-stone-800 text-amber-400 border border-stone-700">
                        {r.category}
                      </span>
                      <span className="text-[10px] text-stone-500">{r.date}</span>
                    </div>

                    <h4 className="text-xs font-bold text-stone-100 mb-1">{r.testTitle}</h4>
                    <p className="text-[11px] text-stone-400 line-clamp-1 mb-2">
                      Project: {r.sampleMeta.projectName}
                    </p>

                    <div className="flex items-center gap-2 text-[11px] mb-3">
                      <span className="text-stone-400">ID: {r.sampleMeta.sampleId}</span>
                      <span className={`font-bold px-1.5 py-0.2 rounded text-[10px] ${
                        r.calculatedResults.complianceStatus === 'PASS'
                          ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                          : 'bg-rose-950 text-rose-400 border border-rose-800'
                      }`}>
                        {r.calculatedResults.complianceStatus}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-stone-800 flex items-center justify-between">
                    <button
                      onClick={() => onDeleteReport(r.id)}
                      className="text-[11px] text-rose-400 hover:text-rose-300 flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Delete</span>
                    </button>

                    <span className="text-[10px] text-stone-500 font-mono">
                      {r.standardCode}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
