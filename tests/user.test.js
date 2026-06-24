const request = require('supertest');
const bcrypt = require('bcryptjs');
const { user } = require('@application/schemas');
const app = require('../config/express');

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
  });

  describe('Auth flow', () => {
    it('registers a user via the schema package', async () => {
      user.findOne.mockReturnValue({ lean: jest.fn().mockResolvedValue(null) });
      user.create.mockResolvedValue({
        userID: 'abc123',
        email: 'user@example.com',
        role: 'user',
        toJSON() {
          return { userID: 'abc123', email: 'user@example.com', role: 'user' };
        }
      });

      const response = await request(app)
        .post('/site/user/register')
        .set('Content-Type', 'application/json')
        .send({
          email: 'user@example.com',
          password: 'password123',
          name: 'Test User'
        });

      expect(response.status).toBe(201);
      expect(response.body.user.email).toBe('user@example.com');
      expect(user.create).toHaveBeenCalled();
    });

    it('logs in with valid credentials', async () => {
      const hashedPassword = await bcrypt.hash('password123', 12);

      user.findOne.mockReturnValue({
        lean: jest.fn().mockResolvedValue({
          userID: 'abc123',
          email: 'user@example.com',
          password: hashedPassword,
          role: 'user'
        })
      });

      const response = await request(app)
        .post('/site/user/login')
        .set('Content-Type', 'application/json')
        .send({
          email: 'user@example.com',
          password: 'password123'
        });

      expect(response.status).toBe(200);
      expect(response.body.payload.token).toBeDefined();
      expect(response.body.payload.user.password).toBeUndefined();
    });

    it('rejects invalid login credentials', async () => {
      const hashedPassword = await bcrypt.hash('password123', 12);

      user.findOne.mockReturnValue({
        lean: jest.fn().mockResolvedValue({
          userID: 'abc123',
          email: 'user@example.com',
          password: hashedPassword,
          role: 'user'
        })
      });

      const response = await request(app)
        .post('/site/user/login')
        .set('Content-Type', 'application/json')
        .send({
          email: 'user@example.com',
          password: 'wrong-password'
        });

      expect(response.status).toBe(401);
    });
  });
});
