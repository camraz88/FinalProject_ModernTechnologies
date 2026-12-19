// AI-GENERATED: First version written by Claude (Anthropic). Reviewed, tested and committed by Cam Rasmussen.
import { describe, expect, test } from 'vitest';
import { addDays, formatTime, startOfWeek, toDateString } from '../dates';

describe('date helpers', () => {
  test('startOfWeek returns the Monday of the week', () => {
    // Thursday, December 17, 2026
    const monday = startOfWeek(new Date(2026, 11, 17));
    expect(toDateString(monday)).toBe('2026-12-14');
  });

  test('startOfWeek treats Sunday as the end of the week', () => {
    // Sunday, December 20, 2026
    const monday = startOfWeek(new Date(2026, 11, 20));
    expect(toDateString(monday)).toBe('2026-12-14');
  });

  test('addDays crosses into the next month', () => {
    expect(toDateString(addDays(new Date(2026, 11, 30), 3))).toBe('2027-01-02');
  });

  test('formatTime converts 24-hour times to AM and PM', () => {
    expect(formatTime('09:00')).toBe('9:00 AM');
    expect(formatTime('12:30')).toBe('12:30 PM');
    expect(formatTime('17:05')).toBe('5:05 PM');
    expect(formatTime('00:15')).toBe('12:15 AM');
  });
});
