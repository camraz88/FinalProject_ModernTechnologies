// AI-GENERATED: First version written by Claude (Anthropic). Reviewed, tested and committed by Cam Rasmussen.
describe('Production configuration', () => {
  const original = { ...process.env };

  afterEach(() => {
    process.env = { ...original };
  });

  test('refuses to start in production without a JWT secret', () => {
    process.env.NODE_ENV = 'production';
    delete process.env.JWT_SECRET;

    jest.isolateModules(() => {
      expect(() => require('../src/middleware/auth')).toThrow('JWT_SECRET must be set in production');
    });
  });

  test('starts in production when a JWT secret is set', () => {
    process.env.NODE_ENV = 'production';
    process.env.JWT_SECRET = 'a-real-secret';

    jest.isolateModules(() => {
      expect(() => require('../src/middleware/auth')).not.toThrow();
    });
  });
});
