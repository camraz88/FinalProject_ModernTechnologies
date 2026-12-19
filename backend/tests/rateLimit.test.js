// AI-GENERATED: First version written by Claude (Anthropic). Reviewed, tested and committed by Cam Rasmussen.
const { app, request, registerUser } = require('./helpers');

describe('Login rate limiting', () => {
  beforeAll(async () => {
    await registerUser('Cam', 'cam@test.com');
    await registerUser('Ava', 'ava@test.com');
  });

  const login = (email, password) => request(app).post('/api/auth/login').send({ email, password });

  test('blocks the 6th attempt after 5 wrong passwords', async () => {
    for (let i = 0; i < 5; i += 1) {
      const res = await login('cam@test.com', 'wrong-password');
      expect(res.status).toBe(401);
    }

    const blocked = await login('cam@test.com', 'wrong-password');
    expect(blocked.status).toBe(429);
    expect(blocked.body.error).toBe('Too many login attempts. Try again in 15 minutes.');
  });

  test('stays blocked even with the right password', async () => {
    const res = await login('cam@test.com', 'password123');
    expect(res.status).toBe(429);
  });

  test('other accounts are not affected', async () => {
    const res = await login('ava@test.com', 'password123');
    expect(res.status).toBe(200);
  });

  test('a successful login resets the count', async () => {
    for (let i = 0; i < 4; i += 1) {
      await login('ava@test.com', 'wrong-password');
    }
    const success = await login('ava@test.com', 'password123');
    expect(success.status).toBe(200);

    // After the reset, 4 more wrong attempts are still allowed before the block.
    for (let i = 0; i < 4; i += 1) {
      const res = await login('ava@test.com', 'wrong-password');
      expect(res.status).toBe(401);
    }
  });

  test('login values that are not text are rejected instead of crashing', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 123, password: ['x'] });
    expect(res.status).toBe(401);
  });

  test('sign-up values that are not text are rejected instead of crashing', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 5, email: {}, password: 12345678 });
    expect(res.status).toBe(400);
  });
});

describe('Login rate limiter timing', () => {
  const limiter = require('../src/middleware/loginLimiter');
  const fakeRequest = { ip: '203.0.113.7' };

  test('the block lifts after 15 minutes', () => {
    const start = 1_000_000;
    for (let i = 0; i < limiter.MAX_FAILED_ATTEMPTS; i += 1) {
      limiter.recordFailure(fakeRequest, 'timer@test.com', start);
    }
    expect(limiter.isBlocked(fakeRequest, 'timer@test.com', start + 60 * 1000)).toBe(true);
    expect(limiter.isBlocked(fakeRequest, 'timer@test.com', start + limiter.WINDOW_MS + 1)).toBe(false);
  });
});

describe('Account-wide login limit', () => {
  const limiter = require('../src/middleware/loginLimiter');

  test('guessing spread across many IP addresses is still blocked', () => {
    const start = 5_000_000;
    // 4 failures each from 5 different devices = 20 failures, without any one device hitting 5.
    for (let device = 1; device <= 5; device += 1) {
      for (let i = 0; i < 4; i += 1) {
        limiter.recordFailure({ ip: `198.51.100.${device}` }, 'spread@test.com', start);
      }
    }
    expect(limiter.isBlocked({ ip: '198.51.100.99' }, 'spread@test.com', start + 1000)).toBe(true);
  });

  test('a few failures from several devices does not lock the account', () => {
    const start = 9_000_000;
    for (let device = 1; device <= 3; device += 1) {
      limiter.recordFailure({ ip: `192.0.2.${device}` }, 'safe@test.com', start);
    }
    expect(limiter.isBlocked({ ip: '192.0.2.50' }, 'safe@test.com', start + 1000)).toBe(false);
  });
});
