// AI-GENERATED: First version written by Claude (Anthropic). Reviewed, tested and committed by Cam Rasmussen.
const { app, request, registerUser } = require('./helpers');

describe('Account creation and login', () => {
  test('first account becomes the lead and gets a token', async () => {
    const { res } = await registerUser('Cam', 'cam@test.com');
    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.role).toBe('lead');
    expect(res.body.user.password_hash).toBeUndefined();
  });

  test('accounts after the first start as associates', async () => {
    const { res } = await registerUser('Ava', 'ava@test.com');
    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('associate');
  });

  test('rejects an invalid email', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Bad', email: 'not-an-email', password: 'password123' });
    expect(res.status).toBe(400);
  });

  test('rejects a password shorter than 8 characters', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Short', email: 'short@test.com', password: 'abc' });
    expect(res.status).toBe(400);
  });

  test('rejects a duplicate email', async () => {
    const { res } = await registerUser('Cam Again', 'cam@test.com');
    expect(res.status).toBe(409);
  });

  test('logs in with the correct password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'cam@test.com', password: 'password123' });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  test('wrong password and unknown email get the same message', async () => {
    const wrongPassword = await request(app)
      .post('/api/auth/login')
      .send({ email: 'cam@test.com', password: 'wrong-password' });
    const unknownEmail = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@test.com', password: 'password123' });

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPassword.body.error).toBe(unknownEmail.body.error);
  });

  test('GET /api/auth/me returns the logged-in user', async () => {
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'cam@test.com', password: 'password123' });
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${login.body.token}`);
    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe('cam@test.com');
  });

  test('protected routes reject requests without a token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  test('protected routes reject a fake token', async () => {
    const res = await request(app).get('/api/auth/me').set('Authorization', 'Bearer fake.token.here');
    expect(res.status).toBe(401);
  });
});
