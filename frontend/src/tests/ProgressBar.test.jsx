// AI-GENERATED: First version written by Claude (Anthropic). Reviewed, tested and committed by Cam Rasmussen.
import { describe, expect, test } from 'vitest';
import { render, screen } from '@testing-library/react';
import ProgressBar, { formatMoney } from '../components/ProgressBar';

describe('ProgressBar', () => {
  test('formats dollar amounts', () => {
    expect(formatMoney(1250.5)).toBe('$1,250.50');
  });

  test('shows the percentage and amounts toward the goal', () => {
    render(<ProgressBar label="Today" sales={500} goal={2000} />);
    expect(screen.getByText('25%')).toBeInTheDocument();
    expect(screen.getByText('$500.00 of $2,000.00')).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '25');
  });

  test('caps the bar at 100% and celebrates when the goal is passed', () => {
    render(<ProgressBar label="Today" sales={2500} goal={2000} />);
    expect(screen.getByText('Goal reached! 125%')).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
  });

  test('says when no goal has been set', () => {
    render(<ProgressBar label="This week" sales={300} goal={null} />);
    expect(screen.getByText('No goal set')).toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });
});
