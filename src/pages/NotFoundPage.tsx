import { Link } from 'react-router-dom';
import { SeoHead } from '../components/seo/SeoHead';
import { Button } from '../components/ui/Button';

export default function NotFoundPage() {
  return (
    <main className="mx-auto flex min-h-[65vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <SeoHead title="Page Not Found" description="The page you requested could not be found." />
      <p className="text-5xl font-extrabold text-blue-600">404</p>
      <h1 className="mt-3 text-2xl font-bold">Page Not Found</h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
        The link you followed may be broken or the job listing has moved.
      </p>
      <div className="mt-6 flex gap-3">
        <Link to="/"><Button>Go Home</Button></Link>
        <Link to="/jobs"><Button variant="outline">Browse Jobs</Button></Link>
      </div>
    </main>
  );
}
