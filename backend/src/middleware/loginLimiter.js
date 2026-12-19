// AI-GENERATED: First version written by Claude (Anthropic). Reviewed, tested and committed by Cam Rasmussen.
// Blocks repeated failed logins with two limits:
// 1. Per email from one device (IP address): 5 failures in 15 minutes.
// 2. Per email from all devices combined: 20 failures in 15 minutes. This stops guessing spread
//    across many IP addresses, while staying high enough that one person can't easily lock a
//    real user out on purpose.
// Attempts are kept in memory, which works because the backend runs as a single Cloud Run instance.
const MAX_FAILED_ATTEMPTS = 5;
const MAX_FAILED_ATTEMPTS_PER_ACCOUNT = 20;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes

const attempts = new Map();

function deviceKey(req, email) {
  return `device|${req.ip}|${email}`;
}

function accountKey(email) {
  return `account|${email}`;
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

function countFor(key, now) {
  const record = currentRecord(key, now);
  return record ? record.count : 0;
}

function addFailure(key, now) {
  const record = currentRecord(key, now);
  if (record) {
    record.count += 1;
  } else {
    attempts.set(key, { count: 1, firstFailure: now });
  }
}

function isBlocked(req, email, now = Date.now()) {
  return (
    countFor(deviceKey(req, email), now) >= MAX_FAILED_ATTEMPTS ||
    countFor(accountKey(email), now) >= MAX_FAILED_ATTEMPTS_PER_ACCOUNT
  );
}

function recordFailure(req, email, now = Date.now()) {
  addFailure(deviceKey(req, email), now);
  addFailure(accountKey(email), now);
}

// A successful login clears this device's count. The account-wide count is kept until it
// expires, so an attacker can't reset it by logging into their own device.
function recordSuccess(req, email) {
  attempts.delete(deviceKey(req, email));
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

module.exports = {
  isBlocked,
  recordFailure,
  recordSuccess,
  MAX_FAILED_ATTEMPTS,
  MAX_FAILED_ATTEMPTS_PER_ACCOUNT,
  WINDOW_MS,
};
