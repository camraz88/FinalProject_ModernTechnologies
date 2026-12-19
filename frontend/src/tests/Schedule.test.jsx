// AI-GENERATED: First version written by Claude (Anthropic). Reviewed, tested and committed by Cam Rasmussen.
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import Schedule from '../pages/Schedule';
import { startOfWeek, toDateString } from '../dates';

let mockAuth;
vi.mock('../AuthContext', () => ({
  useAuth: () => mockAuth,
}));

const mockApi = vi.fn();
vi.mock('../api', () => ({
  api: (...args) => mockApi(...args),
}));

// A shift for each test user on this week's Monday.
const monday = toDateString(startOfWeek(new Date()));
const shifts = [
  { id: 1, user_id: 1, user_name: 'Lead User', date: monday, start_time: '09:00', end_time: '17:00' },
  { id: 2, user_id: 2, user_name: 'Associate User', date: monday, start_time: '12:00', end_time: '20:00' },
];

beforeEach(() => {
  mockApi.mockImplementation((path) => {
    if (path.startsWith('/shifts')) return Promise.resolve({ shifts });
    if (path === '/users') return Promise.resolve({ users: [] });
    return Promise.resolve({});
  });
});

describe('Schedule page', () => {
  test('shows the shifts for the week', async () => {
    mockAuth = { user: { id: 2, role: 'associate' }, isLead: false };
    render(<Schedule />);
    expect(await screen.findByText('Lead User')).toBeInTheDocument();
    expect(screen.getByText('Associate User')).toBeInTheDocument();
    expect(screen.getByText('9:00 AM – 5:00 PM')).toBeInTheDocument();
  });

  test("highlights the logged-in user's own shifts", async () => {
    mockAuth = { user: { id: 2, role: 'associate' }, isLead: false };
    render(<Schedule />);
    const mine = await screen.findByText('Associate User');
    expect(mine.closest('.shift')).toHaveClass('mine');
    expect(screen.getByText('Lead User').closest('.shift')).not.toHaveClass('mine');
  });

  test('associates do not see the shift form or edit buttons', async () => {
    mockAuth = { user: { id: 2, role: 'associate' }, isLead: false };
    render(<Schedule />);
    await screen.findByText('Lead User');
    expect(screen.queryByText('Add a shift')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Edit' })).not.toBeInTheDocument();
  });

  test('leads see the shift form and edit buttons', async () => {
    mockAuth = { user: { id: 1, role: 'lead' }, isLead: true };
    render(<Schedule />);
    await screen.findByText('Lead User');
    expect(screen.getByText('Add a shift')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Edit' })).toHaveLength(2);
  });

  test('asks the API for this week, Monday to Sunday', async () => {
    mockAuth = { user: { id: 2, role: 'associate' }, isLead: false };
    render(<Schedule />);
    await screen.findByText('Lead User');
    expect(mockApi).toHaveBeenCalledWith(expect.stringContaining(`/shifts?start=${monday}&end=`));
  });
});
