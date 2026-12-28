import { Job, EmployerSummary } from "./jobs";

export type ApplicationStatus =
  | "SUBMITTED"
  | "SCREENING"
  | "SHORTLISTED"
  | "INTERVIEWING"
  | "HIRED"
  | "REJECTED";

export interface Application {
  id: string;
  status: ApplicationStatus;
  job: Job;
  employer?: EmployerSummary;
  created_at: string;
  viewed_at?: string;
  interview_details?: {
    date?: string;
    link?: string;
    location?: string;
    notes?: string;
  };
}

export interface SavedJobItem {
  id: string;
  job: Job;
  created_at: string;
}

export interface NotificationItem {
  id: string;
  type?: string;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
}

export interface AlertPreferences {
  whatsapp_enabled: boolean;
  min_match_score: number;
  frequency: "INSTANT" | "DAILY" | "WEEKLY" | string;
}
