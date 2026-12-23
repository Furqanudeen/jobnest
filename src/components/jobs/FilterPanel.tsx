import { CATEGORIES, LOCATIONS } from '../../lib/formatters';
import { ExperienceLevel, JobFilters, JobType, WorkMode } from '../../types';
import { Button } from '../ui/Button';
import { Input, Select } from '../ui/Input';

const JOB_TYPES: JobType[] = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance'];
const EXP_LEVELS: ExperienceLevel[] = ['Entry Level', 'Mid Level', 'Senior Level', 'Lead', 'Manager'];

interface FilterPanelProps {
  filters: JobFilters;
  onChange: (patch: Partial<JobFilters>) => void;
  onReset: () => void;
}

export function FilterPanel({ filters, onChange, onReset }: FilterPanelProps) {
  const toggleItem = <T extends string>(list: T[], item: T): T[] =>
    list.includes(item) ? list.filter((i) => i !== item) : [...list, item];

  return (
    <search aria-label="Job filters" className="space-y-5">
      <Input
        label="Search Keywords"
        type="search"
        placeholder="Role, company, or skill..."
        value={filters.q}
        onChange={(e) => onChange({ q: e.target.value, page: 1 })}
      />

      <Select
        label="Category"
        value={filters.category}
        onChange={(e) => onChange({ category: e.target.value, page: 1 })}
      >
        <option value="">All Categories</option>
        {CATEGORIES.map((c) => (
          <option key={c} value={c}>{c}</option>
        ))}
      </Select>

      <Select
        label="Location"
        value={filters.location}
        onChange={(e) => onChange({ location: e.target.value, page: 1 })}
      >
        <option value="">All Locations</option>
        {LOCATIONS.map((loc) => (
          <option key={loc.slug} value={loc.slug}>{loc.label}</option>
        ))}
      </Select>

      <Select
        label="Work Mode"
        value={filters.workMode}
        onChange={(e) => onChange({ workMode: e.target.value as WorkMode | '', page: 1 })}
      >
        <option value="">Any Work Mode</option>
        <option value="remote">Remote</option>
        <option value="hybrid">Hybrid</option>
        <option value="onsite">On-site</option>
      </Select>

      <Select
        label="Minimum Salary"
        value={String(filters.salaryMin)}
        onChange={(e) => onChange({ salaryMin: Number(e.target.value), page: 1 })}
      >
        <option value="0">Any Salary</option>
        <option value="600000">₹6L+ / yr</option>
        <option value="1200000">₹12L+ / yr</option>
        <option value="1800000">₹18L+ / yr</option>
        <option value="2500000">₹25L+ / yr</option>
      </Select>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-slate-800 dark:text-slate-200">Job Type</legend>
        {JOB_TYPES.map((type) => {
          const id = `type-${type.toLowerCase().replace(/\s+/g, '-')}`;
          return (
            <label key={type} htmlFor={id} className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                id={id}
                type="checkbox"
                checked={filters.jobTypes.includes(type)}
                onChange={() => onChange({ jobTypes: toggleItem(filters.jobTypes, type), page: 1 })}
                className="h-4 w-4 rounded accent-blue-600"
              />
              {type}
            </label>
          );
        })}
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-slate-800 dark:text-slate-200">Experience Level</legend>
        {EXP_LEVELS.map((level) => {
          const id = `exp-${level.toLowerCase().replace(/\s+/g, '-')}`;
          return (
            <label key={level} htmlFor={id} className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                id={id}
                type="checkbox"
                checked={filters.experienceLevels.includes(level)}
                onChange={() => onChange({ experienceLevels: toggleItem(filters.experienceLevels, level), page: 1 })}
                className="h-4 w-4 rounded accent-blue-600"
              />
              {level}
            </label>
          );
        })}
      </fieldset>

      <Button variant="outline" fullWidth onClick={onReset}>
        Reset Filters
      </Button>
    </search>
  );
}
