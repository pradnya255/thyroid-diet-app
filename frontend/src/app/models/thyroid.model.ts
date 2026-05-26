export interface ThyroidInput {
  tsh: number;
  t3?: number;
  t4?: number;
  weight?: number;
  height?: number;
  age?: number;
  gender?: string;
}

export interface FoodItem {
  name: string;
  reason: string;
  category: string;
}

export interface ThyroidAnalysis {
  status: 'hypothyroid' | 'hyperthyroid' | 'normal';
  severity: string;
  details?: string;
  bmi: number | null;
  bmiCategory: string | null;
  tsh: number;
  t3?: number;
  t4?: number;
  t3Status?: string;
  t4Status?: string;
  weight?: number;
  height?: number;
  age?: number;
  gender?: string;
}

export interface DietRecommendation {
  status: string;
  label: string;
  color: string;
  description: string;
  recommended: FoodItem[];
  avoid: FoodItem[];
  tips: string[];
}

export interface ThyroidResult {
  analysis: ThyroidAnalysis;
  diet: DietRecommendation;
  generatedAt: string;
}

export interface WebSocketMessage {
  type: 'connected' | 'processing' | 'progress' | 'result' | 'error';
  message?: string;
  step?: number;
  data?: ThyroidResult;
  clientId?: string;
}
