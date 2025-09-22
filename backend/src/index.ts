import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';

dotenv.config();

import authRouter from './routes/auth';
import sweetsRouter from './routes/sweets';
import docsRouter from './routes/docs';

const app = express();
app.use(express.json());
app.use(cors({
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept']
}));

app.use('/api/auth', authRouter);
app.use('/api/sweets', sweetsRouter);
app.use('/api-docs', docsRouter);

app.get('/', (req, res) => {
    res.send('Sweet Shop Management System API');
});


const PORT = process.env.PORT || 4000;
if (process.env.NODE_ENV !== 'test') {
    app.listen(PORT, () => {
        console.log(`Backend server running on port ${PORT}`);
        console.log(`API available at http://localhost:${PORT}`);
        console.log(`API docs available at http://localhost:${PORT}/api-docs`);
    });
}

export default app;
