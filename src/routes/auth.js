import { Router } from 'express';
import { signup, login } from '../controllers/authController.js';

const router = Router();

// Mounting strategy: app uses /signup and /login base paths
router.post('/', (req, res, next) => {
	if (req.baseUrl === '/signup') return signup(req, res, next);
	if (req.baseUrl === '/login') return login(req, res, next);
	return res.status(404).end();
});

export default router;
