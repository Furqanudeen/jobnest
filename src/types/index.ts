export type UserRole = 'seeker' | 'employer';
export type WorkMode = 'onsite' | 'hybrid' | 'remote';
export type JobType = 'Full-time' | 'Part-time' | 'Contract' | 'Internship' | 'Freelance';
export type ExperienceLevel =
  | 'Entry Level'
  | 'Mid Level'
  | 'Senior Level'
  | 'Lead'
  | 'Manager';
export type JobStatus = 'draft' | 'open' | 'closed';
export type ApplicationStatus = 'submitted' | 'reviewing' | 'interview' | 'offer' | 'rejected';
export type SortOption = 'recent' | 'salary_desc' | 'salary_asc' | 'applicants_desc';

export interface Company {
  slug: string;
  name: string;
  logo: string;
  website?: string;
  industry: string;
  teamSize: string;
  hqLocation: string;
  about: string;
  verified: boolean;
}

export interface Job {
  id: string;
  companySlug: string;
  companyName: string;
  companyLogo: string;
  companyAbout: string;
  companyVerified?: boolean;
  employerId: string;
  title: string;
  category: string;
  location: string;
  locationSlug: string;
  workMode: WorkMode;
  jobType: JobType;
  experienceLevel: ExperienceLevel;
  currency: 'INR' | 'USD';
  salaryMin: number;
  salaryMax: number;
  description: string;
  requirements: string[];
  responsibilities: string[];
  applicantsCount: number;
  status: JobStatus;
  featured: boolean;
  createdAt: string;
}

export interface JobFilters {
  q: string;
  category: string;
  location: string;
  workMode: WorkMode | '';
  jobTypes: JobType[];
  experienceLevels: ExperienceLevel[];
  salaryMin: number;
  sort: SortOption;
  page: number;
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  headline?: string;
  location?: string;
  skills: string[];
  experienceYears: number;
  resumeName?: string;
  resumePath?: string;
  portfolioUrl?: string;
  companyName?: string;
  companyWebsite?: string;
  companyAbout?: string;
}

export interface Application {
  id: string;
  jobId: string;
  jobTitle: string;
  companyName: string;
  seekerId: string;
  seekerName: string;
  seekerEmail: string;
  resumePath: string;
  resumeName: string;
  coverNote?: string;
  status: ApplicationStatus;
  appliedAt: string;
}
