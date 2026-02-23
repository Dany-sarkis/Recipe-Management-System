# Recipe Management System

A full-stack recipe management application built with React and NestJS, featuring multi-user support, recipe sharing, collections, and more.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + TypeScript |
| UI | Tailwind CSS + shadcn/ui patterns |
| State | TanStack Query v5 + Zustand |
| Forms | React Hook Form + Zod |
| Backend | NestJS 10 + TypeScript |
| ORM | Prisma |
| Database | PostgreSQL |
| Auth | JWT (access + refresh tokens) |
| Monorepo | Turborepo + pnpm |

## Features

### Core
- **Recipe Management** - Create, edit, delete recipes with ingredients, step-by-step instructions, images, and metadata
- **Status Tagging** - Mark recipes as "favorite," "to try," or "made before"
- **Search & Filter** - Full-text search by name/description, filter by cuisine, difficulty, prep time, and tags
- **Multi-user Auth** - Register, login, JWT-based authentication with token refresh

### Social & Sharing
- **Recipe Sharing** - Share recipes with other users with view/edit permissions
- **Collections** - Organize recipes into named collections (cookbooks)
- **Ratings** - Rate recipes 1-5 stars
- **Comments** - Leave comments on recipes
- **Discover Feed** - Browse public recipes from all users

### UI/UX
- **Dark/Light Mode** - Theme toggle with persistence
- **Responsive Design** - Works on desktop and mobile
- **Servings Scaler** - Adjust servings and auto-recalculate ingredients
- **Loading States** - Skeleton loaders for smooth UX

## Prerequisites

- **Node.js** >= 18
- **pnpm** >= 9 (`npm install -g pnpm`)
- **PostgreSQL** >= 14

## Getting Started

### 1. Clone and Install

```bash
git clone <repo-url>
cd recipe-management-system
pnpm install
```

### 2. Database Setup

Create a PostgreSQL database:

```sql
CREATE DATABASE recipe_management_db;
```

### 3. Environment Variables

Copy the example env file and update with your credentials:

```bash
cp .env.example apps/backend/.env
```

Edit `apps/backend/.env`:

```env
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/recipe_management_db
JWT_ACCESS_SECRET=your-secret-key-here
JWT_REFRESH_SECRET=your-refresh-secret-here
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d
FRONTEND_URL=http://localhost:5173
PORT=3000
```

### 4. Run Migrations and Seed

```bash
cd apps/backend
npx prisma migrate dev
npx ts-node prisma/seed.ts
```

This creates all database tables and seeds demo data:
- **Demo users**: `alice@example.com` / `bob@example.com` (password: `password123`)
- **5 demo recipes** across different cuisines
- **19 tags** (status, dietary, meal type)
- **1 demo collection**

### 5. Start Development Servers

From the project root:

```bash
# Start both frontend and backend
pnpm dev

# Or start individually:
pnpm dev:backend    # NestJS on http://localhost:3000
pnpm dev:frontend   # React on http://localhost:5173
```

### 6. Access the App

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000/api
- **Swagger Docs**: http://localhost:3000/api/docs

## Project Structure

```
recipe-management-system/
├── apps/
│   ├── backend/          # NestJS API server
│   │   ├── prisma/       # Database schema, migrations, seed
│   │   └── src/
│   │       ├── auth/     # JWT authentication
│   │       ├── recipes/  # Recipe CRUD
│   │       ├── tags/     # Tag management
│   │       ├── collections/  # Collections
│   │       ├── sharing/  # Recipe sharing
│   │       ├── comments/ # Comments
│   │       ├── ratings/  # Ratings
│   │       └── upload/   # Image upload
│   └── frontend/         # React SPA
│       └── src/
│           ├── api/      # API client layer
│           ├── hooks/    # TanStack Query hooks
│           ├── stores/   # Zustand stores
│           ├── pages/    # Route pages
│           ├── components/ # Reusable components
│           └── routes/   # Router config
└── packages/
    └── shared/           # Shared types, schemas, constants
```

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/refresh` | Refresh token |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/auth/me` | Current user |

### Recipes
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/recipes` | List user's recipes |
| GET | `/api/recipes/feed` | Public recipe feed |
| GET | `/api/recipes/search` | Search recipes |
| GET | `/api/recipes/:id` | Get recipe |
| POST | `/api/recipes` | Create recipe |
| PATCH | `/api/recipes/:id` | Update recipe |
| DELETE | `/api/recipes/:id` | Delete recipe |

### Tags, Collections, Sharing, Comments, Ratings
See Swagger docs at `/api/docs` for the full API reference.
