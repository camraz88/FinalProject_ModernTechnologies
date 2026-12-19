// AI-GENERATED: First version written by Claude (Anthropic). Reviewed, tested and committed by Cam Rasmussen.
import { describe, expect, test, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import NavBar from '../components/NavBar';

let mockAuth;
vi.mock('../AuthContext', () => ({
  useAuth: () => mockAuth,
}));

function renderNav() {
  return render(
    <MemoryRouter initialEntries={['/schedule']}>
      <NavBar />
    </MemoryRouter>
  );
}

describe('Navigation bar', () => {
  test('shows only the brand name when logged out', () => {
    mockAuth = { user: null, isLead: false, logout: vi.fn() };
    renderNav();
    expect(screen.getByText('ShiftBoard')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /schedule/i })).not.toBeInTheDocument();
  });

  test('associates see Schedule and Shift Notes but not Team', () => {
    mockAuth = { user: { id: 2, role: 'associate' }, isLead: false, logout: vi.fn() };
    renderNav();
    expect(screen.getByRole('link', { name: /schedule/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /shift notes/i })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /team/i })).not.toBeInTheDocument();
  });

  test('leads also see the Team link', () => {
    mockAuth = { user: { id: 1, role: 'lead' }, isLead: true, logout: vi.fn() };
    renderNav();
    expect(screen.getByRole('link', { name: /team/i })).toBeInTheDocument();
  });

  test('highlights the current page', () => {
    mockAuth = { user: { id: 1, role: 'lead' }, isLead: true, logout: vi.fn() };
    renderNav();
    expect(screen.getByRole('link', { name: /schedule/i })).toHaveClass('active');
  });
});
