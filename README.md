## Book Review API (Node.js + Express + Prisma + SQLite)

### Tech Stack
- Node.js, Express.js
- Prisma ORM with SQLite (can switch to Postgres/MySQL)
- JWT authentication (HS256)
- Zod for input validation

### Setup
1) Prerequisites: Node 18+
2) Install deps:
```
npm install
```
3) Configure env in `.env` (already created):
```
PORT=3000
JWT_SECRET=supersecret_jwt_key_change_me
DATABASE_URL="file:./dev.db"
```
4) Generate Prisma client and apply schema:
```
npx prisma generate
npx prisma migrate dev --name init
```
5) Start dev server:
```
npm run dev
```

Server runs at `http://localhost:3000`.

### Database Schema
- `User(id, email unique, password hash, name, createdAt, updatedAt)`
- `Book(id, title, author, genre?, description?, createdAt, updatedAt)`
- `Review(id, rating[1-5], comment?, userId -> User, bookId -> Book, unique(userId, bookId), createdAt, updatedAt)`

### Endpoints
- POST `/signup` – register
- POST `/login` – authenticate; returns `{ token }`
- POST `/books` – create book (auth)
- GET `/books` – list books (pagination, filters: `author`, `genre`)
- GET `/books/:id` – book details with average rating and paginated reviews (`page`,`limit`)
- POST `/books/:id/reviews` – add review (auth, one per user per book)
- PUT `/reviews/:id` – update your review (auth)
- DELETE `/reviews/:id` – delete your review (auth)
- GET `/search?q=...` – search title or author (partial, case-insensitive best-effort on SQLite)

### Pagination
- Query params: `page` (default 1), `limit` (default 10, max 100)

### Curl Examples
Signup:
```
curl -X POST http://localhost:3000/signup -H "Content-Type: application/json" -d '{"name":"Riya","email":"riya@example.com","password":"secret123"}'
```
Login:
```
curl -X POST http://localhost:3000/login -H "Content-Type: application/json" -d '{"email":"riya@example.com","password":"secret123"}'
```
Create Book (auth):
```
curl -X POST http://localhost:3000/books -H "Authorization: Bearer <TOKEN>" -H "Content-Type: application/json" -d '{"title":"The Odyssey","author":"Homer","genre":"Epic","description":"An epic"}'
```
List Books:
```
curl http://localhost:3000/books?page=1&limit=10&author=homer
```
Get Book By ID:
```
curl http://localhost:3000/books/1?page=1&limit=10
```
Add Review:
```
curl -X POST http://localhost:3000/books/1/reviews -H "Authorization: Bearer <TOKEN>" -H "Content-Type: application/json" -d '{"rating":5,"comment":"Great"}'
```
Update Review:
```
curl -X PUT http://localhost:3000/reviews/1 -H "Authorization: Bearer <TOKEN>" -H "Content-Type: application/json" -d '{"rating":4}'
```
Delete Review:
```
curl -X DELETE http://localhost:3000/reviews/1 -H "Authorization: Bearer <TOKEN>"
```
Search:
```
curl "http://localhost:3000/search?q=ody"
```

### Design Notes
- Simple, modular structure with routes, controllers, middleware.
- Prisma with SQLite for easy local dev; can swap to another DB by editing `datasource` and `DATABASE_URL`.
- Input validated with Zod; consistent JSON error responses.
- JWT-based stateless auth, `requireAuth` middleware reads `Authorization: Bearer <token>`.

### Repo
Push this folder to your GitHub account:
```
git init
git add .
git commit -m "Initial Book Review API"
git branch -M main
git remote add origin <your_repo_url>
git push -u origin main
```

