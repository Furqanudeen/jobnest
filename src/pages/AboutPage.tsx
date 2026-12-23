import { Link } from 'react-router-dom';
import { SeoHead } from '../components/seo/SeoHead';
import { Button } from '../components/ui/Button';

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <SeoHead title="About Us" description="Learn about JobNest's mission to make hiring transparent." />
      <h1 className="text-3xl font-extrabold sm:text-4xl">About JobNest</h1>
      <p className="mt-4 text-base text-slate-600 dark:text-slate-300">
        JobNest bridges ambitious professionals and verified employers with transparent salaries, direct application tracking, and accessible hiring tools.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-4">
        {[
          ['10,000+', 'Active Users'],
          ['5,000+', 'Jobs Posted'],
          ['8+ Years', 'Experience'],
          ['95%', 'Success Rate'],
        ].map(([num, label]) => (
          <div key={label} className="rounded-xl border border-slate-200 bg-white p-5 text-center dark:border-slate-800 dark:bg-slate-900">
            <p className="text-2xl font-extrabold text-blue-600 dark:text-blue-400">{num}</p>
            <p className="mt-1 text-xs font-medium text-slate-500">{label}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link to="/jobs"><Button>Browse Jobs</Button></Link>
        <Link to="/register"><Button variant="outline">Create Free Account</Button></Link>
      </div>
    </main>
  );
}
