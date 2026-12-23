import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AuthProvider } from '../../hooks/useAuth';
import LoginPage from '../LoginPage';

describe('LoginPage', () => {
  it('shows accessible validation errors and toggles password visibility', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <AuthProvider>
          <LoginPage />
        </AuthProvider>
      </MemoryRouter>
    );

    await user.click(screen.getByRole('button', { name: /^sign in$/i }));
    expect(await screen.findByText(/enter a valid email address/i)).toBeInTheDocument();

    const pwInput = screen.getByLabelText(/password/i, { selector: 'input' });
    const toggleBtn = screen.getByRole('button', { name: /show password/i });
    expect(pwInput).toHaveAttribute('type', 'password');
    await user.click(toggleBtn);
    expect(pwInput).toHaveAttribute('type', 'text');
  });
});
