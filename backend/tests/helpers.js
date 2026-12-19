// AI-GENERATED: First version written by Claude (Anthropic). Reviewed, tested and committed by Cam Rasmussen.
// Shared helpers for creating test users.
const request = require('supertest');
const app = require('../src/app');

async function registerUser(name, email, password = 'password123') {
  const res = await request(app).post('/api/auth/register').send({ name, email, password });
  return { token: res.body.token, user: res.body.user, res };
}

// The first account registered becomes the lead, the second an associate.
async function createLeadAndAssociate() {
  const lead = await registerUser('Lead User', 'lead@test.com');
  const associate = await registerUser('Associate User', 'associate@test.com');
  return { lead, associate };
}

module.exports = { app, request, registerUser, createLeadAndAssociate };
