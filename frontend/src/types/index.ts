export interface Transaction {
  id?: string;
  raw_sms: string;
  timestamp: string;
  amount: number;
  type: 'debit' | 'credit';
  merchant?: string;
  balance?: number;
  category: string;
  payment_method?: 'UPI' | 'Card' | 'Cash';
  is_income?: boolean;
}

export interface RiskAnalysis {
  sentinel_score: number;
  current_balance: number;
  daily_burn_rate: number;
  runway_days: number;
  risk_mode: 'SAFE' | 'WARNING' | 'CRITICAL';
  alerts: Alert[];
  safe_daily_limit: number;
  next_payday?: string;
  reserved_for_bills: number;
}

export interface Alert {
  type: string;
  message: string;
  action: string;
  priority?: 'low' | 'medium' | 'high';
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  category: string;
  target_amount: number;
  current_amount: number;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  points_reward: number;
  deadline: string;
  created_at: string;
}

export interface Streak {
  current_streak: number;
  longest_streak: number;
  last_activity_date: string;
  freeze_count: number;
  perfect_days: number;
}

export interface UserProfile {
  id: string;
  name?: string;
  current_balance: number;
  manual_balance_override?: number;
  income_cycle_start?: string;
  average_monthly_income: number;
  fixed_costs: FixedCost[];
  app_mode: 'normal' | 'challenge';
  onboarding_complete: boolean;
  points: number;
  level: number;
}

export interface FixedCost {
  id: string;
  name: string;
  amount: number;
  due_date: number; // Day of month
  category: string;
}

export interface DailyStats {
  date: string;
  total_spent: number;
  total_earned: number;
  transaction_count: number;
  is_zero_spend_day: boolean;
  mission_completed: boolean;
}

export type RootStackParamList = {
  Onboarding: undefined;
  Home: undefined;
  Transactions: undefined;
  Missions: undefined;
  Streak: undefined;
  Profile: undefined;
  Settings: undefined;
};

export type AppMode = 'normal' | 'challenge';

export interface OnboardingState {
  step: number;
  permissions_granted: boolean;
  baseline_scanned: boolean;
  income_detected: boolean;
}