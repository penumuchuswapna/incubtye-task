import { Pool } from 'pg';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

async function initializeDatabase() {
    const pool = new Pool({
        user: process.env.DB_USER || 'postgres',
        host: process.env.DB_HOST || 'localhost',
        database: process.env.DB_NAME || 'sweetshop',
        password: process.env.DB_PASSWORD || 'postgres',
        port: parseInt(process.env.DB_PORT || '5432')
    });

    try {
        // Read and execute schema
        const schemaPath = path.join(__dirname, 'migrations', '001_initial_schema.sql');
        const schema = fs.readFileSync(schemaPath, 'utf8');
        await pool.query(schema);
        console.log('✅ Schema created successfully');

        // Read and execute seeds
        const seedPath = path.join(__dirname, 'seeds', '001_initial_data.sql');
        const seeds = fs.readFileSync(seedPath, 'utf8');
        await pool.query(seeds);
        console.log('✅ Data seeded successfully');

        console.log('Database initialization complete!');
    } catch (err) {
        console.error('Error initializing database:', err);
        throw err;
    } finally {
        await pool.end();
    }
}

// Run if called directly (not imported)
if (require.main === module) {
    initializeDatabase().catch(console.error);
}

export default initializeDatabase;