import { describe, expect, it } from 'vitest';
import { SEED_JOBS } from '../../data/seedJobs';
import { applyJobFilters } from '../jobsService';
import { JobFilters } from '../../types';

const baseFilters: JobFilters = {
  q: '',
  category: '',
  location: '',
  workMode: '',
  jobTypes: [],
  experienceLevels: [],
  salaryMin: 0,
  sort: 'recent',
  page: 1,
};

describe('applyJobFilters', () => {
  it('matches Bengaluru jobs when filtering with alias "Bangalore"', () => {
    const res = applyJobFilters(SEED_JOBS, { ...baseFilters, location: 'Bangalore', page: 3 });
    expect(res.total).toBeGreaterThan(0);
    expect(res.items.every((j) => j.locationSlug === 'bengaluru')).toBe(true);
  });

  it('sorts descending by salaryMax when sort="salary_desc"', () => {
    const res = applyJobFilters(SEED_JOBS, { ...baseFilters, sort: 'salary_desc', page: 3 });
    for (let i = 1; i < res.items.length; i++) {
      expect(res.items[i - 1].salaryMax).toBeGreaterThanOrEqual(res.items[i].salaryMax);
    }
  });

  it('paginates 10 jobs on page 1 and expands on page 2', () => {
    const p1 = applyJobFilters(SEED_JOBS, { ...baseFilters, page: 1 });
    const p2 = applyJobFilters(SEED_JOBS, { ...baseFilters, page: 2 });
    expect(p1.items).toHaveLength(10);
    expect(p2.items).toHaveLength(20);
  });
});
