// Blocks repeated failed logins for the same email from the same device (IP address).
// Attempts are kept in memory, which works because the backend runs as a single Cloud Run instance.
const MAX_FAILED_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes

const attempts = new Map();

function keyFor(req, email) {
  return `${req.ip}|${email}`;
}

// Returns the current record, dropping it if its 15-minute window has passed.
function currentRecord(key, now) {
  const record = attempts.get(key);
  if (record && now - record.firstFailure > WINDOW_MS) {
    attempts.delete(key);
    return null;
  }
  return record || null;
}

function isBlocked(req, email, now = Date.now()) {
  const record = currentRecord(keyFor(req, email), now);
  return Boolean(record && record.count >= MAX_FAILED_ATTEMPTS);
}

function recordFailure(req, email, now = Date.now()) {
  const key = keyFor(req, email);
  const record = currentRecord(key, now);
  if (record) {
    record.count += 1;
  } else {
    attempts.set(key, { count: 1, firstFailure: now });
  }
}

function recordSuccess(req, email) {
  attempts.delete(keyFor(req, email));
}

// Removes expired records so the map doesn't grow forever.
function cleanUp(now = Date.now()) {
  for (const [key, record] of attempts) {
    if (now - record.firstFailure > WINDOW_MS) {
      attempts.delete(key);
    }
  }
}

setInterval(cleanUp, WINDOW_MS).unref();

module.exports = { isBlocked, recordFailure, recordSuccess, MAX_FAILED_ATTEMPTS, WINDOW_MS };
