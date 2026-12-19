// AI-GENERATED: First version written by Claude (Anthropic). Reviewed, tested and committed by Cam Rasmussen.
import { describe, expect, test, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Login from '../pages/Login';

const mockLogin = vi.fn();
vi.mock('../AuthContext', () => ({
  useAuth: () => ({ user: null, login: mockLogin }),
}));

function renderLogin() {
  return render(
    <MemoryRouter>
      <Login />
    </MemoryRouter>
  );
}

describe('Login page', () => {
  test('shows email and password fields and a link to sign up', () => {
    renderLogin();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /create an account/i })).toBeInTheDocument();
  });

  test('sends the email and password to login', async () => {
    mockLogin.mockResolvedValueOnce();
    renderLogin();

    await userEvent.type(screen.getByLabelText(/email/i), 'lead@test.com');
    await userEvent.type(screen.getByLabelText(/password/i), 'password123');
    await userEvent.click(screen.getByRole('button', { name: /log in/i }));

    expect(mockLogin).toHaveBeenCalledWith('lead@test.com', 'password123');
  });

  test('shows the error message when login fails', async () => {
    mockLogin.mockRejectedValueOnce(new Error('Incorrect email or password.'));
    renderLogin();

    await userEvent.type(screen.getByLabelText(/email/i), 'lead@test.com');
    await userEvent.type(screen.getByLabelText(/password/i), 'wrong-password');
    await userEvent.click(screen.getByRole('button', { name: /log in/i }));

    expect(await screen.findByText('Incorrect email or password.')).toBeInTheDocument();
  });
});

describe('Login rate limit message', () => {
  test('shows the too-many-attempts message from the server', async () => {
    mockLogin.mockRejectedValueOnce(new Error('Too many login attempts. Try again in 15 minutes.'));
    renderLogin();

    await userEvent.type(screen.getByLabelText(/email/i), 'lead@test.com');
    await userEvent.type(screen.getByLabelText(/password/i), 'wrong-password');
    await userEvent.click(screen.getByRole('button', { name: /log in/i }));

    expect(await screen.findByText('Too many login attempts. Try again in 15 minutes.')).toBeInTheDocument();
  });
});
