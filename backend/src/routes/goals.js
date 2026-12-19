// AI-GENERATED: First version written by Claude (Anthropic). Reviewed, tested and committed by Cam Rasmussen.
// Sales goals: everyone can view progress, only leads can set goals and enter sales.
const express = require('express');
const db = require('../db');
const { requireAuth, requireLead } = require('../middleware/auth');

const router = express.Router();
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MAX_AMOUNT = 10000000;

function isValidDate(value) {
  if (!DATE_PATTERN.test(value || '')) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

// Monday of the week that contains the given YYYY-MM-DD date.
function weekStartFor(value) {
  const date = new Date(`${value}T00:00:00Z`);
  const daysSinceMonday = (date.getUTCDay() + 6) % 7;
  date.setUTCDate(date.getUTCDate() - daysSinceMonday);
  return date.toISOString().slice(0, 10);
}

function addDays(value, days) {
  const date = new Date(`${value}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

// Returns an error message, or null if the amount is a valid dollar value.
function amountError(value, label) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return `${label} must be a number.`;
  }
  if (value < 0 || value > MAX_AMOUNT) {
    return `${label} must be between $0 and $${MAX_AMOUNT.toLocaleString('en-US')}.`;
  }
  // Rejecting fractions of a cent means amounts are never rounded without the user knowing.
  if (Math.abs(value * 100 - Math.round(value * 100)) > 1e-6) {
    return `${label} can't include fractions of a cent.`;
  }
  return null;
}

// Money is stored as whole cents so totals add up exactly, then shown as dollars.
function toCents(dollars) {
  return Math.round(dollars * 100);
}

function toDollars(cents) {
  return cents === null || cents === undefined ? null : cents / 100;
}

function goalsFor(date) {
  const weekStart = weekStartFor(date);
  const weekEnd = addDays(weekStart, 6);

  const daily = db.prepare('SELECT goal, sales FROM daily_sales WHERE date = ?').get(date) || {
    goal: null,
    sales: 0,
  };
  const weekly = db.prepare('SELECT goal FROM weekly_goals WHERE week_start = ?').get(weekStart);
  const { total } = db
    .prepare('SELECT COALESCE(SUM(sales), 0) AS total FROM daily_sales WHERE date BETWEEN ? AND ?')
    .get(weekStart, weekEnd);

  return {
    daily: { date, goal: toDollars(daily.goal), sales: toDollars(daily.sales) },
    weekly: {
      week_start: weekStart,
      week_end: weekEnd,
      goal: weekly ? toDollars(weekly.goal) : null,
      sales: toDollars(total),
    },
  };
}

// GET /api/goals?date=2026-12-18
router.get('/', requireAuth, (req, res) => {
  const { date } = req.query;
  if (!isValidDate(date)) {
    return res.status(400).json({ error: 'A valid date is required (YYYY-MM-DD).' });
  }
  res.json(goalsFor(date));
});

// PUT /api/goals/daily  { date, goal?, sales? }
router.put('/daily', requireAuth, requireLead, (req, res) => {
  const { date, goal, sales } = req.body;

  if (!isValidDate(date)) {
    return res.status(400).json({ error: 'A valid date is required (YYYY-MM-DD).' });
  }
  if (goal === undefined && sales === undefined) {
    return res.status(400).json({ error: 'Enter a daily goal or a sales total.' });
  }
  const error =
    (goal !== undefined && amountError(goal, 'Daily goal')) ||
    (sales !== undefined && amountError(sales, 'Sales total'));
  if (error) {
    return res.status(400).json({ error });
  }

  const existing = db.prepare('SELECT goal, sales FROM daily_sales WHERE date = ?').get(date);
  const newGoal = goal !== undefined ? toCents(goal) : existing ? existing.goal : null;
  const newSales = sales !== undefined ? toCents(sales) : existing ? existing.sales : 0;

  db.prepare(`
    INSERT INTO daily_sales (date, goal, sales) VALUES (?, ?, ?)
    ON CONFLICT(date) DO UPDATE SET goal = excluded.goal, sales = excluded.sales
  `).run(date, newGoal, newSales);

  res.json(goalsFor(date));
});

// PUT /api/goals/weekly  { date, goal }  (date can be any day in the week)
router.put('/weekly', requireAuth, requireLead, (req, res) => {
  const { date, goal } = req.body;

  if (!isValidDate(date)) {
    return res.status(400).json({ error: 'A valid date is required (YYYY-MM-DD).' });
  }
  const error = amountError(goal, 'Weekly goal');
  if (error) {
    return res.status(400).json({ error });
  }

  db.prepare(`
    INSERT INTO weekly_goals (week_start, goal) VALUES (?, ?)
    ON CONFLICT(week_start) DO UPDATE SET goal = excluded.goal
  `).run(weekStartFor(date), toCents(goal));

  res.json(goalsFor(date));
});

module.exports = router;
