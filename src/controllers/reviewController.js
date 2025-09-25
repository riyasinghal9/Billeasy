import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const prisma = new PrismaClient();

const reviewSchema = z.object({
	rating: z.number().int().min(1).max(5),
	comment: z.string().optional()
});

export async function createReview(req, res) {
	const bookId = Number(req.params.id);
	if (!Number.isInteger(bookId)) return res.status(400).json({ error: 'Invalid book id' });
	const parse = reviewSchema.safeParse({
		rating: Number(req.body.rating),
		comment: req.body.comment
	});
	if (!parse.success) {
		return res.status(400).json({ error: 'Invalid input', details: parse.error.flatten() });
	}
	try {
		const exists = await prisma.review.findUnique({ where: { userId_bookId: { userId: req.user.id, bookId } } });
		if (exists) return res.status(409).json({ error: 'You already reviewed this book' });
		const review = await prisma.review.create({ data: { ...parse.data, userId: req.user.id, bookId } });
		return res.status(201).json(review);
	} catch (e) {
		return res.status(500).json({ error: 'Server error' });
	}
}

export async function updateReview(req, res) {
	const reviewId = Number(req.params.id);
	if (!Number.isInteger(reviewId)) return res.status(400).json({ error: 'Invalid review id' });
	const parse = reviewSchema.partial().safeParse({
		rating: req.body.rating !== undefined ? Number(req.body.rating) : undefined,
		comment: req.body.comment
	});
	if (!parse.success) {
		return res.status(400).json({ error: 'Invalid input', details: parse.error.flatten() });
	}
	try {
		const review = await prisma.review.findUnique({ where: { id: reviewId } });
		if (!review) return res.status(404).json({ error: 'Review not found' });
		if (review.userId !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
		const updated = await prisma.review.update({ where: { id: reviewId }, data: parse.data });
		return res.json(updated);
	} catch (e) {
		return res.status(500).json({ error: 'Server error' });
	}
}

export async function deleteReview(req, res) {
	const reviewId = Number(req.params.id);
	if (!Number.isInteger(reviewId)) return res.status(400).json({ error: 'Invalid review id' });
	try {
		const review = await prisma.review.findUnique({ where: { id: reviewId } });
		if (!review) return res.status(404).json({ error: 'Review not found' });
		if (review.userId !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
		await prisma.review.delete({ where: { id: reviewId } });
		return res.status(204).send();
	} catch (e) {
		return res.status(500).json({ error: 'Server error' });
	}
}

