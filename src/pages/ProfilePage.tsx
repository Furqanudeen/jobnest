import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useToastStore } from '../stores/useToastStore';
import { SeoHead } from '../components/seo/SeoHead';
import { Button } from '../components/ui/Button';
import { Input, Textarea } from '../components/ui/Input';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const addToast = useToastStore((s) => s.addToast);

  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [headline, setHeadline] = useState(user?.headline ?? '');
  const [location, setLocation] = useState(user?.location ?? '');
  const [skillsText, setSkillsText] = useState((user?.skills ?? []).join(', '));
  const [portfolioUrl, setPortfolioUrl] = useState(user?.portfolioUrl ?? '');
  const [companyName, setCompanyName] = useState(user?.companyName ?? '');
  const [companyAbout, setCompanyAbout] = useState(user?.companyAbout ?? '');
  const [saving, setSaving] = useState(false);

  if (!user) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await updateProfile({
      fullName,
      headline,
      location,
      skills: skillsText.split(',').map((s) => s.trim()).filter(Boolean),
      portfolioUrl,
      companyName,
      companyAbout,
    });
    setSaving(false);
    addToast('Profile updated!', 'success');
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <SeoHead title="Profile" description="Manage your JobNest profile and resume." />
      <h1 className="text-2xl font-bold">Profile Settings</h1>

      <form onSubmit={handleSave} className="mt-6 space-y-5 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <Input label="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
        <Input label="Location" placeholder="Bengaluru, IN" value={location} onChange={(e) => setLocation(e.target.value)} />

        {user.role === 'seeker' ? (
          <>
            <Input label="Headline" placeholder="Frontend Developer · React & TypeScript" value={headline} onChange={(e) => setHeadline(e.target.value)} />
            <Input label="Skills (comma-separated)" value={skillsText} onChange={(e) => setSkillsText(e.target.value)} />
            <Input label="Portfolio / GitHub URL" type="url" value={portfolioUrl} onChange={(e) => setPortfolioUrl(e.target.value)} />
            <div className="flex flex-col gap-1.5">
              <label htmlFor="profile-resume" className="text-sm font-medium">Default Resume (PDF)</label>
              <input
                id="profile-resume"
                type="file"
                accept=".pdf"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  await updateProfile({ resumeName: file.name, resumePath: `${user.id}/${file.name}` });
                  addToast(`Uploaded ${file.name}`, 'success');
                }}
                className="text-sm"
              />
              {user.resumeName && <p className="text-xs text-emerald-600">Saved resume: {user.resumeName}</p>}
            </div>
          </>
        ) : (
          <>
            <Input label="Company Name" value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
            <Textarea label="About Company" value={companyAbout} onChange={(e) => setCompanyAbout(e.target.value)} />
          </>
        )}

        <Button type="submit" isLoading={saving}>Save Changes</Button>
      </form>
    </main>
  );
}
