import { SeoHead } from '../components/seo/SeoHead';

export default function LegalPage({ type }: { type: 'privacy' | 'terms' | 'cookies' }) {
  const titles = {
    privacy: 'Privacy Policy',
    terms: 'Terms of Service',
    cookies: 'Cookie Policy',
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <SeoHead title={titles[type]} description={`${titles[type]} for JobNest users and employers.`} />
      <h1 className="text-3xl font-bold">{titles[type]}</h1>
      <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        JobNest stores only the profile, saved job, and resume data you explicitly submit to apply for roles or manage job postings. Resumes are stored in private, access-controlled storage and shared solely with employers whose listings you apply to.
      </p>
    </main>
  );
}
