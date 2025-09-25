import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { z } from 'zod';

const prisma = new PrismaClient();

const signupSchema = z.object({
	name: z.string().min(1),
	email: z.string().email(),
	password: z.string().min(6)
});

export async function signup(req, res) {
	const parse = signupSchema.safeParse(req.body);
	if (!parse.success) {
		return res.status(400).json({ error: 'Invalid input', details: parse.error.flatten() });
	}
	const { name, email, password } = parse.data;
	try {
		const existing = await prisma.user.findUnique({ where: { email } });
		if (existing) return res.status(409).json({ error: 'Email already registered' });
		const hash = await bcrypt.hash(password, 10);
		const user = await prisma.user.create({ data: { name, email, password: hash } });
		return res.status(201).json({ id: user.id, name: user.name, email: user.email });
	} catch (e) {
		return res.status(500).json({ error: 'Server error' });
	}
}

const loginSchema = z.object({
	email: z.string().email(),
	password: z.string().min(6)
});

export async function login(req, res) {
	const parse = loginSchema.safeParse(req.body);
	if (!parse.success) {
		return res.status(400).json({ error: 'Invalid input', details: parse.error.flatten() });
	}
	const { email, password } = parse.data;
	try {
		const user = await prisma.user.findUnique({ where: { email } });
		if (!user) return res.status(401).json({ error: 'Invalid credentials' });
		const ok = await bcrypt.compare(password, user.password);
		if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
		const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
		return res.json({ token });
	} catch (e) {
		return res.status(500).json({ error: 'Server error' });
	}
}

