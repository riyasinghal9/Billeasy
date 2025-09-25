import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import bookRoutes from './routes/books.js';
import reviewRoutes from './routes/reviews.js';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
	res.json({ status: 'ok' });
});

app.use('/signup', authRoutes);
app.use('/login', authRoutes);
// Additional feature: global search endpoint
import { searchBooks } from './controllers/bookController.js';
app.get('/search', searchBooks);
app.use('/books', bookRoutes);
app.use('/reviews', reviewRoutes);

// Not found handler
app.use((req, res) => {
	res.status(404).json({ error: 'Not Found' });
});

export default app;
