
import { Router } from 'express';
import { authenticateJWT } from '../middleware/auth';
import { SweetModel, Sweet } from '../models/sweet.model';

const router = Router();

// Add a new sweet
router.post('/', authenticateJWT, async (req, res) => {
    try {
        const { name, category, price, quantity } = req.body;
        if (!name || !category || price == null || quantity == null) {
            return res.status(400).json({ message: 'All fields are required.' });
        }
        const sweet = await SweetModel.create({ name, category, price, quantity });
        res.status(201).json(sweet);
    } catch (err) {
        res.status(500).json({ message: 'Failed to create sweet' });
    }
});

// List all sweets (temporarily without auth for testing)
router.get('/', async (req, res) => {
    try {
        const sweets = await SweetModel.findAll();
        res.status(200).json(sweets);
    } catch (err) {
        res.status(500).json({ message: 'Failed to fetch sweets' });
    }
});

// Search sweets by name, category, or price range
router.get('/search', authenticateJWT, async (req, res) => {
    try {
        const sweets = await SweetModel.findAll();
        const { name, category, minPrice, maxPrice } = req.query;
        let result = sweets;

        if (name) {
            result = result.filter((s: Sweet) =>
                s.name.toLowerCase().includes((name as string).toLowerCase())
            );
        }
        if (category) {
            result = result.filter((s: Sweet) =>
                s.category.toLowerCase() === (category as string).toLowerCase()
            );
        }
        if (minPrice) {
            result = result.filter((s: Sweet) =>
                s.price >= Number(minPrice)
            );
        }
        if (maxPrice) {
            result = result.filter((s: Sweet) =>
                s.price <= Number(maxPrice)
            );
        }
        res.status(200).json(result);
    } catch (err) {
        res.status(500).json({ message: 'Failed to search sweets' });
    }
});

// Update a sweet
router.put('/:id', authenticateJWT, async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { name, category, price, quantity } = req.body;
        const updatedSweet = await SweetModel.update(id, { name, category, price, quantity });

        if (!updatedSweet) {
            return res.status(404).json({ message: 'Sweet not found.' });
        }
        res.status(200).json(updatedSweet);
    } catch (err) {
        res.status(500).json({ message: 'Failed to update sweet' });
    }
});

// Delete a sweet (admin only)
router.delete('/:id', authenticateJWT, async (req, res) => {
    try {
        const id = Number(req.params.id);
        const deleted = await SweetModel.delete(id);

        if (!deleted) {
            return res.status(404).json({ message: 'Sweet not found.' });
        }
        res.status(204).send();
    } catch (err) {
        res.status(500).json({ message: 'Failed to delete sweet' });
    }
});


// Purchase a sweet (decrease quantity)
router.post('/:id/purchase', authenticateJWT, async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { quantity } = req.body;

        if (typeof quantity !== 'number' || quantity <= 0) {
            return res.status(400).json({ message: 'Invalid quantity.' });
        }

        const updatedSweet = await SweetModel.purchase(id, quantity);
        if (!updatedSweet) {
            return res.status(400).json({ message: 'Not enough stock or sweet not found.' });
        }

        res.status(200).json(updatedSweet);
    } catch (err) {
        res.status(500).json({ message: 'Failed to purchase sweet' });
    }
});

// Restock a sweet (admin only)
router.post('/:id/restock', authenticateJWT, async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { quantity } = req.body;

        if (typeof quantity !== 'number' || quantity <= 0) {
            return res.status(400).json({ message: 'Invalid quantity.' });
        }

        const updatedSweet = await SweetModel.restock(id, quantity);
        if (!updatedSweet) {
            return res.status(404).json({ message: 'Sweet not found.' });
        }

        res.status(200).json(updatedSweet);
    } catch (err) {
        res.status(500).json({ message: 'Failed to restock sweet' });
    }
});

export default router;
