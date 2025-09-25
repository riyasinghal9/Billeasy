import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { createBook, listBooks, getBookById, searchBooks } from '../controllers/bookController.js';
import { createReview } from '../controllers/reviewController.js';

const router = Router();

// Core features
router.post('/', requireAuth, createBook);
router.get('/', listBooks);
router.get('/:id', getBookById);

// Reviews on a book
router.post('/:id/reviews', requireAuth, createReview);

// Additional feature
router.get('/search/q', (req, res) => res.redirect(`/search?q=${encodeURIComponent(req.query.q || '')}`));

export default router;
