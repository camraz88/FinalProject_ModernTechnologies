// AI-GENERATED: First version written by Claude (Anthropic). Reviewed, tested and committed by Cam Rasmussen.
// Team members list and role changes.
const express = require('express');
const db = require('../db');
const { requireAuth, requireLead } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, (req, res) => {
  const users = db.prepare('SELECT id, name, email, role FROM users ORDER BY name').all();
  res.json({ users });
});

router.patch('/:id/role', requireAuth, requireLead, (req, res) => {
  const { role } = req.body;
  const id = Number(req.params.id);

  if (!['lead', 'associate'].includes(role)) {
    return res.status(400).json({ error: 'Role must be lead or associate.' });
  }
  if (id === req.user.id) {
    return res.status(400).json({ error: "You can't change your own role." });
  }

  const result = db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, id);
  if (result.changes === 0) {
    return res.status(404).json({ error: 'Team member not found.' });
  }

  const user = db.prepare('SELECT id, name, email, role FROM users WHERE id = ?').get(id);
  res.json({ user });
});

module.exports = router;
