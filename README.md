# AI Resume Builder

Production-ready full-stack AI resume builder with JWT auth, MongoDB persistence, Gemini-based ATS analysis, live preview, and PDF download.

## Folder structure

- `client/` React + Vite + Tailwind UI app
- `server/` Express + MongoDB + JWT + Gemini API

## Environment setup

1. Copy `server/.env.example` to `server/.env`
2. Copy `client/.env.example` to `client/.env`
3. Set real values for:
   - `MONGO_URI`
   - `JWT_SECRET`
   - `GEMINI_API_KEY`

## Run locally (macOS)

```bash
cd client && npm install
cd ../server && npm install
```

Start backend:

```bash
cd server
npm run dev
```

Start frontend:

```bash
cd client
npm run dev
```

Frontend: `http://localhost:5173`  
Backend API: `http://localhost:5001/api`

## Testing

- API smoke tests:
  - `cd server && npm test`
- Frontend integration tests:
  - `cd client && npx playwright install chromium`
  - `cd client && npm run test:e2e`

## Features

- JWT signup/login with bcrypt password hashing
- Protected dashboard and resume routes
- Resume CRUD per authenticated user
- Responsive split-screen builder with live preview
- ATS analysis endpoint powered by Gemini
- Apply AI suggestions to resume summary
- PDF resume download endpoint
