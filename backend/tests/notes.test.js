// AI-GENERATED: First version written by Claude (Anthropic). Reviewed, tested and committed by Cam Rasmussen.
const { app, request, createLeadAndAssociate } = require('./helpers');

describe('Shift notes', () => {
  let lead;
  let associate;

  beforeAll(async () => {
    ({ lead, associate } = await createLeadAndAssociate());
  });

  const post = (token, body) =>
    request(app).post('/api/notes').set('Authorization', `Bearer ${token}`).send(body);

  test('any team member can post a note', async () => {
    const res = await post(associate.token, { body: 'Restocked the size 10s' });
    expect(res.status).toBe(201);
    expect(res.body.note.author).toBe('Associate User');
  });

  test('empty notes are rejected', async () => {
    const res = await post(lead.token, { body: '   ' });
    expect(res.status).toBe(400);
  });

  test('non-text notes are rejected instead of crashing', async () => {
    const res = await post(lead.token, { body: 123 });
    expect(res.status).toBe(400);
  });

  test('notes over 500 characters are rejected', async () => {
    const res = await post(lead.token, { body: 'a'.repeat(501) });
    expect(res.status).toBe(400);
  });

  test('a note with SQL in it is stored as plain text', async () => {
    const sneaky = "'); DROP TABLE notes; --";
    const res = await post(lead.token, { body: sneaky });
    expect(res.status).toBe(201);
    expect(res.body.note.body).toBe(sneaky);
  });

  test('notes are listed newest first', async () => {
    const res = await request(app).get('/api/notes').set('Authorization', `Bearer ${lead.token}`);
    expect(res.status).toBe(200);
    expect(res.body.notes[0].body).toBe("'); DROP TABLE notes; --");
    expect(res.body.notes[1].body).toBe('Restocked the size 10s');
  });

  test('notes require a login', async () => {
    const res = await request(app).get('/api/notes');
    expect(res.status).toBe(401);
  });
});
