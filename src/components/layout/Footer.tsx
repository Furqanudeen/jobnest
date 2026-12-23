import { Link } from 'react-router-dom';
import { Briefcase, Linkedin, Twitter, Globe } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-900 text-slate-300 dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div>
          <Link to="/" className="flex items-center gap-2 text-lg font-bold text-white">
            <Briefcase className="h-5 w-5 text-blue-400" aria-hidden="true" />
            <span>JobNest</span>
          </Link>
          <p className="mt-3 text-sm text-slate-400">
            Connecting ambitious talent with verified companies across India and remote-first teams globally.
          </p>
          <div className="mt-4 flex gap-3">
            <a href="https://linkedin.com" target="_blank" rel="noreferrer" aria-label="JobNest on LinkedIn" className="rounded-lg p-2 bg-slate-800 hover:bg-slate-700 text-slate-200">
              <Linkedin className="h-4 w-4" aria-hidden="true" />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noreferrer" aria-label="JobNest on Twitter" className="rounded-lg p-2 bg-slate-800 hover:bg-slate-700 text-slate-200">
              <Twitter className="h-4 w-4" aria-hidden="true" />
            </a>
            <a href="mailto:hello@jobnest.in" aria-label="Email JobNest" className="rounded-lg p-2 bg-slate-800 hover:bg-slate-700 text-slate-200">
              <Globe className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">For Job Seekers</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link to="/jobs" className="hover:text-white">Browse Jobs</Link></li>
            <li><Link to="/dashboard" className="hover:text-white">Track Applications</Link></li>
            <li><Link to="/profile" className="hover:text-white">Upload Resume</Link></li>
            <li><Link to="/services" className="hover:text-white">Career Services</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">For Employers</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link to="/post-job" className="hover:text-white">Post a Job</Link></li>
            <li><Link to="/dashboard" className="hover:text-white">Employer Dashboard</Link></li>
            <li><Link to="/services" className="hover:text-white">Hiring Plans</Link></li>
            <li><Link to="/about" className="hover:text-white">About JobNest</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">Contact & Legal</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li><a href="mailto:hello@jobnest.in" className="hover:text-white">hello@jobnest.in</a></li>
            <li><Link to="/privacy" className="hover:text-white">Privacy Policy</Link></li>
            <li><Link to="/terms" className="hover:text-white">Terms of Service</Link></li>
            <li><Link to="/cookies" className="hover:text-white">Cookie Policy</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-800 py-5 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} JobNest. All rights reserved.
      </div>
    </footer>
  );
}
