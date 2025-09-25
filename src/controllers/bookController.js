import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { getPagination } from '../utils/pagination.js';

const prisma = new PrismaClient();

const bookCreateSchema = z.object({
	title: z.string().min(1),
	author: z.string().min(1),
	genre: z.string().optional(),
	description: z.string().optional()
});

export async function createBook(req, res) {
	const parse = bookCreateSchema.safeParse(req.body);
	if (!parse.success) {
		return res.status(400).json({ error: 'Invalid input', details: parse.error.flatten() });
	}
	try {
		const book = await prisma.book.create({ data: parse.data });
		return res.status(201).json(book);
	} catch (e) {
		return res.status(500).json({ error: 'Server error' });
	}
}

export async function listBooks(req, res) {
	const { author, genre } = req.query;
	const { limit, skip, page } = getPagination(req.query);
	const where = {
		author: author ? { contains: String(author) } : undefined,
		genre: genre ? { equals: String(genre) } : undefined
	};

	try {
		const [items, total] = await Promise.all([
			prisma.book.findMany({ where, skip, take: limit, orderBy: { id: 'desc' } }),
			prisma.book.count({ where })
		]);
		return res.json({ page, limit, total, items });
	} catch (e) {
		return res.status(500).json({ error: 'Server error' });
	}
}

export async function getBookById(req, res) {
	const id = Number(req.params.id);
	if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid id' });
	const { limit, skip, page } = getPagination(req.query);
	try {
		const book = await prisma.book.findUnique({ where: { id } });
		if (!book) return res.status(404).json({ error: 'Book not found' });
		const [avg, reviews, count] = await Promise.all([
			prisma.review.aggregate({ _avg: { rating: true }, where: { bookId: id } }),
			prisma.review.findMany({ where: { bookId: id }, skip, take: limit, orderBy: { createdAt: 'desc' }, include: { user: { select: { id: true, name: true } } } }),
			prisma.review.count({ where: { bookId: id } })
		]);
		return res.json({
			...book,
			averageRating: avg._avg.rating || 0,
			reviews: { page, limit, total: count, items: reviews }
		});
	} catch (e) {
		return res.status(500).json({ error: 'Server error' });
	}
}

export async function searchBooks(req, res) {
	const q = String(req.query.q || '').trim();
	if (!q) return res.json({ page: 1, limit: 10, total: 0, items: [] });
	const { limit, skip, page } = getPagination(req.query);
	try {
		const where = {
			OR: [
				{ title: { contains: q } },
				{ author: { contains: q } }
			]
		};
		const [items, total] = await Promise.all([
			prisma.book.findMany({ where, skip, take: limit }),
			prisma.book.count({ where })
		]);
		return res.json({ page, limit, total, items });
	} catch (e) {
		return res.status(500).json({ error: 'Server error' });
	}
}

