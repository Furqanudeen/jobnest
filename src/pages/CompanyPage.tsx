import { useParams, Link } from 'react-router-dom';
import { BadgeCheck, MapPin, Users } from 'lucide-react';
import { useCompanyProfile } from '../hooks/useJobs';
import { SeoHead } from '../components/seo/SeoHead';
import { JobCard } from '../components/jobs/JobCard';
import { Button } from '../components/ui/Button';

export default function CompanyPage() {
  const { slug } = useParams();
  const { data, isLoading } = useCompanyProfile(slug);

  if (isLoading) return <main className="mx-auto max-w-5xl px-4 py-12 text-sm">Loading company...</main>;
  if (!data?.company) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Company Not Found</h1>
        <Link to="/jobs"><Button className="mt-4">Browse Jobs</Button></Link>
      </main>
    );
  }

  const { company, jobs } = data;
  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <SeoHead title={company.name} description={company.about} />
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-4">
          <img src={company.logo} alt={`${company.name} logo`} width={64} height={64} className="h-16 w-16 rounded-2xl" />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold">{company.name}</h1>
              {company.verified && <BadgeCheck className="h-5 w-5 text-blue-600" aria-label="Verified" />}
            </div>
            <div className="mt-1 flex flex-wrap gap-4 text-sm text-slate-600 dark:text-slate-400">
              <span className="inline-flex items-center gap-1"><MapPin className="h-4 w-4" aria-hidden="true" /> {company.hqLocation}</span>
              <span className="inline-flex items-center gap-1"><Users className="h-4 w-4" aria-hidden="true" /> {company.teamSize}</span>
            </div>
          </div>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">{company.about}</p>
      </div>

      <h2 className="mt-8 mb-4 text-xl font-bold">Open Positions ({jobs.length})</h2>
      <div className="space-y-4">
        {jobs.map((job) => <JobCard key={job.id} job={job} />)}
      </div>
    </main>
  );
}
