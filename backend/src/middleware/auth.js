// AI-GENERATED: First version written by Claude (Anthropic). Reviewed, tested and committed by Cam Rasmussen.
// Checks the login token on protected routes and blocks associates from lead-only routes.
const jwt = require('jsonwebtoken');
const db = require('../db');

// In production the server refuses to start without a real secret, so a placeholder can never be used live.
if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET must be set in production. Refusing to start.');
}

if (!process.env.JWT_SECRET) {
  console.warn('JWT_SECRET is not set. Using a development-only secret.');
}

const JWT_SECRET = process.env.JWT_SECRET || 'dev-only-secret-change-me';

function createToken(user) {
  return jwt.sign(
    { id: user.id, name: user.name, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: 'Please log in first.' });
  }

  let payload;
  try {
    payload = jwt.verify(token, JWT_SECRET);
  } catch {
    return res.status(401).json({ error: 'Your session has expired. Please log in again.' });
  }

  // Look the user up again so a role change takes effect right away.
  const user = db.prepare('SELECT id, name, email, role FROM users WHERE id = ?').get(payload.id);
  if (!user) {
    return res.status(401).json({ error: 'This account no longer exists.' });
  }

  req.user = user;
  next();
}

// Role is checked on the server, so associates can't get around it by calling the API directly.
function requireLead(req, res, next) {
  if (req.user.role !== 'lead') {
    return res.status(403).json({ error: 'Only team leads can do that.' });
  }
  next();
}

module.exports = { createToken, requireAuth, requireLead };
