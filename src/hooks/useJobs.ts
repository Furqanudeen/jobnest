import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchAllOpenJobs,
  fetchCompanyBySlug,
  fetchEmployerJobs,
  fetchJobById,
  fetchJobs,
  updateJobStatus,
  upsertJob,
} from '../services/jobsService';
import { JobFilters, JobStatus } from '../types';

export function useJobsList(filters: JobFilters) {
  return useQuery({
    queryKey: ['jobs', filters],
    queryFn: () => fetchJobs(filters),
  });
}

export function useAllOpenJobs() {
  return useQuery({
    queryKey: ['jobs-all-open'],
    queryFn: fetchAllOpenJobs,
  });
}

export function useJobDetail(id: string | undefined) {
  return useQuery({
    queryKey: ['job', id],
    queryFn: () => (id ? fetchJobById(id) : Promise.resolve(null)),
    enabled: Boolean(id),
  });
}

export function useCompanyProfile(slug: string | undefined) {
  return useQuery({
    queryKey: ['company', slug],
    queryFn: () => (slug ? fetchCompanyBySlug(slug) : Promise.resolve({ company: null, jobs: [] })),
    enabled: Boolean(slug),
  });
}

export function useEmployerJobs(employerId: string | undefined) {
  return useQuery({
    queryKey: ['employer-jobs', employerId],
    queryFn: () => (employerId ? fetchEmployerJobs(employerId) : Promise.resolve([])),
    enabled: Boolean(employerId),
  });
}

export function useSaveJobMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ payload, existingId }: { payload: Parameters<typeof upsertJob>[0]; existingId?: string }) =>
      upsertJob(payload, existingId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['jobs'] });
      qc.invalidateQueries({ queryKey: ['jobs-all-open'] });
      qc.invalidateQueries({ queryKey: ['employer-jobs'] });
    },
  });
}

export function useJobStatusMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: JobStatus }) => updateJobStatus(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['jobs'] });
      qc.invalidateQueries({ queryKey: ['employer-jobs'] });
    },
  });
}
