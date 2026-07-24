export type CategoryId = 'geotechnical' | 'concrete' | 'bitumen' | 'aggregates' | 'environmental';

export interface EquipmentItem {
  id: string;
  name: string;
  specification: string;
  quantity: string;
  category?: string;
  notes?: string;
}

export interface ProcedureStep {
  stepNumber: number;
  title: string;
  description: string;
  caution?: string;
  tip?: string;
}

export interface FormulaField {
  symbol: string;
  name: string;
  formula: string;
  unit: string;
}

export interface StandardSpecification {
  code: string; // e.g., "IS 2720 Part 4", "ASTM D422"
  title: string;
  recommendedValues?: string;
}

export interface TestFieldSchema {
  id: string;
  label: string;
  type: 'number' | 'text' | 'select' | 'array';
  unit?: string;
  defaultValue: any;
  placeholder?: string;
  options?: string[];
  description?: string;
}

export interface LabTestDefinition {
  id: string;
  title: string;
  category: CategoryId;
  standards: StandardSpecification[];
  shortDescription: string;
  fullOverview: string;
  engineeringSignificance: string;
  samplePreparation: string;
  equipment: EquipmentItem[];
  procedureSteps: ProcedureStep[];
  formulas: FormulaField[];
  inputSchema: TestFieldSchema[];
  defaultInput: Record<string, any>;
  calculateResults: (input: Record<string, any>) => TestCalculationOutput;
}

export interface TestCalculationOutput {
  results: Record<string, { label: string; value: number | string; unit?: string; status?: 'pass' | 'fail' | 'info' | 'warning'; target?: string }>;
  chartData?: any[];
  chartType?: 'semi-log' | 'line' | 'bar' | 'scatter';
  complianceStatus: 'PASS' | 'FAIL' | 'CONDITIONAL' | 'INFO';
  complianceSummary: string;
}

export interface SavedReport {
  id: string;
  testId: string;
  testTitle: string;
  category: CategoryId;
  standardCode: string;
  date: string;
  sampleMeta: {
    projectName: string;
    sampleId: string;
    location: string;
    sampledBy: string;
    testingDate: string;
    source: string;
  };
  inputData: Record<string, any>;
  calculatedResults: TestCalculationOutput;
  aiInterpretation?: string;
}
