import { SEED_JOBS, deriveCompanies } from '../data/seedJobs';
import { normalizeLocationSlug, slugify } from '../lib/formatters';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { Company, Job, JobFilters, JobStatus } from '../types';

const CUSTOM_JOBS_KEY = 'jobnest-custom-jobs';
const PAGE_SIZE = 10;

function getLocalJobs(): Job[] {
  const raw = localStorage.getItem(CUSTOM_JOBS_KEY);
  const custom: Job[] = raw ? JSON.parse(raw) : [];
  return [...custom, ...SEED_JOBS];
}

function saveCustomJobs(jobs: Job[]) {
  localStorage.setItem(CUSTOM_JOBS_KEY, JSON.stringify(jobs));
}

function getCustomJobsOnly(): Job[] {
  const raw = localStorage.getItem(CUSTOM_JOBS_KEY);
  return raw ? JSON.parse(raw) : [];
}

export function applyJobFilters(jobs: Job[], filters: JobFilters): { items: Job[]; total: number } {
  const q = filters.q.trim().toLowerCase();
  const locSlug = filters.location ? normalizeLocationSlug(filters.location) : '';

  const filtered = jobs.filter((job) => {
    if (job.status !== 'open') return false;
    if (q) {
      const hay = `${job.title} ${job.companyName} ${job.description} ${job.category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (filters.category && job.category !== filters.category) return false;
    if (locSlug && job.locationSlug !== locSlug) return false;
    if (filters.workMode && job.workMode !== filters.workMode) return false;
    if (filters.jobTypes.length > 0 && !filters.jobTypes.includes(job.jobType)) return false;
    if (filters.experienceLevels.length > 0 && !filters.experienceLevels.includes(job.experienceLevel)) {
      return false;
    }
    if (filters.salaryMin > 0 && job.salaryMax < filters.salaryMin) return false;
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    switch (filters.sort) {
      case 'salary_desc':
        return b.salaryMax - a.salaryMax;
      case 'salary_asc':
        return a.salaryMin - b.salaryMin;
      case 'applicants_desc':
        return b.applicantsCount - a.applicantsCount;
      case 'recent':
      default:
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
  });

  const end = filters.page * PAGE_SIZE;
  return { items: sorted.slice(0, end), total: sorted.length };
}

export async function fetchJobs(filters: JobFilters): Promise<{ items: Job[]; total: number; allCount: number }> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('jobs')
      .select('*, companies(name, slug, logo_url, about, verified)')
      .eq('status', 'open')
      .order('created_at', { ascending: false });

    if (!error && data && data.length > 0) {
      const mapped: Job[] = data.map((row: Record<string, unknown>) => {
        const co = (row.companies ?? {}) as Record<string, unknown>;
        return {
          id: String(row.id),
          companySlug: String(co.slug ?? slugify(String(co.name ?? 'company'))),
          companyName: String(co.name ?? 'Company'),
          companyLogo: String(co.logo_url ?? ''),
          companyAbout: String(co.about ?? ''),
          companyVerified: Boolean(co.verified),
          employerId: String(row.employer_id),
          title: String(row.title),
          category: String(row.category),
          location: String(row.location),
          locationSlug: String(row.location_slug),
          workMode: row.work_mode as Job['workMode'],
          jobType: row.job_type as Job['jobType'],
          experienceLevel: row.experience_level as Job['experienceLevel'],
          currency: (row.currency as 'INR' | 'USD') ?? 'INR',
          salaryMin: Number(row.salary_min),
          salaryMax: Number(row.salary_max),
          description: String(row.description),
          requirements: (row.requirements as string[]) ?? [],
          responsibilities: (row.responsibilities as string[]) ?? [],
          applicantsCount: Number(row.applicants_count ?? 0),
          status: row.status as JobStatus,
          featured: Boolean(row.featured),
          createdAt: String(row.created_at),
        };
      });
      return { ...applyJobFilters(mapped, filters), allCount: mapped.length };
    }
  }

  const all = getLocalJobs();
  return { ...applyJobFilters(all, filters), allCount: all.filter((j) => j.status === 'open').length };
}

export async function fetchJobById(id: string): Promise<Job | null> {
  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase
      .from('jobs')
      .select('*, companies(name, slug, logo_url, about, verified)')
      .eq('id', id)
      .maybeSingle();
    if (data) {
      const co = (data.companies ?? {}) as Record<string, unknown>;
      return {
        id: String(data.id),
        companySlug: String(co.slug ?? ''),
        companyName: String(co.name ?? ''),
        companyLogo: String(co.logo_url ?? ''),
        companyAbout: String(co.about ?? ''),
        companyVerified: Boolean(co.verified),
        employerId: String(data.employer_id),
        title: String(data.title),
        category: String(data.category),
        location: String(data.location),
        locationSlug: String(data.location_slug),
        workMode: data.work_mode,
        jobType: data.job_type,
        experienceLevel: data.experience_level,
        currency: data.currency,
        salaryMin: data.salary_min,
        salaryMax: data.salary_max,
        description: data.description,
        requirements: data.requirements ?? [],
        responsibilities: data.responsibilities ?? [],
        applicantsCount: data.applicants_count ?? 0,
        status: data.status,
        featured: data.featured,
        createdAt: data.created_at,
      };
    }
  }
  return getLocalJobs().find((j) => j.id === id) ?? null;
}

export async function fetchAllOpenJobs(): Promise<Job[]> {
  return getLocalJobs().filter((j) => j.status === 'open');
}

export async function fetchEmployerJobs(employerId: string): Promise<Job[]> {
  return getLocalJobs().filter((j) => j.employerId === employerId || j.employerId === 'demo-employer-1');
}

export async function fetchCompanyBySlug(slug: string): Promise<{ company: Company | null; jobs: Job[] }> {
  const all = getLocalJobs().filter((j) => j.status === 'open');
  const companies = deriveCompanies(all);
  const company = companies.find((c) => c.slug === slug) ?? null;
  const jobs = all.filter((j) => j.companySlug === slug);
  return { company, jobs };
}

export async function upsertJob(
  input: Omit<Job, 'id' | 'applicantsCount' | 'createdAt' | 'companySlug' | 'locationSlug'>,
  existingId?: string
): Promise<Job> {
  const custom = getCustomJobsOnly();
  const job: Job = {
    ...input,
    id: existingId ?? `job-${Date.now()}`,
    companySlug: slugify(input.companyName),
    locationSlug: normalizeLocationSlug(input.location),
    applicantsCount: 0,
    createdAt: new Date().toISOString(),
  };

  if (existingId) {
    const idx = custom.findIndex((j) => j.id === existingId);
    if (idx >= 0) custom[idx] = { ...custom[idx], ...job };
    else custom.unshift(job);
  } else {
    custom.unshift(job);
  }
  saveCustomJobs(custom);
  return job;
}

export async function updateJobStatus(jobId: string, status: JobStatus): Promise<void> {
  const custom = getCustomJobsOnly();
  const idx = custom.findIndex((j) => j.id === jobId);
  if (idx >= 0) {
    custom[idx].status = status;
    saveCustomJobs(custom);
  }
}
