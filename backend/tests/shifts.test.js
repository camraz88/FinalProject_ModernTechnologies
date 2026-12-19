// AI-GENERATED: First version written by Claude (Anthropic). Reviewed, tested and committed by Cam Rasmussen.
const { app, request, createLeadAndAssociate } = require('./helpers');

describe('Weekly schedule', () => {
  let lead;
  let associate;
  let shiftId;

  beforeAll(async () => {
    ({ lead, associate } = await createLeadAndAssociate());
  });

  const asLead = (req) => req.set('Authorization', `Bearer ${lead.token}`);
  const asAssociate = (req) => req.set('Authorization', `Bearer ${associate.token}`);

  test('a lead can add a shift', async () => {
    const res = await asLead(request(app).post('/api/shifts')).send({
      user_id: associate.user.id,
      date: '2026-12-15',
      start_time: '09:00',
      end_time: '17:00',
    });
    expect(res.status).toBe(201);
    expect(res.body.shift.user_name).toBe('Associate User');
    shiftId = res.body.shift.id;
  });

  test('a shift cannot end before it starts', async () => {
    const res = await asLead(request(app).post('/api/shifts')).send({
      user_id: associate.user.id,
      date: '2026-12-15',
      start_time: '17:00',
      end_time: '09:00',
    });
    expect(res.status).toBe(400);
  });

  test('a shift needs a real team member', async () => {
    const res = await asLead(request(app).post('/api/shifts')).send({
      user_id: 9999,
      date: '2026-12-15',
      start_time: '09:00',
      end_time: '17:00',
    });
    expect(res.status).toBe(400);
  });

  // AI-GENERATED (GitHub Copilot): written by Copilot from the prompt "test that a lead cannot create a shift with a badly formatted date".
  test('a lead cannot create a shift with a badly formatted date', async () => {
    const res = await asLead(request(app).post('/api/shifts')).send({
      user_id: associate.user.id,
      date: '12/15/2026',
      start_time: '09:00',
      end_time: '17:00',
    });
    expect(res.status).toBe(400);
  });

  test('an associate cannot add a shift', async () => {
    const res = await asAssociate(request(app).post('/api/shifts')).send({
      user_id: associate.user.id,
      date: '2026-12-16',
      start_time: '09:00',
      end_time: '17:00',
    });
    expect(res.status).toBe(403);
  });

  test('everyone can view the shifts in a week', async () => {
    const res = await asAssociate(request(app).get('/api/shifts?start=2026-12-14&end=2026-12-20'));
    expect(res.status).toBe(200);
    expect(res.body.shifts).toHaveLength(1);
  });

  test('shifts outside the week are not returned', async () => {
    const res = await asAssociate(request(app).get('/api/shifts?start=2026-12-21&end=2026-12-27'));
    expect(res.body.shifts).toHaveLength(0);
  });

  test('viewing shifts requires a start and end date', async () => {
    const res = await asAssociate(request(app).get('/api/shifts'));
    expect(res.status).toBe(400);
  });

  test('a lead can edit a shift', async () => {
    const res = await asLead(request(app).put(`/api/shifts/${shiftId}`)).send({
      user_id: associate.user.id,
      date: '2026-12-15',
      start_time: '10:00',
      end_time: '18:00',
    });
    expect(res.status).toBe(200);
    expect(res.body.shift.start_time).toBe('10:00');
  });

  test('an associate cannot delete a shift', async () => {
    const res = await asAssociate(request(app).delete(`/api/shifts/${shiftId}`));
    expect(res.status).toBe(403);
  });

  test('a lead can delete a shift', async () => {
    const res = await asLead(request(app).delete(`/api/shifts/${shiftId}`));
    expect(res.status).toBe(204);

    const again = await asLead(request(app).delete(`/api/shifts/${shiftId}`));
    expect(again.status).toBe(404);
  });
});
