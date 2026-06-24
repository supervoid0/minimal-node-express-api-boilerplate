const request = require('supertest');
const { User } = require('@applicationSchema/schemas');
const app = require('../config/express');
const { USER_TYPES } = require('../server/user/user.constants');

const TEST_PASSWORD = 'Str0ng!Pass';

describe('User API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Health endpoints', () => {
    it('returns liveness status', async () => {
      const response = await request(app).get('/health');
      expect(response.status).toBe(200);
      expect(response.body.status).toBe('ok');
    });

    it('returns not ready when database is disconnected', async () => {
      const response = await request(app).get('/ready');
      expect(response.status).toBe(503);
    });

    it('exposes prometheus metrics when enabled', async () => {
      const response = await request(app).get('/metrics');
      expect(response.status).toBe(200);
      expect(response.text).toContain('process_cpu');
    });
  });

  describe('Request ID', () => {
    it('returns X-Request-Id header', async () => {
      const response = await request(app).get('/health');
      expect(response.headers['x-request-id']).toBeDefined();
    });

    it('preserves client-provided X-Request-Id', async () => {
      const response = await request(app)
        .get('/health')
        .set('X-Request-Id', 'test-request-id');

      expect(response.headers['x-request-id']).toBe('test-request-id');
    });
  });

  describe('Auth flow', () => {
    it('registers a user via the schema package', async () => {
      User.findOne.mockReturnValue({ lean: jest.fn().mockResolvedValue(null) });
      User.create.mockResolvedValue({
        userID: 'U-ABC1234567',
        email: 'user@example.com',
        firstName: 'Test',
        userType: USER_TYPES.STANDARD,
        toJSON() {
          return {
            userID: 'U-ABC1234567',
            email: 'user@example.com',
            firstName: 'Test',
            userType: USER_TYPES.STANDARD
          };
        }
      });

      const response = await request(app)
        .post('/site/v1/user/register')
        .set('Content-Type', 'application/json')
        .send({
          firstName: 'Test',
          lastName: 'User',
          email: 'user@example.com',
          password: TEST_PASSWORD
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe('user@example.com');
      expect(User.create).toHaveBeenCalled();
    });

    it('logs in with valid credentials', async () => {
      User.findByCredentials.mockResolvedValue({
        userID: 'U-ABC1234567',
        email: 'user@example.com',
        userType: USER_TYPES.STANDARD
      });

      const response = await request(app)
        .post('/site/v1/user/login')
        .set('Content-Type', 'application/json')
        .send({
          email: 'user@example.com',
          password: TEST_PASSWORD
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.token).toBeDefined();
      expect(User.findByCredentials).toHaveBeenCalledWith('user@example.com', TEST_PASSWORD);
    });

    it('rejects invalid login credentials', async () => {
      User.findByCredentials.mockRejectedValue(new Error('Invalid credentials.'));

      const response = await request(app)
        .post('/site/v1/user/login')
        .set('Content-Type', 'application/json')
        .send({
          email: 'user@example.com',
          password: 'wrong-password'
        });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toBe('Invalid credentials.');
    });
  });
});
