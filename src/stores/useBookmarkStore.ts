import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface BookmarkState {
  savedIds: string[];
  toggleSaved: (jobId: string) => boolean;
  setSavedIds: (ids: string[]) => void;
}

export const useBookmarkStore = create<BookmarkState>()(
  persist(
    (set, get) => ({
      savedIds: [],
      toggleSaved: (jobId) => {
        const exists = get().savedIds.includes(jobId);
        const next = exists
          ? get().savedIds.filter((id) => id !== jobId)
          : [...get().savedIds, jobId];
        set({ savedIds: next });
        return !exists;
      },
      setSavedIds: (ids) => set({ savedIds: ids }),
    }),
    { name: 'jobnest-bookmarks' }
  )
);
