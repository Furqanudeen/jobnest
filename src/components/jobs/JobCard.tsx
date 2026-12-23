import { Link } from 'react-router-dom';
import { Bookmark, MapPin, Users, Clock, BadgeCheck } from 'lucide-react';
import { Job } from '../../types';
import { formatRelativeDate, formatSalary } from '../../lib/formatters';
import { useBookmarkStore } from '../../stores/useBookmarkStore';
import { useToastStore } from '../../stores/useToastStore';
import { Badge } from '../ui/Badge';

export function JobCard({ job }: { job: Job }) {
  const { savedIds, toggleSaved } = useBookmarkStore();
  const addToast = useToastStore((s) => s.addToast);
  const isSaved = savedIds.includes(job.id);

  const handleBookmark = () => {
    const added = toggleSaved(job.id);
    addToast(added ? `Saved "${job.title}"` : `Removed "${job.title}" from saved jobs`, 'info');
  };

  return (
    <article className="group rounded-xl border border-slate-200 bg-white p-5 transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3.5 min-w-0">
          <img
            src={job.companyLogo}
            alt={`${job.companyName} logo`}
            width={48}
            height={48}
            loading="lazy"
            className="h-12 w-12 shrink-0 rounded-xl border border-slate-200 object-cover dark:border-slate-700"
          />
          <div className="min-w-0">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              <Link to={`/jobs/${job.id}`} className="hover:text-blue-600 dark:hover:text-blue-400">
                {job.title}
              </Link>
            </h3>
            <div className="mt-0.5 flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400">
              <Link to={`/companies/${job.companySlug}`} className="font-medium hover:underline truncate">
                {job.companyName}
              </Link>
              {job.companyVerified && (
                <BadgeCheck className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" aria-label="Verified company" />
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleBookmark}
          aria-pressed={isSaved}
          aria-label={isSaved ? `Remove ${job.title} from saved jobs` : `Save ${job.title}`}
          className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
            isSaved
              ? 'border-blue-200 bg-blue-50 text-blue-600 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-400'
              : 'border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800'
          }`}
        >
          <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} aria-hidden="true" />
        </button>
      </div>

      <div className="mt-3.5 flex flex-wrap gap-2">
        <Badge variant="emerald">{formatSalary(job.salaryMin, job.salaryMax, job.currency)}</Badge>
        <Badge variant="brand">{job.jobType}</Badge>
        <Badge variant="neutral">{job.experienceLevel}</Badge>
        <Badge variant="neutral" className="capitalize">{job.workMode}</Badge>
      </div>

      <p className="mt-3 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">
        {job.description}
      </p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            {job.location}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {formatRelativeDate(job.createdAt)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            {job.applicantsCount} applicants
          </span>
        </div>
        <Link
          to={`/jobs/${job.id}`}
          className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
        >
          View Details →
        </Link>
      </div>
    </article>
  );
}
