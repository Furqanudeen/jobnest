import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal } from 'lucide-react';
import { useJobsList } from '../hooks/useJobs';
import { ExperienceLevel, JobFilters, JobType, SortOption, WorkMode } from '../types';
import { SeoHead } from '../components/seo/SeoHead';
import { FilterPanel } from '../components/jobs/FilterPanel';
import { JobCard } from '../components/jobs/JobCard';
import { JobCardSkeleton } from '../components/ui/Skeleton';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';

export default function JobsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const filters: JobFilters = {
    q: searchParams.get('q') ?? '',
    category: searchParams.get('category') ?? '',
    location: searchParams.get('location') ?? '',
    workMode: (searchParams.get('remote') as WorkMode) ?? '',
    jobTypes: (searchParams.get('type')?.split(',').filter(Boolean) as JobType[]) ?? [],
    experienceLevels: (searchParams.get('exp')?.split(',').filter(Boolean) as ExperienceLevel[]) ?? [],
    salaryMin: Number(searchParams.get('salaryMin') ?? '0'),
    sort: (searchParams.get('sort') as SortOption) ?? 'recent',
    page: Math.max(1, Number(searchParams.get('page') ?? '1')),
  };

  const updateFilters = (patch: Partial<JobFilters>) => {
    const merged = { ...filters, ...patch };
    const next = new URLSearchParams();
    if (merged.q) next.set('q', merged.q);
    if (merged.category) next.set('category', merged.category);
    if (merged.location) next.set('location', merged.location);
    if (merged.workMode) next.set('remote', merged.workMode);
    if (merged.jobTypes.length) next.set('type', merged.jobTypes.join(','));
    if (merged.experienceLevels.length) next.set('exp', merged.experienceLevels.join(','));
    if (merged.salaryMin > 0) next.set('salaryMin', String(merged.salaryMin));
    if (merged.sort !== 'recent') next.set('sort', merged.sort);
    if (merged.page > 1) next.set('page', String(merged.page));
    setSearchParams(next);
  };

  const resetFilters = () => setSearchParams({});
  const { data, isLoading } = useJobsList(filters);
  const items = data?.items ?? [];
  const total = data?.total ?? 0;

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <SeoHead title="Browse Jobs" description="Filter open roles by salary, location, remote mode, and experience." />

      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Browse Jobs</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Showing {items.length} of {total} matching roles
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            className="lg:hidden"
            leftIcon={<SlidersHorizontal className="h-4 w-4" aria-hidden="true" />}
            onClick={() => setMobileFiltersOpen(true)}
          >
            Filters
          </Button>
          <div className="flex items-center gap-2">
            <label htmlFor="jobs-sort" className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Sort:
            </label>
            <select
              id="jobs-sort"
              value={filters.sort}
              onChange={(e) => updateFilters({ sort: e.target.value as SortOption })}
              className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="recent">Most Recent</option>
              <option value="salary_desc">Salary: High to Low</option>
              <option value="salary_asc">Salary: Low to High</option>
              <option value="applicants_desc">Most Applicants</option>
            </select>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside aria-label="Job Filters" className="hidden lg:block">
          <div className="sticky top-24 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <FilterPanel filters={filters} onChange={updateFilters} onReset={resetFilters} />
          </div>
        </aside>

        <section aria-label="Job results" className="space-y-4">
          {isLoading ? (
            [1, 2, 3, 4].map((i) => <JobCardSkeleton key={i} />)
          ) : items.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
              <h2 className="text-lg font-bold">No jobs found</h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Try clearing some filters or widening your salary range.
              </p>
              <Button className="mt-4" onClick={resetFilters}>Reset Filters</Button>
            </div>
          ) : (
            <>
              {items.map((job) => <JobCard key={job.id} job={job} />)}
              {items.length < total && (
                <div className="pt-4 text-center">
                  <Button variant="outline" onClick={() => updateFilters({ page: filters.page + 1 })}>
                    Load More Jobs ({total - items.length} remaining)
                  </Button>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      <Modal isOpen={mobileFiltersOpen} onClose={() => setMobileFiltersOpen(false)} title="Filter Jobs">
        <FilterPanel filters={filters} onChange={updateFilters} onReset={resetFilters} />
      </Modal>
    </main>
  );
}
