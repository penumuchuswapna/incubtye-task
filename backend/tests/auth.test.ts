import request from 'supertest';
import app from '../src/index';

describe('Auth API', () => {
    describe('POST /api/auth/register', () => {
        it('should register a new user and return a token', async () => {
            const res = await request(app)
                .post('/api/auth/register')
                .send({
                    username: 'testuser',
                    password: 'testpass123',
                });
            expect(res.statusCode).toBe(201);
            expect(res.body).toHaveProperty('token');
        });
    });
});
