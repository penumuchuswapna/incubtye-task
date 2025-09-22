import request from 'supertest';
import app from '../src/index';

describe('Sweets API', () => {
    let token: string;
    beforeAll(async () => {
        await request(app)
            .post('/api/auth/register')
            .send({ username: 'sweetadmin', password: 'sweetpass' });
        const res = await request(app)
            .post('/api/auth/login')
            .send({ username: 'sweetadmin', password: 'sweetpass' });
        token = res.body.token;
    });

    it('should add a new sweet', async () => {
        const res = await request(app)
            .post('/api/sweets')
            .set('Authorization', `Bearer ${token}`)
            .send({
                name: 'Ladoo',
                category: 'Indian',
                price: 10,
                quantity: 100
            });
        expect(res.statusCode).toBe(201);
        expect(res.body).toHaveProperty('id');
    });

    it('should list all sweets', async () => {
        const res = await request(app)
            .get('/api/sweets')
            .set('Authorization', `Bearer ${token}`);
        expect(res.statusCode).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
    });

    it('should search sweets by name', async () => {
        const res = await request(app)
            .get('/api/sweets/search?name=Ladoo')
            .set('Authorization', `Bearer ${token}`);
        expect(res.statusCode).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
    });

    it('should update a sweet', async () => {
        // Add a sweet first
        const addRes = await request(app)
            .post('/api/sweets')
            .set('Authorization', `Bearer ${token}`)
            .send({
                name: 'Barfi',
                category: 'Indian',
                price: 15,
                quantity: 50
            });
        const sweetId = addRes.body.id;
        const res = await request(app)
            .put(`/api/sweets/${sweetId}`)
            .set('Authorization', `Bearer ${token}`)
            .send({ price: 20 });
        expect(res.statusCode).toBe(200);
        expect(res.body.price).toBe(20);
    });

    it('should delete a sweet (admin only)', async () => {
        // Add a sweet first
        const addRes = await request(app)
            .post('/api/sweets')
            .set('Authorization', `Bearer ${token}`)
            .send({
                name: 'Jalebi',
                category: 'Indian',
                price: 12,
                quantity: 30
            });
        const sweetId = addRes.body.id;
        const res = await request(app)
            .delete(`/api/sweets/${sweetId}`)
            .set('Authorization', `Bearer ${token}`);
        expect(res.statusCode).toBe(204);
    });
});
