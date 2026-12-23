import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { useToastStore } from '../stores/useToastStore';
import { SeoHead } from '../components/seo/SeoHead';
import { Button } from '../components/ui/Button';

const PLANS = [
  {
    name: 'Free',
    price: '₹0',
    period: 'forever',
    features: ['Unlimited job search', 'Save up to 25 roles', '1-click resume applications'],
    cta: 'Get Started',
    to: '/register',
  },
  {
    name: 'Premium',
    price: '₹999',
    period: '/month',
    recommended: true,
    features: ['Priority application badge', 'Resume review feedback', 'Instant job alerts'],
    cta: 'Start Premium',
    to: '/register',
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: 'for hiring teams',
    features: ['Unlimited job postings', 'Verified company badge', 'Dedicated applicant tracking'],
    cta: 'Contact Sales',
    to: null,
  },
];

export default function ServicesPage() {
  const addToast = useToastStore((s) => s.addToast);

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <SeoHead title="Services & Pricing" description="Career tools and employer hiring plans on JobNest." />
      <h1 className="text-center text-3xl font-extrabold">Services & Plans</h1>
      <p className="mx-auto mt-2 max-w-xl text-center text-sm text-slate-600 dark:text-slate-400">
        Transparent plans for job seekers and hiring teams.
      </p>

      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        {PLANS.map((plan) => (
          <div
            key={plan.name}
            className={`rounded-2xl border p-6 ${
              plan.recommended
                ? 'border-blue-600 bg-white shadow-lg dark:bg-slate-900'
                : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
            }`}
          >
            {plan.recommended && (
              <span className="mb-3 inline-block rounded-full bg-blue-600 px-3 py-0.5 text-xs font-semibold text-white">
                RECOMMENDED
              </span>
            )}
            <h2 className="text-xl font-bold">{plan.name}</h2>
            <p className="mt-2 text-3xl font-extrabold">
              {plan.price} <span className="text-sm font-normal text-slate-500">{plan.period}</span>
            </p>
            <ul className="mt-5 space-y-2.5 text-sm">
              {plan.features.map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6">
              {plan.to ? (
                <Link to={plan.to}>
                  <Button fullWidth variant={plan.recommended ? 'primary' : 'outline'}>{plan.cta}</Button>
                </Link>
              ) : (
                <Button
                  fullWidth
                  variant="outline"
                  onClick={() => addToast('Enterprise inquiry opened — email hello@jobnest.in', 'info')}
                >
                  {plan.cta}
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
