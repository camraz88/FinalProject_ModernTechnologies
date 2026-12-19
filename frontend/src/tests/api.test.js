// AI-GENERATED: First version written by Claude (Anthropic). Reviewed, tested and committed by Cam Rasmussen.
import { afterEach, describe, expect, test, vi } from 'vitest';
import { api } from '../api';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('api helper', () => {
  test('shows a friendly message when the server cannot be reached', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    await expect(api('/notes')).rejects.toThrow("Can't reach ShiftBoard right now.");
  });

  test("passes along the server's error message", async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 403,
        json: () => Promise.resolve({ error: 'Only team leads can do that.' }),
      })
    );
    await expect(api('/shifts', { method: 'POST' })).rejects.toThrow('Only team leads can do that.');
  });

  test('sends the saved login token', async () => {
    localStorage.setItem('shiftboard_token', 'abc123');
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200, json: () => Promise.resolve({ notes: [] }) });
    vi.stubGlobal('fetch', fetchMock);

    await api('/notes');
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe('Bearer abc123');
    localStorage.clear();
  });
});
