// AI-GENERATED: First version written by Claude (Anthropic). Reviewed, tested and committed by Cam Rasmussen.
// Sign up, log in, and get the current user.
const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db');
const { createToken, requireAuth } = require('../middleware/auth');
const loginLimiter = require('../middleware/loginLimiter');

const router = express.Router();
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Request values might not be strings if someone calls the API directly.
function text(value) {
  return typeof value === 'string' ? value : '';
}

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

router.post('/register', (req, res) => {
  const name = text(req.body.name).trim();
  const email = text(req.body.email).trim().toLowerCase();
  const password = text(req.body.password);

  if (!name) {
    return res.status(400).json({ error: 'Please enter your name.' });
  }
  if (!EMAIL_PATTERN.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters.' });
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    return res.status(409).json({ error: 'An account with that email already exists.' });
  }

  // The first account on the team becomes the lead. Everyone after starts as an associate.
  const { count } = db.prepare('SELECT COUNT(*) AS count FROM users').get();
  const role = count === 0 ? 'lead' : 'associate';

  const passwordHash = bcrypt.hashSync(password, 10);
  const result = db
    .prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)')
    .run(name, email, passwordHash, role);

  const user = { id: result.lastInsertRowid, name, email, role };
  res.status(201).json({ token: createToken(user), user: publicUser(user) });
});

router.post('/login', (req, res) => {
  const email = text(req.body.email).trim().toLowerCase();
  const password = text(req.body.password);

  // Checked before the password, so a blocked attacker learns nothing from further guesses.
  if (loginLimiter.isBlocked(req, email)) {
    return res.status(429).json({ error: 'Too many login attempts. Try again in 15 minutes.' });
  }

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);

  // Same message for a wrong email or a wrong password, so attackers can't tell which accounts exist.
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    loginLimiter.recordFailure(req, email);
    return res.status(401).json({ error: 'Incorrect email or password.' });
  }

  loginLimiter.recordSuccess(req, email);
  res.json({ token: createToken(user), user: publicUser(user) });
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

module.exports = router;
