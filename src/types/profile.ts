export type VisibilityMode = "PUBLIC" | "ANONYMOUS" | "HIDDEN";

export interface ExperienceItem {
  id?: string;
  title: string;
  company: string;
  location?: string;
  startDate: string;
  endDate?: string;
  current?: boolean;
  description?: string;
}

export interface EducationItem {
  id?: string;
  degree: string;
  institution: string;
  fieldOfStudy?: string;
  startYear: string;
  endYear?: string;
}

export interface SeekerProfile {
  id?: string;
  full_name?: string;
  phone?: string;
  location?: string;
  salary_expectation?: string;
  seniority_level?: string;
  employment_type?: string;
  avatar_url?: string;
  bio?: string;
  qualification?: string; 
  skills: string[];
  experience: ExperienceItem[];
  experience_years?: number;
  education: EducationItem[];
  visibility: VisibilityMode;
}

export type CertificateStatus = "PENDING" | "VERIFIED" | "REJECTED";

export interface SeekerCertificate {
  id: string;
  title: string;
  issuer: string;
  document_url?: string;
  verification_status: CertificateStatus;
  admin_feedback?: string;
  created_at?: string;
}
