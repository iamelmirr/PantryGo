# PantryGo — Quick meals, zero waste.

Smart Pantry Management & AI Recipe Generator MVP

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL
- pnpm (recommended) or npm

### Setup
1. Clone and install dependencies:
```bash
cd PantryGo
pnpm install
```

2. Setup database:
```bash
cd backend
cp .env.example .env
# Edit .env with your database credentials
pnpm db:migrate
pnpm db:seed
```

3. Start development:
```bash
# Terminal 1 - Backend
cd backend && pnpm dev

# Terminal 2 - Frontend  
cd frontend && pnpm dev
```

## 🏗️ Architecture

### Backend (`/backend`)
- **Express.js** REST API
- **PostgreSQL** with **Prisma ORM**
- **JWT Authentication**
- **OpenAI Integration** for recipe generation
- **Open Food Facts API** for barcode lookup

### Frontend (`/frontend`) 
- **React 18** with **TypeScript**
- **Vite** for fast development
- **Tailwind CSS** for styling
- **React Router** for navigation
- **PWA** features for mobile experience

### Shared (`/shared`)
- Common TypeScript types
- API response interfaces
- Utility functions

## 📱 Features

- ✅ User Authentication & Onboarding
- ✅ Smart Pantry Management (CRUD)
- ✅ AI Recipe Generation based on ingredients
- ✅ Shopping List creation from recipes
- ✅ Barcode scanning (mobile only)
- ✅ Mobile-first responsive design
- ✅ Offline PWA capabilities

## 🔧 Development

### API Endpoints
```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout

GET    /api/pantry
POST   /api/pantry
PUT    /api/pantry/:id
DELETE /api/pantry/:id

POST   /api/recipes/generate
GET    /api/recipes
GET    /api/recipes/:id

GET    /api/shopping-lists
POST   /api/shopping-lists
PUT    /api/shopping-lists/:id

GET    /api/user/preferences
PUT    /api/user/preferences

GET    /api/barcode/:code
```

### Key Dependencies
- Backend: `express` `prisma` `jsonwebtoken` `bcrypt` `openai`
- Frontend: `react` `typescript` `vite` `tailwindcss` `react-router-dom`

## 🚦 Testing

```bash
# Backend tests
cd backend && pnpm test

# Frontend tests  
cd frontend && pnpm test

# E2E tests
pnpm test:e2e
```

## 📦 Deployment

```bash
# Build for production
pnpm build

# Deploy to Vercel/Netlify
pnpm deploy
```

## 🎯 MVP Acceptance Criteria

- ✅ TTFX (time-to-first-recipe): ≤ 90 seconds
- ✅ AI recipe generation success: ≥ 95%
- ✅ Shopping list creation time: ≤ 60 seconds
- ✅ Mobile-first responsive design
- ✅ Offline PWA functionality

## 📄 License

MIT License - see LICENSE file for details