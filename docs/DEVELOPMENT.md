# Development Guide

This guide explains how to develop and extend the FoodCalc backend.

## Table of Contents

1. [Setup](#setup)
2. [Project Structure](#project-structure)
3. [Adding New Endpoints](#adding-new-endpoints)
4. [Adding Database Models](#adding-database-models)
5. [Working with Prisma](#working-with-prisma)
6. [Authentication](#authentication)
7. [Error Handling](#error-handling)
8. [Testing](#testing)
9. [Best Practices](#best-practices)

---

## Setup

### Initial Setup

1. Clone and install dependencies:
```bash
git clone <repository-url>
cd food-calculator_backend
npm install
```

2. Set up environment:
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. Set up database:
```bash
npm run db:generate
npm run db:push
npm run db:seed
```

4. Start development server:
```bash
npm run dev
```

The server will start on `http://localhost:3000` with hot reload enabled.

---

## Project Structure

```
src/
├── config/              # Configuration and initialization
│   ├── database.ts      # Prisma client singleton
│   ├── env.ts           # Environment variable validation
│   └── logger.ts        # Winston logger configuration
│
├── controllers/         # Request/response handlers
│   └── *.controller.ts  # Handle HTTP requests, delegate to services
│
├── services/            # Business logic layer
│   └── *.service.ts     # Core business logic, database operations
│
├── middleware/          # Express middleware
│   ├── auth.ts          # JWT authentication
│   ├── errorHandler.ts  # Global error handling
│   └── validate.ts      # Request validation
│
├── routes/              # API route definitions
│   ├── *.routes.ts      # Route definitions for each resource
│   └── index.ts         # Route aggregator
│
├── types/               # TypeScript type definitions
│   └── index.ts         # Shared types and interfaces
│
├── utils/               # Utility functions
│   └── auth.ts          # Auth helpers (hashing, JWT)
│
├── database/            # Database utilities
│   └── seed.ts          # Database seeding
│
└── index.ts             # Application entry point
```

### Layer Responsibilities

1. **Controllers**: Handle HTTP, validate input, call services, format responses
2. **Services**: Implement business logic, interact with database
3. **Middleware**: Cross-cutting concerns (auth, logging, errors)
4. **Routes**: Define API endpoints and connect to controllers

---

## Adding New Endpoints

### Step-by-Step Guide

Let's add a new feature: **Meal Plans**

#### 1. Define Database Model

Edit `prisma/schema.prisma`:

```prisma
model MealPlan {
  id        String   @id @default(uuid()) @db.Uuid
  userId    String   @map("user_id") @db.Uuid
  name      String
  startDate DateTime @map("start_date") @db.Date
  endDate   DateTime @map("end_date") @db.Date
  createdAt DateTime @default(now()) @map("created_at")

  user  User            @relation(fields: [userId], references: [id], onDelete: Cascade)
  meals MealPlanEntry[]

  @@map("meal_plans")
}

model MealPlanEntry {
  id         String   @id @default(uuid()) @db.Uuid
  planId     String   @map("plan_id") @db.Uuid
  recipeId   String   @map("recipe_id") @db.Uuid
  date       DateTime @db.Date
  mealType   String   @map("meal_type") // breakfast, lunch, dinner, snack
  servings   Decimal  @db.Decimal(10, 3)

  plan   MealPlan @relation(fields: [planId], references: [id], onDelete: Cascade)
  recipe Recipe   @relation(fields: [recipeId], references: [id])

  @@map("meal_plan_entries")
}
```

Generate Prisma Client:
```bash
npm run db:generate
npm run db:push
```

#### 2. Create Service

Create `src/services/mealplan.service.ts`:

```typescript
import { prisma } from '../config/database';
import { AppError } from '../middleware/errorHandler';

interface CreateMealPlanData {
  name: string;
  startDate: Date;
  endDate: Date;
  meals?: {
    recipeId: string;
    date: Date;
    mealType: string;
    servings: number;
  }[];
}

export class MealPlanService {
  async create(userId: string, data: CreateMealPlanData) {
    const { meals, ...planData } = data;

    const mealPlan = await prisma.mealPlan.create({
      data: {
        ...planData,
        userId,
        meals: meals ? {
          create: meals,
        } : undefined,
      },
      include: {
        meals: {
          include: {
            recipe: true,
          },
        },
      },
    });

    return mealPlan;
  }

  async findAll(userId: string) {
    return prisma.mealPlan.findMany({
      where: { userId },
      include: {
        meals: {
          include: {
            recipe: true,
          },
        },
      },
      orderBy: {
        startDate: 'desc',
      },
    });
  }

  async findById(userId: string, id: string) {
    const plan = await prisma.mealPlan.findFirst({
      where: { id, userId },
      include: {
        meals: {
          include: {
            recipe: true,
          },
        },
      },
    });

    if (!plan) {
      throw new AppError(404, 'Meal plan not found');
    }

    return plan;
  }

  async update(userId: string, id: string, data: Partial<CreateMealPlanData>) {
    await this.findById(userId, id);

    const { meals, ...planData } = data;

    return prisma.mealPlan.update({
      where: { id },
      data: {
        ...planData,
        ...(meals !== undefined ? {
          meals: {
            deleteMany: {},
            create: meals,
          },
        } : {}),
      },
      include: {
        meals: {
          include: {
            recipe: true,
          },
        },
      },
    });
  }

  async delete(userId: string, id: string) {
    await this.findById(userId, id);
    await prisma.mealPlan.delete({ where: { id } });
    return { message: 'Meal plan deleted successfully' };
  }
}

export const mealPlanService = new MealPlanService();
```

#### 3. Create Controller

Create `src/controllers/mealplan.controller.ts`:

```typescript
import { Response, NextFunction } from 'express';
import { body, param } from 'express-validator';
import { mealPlanService } from '../services/mealplan.service';
import { AuthRequest } from '../types';
import { validate } from '../middleware/validate';

export const mealPlanValidation = {
  create: [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('startDate').isISO8601().withMessage('Valid start date required'),
    body('endDate').isISO8601().withMessage('Valid end date required'),
    body('meals').optional().isArray(),
    validate,
  ],
  update: [
    param('id').isUUID().withMessage('Invalid meal plan ID'),
    body('name').optional().trim().notEmpty(),
    body('startDate').optional().isISO8601(),
    body('endDate').optional().isISO8601(),
    validate,
  ],
  delete: [
    param('id').isUUID().withMessage('Invalid meal plan ID'),
    validate,
  ],
  getById: [
    param('id').isUUID().withMessage('Invalid meal plan ID'),
    validate,
  ],
};

export class MealPlanController {
  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new Error('User not authenticated');

      const plan = await mealPlanService.create(req.user.userId, req.body);

      res.status(201).json({
        success: true,
        data: plan,
        message: 'Meal plan created successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  async getAll(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new Error('User not authenticated');

      const plans = await mealPlanService.findAll(req.user.userId);

      res.status(200).json({
        success: true,
        data: plans,
      });
    } catch (error) {
      next(error);
    }
  }

  async getById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new Error('User not authenticated');

      const plan = await mealPlanService.findById(
        req.user.userId,
        req.params.id
      );

      res.status(200).json({
        success: true,
        data: plan,
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new Error('User not authenticated');

      const plan = await mealPlanService.update(
        req.user.userId,
        req.params.id,
        req.body
      );

      res.status(200).json({
        success: true,
        data: plan,
        message: 'Meal plan updated successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new Error('User not authenticated');

      const result = await mealPlanService.delete(
        req.user.userId,
        req.params.id
      );

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const mealPlanController = new MealPlanController();
```

#### 4. Create Routes

Create `src/routes/mealplan.routes.ts`:

```typescript
import { Router } from 'express';
import {
  mealPlanController,
  mealPlanValidation,
} from '../controllers/mealplan.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.post('/', mealPlanValidation.create, (req, res, next) =>
  mealPlanController.create(req, res, next)
);

router.get('/', (req, res, next) =>
  mealPlanController.getAll(req, res, next)
);

router.get('/:id', mealPlanValidation.getById, (req, res, next) =>
  mealPlanController.getById(req, res, next)
);

router.put('/:id', mealPlanValidation.update, (req, res, next) =>
  mealPlanController.update(req, res, next)
);

router.delete('/:id', mealPlanValidation.delete, (req, res, next) =>
  mealPlanController.delete(req, res, next)
);

export default router;
```

#### 5. Register Routes

Edit `src/routes/index.ts`:

```typescript
import mealPlanRoutes from './mealplan.routes';

// ... existing imports

router.use('/meal-plans', mealPlanRoutes);
```

#### 6. Test the Endpoint

```bash
# Create a meal plan
curl -X POST http://localhost:3000/api/v1/meal-plans \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Weekly Meal Plan",
    "startDate": "2024-01-01",
    "endDate": "2024-01-07",
    "meals": [
      {
        "recipeId": "recipe-uuid",
        "date": "2024-01-01",
        "mealType": "dinner",
        "servings": 4
      }
    ]
  }'
```

---

## Adding Database Models

### Workflow

1. **Edit Prisma Schema** (`prisma/schema.prisma`)
2. **Generate Prisma Client**: `npm run db:generate`
3. **Update Database**: `npm run db:push` (dev) or `npm run db:migrate` (prod)
4. **Update Seed** (if needed): Edit `src/database/seed.ts`

### Prisma Schema Best Practices

```prisma
model Example {
  // Use UUID for user-owned resources
  id String @id @default(uuid()) @db.Uuid

  // Use snake_case for database column names
  userId String @map("user_id") @db.Uuid

  // Add timestamps
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  // Define relations
  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  // Use appropriate database table name
  @@map("examples")

  // Add indexes for common queries
  @@index([userId, createdAt])
}
```

---

## Working with Prisma

### Common Operations

```typescript
// Create
const item = await prisma.item.create({
  data: { name: 'Example', userId },
});

// Find many with filters
const items = await prisma.item.findMany({
  where: {
    userId,
    name: { contains: 'search', mode: 'insensitive' },
  },
  include: { relatedModel: true },
  orderBy: { createdAt: 'desc' },
  take: 10,
  skip: 0,
});

// Find unique
const item = await prisma.item.findUnique({
  where: { id },
  include: { relatedModel: true },
});

// Find first (with multiple conditions)
const item = await prisma.item.findFirst({
  where: { id, userId },
});

// Update
const updated = await prisma.item.update({
  where: { id },
  data: { name: 'New Name' },
});

// Delete
await prisma.item.delete({
  where: { id },
});

// Upsert (create or update)
const item = await prisma.item.upsert({
  where: { id },
  create: { name: 'New', userId },
  update: { name: 'Updated' },
});

// Transactions
await prisma.$transaction(async (tx) => {
  await tx.item.create({ data: { ... } });
  await tx.relatedItem.create({ data: { ... } });
});
```

---

## Authentication

### Protecting Routes

```typescript
import { authenticate } from '../middleware/auth';

// Protect entire router
router.use(authenticate);

// Protect specific route
router.get('/protected', authenticate, handler);
```

### Accessing User in Controllers

```typescript
async handler(req: AuthRequest, res: Response) {
  const userId = req.user!.userId;
  const email = req.user!.email;
  // ... use user info
}
```

### Creating Tokens

```typescript
import { generateAccessToken, generateRefreshToken } from '../utils/auth';

const payload = { userId: user.id, email: user.email };
const accessToken = generateAccessToken(payload);
const refreshToken = generateRefreshToken(payload);
```

---

## Error Handling

### Using AppError

```typescript
import { AppError } from '../middleware/errorHandler';

// Throw errors in services
if (!found) {
  throw new AppError(404, 'Resource not found');
}

if (unauthorized) {
  throw new AppError(401, 'Unauthorized');
}

if (duplicate) {
  throw new AppError(409, 'Already exists');
}
```

### Error Codes

- `400`: Bad Request (validation errors)
- `401`: Unauthorized (not authenticated)
- `403`: Forbidden (not authorized)
- `404`: Not Found
- `409`: Conflict (duplicate)
- `500`: Internal Server Error

---

## Testing

### Manual Testing with cURL

```bash
# Register
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@test.com","password":"password123"}'

# Login and save token
TOKEN=$(curl -s -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"password123"}' \
  | jq -r '.data.accessToken')

# Use token
curl http://localhost:3000/api/v1/ingredients \
  -H "Authorization: Bearer $TOKEN"
```

### Using Postman

1. Import collection (create one)
2. Set environment variable `{{baseUrl}}` = `http://localhost:3000/api/v1`
3. Set `{{token}}` after login
4. Use `{{token}}` in Authorization header

---

## Best Practices

### 1. Service Layer

- Keep controllers thin, services fat
- Services handle business logic
- Services interact with database
- Services can call other services

### 2. Input Validation

- Always validate user input
- Use express-validator
- Validate in controller, before service

### 3. Error Handling

- Use AppError for expected errors
- Let unexpected errors bubble up
- Log all errors

### 4. Security

- Hash all passwords
- Validate JWT tokens
- Check ownership before operations
- Use parameterized queries (Prisma does this)

### 5. Database

- Use transactions for multi-step operations
- Add indexes for common queries
- Use proper relations and cascades
- Keep schema normalized

### 6. Code Organization

- One concern per file
- Group related functionality
- Use clear, descriptive names
- Add comments for complex logic

### 7. TypeScript

- Define interfaces for complex data
- Use strict mode
- Avoid `any` type
- Leverage type inference

---

## Common Patterns

### User Ownership Check

```typescript
async findById(userId: string, id: string) {
  const item = await prisma.item.findFirst({
    where: { id, userId }, // Ensures user owns the item
  });

  if (!item) {
    throw new AppError(404, 'Not found');
  }

  return item;
}
```

### Pagination

```typescript
async findAll(userId: string, page = 1, limit = 10) {
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    prisma.item.findMany({
      where: { userId },
      skip,
      take: limit,
    }),
    prisma.item.count({ where: { userId } }),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}
```

### Nested Creation

```typescript
const recipe = await prisma.recipe.create({
  data: {
    name: 'Recipe',
    userId,
    items: {
      create: [
        { ingredientId: 'uuid', qty: 100, unitId: 1 },
        { ingredientId: 'uuid2', qty: 200, unitId: 2 },
      ],
    },
  },
  include: {
    items: true,
  },
});
```

---

## Debugging

### Enable Query Logging

Already enabled in development in `src/config/database.ts`

### Check Logs

```bash
tail -f logs/all.log
tail -f logs/error.log
```

### Prisma Studio

Visual database editor:
```bash
npm run db:studio
```

Opens at `http://localhost:5555`

---

## Running in Production

### Build

```bash
npm run build
```

### Start

```bash
NODE_ENV=production npm start
```

### Environment

- Set `NODE_ENV=production`
- Use strong `JWT_SECRET`
- Use production database
- Set appropriate `ALLOWED_ORIGINS`
- Use HTTPS
- Set up reverse proxy (nginx)

---

## Need Help?

- Check TypeScript errors: `npx tsc --noEmit`
- Check Prisma schema: `npx prisma validate`
- View database: `npm run db:studio`
- Check logs: `logs/` directory
