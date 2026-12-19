// AI-GENERATED: First version written by Claude (Anthropic). Reviewed, tested and committed by Cam Rasmussen.
// Runs before each test file: gives every file its own empty database and a test secret.
const os = require('os');
const path = require('path');

process.env.DB_PATH = path.join(
  os.tmpdir(),
  `shiftboard-test-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2)}.db`
);
process.env.JWT_SECRET = 'test-secret';
