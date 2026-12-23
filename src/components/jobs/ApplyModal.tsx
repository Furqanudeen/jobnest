import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { submitApplication } from '../../services/applicationsService';
import { useToastStore } from '../../stores/useToastStore';
import { Job } from '../../types';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { Textarea } from '../ui/Input';

export function ApplyModal({
  job,
  isOpen,
  onClose,
}: {
  job: Job;
  isOpen: boolean;
  onClose: () => void;
}) {
  const { user } = useAuth();
  const addToast = useToastStore((s) => s.addToast);
  const [file, setFile] = useState<File | null>(null);
  const [coverNote, setCoverNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setError('');
    if (!file && !user.resumePath) {
      setError('Please upload a PDF resume (max 5 MB).');
      return;
    }
    if (file && file.size > 5 * 1024 * 1024) {
      setError('Resume file must be 5 MB or smaller.');
      return;
    }

    setSubmitting(true);
    try {
      await submitApplication({
        jobId: job.id,
        jobTitle: job.title,
        companyName: job.companyName,
        seekerId: user.id,
        seekerName: user.fullName,
        seekerEmail: user.email,
        file,
        existingResumeName: user.resumeName,
        existingResumePath: user.resumePath,
        coverNote: coverNote.trim() || undefined,
      });
      addToast(`Application submitted to ${job.companyName}!`, 'success');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit application.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Apply for ${job.title}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Applying as <strong className="text-slate-900 dark:text-white">{user?.fullName}</strong> ({user?.email})
        </p>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="apply-resume" className="text-sm font-medium text-slate-800 dark:text-slate-200">
            Resume (PDF, max 5 MB)
          </label>
          {user?.resumeName && !file && (
            <p className="text-xs text-emerald-700 dark:text-emerald-400">
              Using profile resume: {user.resumeName}
            </p>
          )}
          <input
            id="apply-resume"
            type="file"
            accept=".pdf"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="block w-full rounded-lg border border-slate-300 p-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-blue-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-blue-700 dark:border-slate-700 dark:bg-slate-800"
          />
        </div>

        <Textarea
          label="Cover Note (optional)"
          placeholder="Share why you're a strong match for this role..."
          value={coverNote}
          onChange={(e) => setCoverNote(e.target.value)}
        />

        {error && (
          <p role="alert" className="text-sm font-medium text-red-600 dark:text-red-400">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={submitting}>Submit Application</Button>
        </div>
      </form>
    </Modal>
  );
}
