export interface EmployerSummary {
  id: string;
  name: string;
  logo_url?: string;
  verified?: boolean;
}

export interface ScreeningQuestion {
  id: string;
  question: string;
  type: "boolean" | "multiple_choice" | "text";
  options?: string[];
  required?: boolean;
}

export interface Job {
  id: string;
  title: string;
  description?: string;
  responsibilities?: string;
  location?: string;
  work_mode?: "On-site" | "Hybrid" | "Remote" | string;
  type?: "Full-Time" | "Part-Time" | "Internship" | "Attachment" | string;
  salary_preview?: string;
  qualification?: string;
  experience?: string;
  must_have_skills?: string[];
  nice_to_have_skills?: string[];
  deadline?: string;
  created_at?: string;
  employer?: EmployerSummary;
  screening_questions?: ScreeningQuestion[];
  has_applied?: boolean;
  applied_at?: string;
  is_saved?: boolean;
  application_method?: "one_tap" | "email" | "external_url" | string;
  matchScore?: number;
  matchPassed?: boolean;
  matchBreakdown?: Record<string, any>;
  matchReasons?: string[];
}

export interface JobRecommendation {
  job: Job;
  matchScore: number;
}

export interface Opportunity {
  id: string;
  slug: string;
  title: string;
  organization_name: string;
  verified?: boolean;
  category: "SCHOLARSHIP" | "INTERNSHIP" | "ATTACHMENT" | "GRANT" | "TRAINING" | string;
  funding_amount?: number;
  application_url?: string;
  target_region?: string;
  eligibility_requirements?: string;
  education_requirements?: string;
  host_institution?: string;
  gender_eligibility?: string;
  deadline?: string;
  description?: string;
}
