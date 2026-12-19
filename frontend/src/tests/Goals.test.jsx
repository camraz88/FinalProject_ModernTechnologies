// AI-GENERATED: First version written by Claude (Anthropic). Reviewed, tested and committed by Cam Rasmussen.
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Goals from '../pages/Goals';

let mockAuth;
vi.mock('../AuthContext', () => ({
  useAuth: () => mockAuth,
}));

const mockApi = vi.fn();
vi.mock('../api', () => ({
  api: (...args) => mockApi(...args),
}));

const goalsResponse = {
  daily: { date: '2026-12-18', goal: 2000, sales: 500 },
  weekly: { week_start: '2026-12-14', week_end: '2026-12-20', goal: 10000, sales: 4000 },
};

beforeEach(() => {
  mockApi.mockReset();
  mockApi.mockResolvedValue(goalsResponse);
});

describe('Goals page', () => {
  test("shows today's and this week's progress", async () => {
    mockAuth = { isLead: false };
    render(<Goals />);
    expect(await screen.findByText('25%')).toBeInTheDocument();
    expect(screen.getByText('40%')).toBeInTheDocument();
  });

  test('associates do not see the update form', async () => {
    mockAuth = { isLead: false };
    render(<Goals />);
    await screen.findByText('25%');
    expect(screen.queryByText('Update goals')).not.toBeInTheDocument();
  });

  test('leads can save a new sales total', async () => {
    mockAuth = { isLead: true };
    render(<Goals />);
    const salesInput = await screen.findByLabelText(/sales so far today/i);

    await userEvent.clear(salesInput);
    await userEvent.type(salesInput, '900');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(mockApi).toHaveBeenCalledWith(
      '/goals/daily',
      expect.objectContaining({ method: 'PUT', body: expect.objectContaining({ sales: 900, goal: 2000 }) })
    );
    expect(await screen.findByText('Saved.')).toBeInTheDocument();
  });

  test('rejects negative amounts before calling the server', async () => {
    mockAuth = { isLead: true };
    render(<Goals />);
    const salesInput = await screen.findByLabelText(/sales so far today/i);

    await userEvent.clear(salesInput);
    await userEvent.type(salesInput, '-5');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Amounts must be numbers of $0 or more.')).toBeInTheDocument();
    expect(mockApi).toHaveBeenCalledTimes(1); // only the initial load
  });
});
