export interface Profile {
  id: string;
  first_name: string;
  last_name: string;
  role: string;
  interests: string[];
  onboarded: boolean;
  created_at: string;
  updated_at: string;
}

// -----------------------------------------------------------
// Database row types
// -----------------------------------------------------------

export type SignalStatus = 'new' | 'analyzed' | 'triaged' | 'resolved' | 'archived';
export type SignalPriority = 'low' | 'medium' | 'high' | 'critical';
export type SignalSource = 'demo' | 'user_submitted' | 'imported' | 'external';

/** Maps DB status values to the display labels shown in the UI */
export const SIGNAL_STATUS_LABELS: Record<SignalStatus, string> = {
  new:      'New',
  analyzed: 'Analyzed',
  triaged:  'Triaged',
  resolved: 'Resolved',
  archived: 'Archived',
};

/** Maps DB priority values to display labels */
export const SIGNAL_PRIORITY_LABELS: Record<SignalPriority, string> = {
  low:      'Low',
  medium:   'Medium',
  high:     'High',
  critical: 'Critical',
};

export interface CitizenSignal {
  id: string;
  category: string;
  region: string;
  country_code: string;
  status: SignalStatus;
  priority: SignalPriority;
  message: string;
  source: SignalSource;
  created_at: string;
  // user_id intentionally omitted — not returned in public queries
}

export type InsightStatus = 'active' | 'archived' | 'draft';
export type InsightSourceType = 'demo' | 'ai' | 'imported';

export interface AIInsight {
  id: string;
  title: string;
  summary: string;
  context: string;
  implication: string;
  recommendation: string;
  category: string | null;
  signal_count: number;
  confidence: number;
  status: InsightStatus;
  source_type: InsightSourceType;
  created_at: string;
  updated_at: string;
}

export interface NotificationPreferences {
  user_id: string;
  email_notifications: boolean;
  infrastructure_alerts: boolean;
  ai_insight_notifications: boolean;
  updated_at: string;
}

export type UserRole =
  | 'Citizen'
  | 'Policy Maker'
  | 'Infrastructure Planner'
  | 'Researcher'
  | 'Developer'
  | 'Other';

export const INFRASTRUCTURE_CATEGORIES = [
  'Infrastructure',
  'Healthcare',
  'Transport',
  'Energy',
  'Water',
  'Connectivity',
  'Digital Access',
] as const;

export const USER_ROLES: UserRole[] = [
  'Citizen',
  'Policy Maker',
  'Infrastructure Planner',
  'Researcher',
  'Developer',
  'Other',
];
