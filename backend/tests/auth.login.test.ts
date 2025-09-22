import request from 'supertest';
import app from '../src/index';

describe('Auth API', () => {
    describe('POST /api/auth/login', () => {
        it('should login an existing user and return a token', async () => {
            // First, register a user
            await request(app)
                .post('/api/auth/register')
                .send({
                    username: 'loginuser',
                    password: 'loginpass123',
                });
            // Then, attempt to login
            const res = await request(app)
                .post('/api/auth/login')
                .send({
                    username: 'loginuser',
                    password: 'loginpass123',
                });
            expect(res.statusCode).toBe(200);
            expect(res.body).toHaveProperty('token');
        });
        it('should fail with wrong password', async () => {
            const res = await request(app)
                .post('/api/auth/login')
                .send({
                    username: 'loginuser',
                    password: 'wrongpass',
                });
            expect(res.statusCode).toBe(401);
        });
    });
});
