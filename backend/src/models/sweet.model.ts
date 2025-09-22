// In-memory storage for demo purposes
let sweets: Sweet[] = [
    { id: 1, name: 'Gulab Jamun', category: 'Indian', price: 10.99, quantity: 100 },
    { id: 2, name: 'Rasgulla', category: 'Indian', price: 8.99, quantity: 80 },
    { id: 3, name: 'Chocolate Barfi', category: 'Indian', price: 12.99, quantity: 50 },
    { id: 4, name: 'Jalebi', category: 'Indian', price: 7.99, quantity: 75 },
    { id: 5, name: 'Kaju Katli', category: 'Indian', price: 15.99, quantity: 60 },
    { id: 6, name: 'Chocolate Truffle', category: 'Western', price: 18.99, quantity: 40 },
    { id: 7, name: 'Vanilla Fudge', category: 'Western', price: 14.99, quantity: 45 },
    { id: 8, name: 'Tiramisu', category: 'Italian', price: 20.99, quantity: 30 },
    { id: 9, name: 'Baklava', category: 'Middle Eastern', price: 16.99, quantity: 55 },
    { id: 10, name: 'Mochi', category: 'Japanese', price: 13.99, quantity: 70 }
];

let nextId = 11;

export interface Sweet {
    id: number;
    name: string;
    category: string;
    price: number;
    quantity: number;
}

export const SweetModel = {
    async findAll(): Promise<Sweet[]> {
        return [...sweets];
    },

    async findById(id: number): Promise<Sweet | null> {
        return sweets.find(sweet => sweet.id === id) || null;
    },

    async create(sweet: Omit<Sweet, 'id'>): Promise<Sweet> {
        const newSweet: Sweet = {
            id: nextId++,
            name: sweet.name,
            category: sweet.category,
            price: sweet.price,
            quantity: sweet.quantity
        };
        sweets.push(newSweet);
        return newSweet;
    },

    async update(id: number, sweet: Partial<Sweet>): Promise<Sweet | null> {
        const index = sweets.findIndex(s => s.id === id);
        if (index === -1) return null;

        sweets[index] = {
            ...sweets[index],
            ...sweet,
            id: sweets[index].id // Ensure ID doesn't change
        };
        return sweets[index];
    },

    async delete(id: number): Promise<boolean> {
        const index = sweets.findIndex(s => s.id === id);
        if (index === -1) return false;
        
        sweets.splice(index, 1);
        return true;
    },

    async purchase(id: number, quantity: number): Promise<Sweet | null> {
        const sweet = sweets.find(s => s.id === id);
        if (!sweet || sweet.quantity < quantity) return null;

        sweet.quantity -= quantity;
        return sweet;
    },

    async restock(id: number, quantity: number): Promise<Sweet | null> {
        const sweet = sweets.find(s => s.id === id);
        if (!sweet) return null;

        sweet.quantity += quantity;
        return sweet;
    }
};