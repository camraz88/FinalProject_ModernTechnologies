// AI-GENERATED: First version written by Claude (Anthropic). Reviewed, tested and committed by Cam Rasmussen.
const { app, request, createLeadAndAssociate } = require('./helpers');

describe('Sales goals', () => {
  let lead;
  let associate;

  beforeAll(async () => {
    ({ lead, associate } = await createLeadAndAssociate());
  });

  const asLead = (req) => req.set('Authorization', `Bearer ${lead.token}`);
  const asAssociate = (req) => req.set('Authorization', `Bearer ${associate.token}`);

  test('a day with no goal shows no goal and $0 in sales', async () => {
    const res = await asAssociate(request(app).get('/api/goals?date=2026-12-14'));
    expect(res.status).toBe(200);
    expect(res.body.daily).toEqual({ date: '2026-12-14', goal: null, sales: 0 });
    expect(res.body.weekly.goal).toBeNull();
  });

  test('a lead can set a daily goal', async () => {
    const res = await asLead(request(app).put('/api/goals/daily')).send({ date: '2026-12-14', goal: 2000 });
    expect(res.status).toBe(200);
    expect(res.body.daily.goal).toBe(2000);
  });

  test('a lead can update the sales total without changing the goal', async () => {
    const res = await asLead(request(app).put('/api/goals/daily')).send({ date: '2026-12-14', sales: 1250.5 });
    expect(res.status).toBe(200);
    expect(res.body.daily).toEqual({ date: '2026-12-14', goal: 2000, sales: 1250.5 });
  });

  test('a lead can set a weekly goal using any day in the week', async () => {
    const res = await asLead(request(app).put('/api/goals/weekly')).send({ date: '2026-12-17', goal: 12000 });
    expect(res.status).toBe(200);
    expect(res.body.weekly.week_start).toBe('2026-12-14');
    expect(res.body.weekly.goal).toBe(12000);
  });

  test('weekly sales add up every day in the week', async () => {
    await asLead(request(app).put('/api/goals/daily')).send({ date: '2026-12-15', sales: 800 });
    await asLead(request(app).put('/api/goals/daily')).send({ date: '2026-12-21', sales: 999 }); // next week

    const res = await asAssociate(request(app).get('/api/goals?date=2026-12-16'));
    expect(res.body.weekly.sales).toBe(2050.5);
    expect(res.body.weekly.week_end).toBe('2026-12-20');
  });

  test('associates can see goals but cannot change them', async () => {
    const daily = await asAssociate(request(app).put('/api/goals/daily')).send({ date: '2026-12-14', goal: 1 });
    const weekly = await asAssociate(request(app).put('/api/goals/weekly')).send({ date: '2026-12-14', goal: 1 });
    expect(daily.status).toBe(403);
    expect(weekly.status).toBe(403);
  });

  test('negative amounts are rejected', async () => {
    const res = await asLead(request(app).put('/api/goals/daily')).send({ date: '2026-12-14', sales: -50 });
    expect(res.status).toBe(400);
  });

  test('amounts that are not numbers are rejected', async () => {
    const res = await asLead(request(app).put('/api/goals/weekly')).send({ date: '2026-12-14', goal: 'lots' });
    expect(res.status).toBe(400);
  });

  test('impossible dates are rejected', async () => {
    const res = await asLead(request(app).put('/api/goals/daily')).send({ date: '2026-02-31', goal: 100 });
    expect(res.status).toBe(400);
  });

  test('fractions of a cent are rejected instead of silently rounded', async () => {
    const res = await asLead(request(app).put('/api/goals/daily')).send({ date: '2026-12-14', sales: 1.005 });
    expect(res.status).toBe(400);
  });

  test('cents add up exactly across days', async () => {
    await asLead(request(app).put('/api/goals/daily')).send({ date: '2026-12-28', sales: 0.1 });
    await asLead(request(app).put('/api/goals/daily')).send({ date: '2026-12-29', sales: 0.2 });
    const res = await asLead(request(app).get('/api/goals?date=2026-12-29'));
    expect(res.body.weekly.sales).toBe(0.3);
  });

  test('a missing request body gets a 400, not a crash', async () => {
    const res = await asLead(request(app).put('/api/goals/daily'));
    expect(res.status).toBe(400);
  });

  test('badly formed JSON gets a short JSON error', async () => {
    const res = await asLead(request(app).put('/api/goals/daily'))
      .set('Content-Type', 'application/json')
      .send('{bad json');
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('The request body is not valid JSON.');
  });

  test('viewing goals requires a date', async () => {
    const res = await asAssociate(request(app).get('/api/goals'));
    expect(res.status).toBe(400);
  });

  test('goals require a login', async () => {
    const res = await request(app).get('/api/goals?date=2026-12-14');
    expect(res.status).toBe(401);
  });
});
