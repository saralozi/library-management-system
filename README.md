# Folio — Library Management System

A full-stack personal library management platform built with React, TypeScript, Express, PostgreSQL, and Prisma.

Folio lets users manage personal book collections, track reading progress, receive recommendations, and ask natural-language questions about their library. Administrators can manage users and books across the platform and explore analytics through a dedicated insights dashboard.

---

## Features

### User features

- Register and sign in securely
- Add, edit, and delete owned books
- Track books as Want to Read, Reading, Completed, or Abandoned
- Search by title or author
- Filter by genre and reading status
- Sort by title, author, rating, price, page count, or creation date
- Set a yearly reading goal
- View personalized recommendations
- Change password securely
- Ask AI questions about personal library data

### Administrator features

- View platform-wide dashboard statistics
- Manage all users
- View each user's books
- Update or delete any book
- Delete users and their associated books
- View reading insights and platform analytics
- Compare users' libraries
- Identify inactive users and incomplete book records
- Ask administrative AI questions across platform data

### AI features

- Natural-language book and user queries
- Gemini-powered tool selection
- Rule-based fallback when Gemini is unavailable
- User-aware and role-aware answers
- Popular-book analysis
- Owner and genre statistics
- Library comparisons
- Personalized recommendations
- Reading-habit summaries

Example questions:

```text
How many completed books do I have?
Show my five highest-rated books.
Who owns the most books?
Which book is the most popular?
Compare Sara's library with Anna's library.
Summarize this user's reading habits.
```

---

## Technology Stack

### Frontend

- React 19
- TypeScript
- Vite
- React Router
- Axios
- React Hot Toast
- Lucide React
- CSS

### Backend

- Node.js
- Express 5
- TypeScript
- Prisma ORM
- PostgreSQL
- JSON Web Tokens
- bcryptjs
- Zod
- Google Gemini API
- Helmet
- Morgan
- CORS

### Testing and tooling

- Vitest
- Prisma migrations
- Docker Compose
- ESLint
- TypeScript compiler

---

## Project Structure

```text
library-management-system/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── css/
│   │   ├── routes/
│   │   ├── types/
│   │   ├── utils/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── vite.config.ts
│
├── server/
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   ├── src/
│   │   ├── ai/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── errors/
│   │   ├── generated/
│   │   ├── lib/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── tests/
│   │   │   ├── integration/
│   │   │   └── unit/
│   │   ├── types/
│   │   ├── utils/
│   │   ├── validators/
│   │   ├── app.ts
│   │   └── server.ts
│   ├── .env.example
│   ├── .env.test
│   ├── package.json
│   ├── prisma.config.ts
│   └── vitest.config.ts
│
├── docker-compose.dev.yml
└── README.md
```

---

## Data Model

### User

- Name
- Email
- Hashed password
- Role
- Reading goal
- Creation and update timestamps

### Book

- Title
- Author
- Genre
- Reading status
- Price
- Page count
- Rating
- Owner
- Creation and update timestamps

```text
User 1 ──────── * Book
```

Each user can own multiple books. Each book belongs to exactly one user.

---

## Getting Started

### Prerequisites

- Node.js 20 or newer
- npm
- PostgreSQL
- Git

Docker is optional but recommended for local database setup.

### Clone the repository

```bash
git clone https://github.com/saralozi/library-management-system.git
cd library-management-system
```

### Install dependencies

Frontend:

```bash
cd client
npm install
```

Backend:

```bash
cd ../server
npm install
```

---

## Environment Variables

Create the backend environment file:

```bash
cd server
copy .env.example .env
```

macOS or Linux:

```bash
cp .env.example .env
```

Configure:

```env
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173

DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/ritech_library?schema=public

JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d

GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.5-flash-lite
```

| Variable | Description |
|---|---|
| `NODE_ENV` | Application environment |
| `PORT` | Express server port |
| `CLIENT_URL` | Allowed frontend origin |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret used to sign access tokens |
| `JWT_EXPIRES_IN` | Token lifetime |
| `GEMINI_API_KEY` | Google Gemini API key |
| `GEMINI_MODEL` | Gemini model used by the AI assistant |

Never commit a real `.env` file or private API key.

---

## Database Setup

Create the database:

```sql
CREATE DATABASE ritech_library;
```

Apply migrations:

```bash
cd server
npx prisma migrate deploy
```

For local development:

```bash
npx prisma migrate dev
```

Generate the Prisma client:

```bash
npx prisma generate
```

Open Prisma Studio:

```bash
npx prisma studio
```

---

## Running the Application

Start the backend:

```bash
cd server
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

Start the frontend in another terminal:

```bash
cd client
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

---

## Docker Development Database

Start services:

```bash
docker compose -f docker-compose.dev.yml up -d
```

