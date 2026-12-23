import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../hooks/useAuth';
import { useToastStore } from '../stores/useToastStore';
import { SeoHead } from '../components/seo/SeoHead';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

const registerSchema = z
  .object({
    fullName: z.string().min(2, 'Full name is required'),
    email: z.string().email('Enter a valid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
    role: z.enum(['seeker', 'employer']),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type RegisterValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const { signUp } = useAuth();
  const addToast = useToastStore((s) => s.addToast);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: 'seeker' },
  });

  const onSubmit = async (values: RegisterValues) => {
    try {
      await signUp(values.fullName, values.email, values.password, values.role);
      addToast('Account created!', 'success');
      navigate('/dashboard');
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Registration failed', 'error');
    }
  };

  return (
    <main className="mx-auto flex min-h-[80vh] max-w-md items-center px-4 py-12">
      <SeoHead title="Create Account" description="Sign up as a Job Seeker or Employer on JobNest." />
      <div className="w-full rounded-2xl border border-slate-200 bg-white p-7 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h1 className="text-2xl font-bold">Create Your Account</h1>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-5 space-y-4">
          <Input label="Full Name" autoComplete="name" required error={errors.fullName?.message} {...register('fullName')} />
          <Input label="Email" type="email" autoComplete="email" required error={errors.email?.message} {...register('email')} />
          <Input label="Password" type="password" autoComplete="new-password" required error={errors.password?.message} {...register('password')} />
          <Input label="Confirm Password" type="password" autoComplete="new-password" required error={errors.confirmPassword?.message} {...register('confirmPassword')} />

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-slate-800 dark:text-slate-200">I am a</legend>
            <div className="grid grid-cols-2 gap-3">
              <label htmlFor="role-seeker" className="flex items-center gap-2 rounded-lg border border-slate-300 p-3 text-sm cursor-pointer dark:border-slate-700">
                <input id="role-seeker" type="radio" value="seeker" {...register('role')} className="accent-blue-600" />
                Job Seeker
              </label>
              <label htmlFor="role-employer" className="flex items-center gap-2 rounded-lg border border-slate-300 p-3 text-sm cursor-pointer dark:border-slate-700">
                <input id="role-employer" type="radio" value="employer" {...register('role')} className="accent-blue-600" />
                Employer
              </label>
            </div>
          </fieldset>

          <Button type="submit" fullWidth size="lg" isLoading={isSubmitting}>
            Create Account
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-600 dark:text-slate-400">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-blue-600 hover:underline dark:text-blue-400">Sign in</Link>
        </p>
      </div>
    </main>
  );
}
