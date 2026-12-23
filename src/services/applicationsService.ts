import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { Application, ApplicationStatus } from '../types';

const APPS_KEY = 'jobnest-applications';

function loadApps(): Application[] {
  const raw = localStorage.getItem(APPS_KEY);
  return raw ? JSON.parse(raw) : [];
}

function saveApps(apps: Application[]) {
  localStorage.setItem(APPS_KEY, JSON.stringify(apps));
}

export async function submitApplication(payload: {
  jobId: string;
  jobTitle: string;
  companyName: string;
  seekerId: string;
  seekerName: string;
  seekerEmail: string;
  file?: File | null;
  existingResumeName?: string;
  existingResumePath?: string;
  coverNote?: string;
}): Promise<Application> {
  let resumePath = payload.existingResumePath ?? 'local/resume.pdf';
  const resumeName = payload.file?.name ?? payload.existingResumeName ?? 'Resume.pdf';

  if (payload.file && isSupabaseConfigured && supabase) {
    const path = `${payload.seekerId}/${Date.now()}-${payload.file.name}`;
    const { error } = await supabase.storage.from('resumes').upload(path, payload.file);
    if (error) throw error;
    resumePath = path;
  }

  const apps = loadApps();
  if (apps.some((a) => a.jobId === payload.jobId && a.seekerId === payload.seekerId)) {
    throw new Error('You have already applied to this role.');
  }

  const created: Application = {
    id: crypto.randomUUID(),
    jobId: payload.jobId,
    jobTitle: payload.jobTitle,
    companyName: payload.companyName,
    seekerId: payload.seekerId,
    seekerName: payload.seekerName,
    seekerEmail: payload.seekerEmail,
    resumePath,
    resumeName,
    coverNote: payload.coverNote,
    status: 'submitted',
    appliedAt: new Date().toISOString(),
  };

  if (isSupabaseConfigured && supabase) {
    await supabase.from('applications').insert({
      job_id: payload.jobId,
      seeker_id: payload.seekerId,
      resume_path: resumePath,
      resume_name: resumeName,
      cover_note: payload.coverNote,
    });
  }

  saveApps([created, ...apps]);
  return created;
}

export async function fetchSeekerApplications(seekerId: string): Promise<Application[]> {
  return loadApps().filter((a) => a.seekerId === seekerId);
}

export async function fetchApplicationsForEmployer(jobIds: string[]): Promise<Application[]> {
  return loadApps().filter((a) => jobIds.includes(a.jobId));
}

export async function updateApplicationStatus(id: string, status: ApplicationStatus): Promise<void> {
  const next = loadApps().map((a) => (a.id === id ? { ...a, status } : a));
  saveApps(next);
}