Stop services:

```bash
docker compose -f docker-compose.dev.yml down
```

View status:

```bash
docker compose -f docker-compose.dev.yml ps
```

---

## Available Scripts

### Frontend

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and build the frontend |
| `npm run lint` | Run ESLint |
| `npm run preview` | Preview the production build |

### Backend

| Command | Purpose |
|---|---|
| `npm run dev` | Start Express with file watching |
| `npm run build` | Compile TypeScript |
| `npm start` | Start the compiled server |
| `npm run typecheck` | Run TypeScript checks |
| `npm test` | Run all tests |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run test:unit` | Run unit tests |
| `npm run test:integration` | Run integration tests |

---

## Testing

### Unit tests

Unit tests isolate services, validators, utilities, AI handlers, and business logic by mocking Prisma and external AI providers.

```bash
cd server
npm run test:unit
```

### Integration tests

Integration tests use a dedicated PostgreSQL test database and verify authentication, permissions, book queries, administration, and AI workflows.

Example test environment:

```env
NODE_ENV=test
PORT=5001
CLIENT_URL=http://localhost:5173

DATABASE_URL=postgresql://postgres:postgres@localhost:5432/library_management_test?schema=public
```

Apply migrations to the test database before running integration tests:

```powershell
$env:DATABASE_URL="postgresql://postgres:postgres@localhost:5432/library_management_test?schema=public"
npx prisma migrate deploy
npx prisma generate
npm run test:integration
```

Run all tests:

```bash
npm test
```

---

## API Areas

### Authentication

- Register
- Log in
- Fetch current user
- Change password

### Books

- Create a book
- List owned books
- Fetch one owned book
- Update an owned book
- Delete an owned book

### Administration

- View platform statistics
- View all users
- View one user and their books
- View all books with owner information
- Update any book
- Delete any book
- Delete a user

### AI and insights

- Process natural-language queries
- Execute role-aware library tools
- Generate recommendations
- Generate platform insights
- Generate selected-user insights

---

## Authorization

Regular users can access and manage only their own books.

Administrators can:

- View all users and books
- Update or delete any book
- Delete other users
- Run platform-wide AI queries
- Access library insights and comparisons

Authorization and ownership checks are enforced on the backend.

---

## Security

- Password hashing with bcrypt
- JWT authentication
- Role-based authorization
- Book ownership checks
- Zod validation
- Centralized application errors
- Helmet security headers
- CORS restrictions
- Environment-based secrets
- Separate test database
- Password hashes excluded from API responses

---

## AI Workflow

```text
User question
    ↓
Gemini tool decision
    ↓
Decision validation
    ↓
Role-aware tool execution
    ↓
Formatted response
```

When Gemini is unavailable or returns an invalid decision, Folio uses a rule-based fallback. The AI does not receive unrestricted database access. It selects from validated application tools, and those tools enforce user ownership and administrator permissions.

---

## Recommendation Engine

Recommendations consider:

- Previously read genres
- Preferred authors
- Completed books
- Highly rated related books
- Books owned by other users
- Normalized title and author matching

Books already owned by the current user are excluded.

---

## Admin Insights

The dashboard includes:

- Genre and author trends
- Reading-status distribution
- Active-user rankings
- Momentum scores
- Platform averages
- User-to-platform comparisons
- Users with no books
- Inactive users
- Books without ratings
- Books without page counts
- Natural-language reading summaries

---

## Screenshots

Store screenshots in:

```text
docs/screenshots/
```

Recommended screenshots:

- Login page
- User dashboard
- My Library
- Book details
- AI assistant
- Profile and reading goal
- Admin dashboard
- Admin user details
- Library insights

Example:

```md
![Admin dashboard](docs/screenshots/admin-dashboard.png)
```

---

## Production Build

Frontend:

```bash
cd client
npm run build
```

Backend:

```bash
cd ../server
npm run build
npm start
```

Build output:

```text
client/dist/
server/dist/
```

---

## Future Improvements

- React Testing Library component tests
- Playwright end-to-end tests
- Refresh-token authentication
- Email verification
- Password reset
- Book-cover integration
- Pagination
- GitHub Actions CI
- Production Docker images
- Cloud deployment
- Improved recommendation ranking
- AI response streaming
- CSV or PDF export

---

## Requirements Covered

- User registration and login
- Book creation, editing, and deletion
- One-to-many user/book relationship
- Personal library ownership
- Administrator management
- AI query agent
- Unit tests
- Integration tests
- Docker Compose support
- Recommendation engine
- AI summaries and insights

---

## Author

**Sara Lozi**

GitHub: [@saralozi](https://github.com/saralozi)

---

## License

This project is currently provided for educational and portfolio purposes.

Add a `LICENSE` file before distributing the project under a specific open-source license.
