import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { createReview, updateReview, deleteReview } from '../controllers/reviewController.js';

const router = Router();

router.post('/:id', requireAuth, (req, res) => res.status(405).json({ error: 'Use POST /books/:id/reviews' }));

router.put('/:id', requireAuth, updateReview);
router.delete('/:id', requireAuth, deleteReview);

export default router;
