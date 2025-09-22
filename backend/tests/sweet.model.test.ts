import { SweetModel } from '../src/models/sweet.model';
import pool from '../src/models/db';

describe('Sweet Model', () => {
    beforeAll(async () => {
        // Clear the sweets table before tests
        await pool.query('DELETE FROM sweets');
    });

    afterAll(async () => {
        await pool.end();
    });

    afterEach(async () => {
        // Clean up after each test
        await pool.query('DELETE FROM sweets');
    });

    describe('create', () => {
        it('should create a new sweet', async () => {
            const sweet = await SweetModel.create({
                name: 'Test Sweet',
                category: 'Test Category',
                price: 10.99,
                quantity: 100
            });

            expect(sweet).toHaveProperty('id');
            expect(sweet.name).toBe('Test Sweet');
            expect(sweet.category).toBe('Test Category');
            expect(sweet.price).toBe(10.99);
            expect(sweet.quantity).toBe(100);
        });
    });

    describe('findAll', () => {
        it('should return all sweets', async () => {
            await SweetModel.create({
                name: 'Sweet 1',
                category: 'Category 1',
                price: 10.99,
                quantity: 100
            });

            await SweetModel.create({
                name: 'Sweet 2',
                category: 'Category 2',
                price: 12.99,
                quantity: 50
            });

            const sweets = await SweetModel.findAll();
            expect(sweets).toHaveLength(2);
            expect(sweets[0]).toHaveProperty('name', 'Sweet 1');
            expect(sweets[1]).toHaveProperty('name', 'Sweet 2');
        });
    });

    describe('findById', () => {
        it('should return sweet by id', async () => {
            const created = await SweetModel.create({
                name: 'Test Sweet',
                category: 'Test Category',
                price: 10.99,
                quantity: 100
            });

            const sweet = await SweetModel.findById(created.id);
            expect(sweet).toHaveProperty('id', created.id);
            expect(sweet).toHaveProperty('name', 'Test Sweet');
        });

        it('should return null for non-existent id', async () => {
            const sweet = await SweetModel.findById(999);
            expect(sweet).toBeNull();
        });
    });

    describe('update', () => {
        it('should update sweet details', async () => {
            const created = await SweetModel.create({
                name: 'Test Sweet',
                category: 'Test Category',
                price: 10.99,
                quantity: 100
            });

            const updated = await SweetModel.update(created.id, {
                price: 15.99,
                quantity: 150
            });

            expect(updated).toHaveProperty('price', 15.99);
            expect(updated).toHaveProperty('quantity', 150);
            expect(updated).toHaveProperty('name', 'Test Sweet');
        });
    });

    describe('delete', () => {
        it('should delete a sweet', async () => {
            const created = await SweetModel.create({
                name: 'Test Sweet',
                category: 'Test Category',
                price: 10.99,
                quantity: 100
            });

            const deleted = await SweetModel.delete(created.id);
            expect(deleted).toBe(true);

            const sweet = await SweetModel.findById(created.id);
            expect(sweet).toBeNull();
        });
    });

    describe('purchase', () => {
        it('should decrease quantity when purchasing', async () => {
            const created = await SweetModel.create({
                name: 'Test Sweet',
                category: 'Test Category',
                price: 10.99,
                quantity: 100
            });

            const updated = await SweetModel.purchase(created.id, 10);
            expect(updated).toHaveProperty('quantity', 90);
        });

        it('should return null when trying to purchase more than available', async () => {
            const created = await SweetModel.create({
                name: 'Test Sweet',
                category: 'Test Category',
                price: 10.99,
                quantity: 100
            });

            const updated = await SweetModel.purchase(created.id, 150);
            expect(updated).toBeNull();
        });
    });

    describe('restock', () => {
        it('should increase quantity when restocking', async () => {
            const created = await SweetModel.create({
                name: 'Test Sweet',
                category: 'Test Category',
                price: 10.99,
                quantity: 100
            });

            const updated = await SweetModel.restock(created.id, 50);
            expect(updated).toHaveProperty('quantity', 150);
        });
    });
});