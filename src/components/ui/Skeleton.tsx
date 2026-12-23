export function JobCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="animate-pulse rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-start gap-4">
        <div className="h-12 w-12 rounded-xl bg-slate-200 dark:bg-slate-800" />
        <div className="flex-1 space-y-2">
          <div className="h-5 w-2/3 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-4 w-1/3 rounded bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>
      <div className="mt-4 flex gap-2">
        <div className="h-6 w-24 rounded-full bg-slate-200 dark:bg-slate-800" />
        <div className="h-6 w-20 rounded-full bg-slate-200 dark:bg-slate-800" />
        <div className="h-6 w-28 rounded-full bg-slate-200 dark:bg-slate-800" />
      </div>
      <div className="mt-4 h-4 w-full rounded bg-slate-200 dark:bg-slate-800" />
    </div>
  );
}
