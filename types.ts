
export type RiskLevel = 'MID' | 'HIGH' | 'PUBLIC';
export type AppTheme = 'standard' | 'clinical' | 'warning' | 'modern';

export interface ChecklistItem {
  id: number;
  label: string;
  max: number;
  excellent: number;
  good: number;
  low: number;
  bad: number;
  options: string[];
}

export interface BottomTableItem {
  id: number;
  labelAr: string;
  score: string;
}

export interface ReportTemplate {
  title: string;
  formNumber: string;
  items: ChecklistItem[];
  bottomTable: BottomTableItem[];
}

export interface FormData {
  area: string;
  date: string;
  time: string;
  inspectedBy: string;
  reviewedBy: string;
  approvedBy: string;
  givenScores: Record<number, string>;
  selectedOptions: Record<number, string[]>;
  inspectorComment: string;
  unavailableTools: string[];
  supervisorName: string;
  supervisorAvailable: boolean | null;
}
