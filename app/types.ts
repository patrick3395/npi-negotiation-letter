export interface Finding {
  id: string;
  category: string;
  description: string;
  severity: 'Critical' | 'Major' | 'Minor';
  selected: boolean;
  requestType: 'repair' | 'credit' | 'reduction';
}

export interface ReportInfo {
  buyerName: string;
  sellerName: string;
  propertyAddress: string;
  closingDate: string;
  reportText: string;
}

export interface LetterSettings {
  tone: 'Firm' | 'Collaborative' | 'Urgent';
  globalRequestType: 'repair' | 'credit' | 'reduction' | 'per-item';
  customParagraph: string;
  estimatedCostRange: string;
}

export interface AppState {
  step: number;
  reportInfo: ReportInfo;
  findings: Finding[];
  letterSettings: LetterSettings;
  generatedLetter: string;
}

export const CATEGORIES = [
  'Structural',
  'Electrical',
  'Plumbing',
  'HVAC',
  'Roofing',
  'Exterior',
  'Interior',
  'Appliances',
  'Safety',
  'Other',
] as const;

export const CATEGORY_ICONS: Record<string, string> = {
  Structural: '🏗️',
  Electrical: '⚡',
  Plumbing: '🔧',
  HVAC: '❄️',
  Roofing: '🏠',
  Exterior: '🏡',
  Interior: '🪟',
  Appliances: '🍳',
  Safety: '⚠️',
  Other: '📋',
};

export const SEVERITY_COLORS: Record<string, string> = {
  Critical: 'bg-red-100 text-red-800 border-red-200',
  Major: 'bg-orange-100 text-orange-800 border-orange-200',
  Minor: 'bg-yellow-100 text-yellow-800 border-yellow-200',
};
