import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { SEED_JOBS } from '../../data/seedJobs';
import { JobCard } from '../jobs/JobCard';

describe('JobCard', () => {
  it('toggles and persists bookmark state with aria-pressed', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <JobCard job={SEED_JOBS[0]} />
      </MemoryRouter>
    );

    const saveBtn = screen.getByRole('button', { name: /save frontend developer/i });
    expect(saveBtn).toHaveAttribute('aria-pressed', 'false');

    await user.click(saveBtn);
    expect(saveBtn).toHaveAttribute('aria-pressed', 'true');
    expect(JSON.parse(localStorage.getItem('jobnest-bookmarks')!).state.savedIds).toContain('1');
  });
});
