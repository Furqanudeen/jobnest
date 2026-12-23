create type public.user_role as enum ('seeker', 'employer');
create type public.work_mode as enum ('onsite', 'hybrid', 'remote');
create type public.job_status as enum ('draft', 'open', 'closed');
create type public.application_status as enum ('submitted', 'reviewing', 'interview', 'offer', 'rejected');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  role public.user_role not null default 'seeker',
  headline text,
  location text,
  skills text[] not null default '{}',
  experience_years int not null default 0,
  resume_name text,
  resume_path text,
  portfolio_url text,
  created_at timestamptz not null default now()
);

create table public.companies (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  slug text not null unique,
  name text not null,
  logo_url text,
  website text,
  industry text,
  team_size text,
  hq_location text,
  about text,
  verified boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  employer_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  category text not null,
  location text not null,
  location_slug text not null,
  work_mode public.work_mode not null default 'onsite',
  job_type text not null,
  experience_level text not null,
  currency text not null default 'INR',
  salary_min int not null,
  salary_max int not null,
  description text not null,
  requirements text[] not null default '{}',
  responsibilities text[] not null default '{}',
  applicants_count int not null default 0,
  status public.job_status not null default 'open',
  featured boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete cascade,
  seeker_id uuid not null references public.profiles(id) on delete cascade,
  resume_path text not null,
  resume_name text not null,
  cover_note text,
  status public.application_status not null default 'submitted',
  applied_at timestamptz not null default now(),
  unique (job_id, seeker_id)
);

create table public.saved_jobs (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  saved_at timestamptz not null default now(),
  unique (job_id, user_id)
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  requested_role public.user_role;
begin
  requested_role := case
    when (new.raw_user_meta_data ->> 'role') = 'employer' then 'employer'::public.user_role
    else 'seeker'::public.user_role
  end;

  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    new.email,
    requested_role
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.sync_applicants_count()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (tg_op = 'INSERT') then
    update public.jobs set applicants_count = applicants_count + 1 where id = new.job_id;
  elsif (tg_op = 'DELETE') then
    update public.jobs set applicants_count = greatest(0, applicants_count - 1) where id = old.job_id;
  end if;
  return null;
end;
$$;

create trigger on_application_change
  after insert or delete on public.applications
  for each row execute function public.sync_applicants_count();

alter table public.profiles enable row level security;
alter table public.companies enable row level security;
alter table public.jobs enable row level security;
alter table public.applications enable row level security;
alter table public.saved_jobs enable row level security;

create policy "profiles_select_own_or_applicant" on public.profiles for select using (
  auth.uid() = id
  or exists (
    select 1 from public.applications a
    join public.jobs j on j.id = a.job_id
    where a.seeker_id = profiles.id and j.employer_id = auth.uid()
  )
);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);

create policy "companies_public_read" on public.companies for select using (true);
create policy "companies_owner_write" on public.companies for all using (auth.uid() = owner_id);

create policy "jobs_read_open_or_owner" on public.jobs for select using (
  status = 'open' or employer_id = auth.uid()
);
create policy "jobs_employer_insert" on public.jobs for insert with check (
  employer_id = auth.uid()
  and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'employer')
);
create policy "jobs_employer_update_delete" on public.jobs for all using (employer_id = auth.uid());

create policy "applications_read_involved" on public.applications for select using (
  seeker_id = auth.uid()
  or exists (select 1 from public.jobs j where j.id = job_id and j.employer_id = auth.uid())
);
create policy "applications_seeker_insert" on public.applications for insert with check (seeker_id = auth.uid());
create policy "applications_employer_status" on public.applications for update using (
  exists (select 1 from public.jobs j where j.id = job_id and j.employer_id = auth.uid())
);

create policy "saved_jobs_own" on public.saved_jobs for all using (user_id = auth.uid());

insert into storage.buckets (id, name, public) values ('resumes', 'resumes', false)
on conflict (id) do nothing;

create policy "resumes_owner_upload" on storage.objects for insert with check (
  bucket_id = 'resumes' and (storage.foldername(name))[1] = auth.uid()::text
);
create policy "resumes_read_owner_or_employer" on storage.objects for select using (
  bucket_id = 'resumes' and (
    (storage.foldername(name))[1] = auth.uid()::text
    or exists (
      select 1 from public.applications a
      join public.jobs j on j.id = a.job_id
      where a.resume_path = name and j.employer_id = auth.uid()
    )
  )
);
