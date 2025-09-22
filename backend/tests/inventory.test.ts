import request from 'supertest';
import app from '../src/index';

describe('Inventory API', () => {
    let token: string;
    let sweetId: number;
    beforeAll(async () => {
        await request(app)
            .post('/api/auth/register')
            .send({ username: 'inventoryadmin', password: 'inventorypass' });
        const res = await request(app)
            .post('/api/auth/login')
            .send({ username: 'inventoryadmin', password: 'inventorypass' });
        token = res.body.token;
        // Add a sweet to work with
        const addRes = await request(app)
            .post('/api/sweets')
            .set('Authorization', `Bearer ${token}`)
            .send({ name: 'Rasgulla', category: 'Indian', price: 20, quantity: 10 });
        sweetId = addRes.body.id;
    });

    it('should purchase a sweet and decrease quantity', async () => {
        const res = await request(app)
            .post(`/api/sweets/${sweetId}/purchase`)
            .set('Authorization', `Bearer ${token}`)
            .send({ quantity: 2 });
        expect(res.statusCode).toBe(200);
        expect(res.body.quantity).toBe(8);
    });

    it('should restock a sweet and increase quantity (admin only)', async () => {
        const res = await request(app)
            .post(`/api/sweets/${sweetId}/restock`)
            .set('Authorization', `Bearer ${token}`)
            .send({ quantity: 5 });
        expect(res.statusCode).toBe(200);
        expect(res.body.quantity).toBe(13);
    });

    it('should not purchase more than available', async () => {
        const res = await request(app)
            .post(`/api/sweets/${sweetId}/purchase`)
            .set('Authorization', `Bearer ${token}`)
            .send({ quantity: 100 });
        expect(res.statusCode).toBe(400);
    });
});
