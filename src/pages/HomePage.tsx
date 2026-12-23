import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ArrowRight, CheckCircle2 } from 'lucide-react';
import { CATEGORIES } from '../lib/formatters';
import { useAllOpenJobs } from '../hooks/useJobs';
import { SeoHead } from '../components/seo/SeoHead';
import { Button } from '../components/ui/Button';
import { JobCard } from '../components/jobs/JobCard';
import { JobCardSkeleton } from '../components/ui/Skeleton';

export default function HomePage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const { data: jobs = [], isLoading } = useAllOpenJobs();

  const categoryCounts = CATEGORIES.map((cat) => ({
    name: cat,
    count: jobs.filter((j) => j.category === cat).length,
  }));

  const featuredJobs = jobs.filter((j) => j.featured).slice(0, 3);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(query.trim() ? `/jobs?q=${encodeURIComponent(query.trim())}` : '/jobs');
  };

  return (
    <main>
      <SeoHead
        title="Find Your Dream Job"
        description="Search verified tech, design, product, and remote jobs across India and globally on JobNest."
      />

      <section className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:py-20 lg:px-8">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
              {jobs.length || 20} Active Verified Roles
            </span>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
              Connect Your Career with Opportunity
            </h1>
            <p className="mt-4 text-base text-slate-600 sm:text-lg dark:text-slate-300">
              Explore curated roles with transparent compensation, direct employer tracking, and one-click resume applications.
            </p>

            <form onSubmit={handleHeroSearch} className="mt-7 flex flex-col gap-2.5 sm:flex-row">
              <label htmlFor="hero-search" className="sr-only">Search job titles or skills</label>
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                <input
                  id="hero-search"
                  type="search"
                  placeholder="Search Frontend, Product, Remote..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="h-12 w-full rounded-lg border border-slate-300 bg-white pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <Button type="submit" size="lg">Search Jobs</Button>
            </form>

            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-slate-200 pt-6 dark:border-slate-800">
              <div><p className="text-2xl font-bold">8+ yrs</p><p className="text-xs text-slate-500">Industry Trust</p></div>
              <div><p className="text-2xl font-bold">10K+</p><p className="text-xs text-slate-500">Active Users</p></div>
              <div><p className="text-2xl font-bold">500+</p><p className="text-xs text-slate-500">Placements</p></div>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-lg dark:border-slate-800">
            <img
              src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&h=500&fit=crop&q=80"
              alt="Collaborative engineering and design team working together"
              width={800}
              height={500}
              fetchPriority="high"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold">Browse by Category</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Click any discipline to view open positions.
            </p>
          </div>
          <Link to="/jobs" className="text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400">
            All Categories →
          </Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          {categoryCounts.map((cat) => (
            <Link
              key={cat.name}
              to={`/jobs?category=${encodeURIComponent(cat.name)}`}
              className="rounded-xl border border-slate-200 bg-white p-4 transition-all hover:-translate-y-0.5 hover:border-blue-400 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{cat.name}</h3>
              <p className="mt-1 text-xs font-medium text-blue-600 dark:text-blue-400">
                {cat.count} {cat.count === 1 ? 'job' : 'jobs'}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold">Featured Opportunities</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Hand-picked roles hiring now.</p>
          </div>
          <Link to="/jobs" className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400">
            View All Jobs <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-3">
          {isLoading
            ? [1, 2, 3].map((i) => <JobCardSkeleton key={i} />)
            : featuredJobs.map((job) => <JobCard key={job.id} job={job} />)}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-blue-900 px-6 py-12 text-center text-white sm:px-12">
          <h2 className="text-2xl font-bold sm:text-3xl">Ready to Start Your Journey?</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-blue-100 sm:text-base">
            Create your free JobNest profile to save roles, upload your resume, and track applications in real time.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link to="/register">
              <Button size="lg" className="bg-white text-blue-900 hover:bg-blue-50">
                Get Started Today
              </Button>
            </Link>
            <Link to="/post-job">
              <Button size="lg" variant="outline" className="border-blue-300 bg-transparent text-white hover:bg-blue-800">
                Hire Talent
              </Button>
            </Link>
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-6 text-xs text-blue-100">
            <span className="inline-flex items-center gap-1"><CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Transparent Salary Ranges</span>
            <span className="inline-flex items-center gap-1"><CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Direct Employer Review</span>
          </div>
        </div>
      </section>
    </main>
  );
}
