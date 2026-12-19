// AI-GENERATED: First version written by Claude (Anthropic). Reviewed, tested and committed by Cam Rasmussen.
// Shift notes feed: any logged-in team member can read and post.
const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
const MAX_LENGTH = 500;

router.get('/', requireAuth, (req, res) => {
  const notes = db
    .prepare(`
      SELECT notes.id, notes.body, notes.created_at, users.name AS author
      FROM notes
      JOIN users ON users.id = notes.user_id
      ORDER BY notes.created_at DESC, notes.id DESC
      LIMIT 100
    `)
    .all();
  res.json({ notes });
});

router.post('/', requireAuth, (req, res) => {
  // AI-GENERATED (GitHub Copilot code review): flagged that .trim() crashed on non-text input, which led to this type check.
  const body = typeof req.body.body === 'string' ? req.body.body.trim() : '';

  if (!body) {
    return res.status(400).json({ error: "Notes can't be empty." });
  }
  if (body.length > MAX_LENGTH) {
    return res.status(400).json({ error: `Notes can be up to ${MAX_LENGTH} characters.` });
  }

  const result = db.prepare('INSERT INTO notes (user_id, body) VALUES (?, ?)').run(req.user.id, body);
  const note = db
    .prepare(`
      SELECT notes.id, notes.body, notes.created_at, users.name AS author
      FROM notes JOIN users ON users.id = notes.user_id
      WHERE notes.id = ?
    `)
    .get(result.lastInsertRowid);

  res.status(201).json({ note });
});

module.exports = router;
