export const CATEGORIES = [
  'Technology & IT',
  'Design & Creative',
  'Marketing & Growth',
  'Data & Analytics',
  'Product Management',
  'Finance & Accounting',
  'Healthcare & Bio',
  'Sales & Business Dev',
  'Operations & QA',
  'Education & Training',
] as const;

export const LOCATIONS = [
  { slug: 'bengaluru', label: 'Bengaluru, IN' },
  { slug: 'mumbai', label: 'Mumbai, IN' },
  { slug: 'delhi-ncr', label: 'Delhi NCR, IN' },
  { slug: 'hyderabad', label: 'Hyderabad, IN' },
  { slug: 'pune', label: 'Pune, IN' },
  { slug: 'chennai', label: 'Chennai, IN' },
  { slug: 'remote', label: 'Remote' },
  { slug: 'global', label: 'Global / Hybrid' },
] as const;

const LOCATION_ALIASES: Record<string, string> = {
  bangalore: 'bengaluru',
  bengaluru: 'bengaluru',
  'bengaluru, in': 'bengaluru',
  mumbai: 'mumbai',
  'mumbai, in': 'mumbai',
  delhi: 'delhi-ncr',
  gurugram: 'delhi-ncr',
  noida: 'delhi-ncr',
  'delhi ncr': 'delhi-ncr',
  'delhi ncr, in': 'delhi-ncr',
  hyderabad: 'hyderabad',
  'hyderabad, in': 'hyderabad',
  pune: 'pune',
  'pune, in': 'pune',
  chennai: 'chennai',
  'chennai, in': 'chennai',
  remote: 'remote',
  global: 'global',
};

export function normalizeLocationSlug(input: string): string {
  const cleaned = input.trim().toLowerCase();
  if (LOCATION_ALIASES[cleaned]) return LOCATION_ALIASES[cleaned];
  for (const [alias, slug] of Object.entries(LOCATION_ALIASES)) {
    if (cleaned.includes(alias)) return slug;
  }
  return cleaned.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function formatSalary(min: number, max: number, currency: 'INR' | 'USD'): string {
  if (currency === 'INR') {
    const minLpa = +(min / 100000).toFixed(1);
    const maxLpa = +(max / 100000).toFixed(1);
    return `₹${minLpa}L – ₹${maxLpa}L / yr`;
  }
  return `$${Math.round(min / 1000)}k – $${Math.round(max / 1000)}k / yr`;
}

export function formatRelativeDate(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const days = Math.max(0, Math.floor(diffMs / 86_400_000));
  if (days === 0) return 'Today';
  if (days === 1) return '1 day ago';
  if (days < 7) return `${days} days ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `${weeks}w ago`;
  return new Date(isoDate).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
}
