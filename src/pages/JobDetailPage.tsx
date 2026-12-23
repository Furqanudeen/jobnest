import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Bookmark, MapPin, Users, Clock, Share2, BadgeCheck, CheckCircle2 } from 'lucide-react';
import { useJobDetail } from '../hooks/useJobs';
import { useAuth } from '../hooks/useAuth';
import { useBookmarkStore } from '../stores/useBookmarkStore';
import { useToastStore } from '../stores/useToastStore';
import { formatRelativeDate, formatSalary } from '../lib/formatters';
import { JobPostingJsonLd, SeoHead } from '../components/seo/SeoHead';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { ApplyModal } from '../components/jobs/ApplyModal';

export default function JobDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: job, isLoading } = useJobDetail(id);
  const { savedIds, toggleSaved } = useBookmarkStore();
  const addToast = useToastStore((s) => s.addToast);
  const [applyOpen, setApplyOpen] = useState(false);

  if (isLoading) {
    return <main className="mx-auto max-w-5xl px-4 py-12 text-sm text-slate-500">Loading job details...</main>;
  }

  if (!job) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Job Not Found</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">This position may have closed or been removed.</p>
        <Link to="/jobs"><Button className="mt-4">Browse All Jobs</Button></Link>
      </main>
    );
  }

  const isSaved = savedIds.includes(job.id);

  const handleApplyClick = () => {
    if (!user) {
      navigate(`/login?redirect=${encodeURIComponent(`/jobs/${job.id}`)}`);
      return;
    }
    setApplyOpen(true);
  };

  const handleCopyLink = async () => {
    await navigator.clipboard.writeText(window.location.href);
    addToast('Job link copied to clipboard', 'success');
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <SeoHead title={`${job.title} at ${job.companyName}`} description={job.description} />
      <JobPostingJsonLd job={job} />

      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-slate-500 dark:text-slate-400">
        <Link to="/" className="hover:underline">Home</Link> /{' '}
        <Link to="/jobs" className="hover:underline">Jobs</Link> /{' '}
        <span className="text-slate-900 dark:text-white">{job.title}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <article className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <img
                src={job.companyLogo}
                alt={`${job.companyName} logo`}
                width={56}
                height={56}
                className="h-14 w-14 rounded-xl border border-slate-200 dark:border-slate-700"
              />
              <div>
                <h1 className="text-2xl font-extrabold sm:text-3xl">{job.title}</h1>
                <div className="mt-1 flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300">
                  <Link to={`/companies/${job.companySlug}`} className="font-semibold hover:underline">
                    {job.companyName}
                  </Link>
                  {job.companyVerified && <BadgeCheck className="h-4 w-4 text-blue-600" aria-label="Verified company" />}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <Badge variant="emerald">{formatSalary(job.salaryMin, job.salaryMax, job.currency)}</Badge>
            <Badge variant="brand">{job.jobType}</Badge>
            <Badge variant="neutral">{job.experienceLevel}</Badge>
            <Badge variant="neutral" className="capitalize">{job.workMode}</Badge>
          </div>

          <div className="mt-5 flex flex-wrap gap-5 border-y border-slate-100 py-4 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" aria-hidden="true" /> {job.location}</span>
            <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4" aria-hidden="true" /> Posted {formatRelativeDate(job.createdAt)}</span>
            <span className="inline-flex items-center gap-1.5"><Users className="h-4 w-4" aria-hidden="true" /> {job.applicantsCount} applicants</span>
          </div>

          <section className="mt-6 space-y-3">
            <h2 className="text-lg font-bold">Role Overview</h2>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">{job.description}</p>
          </section>

          <section className="mt-6 space-y-3">
            <h2 className="text-lg font-bold">Requirements</h2>
            <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
              {job.requirements.map((req, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                  <span>{req}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-6 space-y-3">
            <h2 className="text-lg font-bold">Responsibilities</h2>
            <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700 dark:text-slate-300">
              {job.responsibilities.map((res, idx) => <li key={idx}>{res}</li>)}
            </ul>
          </section>
        </article>

        <aside className="space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <Button fullWidth size="lg" onClick={handleApplyClick}>
              Apply Now
            </Button>
            <Button
              variant="outline"
              fullWidth
              className="mt-3"
              aria-pressed={isSaved}
              leftIcon={<Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current text-blue-600' : ''}`} aria-hidden="true" />}
              onClick={() => {
                const added = toggleSaved(job.id);
                addToast(added ? 'Job saved' : 'Removed from saved jobs', 'info');
              }}
            >
              {isSaved ? 'Saved' : 'Save Job'}
            </Button>

            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
              <span className="text-xs font-medium text-slate-500">Share this role</span>
              <Button variant="ghost" size="sm" onClick={handleCopyLink} aria-label="Copy job link">
                <Share2 className="h-4 w-4" aria-hidden="true" /> Copy link
              </Button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-bold">About {job.companyName}</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{job.companyAbout}</p>
            <Link
              to={`/companies/${job.companySlug}`}
              className="mt-4 inline-block text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400"
            >
              View company profile →
            </Link>
          </div>
        </aside>
      </div>

      <ApplyModal job={job} isOpen={applyOpen} onClose={() => setApplyOpen(false)} />
    </main>
  );
}
