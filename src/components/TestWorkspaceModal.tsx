import React, { useState, useMemo } from 'react';
import { LabTestDefinition, SavedReport, TestCalculationOutput } from '../types';
import {
  X, FileText, Wrench, ListOrdered, Calculator, Award, CheckCircle2,
  AlertTriangle, RotateCcw, Save, Printer, Download, Bot, Sparkles, ChevronRight
} from 'lucide-react';
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, Legend, BarChart, Bar
} from 'recharts';

interface TestWorkspaceModalProps {
  test: LabTestDefinition;
  onClose: () => void;
  onSaveReport: (report: SavedReport) => void;
}

export const TestWorkspaceModal: React.FC<TestWorkspaceModalProps> = ({
  test,
  onClose,
  onSaveReport,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'equipment' | 'procedure' | 'calculator' | 'report'>('calculator');
  const [inputs, setInputs] = useState<Record<string, any>>({ ...test.defaultInput });
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});
  const [checkedEquipment, setCheckedEquipment] = useState<Record<string, boolean>>({});

  // Sample Metadata state
  const [sampleMeta, setSampleMeta] = useState({
    projectName: 'Central Highway Expansion Project - Section B',
    sampleId: `LAB-${test.category.substring(0, 3).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
    location: 'Chainage KM 42+500, Quarry Site #3',
    sampledBy: 'Er. Rajesh Sharma (Quality Inspector)',
    testingDate: new Date().toISOString().split('T')[0],
    source: 'Natural River Aggregate / Site Soil Core',
  });

  // AI Interpretation state
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Recalculate results live whenever inputs change
  const calcOutput: TestCalculationOutput = useMemo(() => {
    try {
      return test.calculateResults(inputs);
    } catch (err) {
      return {
        results: {},
        complianceStatus: 'INFO',
        complianceSummary: 'Calculation error or incomplete input values.',
      };
    }
  }, [test, inputs]);

  const handleInputChange = (fieldId: string, val: any) => {
    setInputs((prev) => ({ ...prev, [fieldId]: val }));
  };

  const handleReset = () => {
    setInputs({ ...test.defaultInput });
  };

  const handleSave = () => {
    const report: SavedReport = {
      id: `REP-${Date.now()}`,
      testId: test.id,
      testTitle: test.title,
      category: test.category,
      standardCode: test.standards[0]?.code || 'IS / ASTM Code',
      date: new Date().toISOString().split('T')[0],
      sampleMeta,
      inputData: inputs,
      calculatedResults: calcOutput,
      aiInterpretation: aiAnalysis || undefined,
    };
    onSaveReport(report);
    alert('Lab Test Report saved to local history!');
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += `Test Name,${test.title}\n`;
    csvContent += `Standard,${test.standards[0]?.code}\n`;
    csvContent += `Project,${sampleMeta.projectName}\n`;
    csvContent += `Sample ID,${sampleMeta.sampleId}\n`;
    csvContent += `Date,${sampleMeta.testingDate}\n\n`;
    csvContent += `Parameter,Value,Unit\n`;

    Object.entries(calcOutput.results).forEach(([_, item]) => {
      csvContent += `"${item.label}","${item.value}","${item.unit || ''}"\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${test.id}-report-${sampleMeta.sampleId}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleRunAiAnalysis = async () => {
    setIsAnalyzing(true);
    setAiError(null);
    try {
      const response = await fetch('/api/ai/interpret', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          testName: test.title,
          category: test.category,
          standardCode: test.standards[0]?.code,
          sampleMeta,
          calculatedResults: calcOutput,
          rawData: inputs,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch AI analysis');
      }

      setAiAnalysis(data.interpretation);
    } catch (err: any) {
      setAiError(err.message || 'Error executing AI analysis.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div className="bg-stone-900 border border-stone-800 rounded-2xl w-full max-w-6xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden text-stone-100">

        {/* Modal Header */}
        <div className="px-6 py-4 bg-stone-900 border-b border-stone-800 flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">
                {test.category}
              </span>
              {test.standards.map((s, idx) => (
                <span key={idx} className="text-[10px] font-medium px-2 py-0.5 rounded bg-stone-800 text-stone-300 border border-stone-700">
                  {s.code}
                </span>
              ))}
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight">{test.title}</h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 transition-all"
              title="Save Report"
            >
              <Save className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Save Report</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-stone-400 hover:text-stone-100 hover:bg-stone-800 transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Workspace Navigation Tabs */}
        <div className="px-6 bg-stone-900/90 border-b border-stone-800 flex items-center gap-2 overflow-x-auto scrollbar-thin">
          <button
            onClick={() => setActiveTab('calculator')}
            className={`flex items-center gap-2 py-3 px-4 text-xs font-bold border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'calculator'
                ? 'border-amber-500 text-amber-400 bg-amber-500/10'
                : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <Calculator className="w-4 h-4" />
            <span>Auto Calculator & Plots</span>
          </button>

          <button
            onClick={() => setActiveTab('procedure')}
            className={`flex items-center gap-2 py-3 px-4 text-xs font-bold border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'procedure'
                ? 'border-amber-500 text-amber-400 bg-amber-500/10'
                : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <ListOrdered className="w-4 h-4" />
            <span>Step-by-Step Procedure ({test.procedureSteps.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('equipment')}
            className={`flex items-center gap-2 py-3 px-4 text-xs font-bold border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'equipment'
                ? 'border-amber-500 text-amber-400 bg-amber-500/10'
                : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <Wrench className="w-4 h-4" />
            <span>Equipment & Apparatus ({test.equipment.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('overview')}
            className={`flex items-center gap-2 py-3 px-4 text-xs font-bold border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'overview'
                ? 'border-amber-500 text-amber-400 bg-amber-500/10'
                : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Standards & Formulas</span>
          </button>

          <button
            onClick={() => setActiveTab('report')}
            className={`flex items-center gap-2 py-3 px-4 text-xs font-bold border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'report'
                ? 'border-amber-500 text-amber-400 bg-amber-500/10'
                : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>Official Report & AI Certificate</span>
          </button>
        </div>

        {/* Modal Body - Tab Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-stone-950/60">

          {/* TAB 1: OVERVIEW & STANDARDS */}
          {activeTab === 'overview' && (
            <div className="space-y-6 max-w-4xl">
              <div className="bg-stone-900 border border-stone-800 rounded-xl p-5">
                <h3 className="text-sm font-bold text-amber-400 uppercase tracking-wider mb-2">
                  Test Overview & Scope
                </h3>
                <p className="text-stone-300 text-xs leading-relaxed mb-4">
                  {test.fullOverview}
                </p>
                <div className="border-t border-stone-800 pt-4">
                  <h4 className="text-xs font-bold text-stone-200 mb-1">Engineering Significance</h4>
                  <p className="text-stone-400 text-xs leading-relaxed">
                    {test.engineeringSignificance}
                  </p>
                </div>
              </div>

              <div className="bg-stone-900 border border-stone-800 rounded-xl p-5">
                <h3 className="text-sm font-bold text-amber-400 uppercase tracking-wider mb-3">
                  Sample Preparation Protocol
                </h3>
                <p className="text-stone-300 text-xs leading-relaxed bg-stone-950 p-3 rounded-lg border border-stone-800">
                  {test.samplePreparation}
                </p>
              </div>

              <div className="bg-stone-900 border border-stone-800 rounded-xl p-5">
                <h3 className="text-sm font-bold text-amber-400 uppercase tracking-wider mb-3">
                  Standard Mathematical Formulas
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {test.formulas.map((f, idx) => (
                    <div key={idx} className="bg-stone-950 p-3.5 rounded-lg border border-stone-800">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-stone-200">{f.name} ({f.symbol})</span>
                        <span className="text-[10px] text-stone-400">{f.unit}</span>
                      </div>
                      <code className="text-xs font-mono text-amber-300 bg-stone-900/90 px-2 py-1 rounded block">
                        {f.formula}
                      </code>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: EQUIPMENT LIST */}
          {activeTab === 'equipment' && (
            <div className="space-y-4 max-w-4xl">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-bold text-stone-200">
                  Required Laboratory Apparatus Checklist
                </h3>
                <span className="text-xs text-stone-400">
                  {Object.keys(checkedEquipment).length} of {test.equipment.length} verified
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {test.equipment.map((item) => {
                  const isChecked = !!checkedEquipment[item.id];
                  return (
                    <div
                      key={item.id}
                      onClick={() => setCheckedEquipment((prev) => ({ ...prev, [item.id]: !isChecked }))}
                      className={`p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-3.5 ${
                        isChecked
                          ? 'bg-amber-500/10 border-amber-500/40 text-stone-100'
                          : 'bg-stone-900 border-stone-800 hover:border-stone-700 text-stone-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {}}
                        className="mt-1 h-4 w-4 rounded border-stone-700 text-amber-500 focus:ring-amber-500"
                      />
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="text-xs font-bold text-stone-100">{item.name}</h4>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-stone-800 text-amber-400 border border-stone-700">
                            Qty: {item.quantity}
                          </span>
                        </div>
                        <p className="text-xs text-stone-400">{item.specification}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: STEP-BY-STEP PROCEDURE */}
          {activeTab === 'procedure' && (
            <div className="space-y-4 max-w-4xl">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-bold text-stone-200">
                  Interactive Laboratory Test Protocol
                </h3>
                <span className="text-xs text-stone-400">
                  {Object.keys(checkedSteps).length} of {test.procedureSteps.length} steps executed
                </span>
              </div>

              <div className="space-y-3">
                {test.procedureSteps.map((step) => {
                  const isDone = !!checkedSteps[step.stepNumber];
                  return (
                    <div
                      key={step.stepNumber}
                      onClick={() => setCheckedSteps((prev) => ({ ...prev, [step.stepNumber]: !isDone }))}
                      className={`p-4 rounded-xl border transition-all cursor-pointer ${
                        isDone
                          ? 'bg-stone-900/60 border-amber-500/30 opacity-80'
                          : 'bg-stone-900 border-stone-800 hover:border-stone-700'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                          isDone ? 'bg-amber-500 text-stone-950' : 'bg-stone-800 text-stone-300'
                        }`}>
                          {step.stepNumber}
                        </div>
                        <div className="flex-1">
                          <h4 className="text-xs font-bold text-stone-100 mb-1">{step.title}</h4>
                          <p className="text-xs text-stone-300 leading-relaxed mb-2">{step.description}</p>

                          {step.caution && (
                            <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded border border-amber-500/20">
                              <AlertTriangle className="w-3.5 h-3.5" />
                              <span>Caution: {step.caution}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 4: AUTOMATIC CALCULATOR & GRAPHS */}
          {activeTab === 'calculator' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

              {/* Input Form Column (5 cols) */}
              <div className="lg:col-span-5 space-y-4">
                <div className="bg-stone-900 border border-stone-800 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-3 border-b border-stone-800 pb-2">
                    <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                      Laboratory Data Inputs
                    </h3>
                    <button
                      onClick={handleReset}
                      className="inline-flex items-center gap-1 text-[11px] text-stone-400 hover:text-amber-400"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset Defaults</span>
                    </button>
                  </div>

                  <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1 scrollbar-thin">
                    {test.inputSchema.map((field) => (
                      <div key={field.id} className="space-y-1">
                        <label className="text-xs font-medium text-stone-300 flex items-center justify-between">
                          <span>{field.label}</span>
                          {field.unit && <span className="text-[10px] text-stone-500">({field.unit})</span>}
                        </label>

                        {field.type === 'select' ? (
                          <select
                            value={inputs[field.id] ?? field.defaultValue}
                            onChange={(e) => handleInputChange(field.id, e.target.value)}
                            className="w-full text-xs bg-stone-950 border border-stone-800 rounded-lg p-2 text-stone-100 focus:outline-none focus:ring-1 focus:ring-amber-500"
                          >
                            {field.options?.map((opt) => (
                              <option key={opt} value={opt}>{opt}</option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type="number"
                            step="any"
                            value={inputs[field.id] ?? ''}
                            onChange={(e) => handleInputChange(field.id, e.target.value)}
                            className="w-full text-xs bg-stone-950 border border-stone-800 rounded-lg p-2 text-stone-100 focus:outline-none focus:ring-1 focus:ring-amber-500"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Calculated Outputs & Recharts Column (7 cols) */}
              <div className="lg:col-span-7 space-y-4">

                {/* Compliance Banner */}
                <div className={`p-4 rounded-xl border flex items-center justify-between ${
                  calcOutput.complianceStatus === 'PASS'
                    ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                    : calcOutput.complianceStatus === 'FAIL'
                    ? 'bg-rose-950/40 border-rose-500/40 text-rose-200'
                    : 'bg-amber-950/40 border-amber-500/40 text-amber-200'
                }`}>
                  <div className="flex items-center gap-3">
                    {calcOutput.complianceStatus === 'PASS' ? (
                      <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-6 h-6 text-rose-400 shrink-0" />
                    )}
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs uppercase tracking-wider">
                          Compliance Status: {calcOutput.complianceStatus}
                        </span>
                      </div>
                      <p className="text-xs opacity-90 leading-tight mt-0.5">
                        {calcOutput.complianceSummary}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Calculated Results Table */}
                <div className="bg-stone-900 border border-stone-800 rounded-xl p-4">
                  <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-3">
                    Calculated Laboratory Parameters
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {Object.entries(calcOutput.results).map(([key, item]) => (
                      <div key={key} className="bg-stone-950 p-3 rounded-lg border border-stone-800/80 flex flex-col justify-between">
                        <span className="text-[11px] text-stone-400">{item.label}</span>
                        <div className="flex items-baseline gap-1 mt-1">
                          <span className="text-base font-bold text-stone-100">{item.value}</span>
                          {item.unit && <span className="text-xs text-amber-400 font-semibold">{item.unit}</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recharts Graphical Visualization */}
                {calcOutput.chartData && calcOutput.chartData.length > 0 && (
                  <div className="bg-stone-900 border border-stone-800 rounded-xl p-4">
                    <h3 className="text-xs font-bold text-stone-200 uppercase tracking-wider mb-3">
                      Test Graphical Curve Plot
                    </h3>
                    <div className="h-64 w-full text-xs">
                      <ResponsiveContainer width="100%" height="100%">
                        {calcOutput.chartType === 'semi-log' || calcOutput.chartType === 'line' ? (
                          <LineChart data={calcOutput.chartData} margin={{ top: 10, right: 20, left: -10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                            <XAxis
                              dataKey={
                                test.id === 'sieve-analysis'
                                  ? 'size'
                                  : test.id === 'proctor-compaction'
                                  ? 'moisture'
                                  : test.id === 'concrete-compressive-strength'
                                  ? 'day'
                                  : 'blowCount'
                              }
                              stroke="#888"
                            />
                            <YAxis stroke="#888" />
                            <Tooltip contentStyle={{ backgroundColor: '#1c1917', borderColor: '#444', fontSize: '12px' }} />
                            <Legend />
                            {test.id === 'sieve-analysis' && (
                              <Line type="monotone" dataKey="pctPassing" name="% Passing" stroke="#f59e0b" strokeWidth={2.5} dot={{ r: 4 }} />
                            )}
                            {test.id === 'proctor-compaction' && (
                              <>
                                <Line type="monotone" dataKey="dryDensity" name="Dry Density (g/cm³)" stroke="#f59e0b" strokeWidth={2.5} dot={{ r: 4 }} />
                                <Line type="monotone" dataKey="zavDensity" name="Zero Air Void" stroke="#3b82f6" strokeDasharray="5 5" strokeWidth={1.5} dot={false} />
                              </>
                            )}
                            {test.id === 'concrete-compressive-strength' && (
                              <>
                                <Line type="monotone" dataKey="strength" name="Achieved Strength (MPa)" stroke="#f59e0b" strokeWidth={2.5} dot={{ r: 4 }} />
                                <Line type="monotone" dataKey="target" name="Target Threshold" stroke="#10b981" strokeDasharray="4 4" strokeWidth={2} dot={false} />
                              </>
                            )}
                            {test.id === 'atterberg-limits' && (
                              <Line type="monotone" dataKey="moisture" name="Moisture Content %" stroke="#f59e0b" strokeWidth={2} dot={{ r: 4 }} />
                            )}
                          </LineChart>
                        ) : (
                          <BarChart data={calcOutput.chartData} margin={{ top: 10, right: 20, left: -10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                            <XAxis stroke="#888" />
                            <YAxis stroke="#888" />
                            <Tooltip contentStyle={{ backgroundColor: '#1c1917', borderColor: '#444', fontSize: '12px' }} />
                            <Bar dataKey="value" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                          </BarChart>
                        )}
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}

              </div>
            </div>
          )}

          {/* TAB 5: OFFICIAL LAB REPORT & AI CERTIFICATE */}
          {activeTab === 'report' && (
            <div className="space-y-6 max-w-4xl mx-auto">

              {/* Sample Identification Form */}
              <div className="bg-stone-900 border border-stone-800 rounded-xl p-5 print:border-none print:p-0">
                <div className="flex items-center justify-between mb-4 pb-2 border-b border-stone-800">
                  <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                    Sample & Project Identification Metadata
                  </h3>
                  <div className="flex items-center gap-2 print:hidden">
                    <button
                      onClick={handlePrint}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Print Certificate</span>
                    </button>
                    <button
                      onClick={handleExportCSV}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export CSV</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className="text-[11px] text-stone-400 block mb-1">Project Name</label>
                    <input
                      type="text"
                      value={sampleMeta.projectName}
                      onChange={(e) => setSampleMeta((p) => ({ ...p, projectName: e.target.value }))}
                      className="w-full bg-stone-950 border border-stone-800 rounded p-2 text-stone-100"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-stone-400 block mb-1">Sample Identification No.</label>
                    <input
                      type="text"
                      value={sampleMeta.sampleId}
                      onChange={(e) => setSampleMeta((p) => ({ ...p, sampleId: e.target.value }))}
                      className="w-full bg-stone-950 border border-stone-800 rounded p-2 text-stone-100"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-stone-400 block mb-1">Sampling Location / Chainage</label>
                    <input
                      type="text"
                      value={sampleMeta.location}
                      onChange={(e) => setSampleMeta((p) => ({ ...p, location: e.target.value }))}
                      className="w-full bg-stone-950 border border-stone-800 rounded p-2 text-stone-100"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-stone-400 block mb-1">Tested / Inspected By</label>
                    <input
                      type="text"
                      value={sampleMeta.sampledBy}
                      onChange={(e) => setSampleMeta((p) => ({ ...p, sampledBy: e.target.value }))}
                      className="w-full bg-stone-950 border border-stone-800 rounded p-2 text-stone-100"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-stone-400 block mb-1">Date of Testing</label>
                    <input
                      type="date"
                      value={sampleMeta.testingDate}
                      onChange={(e) => setSampleMeta((p) => ({ ...p, testingDate: e.target.value }))}
                      className="w-full bg-stone-950 border border-stone-800 rounded p-2 text-stone-100"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-stone-400 block mb-1">Material Source</label>
                    <input
                      type="text"
                      value={sampleMeta.source}
                      onChange={(e) => setSampleMeta((p) => ({ ...p, source: e.target.value }))}
                      className="w-full bg-stone-950 border border-stone-800 rounded p-2 text-stone-100"
                    />
                  </div>
                </div>
              </div>

              {/* Printable Official Certificate View */}
              <div className="bg-white text-stone-900 rounded-xl p-8 shadow-lg border border-stone-300 print:shadow-none print:p-0">
                <div className="border-b-2 border-stone-900 pb-4 mb-6 flex justify-between items-start">
                  <div>
                    <h1 className="text-xl font-bold uppercase tracking-wide text-stone-900">
                      Civil Engineering Material Test Certificate
                    </h1>
                    <p className="text-xs text-stone-600 font-semibold mt-0.5">
                      Quality Control & Laboratory Testing Division • {test.standards[0]?.code}
                    </p>
                  </div>
                  <div className="text-right text-xs">
                    <p className="font-bold text-stone-900">Report No: {sampleMeta.sampleId}</p>
                    <p className="text-stone-600">Date: {sampleMeta.testingDate}</p>
                  </div>
                </div>

                {/* Sample metadata summary */}
                <div className="grid grid-cols-2 gap-4 text-xs bg-stone-100 p-4 rounded mb-6 border border-stone-200">
                  <div>
                    <p><strong className="text-stone-700">Project:</strong> {sampleMeta.projectName}</p>
                    <p><strong className="text-stone-700">Test Method:</strong> {test.title} ({test.standards[0]?.code})</p>
                    <p><strong className="text-stone-700">Location:</strong> {sampleMeta.location}</p>
                  </div>
                  <div>
                    <p><strong className="text-stone-700">Inspector:</strong> {sampleMeta.sampledBy}</p>
                    <p><strong className="text-stone-700">Material Source:</strong> {sampleMeta.source}</p>
                    <p><strong className="text-stone-700">Compliance:</strong> <span className={`font-bold ${calcOutput.complianceStatus === 'PASS' ? 'text-emerald-700' : 'text-rose-700'}`}>{calcOutput.complianceStatus}</span></p>
                  </div>
                </div>

                {/* Results Table */}
                <h3 className="text-xs font-bold text-stone-900 uppercase border-b border-stone-300 pb-1 mb-3">
                  Test Results Summary
                </h3>
                <table className="w-full text-xs text-left mb-6 border-collapse">
                  <thead>
                    <tr className="bg-stone-200 border-b border-stone-400">
                      <th className="p-2 text-stone-900">Parameter Tested</th>
                      <th className="p-2 text-stone-900">Observed Value</th>
                      <th className="p-2 text-stone-900">Unit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(calcOutput.results).map(([_, item], idx) => (
                      <tr key={idx} className="border-b border-stone-200">
                        <td className="p-2 font-medium">{item.label}</td>
                        <td className="p-2 font-bold">{item.value}</td>
                        <td className="p-2 text-stone-600">{item.unit || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Compliance Statement */}
                <div className="p-3 bg-stone-100 border border-stone-300 rounded text-xs mb-8">
                  <p className="font-bold text-stone-900 mb-0.5">Quality Assessment Statement:</p>
                  <p className="text-stone-700">{calcOutput.complianceSummary}</p>
                </div>

                {/* Signatures */}
                <div className="pt-8 grid grid-cols-2 gap-8 text-center text-xs border-t border-stone-300">
                  <div>
                    <div className="h-10 border-b border-stone-400 border-dashed mb-1"></div>
                    <p className="font-bold text-stone-800">Laboratory Quality Technician</p>
                    <p className="text-[10px] text-stone-500">Sign & Stamp</p>
                  </div>
                  <div>
                    <div className="h-10 border-b border-stone-400 border-dashed mb-1"></div>
                    <p className="font-bold text-stone-800">Senior Civil Materials Engineer</p>
                    <p className="text-[10px] text-stone-500">Sign & Stamp</p>
                  </div>
                </div>
              </div>

              {/* AI Quality Assistant Review Block */}
              <div className="bg-stone-900 border border-stone-800 rounded-xl p-5 print:hidden">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-amber-400" />
                    <div>
                      <h3 className="text-sm font-bold text-white">
                        AI Senior QA Engineer Analysis
                      </h3>
                      <p className="text-xs text-stone-400">
                        Evaluates mix design, flags potential lab errors & structural field implications
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={handleRunAiAnalysis}
                    disabled={isAnalyzing}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg bg-amber-500 text-stone-950 hover:bg-amber-400 disabled:opacity-50 transition-all"
                  >
                    <Bot className="w-4 h-4" />
                    <span>{isAnalyzing ? 'Analyzing Data...' : 'Run AI Technical Review'}</span>
                  </button>
                </div>

                {aiError && (
                  <div className="p-3 rounded-lg bg-rose-950/40 border border-rose-500/40 text-rose-300 text-xs mb-3">
                    {aiError}
                  </div>
                )}

                {aiAnalysis && (
                  <div className="bg-stone-950 p-4 rounded-xl border border-stone-800 text-xs text-stone-300 leading-relaxed space-y-2 whitespace-pre-wrap">
                    {aiAnalysis}
                  </div>
                )}
              </div>

            </div>
          )}

        </div>

      </div>
    </div>
  );
};
