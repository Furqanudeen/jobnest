import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { PlusCircle } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useAllOpenJobs, useEmployerJobs, useJobStatusMutation } from '../hooks/useJobs';
import {
  fetchApplicationsForEmployer,
  fetchSeekerApplications,
  updateApplicationStatus,
} from '../services/applicationsService';
import { useBookmarkStore } from '../stores/useBookmarkStore';
import { useToastStore } from '../stores/useToastStore';
import { ApplicationStatus } from '../types';
import { SeoHead } from '../components/seo/SeoHead';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { JobCard } from '../components/jobs/JobCard';

export default function DashboardPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const addToast = useToastStore((s) => s.addToast);
  const { savedIds } = useBookmarkStore();
  const { data: allJobs = [] } = useAllOpenJobs();
  const { data: employerJobs = [] } = useEmployerJobs(user?.role === 'employer' ? user.id : undefined);
  const statusMutation = useJobStatusMutation();

  const { data: seekerApps = [] } = useQuery({
    queryKey: ['seeker-apps', user?.id],
    queryFn: () => fetchSeekerApplications(user!.id),
    enabled: user?.role === 'seeker',
  });

  const { data: employerApps = [] } = useQuery({
    queryKey: ['employer-apps', employerJobs.map((j) => j.id)],
    queryFn: () => fetchApplicationsForEmployer(employerJobs.map((j) => j.id)),
    enabled: user?.role === 'employer' && employerJobs.length > 0,
  });

  if (!user) return null;

  if (user.role === 'employer') {
    return (
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <SeoHead title="Employer Dashboard" description="Manage open roles and review candidate applications." />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Employer Dashboard</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">Manage listings and review applicants.</p>
          </div>
          <Link to="/post-job">
            <Button leftIcon={<PlusCircle className="h-4 w-4" aria-hidden="true" />}>Post a Job</Button>
          </Link>
        </div>

        <section className="mt-8 space-y-4">
          <h2 className="text-lg font-bold">Your Job Listings ({employerJobs.length})</h2>
          {employerJobs.map((job) => (
            <div key={job.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div>
                <Link to={`/jobs/${job.id}`} className="font-bold hover:underline">{job.title}</Link>
                <p className="text-xs text-slate-500">{job.location} · {job.applicantsCount} applicants</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={job.status === 'open' ? 'emerald' : 'neutral'}>{job.status}</Badge>
                <Link to={`/post-job/${job.id}`}><Button variant="outline" size="sm">Edit</Button></Link>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    statusMutation.mutate({ id: job.id, status: job.status === 'open' ? 'closed' : 'open' });
                    addToast('Job status updated', 'info');
                  }}
                >
                  {job.status === 'open' ? 'Close' : 'Reopen'}
                </Button>
              </div>
            </div>
          ))}
        </section>

        <section className="mt-10 space-y-4">
          <h2 className="text-lg font-bold">Recent Applicants ({employerApps.length})</h2>
          {employerApps.length === 0 ? (
            <p className="text-sm text-slate-500">No applications submitted yet in this session.</p>
          ) : (
            employerApps.map((app) => (
              <div key={app.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <div>
                  <p className="font-semibold">{app.seekerName} <span className="text-xs text-slate-500">({app.seekerEmail})</span></p>
                  <p className="text-xs text-slate-500">Applied to {app.jobTitle} · Resume: {app.resumeName}</p>
                </div>
                <select
                  aria-label={`Application status for ${app.seekerName}`}
                  value={app.status}
                  onChange={async (e) => {
                    await updateApplicationStatus(app.id, e.target.value as ApplicationStatus);
                    qc.invalidateQueries({ queryKey: ['employer-apps'] });
                    addToast('Applicant status updated', 'success');
                  }}
                  className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                >
                  <option value="submitted">Submitted</option>
                  <option value="reviewing">Reviewing</option>
                  <option value="interview">Interview</option>
                  <option value="offer">Offer</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
            ))
          )}
        </section>
      </main>
    );
  }

  const savedJobs = allJobs.filter((j) => savedIds.includes(j.id));

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <SeoHead title="Seeker Dashboard" description="Track your job applications and saved opportunities." />
      <h1 className="text-2xl font-bold">Welcome, {user.fullName}</h1>

      <section className="mt-8 space-y-4">
        <h2 className="text-lg font-bold">My Applications ({seekerApps.length})</h2>
        {seekerApps.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center dark:border-slate-700">
            <p className="text-sm text-slate-600 dark:text-slate-400">You haven't applied to any roles yet.</p>
            <Link to="/jobs"><Button className="mt-3" size="sm">Browse Jobs</Button></Link>
          </div>
        ) : (
          seekerApps.map((app) => (
            <div key={app.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div>
                <Link to={`/jobs/${app.jobId}`} className="font-bold hover:underline">{app.jobTitle}</Link>
                <p className="text-xs text-slate-500">{app.companyName} · Resume: {app.resumeName}</p>
              </div>
              <Badge variant={app.status === 'offer' ? 'emerald' : app.status === 'rejected' ? 'danger' : 'brand'} className="capitalize">
                {app.status}
              </Badge>
            </div>
          ))
        )}
      </section>

      <section className="mt-10 space-y-4">
        <h2 className="text-lg font-bold">Saved Jobs ({savedJobs.length})</h2>
        {savedJobs.length === 0 ? (
          <p className="text-sm text-slate-500">Bookmark roles while browsing to compare them here.</p>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {savedJobs.map((job) => <JobCard key={job.id} job={job} />)}
          </div>
        )}
      </section>
    </main>
  );
}
