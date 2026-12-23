import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CATEGORIES, LOCATIONS } from '../lib/formatters';
import { useAuth } from '../hooks/useAuth';
import { useJobDetail, useSaveJobMutation } from '../hooks/useJobs';
import { useToastStore } from '../stores/useToastStore';
import { SeoHead } from '../components/seo/SeoHead';
import { Button } from '../components/ui/Button';
import { Input, Select, Textarea } from '../components/ui/Input';

const schema = z.object({
  title: z.string().min(3, 'Job title is required'),
  companyName: z.string().min(2, 'Company name is required'),
  category: z.string().min(1),
  location: z.string().min(2),
  workMode: z.enum(['onsite', 'hybrid', 'remote']),
  jobType: z.enum(['Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance']),
  experienceLevel: z.enum(['Entry Level', 'Mid Level', 'Senior Level', 'Lead', 'Manager']),
  currency: z.enum(['INR', 'USD']),
  salaryMin: z.coerce.number().min(1000),
  salaryMax: z.coerce.number().min(1000),
  description: z.string().min(20, 'Provide at least 20 characters'),
  requirementsText: z.string().min(5, 'Enter at least one requirement'),
  responsibilitiesText: z.string().min(5, 'Enter at least one responsibility'),
});

type FormValues = z.infer<typeof schema>;

export default function PostJobPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const addToast = useToastStore((s) => s.addToast);
  const { data: existing } = useJobDetail(id);
  const saveMutation = useSaveJobMutation();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      category: CATEGORIES[0],
      location: 'Bengaluru, IN',
      workMode: 'hybrid',
      jobType: 'Full-time',
      experienceLevel: 'Mid Level',
      currency: 'INR',
      salaryMin: 1200000,
      salaryMax: 1800000,
      companyName: user?.companyName ?? 'BrightCode Tech',
    },
  });

  useEffect(() => {
    if (existing) {
      reset({
        title: existing.title,
        companyName: existing.companyName,
        category: existing.category,
        location: existing.location,
        workMode: existing.workMode,
        jobType: existing.jobType,
        experienceLevel: existing.experienceLevel,
        currency: existing.currency,
        salaryMin: existing.salaryMin,
        salaryMax: existing.salaryMax,
        description: existing.description,
        requirementsText: existing.requirements.join('\n'),
        responsibilitiesText: existing.responsibilities.join('\n'),
      });
    }
  }, [existing, reset]);

  const onSubmit = async (v: FormValues) => {
    const created = await saveMutation.mutateAsync({
      existingId: id,
      payload: {
        employerId: user!.id,
        companyName: v.companyName,
        companyLogo:
          existing?.companyLogo ??
          `https://ui-avatars.com/api/?name=${encodeURIComponent(v.companyName)}&background=2563EB&color=fff`,
        companyAbout: user?.companyAbout ?? `${v.companyName} is hiring on JobNest.`,
        companyVerified: true,
        title: v.title,
        category: v.category,
        location: v.location,
        workMode: v.workMode,
        jobType: v.jobType,
        experienceLevel: v.experienceLevel,
        currency: v.currency,
        salaryMin: v.salaryMin,
        salaryMax: v.salaryMax,
        description: v.description,
        requirements: v.requirementsText.split('\n').map((s) => s.trim()).filter(Boolean),
        responsibilities: v.responsibilitiesText.split('\n').map((s) => s.trim()).filter(Boolean),
        status: 'open',
        featured: false,
      },
    });
    addToast(id ? 'Job updated!' : 'Job published!', 'success');
    navigate(`/jobs/${created.id}`);
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <SeoHead title={id ? 'Edit Job' : 'Post a Job'} description="Publish a new open role to JobNest." />
      <h1 className="text-2xl font-bold sm:text-3xl">{id ? 'Edit Job Listing' : 'Post a New Job'}</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Job Title" required error={errors.title?.message} {...register('title')} />
          <Input label="Company Name" required error={errors.companyName?.message} {...register('companyName')} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Category" {...register('category')}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </Select>
          <Select label="Location" {...register('location')}>
            {LOCATIONS.map((l) => <option key={l.slug} value={l.label}>{l.label}</option>)}
          </Select>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Select label="Work Mode" {...register('workMode')}>
            <option value="onsite">On-site</option>
            <option value="hybrid">Hybrid</option>
            <option value="remote">Remote</option>
          </Select>
          <Select label="Job Type" {...register('jobType')}>
            <option value="Full-time">Full-time</option>
            <option value="Part-time">Part-time</option>
            <option value="Contract">Contract</option>
            <option value="Internship">Internship</option>
            <option value="Freelance">Freelance</option>
          </Select>
          <Select label="Experience" {...register('experienceLevel')}>
            <option value="Entry Level">Entry Level</option>
            <option value="Mid Level">Mid Level</option>
            <option value="Senior Level">Senior Level</option>
            <option value="Lead">Lead</option>
            <option value="Manager">Manager</option>
          </Select>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Select label="Currency" {...register('currency')}>
            <option value="INR">INR (₹)</option>
            <option value="USD">USD ($)</option>
          </Select>
          <Input label="Min Salary (Annual)" type="number" error={errors.salaryMin?.message} {...register('salaryMin')} />
          <Input label="Max Salary (Annual)" type="number" error={errors.salaryMax?.message} {...register('salaryMax')} />
        </div>

        <Textarea label="Role Description" required error={errors.description?.message} {...register('description')} />
        <Textarea label="Requirements (one per line)" required error={errors.requirementsText?.message} {...register('requirementsText')} />
        <Textarea label="Responsibilities (one per line)" required error={errors.responsibilitiesText?.message} {...register('responsibilitiesText')} />

        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => navigate('/dashboard')}>Cancel</Button>
          <Button type="submit" isLoading={isSubmitting}>{id ? 'Save Changes' : 'Publish Job'}</Button>
        </div>
      </form>
    </main>
  );
}
