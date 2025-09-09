# MyGram Starter (API + Web)

Minimal Instagram-like feed + 1:1 chat MVP.

## Prereqs
- Node 18+
- PostgreSQL 14+ (or Neon/Render Postgres)

## Setup

### 1) API
```bash
cd api
cp .env.example .env
# edit .env with your DATABASE_URL and JWT_ACCESS_SECRET

npm install
npx prisma generate
npx prisma migrate dev --name init
npm run dev
# API at http://localhost:4000
```

Create test users:
```bash
# register two users
curl -X POST http://localhost:4000/auth/register -H "Content-Type: application/json" -d '{"email":"a@a.com","username":"alpha","password":"pass"}'
curl -X POST http://localhost:4000/auth/register -H "Content-Type: application/json" -d '{"email":"b@b.com","username":"bravo","password":"pass"}'
```

Login to get token:
```bash
curl -X POST http://localhost:4000/auth/login -H "Content-Type: application/json" -d '{"emailOrUsername":"alpha","password":"pass"}'
```

Create a post (replace TOKEN):
```bash
curl -X POST http://localhost:4000/posts -H "Authorization: Bearer TOKEN" -H "Content-Type: application/json" -d '{"imageUrl":"https://picsum.photos/seed/1/600/400","caption":"Hello"}'
```

### 2) Web
```bash
cd ../web
npm install
npm run dev
# visit http://localhost:3000
```

### Messaging
- Open `/messages`, set "Recipient userId" to the other user's `id` from DB, send messages.
- Both users must be logged in (each browser window/tab) to see real-time updates.

## Notes
- Image uploads are mocked by passing an `imageUrl`. Wire up Cloudinary/S3 later.
- This starter uses a global feed; switch to follow-based feed next.
- Add rate limiting & email verification before production.
