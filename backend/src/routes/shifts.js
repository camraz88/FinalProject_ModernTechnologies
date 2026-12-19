// AI-GENERATED: First version written by Claude (Anthropic). Reviewed, tested and committed by Cam Rasmussen.
// Weekly schedule: everyone can view, only leads can add, edit or delete.
const express = require('express');
const db = require('../db');
const { requireAuth, requireLead } = require('../middleware/auth');

const router = express.Router();
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^\d{2}:\d{2}$/;

const SHIFT_QUERY = `
  SELECT shifts.id, shifts.user_id, users.name AS user_name,
         shifts.date, shifts.start_time, shifts.end_time
  FROM shifts
  JOIN users ON users.id = shifts.user_id
`;

function validateShift(body) {
  const { user_id, date, start_time, end_time } = body;

  if (!user_id || !db.prepare('SELECT id FROM users WHERE id = ?').get(user_id)) {
    return 'Please choose a team member.';
  }
  if (!DATE_PATTERN.test(date || '')) {
    return 'Please choose a date.';
  }
  if (!TIME_PATTERN.test(start_time || '') || !TIME_PATTERN.test(end_time || '')) {
    return 'Please enter a start and end time.';
  }
  if (end_time <= start_time) {
    return 'End time must be after start time.';
  }
  return null;
}

// GET /api/shifts?start=2026-12-07&end=2026-12-13
router.get('/', requireAuth, (req, res) => {
  const { start, end } = req.query;

  if (!DATE_PATTERN.test(start || '') || !DATE_PATTERN.test(end || '')) {
    return res.status(400).json({ error: 'start and end dates are required (YYYY-MM-DD).' });
  }

  const shifts = db
    .prepare(`${SHIFT_QUERY} WHERE shifts.date BETWEEN ? AND ? ORDER BY shifts.date, shifts.start_time`)
    .all(start, end);
  res.json({ shifts });
});

router.post('/', requireAuth, requireLead, (req, res) => {
  const error = validateShift(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const { user_id, date, start_time, end_time } = req.body;
  const result = db
    .prepare('INSERT INTO shifts (user_id, date, start_time, end_time) VALUES (?, ?, ?, ?)')
    .run(user_id, date, start_time, end_time);

  const shift = db.prepare(`${SHIFT_QUERY} WHERE shifts.id = ?`).get(result.lastInsertRowid);
  res.status(201).json({ shift });
});

router.put('/:id', requireAuth, requireLead, (req, res) => {
  const error = validateShift(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const { user_id, date, start_time, end_time } = req.body;
  const result = db
    .prepare('UPDATE shifts SET user_id = ?, date = ?, start_time = ?, end_time = ? WHERE id = ?')
    .run(user_id, date, start_time, end_time, req.params.id);

  if (result.changes === 0) {
    return res.status(404).json({ error: 'Shift not found.' });
  }

  const shift = db.prepare(`${SHIFT_QUERY} WHERE shifts.id = ?`).get(req.params.id);
  res.json({ shift });
});

router.delete('/:id', requireAuth, requireLead, (req, res) => {
  const result = db.prepare('DELETE FROM shifts WHERE id = ?').run(req.params.id);
  if (result.changes === 0) {
    return res.status(404).json({ error: 'Shift not found.' });
  }
  res.status(204).end();
});

module.exports = router;
