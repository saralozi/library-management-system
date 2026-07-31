# Folio — Library Management System

A full-stack personal library management platform built with React, TypeScript, Express, PostgreSQL and Prisma.

Folio lets users manage personal book collections, track reading progress, receive recommendations and ask natural-language questions about their library. Administrators can manage users and books across the platform and explore analytics through a dedicated insights dashboard.

---

## Features

### User features

- Register and sign in securely
- Add, edit and delete owned books
- Track books as Want to Read, Reading, Completed
- Search, filter and sort
- Set a reading goal
- View personalized recommendations
- Ask AI questions about personal library data

### Administrator features

- View platform-wide dashboard statistics
- Manage all users
- View each user's books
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

## Testing

### Unit tests

Unit tests isolate services, validators, utilities, AI handlers, and business logic by mocking Prisma and external AI providers.

### Integration tests

Integration tests use a dedicated PostgreSQL test database and verify authentication, permissions, book queries, administration, and AI workflows.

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

## Author

**Sara Lozi**

GitHub: [@saralozi](https://github.com/saralozi)

---

## License

This project is currently provided for educational and portfolio purposes.

Add a `LICENSE` file before distributing the project under a specific open-source license.
