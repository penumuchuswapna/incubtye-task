import request from 'supertest';
import app from '../src/index';

describe('Auth Middleware', () => {
    let token: string;
    beforeAll(async () => {
        // Register and login to get a token
        await request(app)
            .post('/api/auth/register')
            .send({ username: 'jwtuser', password: 'jwtpass' });
        const res = await request(app)
            .post('/api/auth/login')
            .send({ username: 'jwtuser', password: 'jwtpass' });
        token = res.body.token;
    });

    it('should reject access to protected route without token', async () => {
        const res = await request(app)
            .get('/api/sweets');
        expect(res.statusCode).toBe(401);
    });

    it('should allow access to protected route with valid token', async () => {
        const res = await request(app)
            .get('/api/sweets')
            .set('Authorization', `Bearer ${token}`);
        // 404 is expected for now since the route isn't implemented, but should not be 401
        expect(res.statusCode).not.toBe(401);
    });
});
