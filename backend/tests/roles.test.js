// AI-GENERATED: First version written by Claude (Anthropic). Reviewed, tested and committed by Cam Rasmussen.
const { app, request, createLeadAndAssociate } = require('./helpers');

describe('Lead and associate roles', () => {
  let lead;
  let associate;

  beforeAll(async () => {
    ({ lead, associate } = await createLeadAndAssociate());
  });

  test('any team member can see the team list', async () => {
    const res = await request(app).get('/api/users').set('Authorization', `Bearer ${associate.token}`);
    expect(res.status).toBe(200);
    expect(res.body.users).toHaveLength(2);
  });

  test('an associate cannot change roles, even by calling the API directly', async () => {
    const res = await request(app)
      .patch(`/api/users/${lead.user.id}/role`)
      .set('Authorization', `Bearer ${associate.token}`)
      .send({ role: 'associate' });
    expect(res.status).toBe(403);
  });

  test('a lead cannot change their own role', async () => {
    const res = await request(app)
      .patch(`/api/users/${lead.user.id}/role`)
      .set('Authorization', `Bearer ${lead.token}`)
      .send({ role: 'associate' });
    expect(res.status).toBe(400);
  });

  test('a lead can promote an associate, and it takes effect right away', async () => {
    const promote = await request(app)
      .patch(`/api/users/${associate.user.id}/role`)
      .set('Authorization', `Bearer ${lead.token}`)
      .send({ role: 'lead' });
    expect(promote.status).toBe(200);
    expect(promote.body.user.role).toBe('lead');

    // The associate's old token still works, and the server sees the new role.
    const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${associate.token}`);
    expect(me.body.user.role).toBe('lead');
  });

  test('rejects an invalid role', async () => {
    const res = await request(app)
      .patch(`/api/users/${associate.user.id}/role`)
      .set('Authorization', `Bearer ${lead.token}`)
      .send({ role: 'manager' });
    expect(res.status).toBe(400);
  });
});
