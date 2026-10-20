# FoodCalc Backend API

FoodCalc is a comprehensive recipe calculation and nutrition tracking API with AI-powered recipe generation and analysis capabilities. Built with TypeScript, Node.js, Express, and PostgreSQL.

## Project status

Backend prototype with TypeScript/Express services and a Prisma data model. This repository is not a C#/.NET application. No automated test script is currently defined in `package.json`; the documented build and lint commands are the available code checks. A production deployment also requires validation of authentication, user data isolation, database migrations, and external API configuration.

## Features

- **User Authentication**: JWT-based authentication with refresh tokens
- **Ingredient Management**: Create, read, update, and delete ingredients with nutrition data
- **Recipe Management**: Build recipes with multiple ingredients and portions
- **Recipe Calculations**: Calculate ingredient quantities and nutrition for different serving sizes
- **Unit Conversions**: Automatic conversion between mass, volume, and count units
- **AI Integration**: Generate new recipes and analyze existing ones using Claude AI
- **Calculation History**: Track all recipe calculations with nutritional breakdowns

## Tech Stack

- **Runtime**: Node.js 18+
- **Language**: TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: JWT (jsonwebtoken)
- **AI**: Anthropic Claude API
- **Validation**: express-validator
- **Security**: Helmet, CORS, bcrypt

## Getting Started

### Prerequisites

- Node.js 18 or higher
- PostgreSQL 14 or higher
- npm or yarn
- Anthropic API key (for AI features)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/CristianEstrada/food-calculator_backend.git
   cd food-calculator_backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and configure:
   ```env
   NODE_ENV=development
   PORT=3000
   API_PREFIX=/api/v1

   DATABASE_URL=postgresql://user:password@localhost:5432/foodcalc?schema=public

   JWT_SECRET=your-super-secret-jwt-key
   JWT_EXPIRES_IN=15m
   JWT_REFRESH_EXPIRES_IN=7d

   ANTHROPIC_API_KEY=your-anthropic-api-key

   ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
   LOG_LEVEL=debug
   ```

4. **Set up the database**
   ```bash
   # Generate Prisma Client
   npm run db:generate

   # Push schema to database
   npm run db:push

   # Seed initial data (units and conversions)
   npm run db:seed
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

   The API will be available at `http://localhost:3000/api/v1`

## API Endpoints

### Authentication

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/v1/auth/register` | Register new user | No |
| POST | `/api/v1/auth/login` | Login user | No |
| POST | `/api/v1/auth/logout` | Logout user | No |
| POST | `/api/v1/auth/refresh` | Refresh access token | No |
| GET | `/api/v1/auth/me` | Get current user | Yes |

### Ingredients

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/v1/ingredients` | Create ingredient | Yes |
| GET | `/api/v1/ingredients` | Get all ingredients | Yes |
| GET | `/api/v1/ingredients/:id` | Get ingredient by ID | Yes |
| PUT | `/api/v1/ingredients/:id` | Update ingredient | Yes |
| DELETE | `/api/v1/ingredients/:id` | Delete ingredient | Yes |

### Recipes

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/v1/recipes` | Create recipe | Yes |
| GET | `/api/v1/recipes` | Get all recipes | Yes |
| GET | `/api/v1/recipes/:id` | Get recipe by ID | Yes |
| PUT | `/api/v1/recipes/:id` | Update recipe | Yes |
| DELETE | `/api/v1/recipes/:id` | Delete recipe | Yes |

### Calculations

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/v1/calculations` | Calculate recipe | Yes |
| GET | `/api/v1/calculations` | Get calculation history | Yes |
| GET | `/api/v1/calculations/:id` | Get calculation by ID | Yes |

### Units

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/v1/units` | Get all units | Yes |
| GET | `/api/v1/units/groups` | Get all unit groups | Yes |
| GET | `/api/v1/units/groups/:groupCode` | Get units by group | Yes |

### AI Features

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/v1/ai/generate-recipe` | Generate recipe from ingredients | Yes |
| POST | `/api/v1/ai/analyze-recipe/:recipeId` | Analyze recipe | Yes |
| POST | `/api/v1/ai/suggest-ingredients` | Get ingredient suggestions | Yes |

## Example API Usage

### 1. Register a User

```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "securepassword123"
  }'
```

### 2. Create an Ingredient

```bash
curl -X POST http://localhost:3000/api/v1/ingredients \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Chicken Breast",
    "defaultUnitId": 1,
    "nutrition": {
      "basis": "per_100g",
      "energyKcal": 165,
      "proteinG": 31,
      "fatG": 3.6,
      "carbsG": 0,
      "sodiumMg": 74
    },
    "density": {
      "densityGPerMl": 1.05
    }
  }'
```

### 3. Create a Recipe

```bash
curl -X POST http://localhost:3000/api/v1/recipes \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Grilled Chicken Salad",
    "baseServings": 4,
    "items": [
      {
        "ingredientId": "ingredient-uuid-here",
        "qty": 500,
        "unitId": 1,
        "sortOrder": 1
      }
    ],
    "tags": ["healthy", "high-protein"]
  }'
```

### 4. Calculate Recipe for Different Servings

```bash
curl -X POST http://localhost:3000/api/v1/calculations \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "recipeId": "recipe-uuid-here",
    "targetMode": "servings",
    "targetValue": 6
  }'
```

### 5. Generate Recipe with AI

```bash
curl -X POST http://localhost:3000/api/v1/ai/generate-recipe \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "ingredientIds": ["ingredient-uuid-1", "ingredient-uuid-2"],
    "preferences": {
      "cuisineType": "Mediterranean",
      "mealType": "dinner",
      "difficulty": "medium",
      "servings": 4
    }
  }'
```

## Database Schema

The database consists of the following main entities:

- **users**: User accounts
- **sessions**: Authentication sessions
- **unit_groups**: Unit categories (mass, volume, count)
- **units**: Measurement units (g, kg, ml, cup, etc.)
- **unit_conversions**: Conversion factors between units
- **ingredients**: User's ingredients with nutrition data
- **recipes**: User's recipes
- **recipe_items**: Ingredients in recipes
- **tags**: Recipe tags
- **calc_runs**: Calculation history

See `prisma/schema.prisma` for the complete schema definition.

## Development

### Available Scripts

```bash
# Development
npm run dev              # Start development server with hot reload

# Building
npm run build            # Compile TypeScript to JavaScript

# Production
npm start                # Start production server

# Database
npm run db:generate      # Generate Prisma Client
npm run db:push          # Push schema to database
npm run db:migrate       # Create and run migrations
npm run db:studio        # Open Prisma Studio (database GUI)
npm run db:seed          # Seed database with initial data

# Code Quality
npm run lint             # Run ESLint
npm run format           # Format code with Prettier
```

### Project Structure

```
src/
├── config/              # Configuration files
│   ├── database.ts      # Prisma client
│   ├── env.ts           # Environment variables
│   └── logger.ts        # Winston logger
├── controllers/         # Request handlers
│   ├── auth.controller.ts
│   ├── ingredient.controller.ts
│   ├── recipe.controller.ts
│   ├── calculation.controller.ts
│   ├── unit.controller.ts
│   └── ai.controller.ts
├── services/            # Business logic
│   ├── auth.service.ts
│   ├── ingredient.service.ts
│   ├── recipe.service.ts
│   ├── calculation.service.ts
│   ├── unit.service.ts
│   └── ai.service.ts
├── middleware/          # Express middleware
│   ├── auth.ts          # JWT authentication
│   ├── errorHandler.ts  # Error handling
│   └── validate.ts      # Input validation
├── routes/              # API routes
│   ├── auth.routes.ts
│   ├── ingredient.routes.ts
│   ├── recipe.routes.ts
│   ├── calculation.routes.ts
│   ├── unit.routes.ts
│   ├── ai.routes.ts
│   └── index.ts
├── types/               # TypeScript type definitions
│   └── index.ts
├── utils/               # Utility functions
│   └── auth.ts
├── database/            # Database utilities
│   └── seed.ts
└── index.ts             # Application entry point
```

## Adding New Features

### Adding a New Endpoint

1. **Create the service** in `src/services/`
2. **Create the controller** in `src/controllers/`
3. **Add validation** using express-validator
4. **Create routes** in `src/routes/`
5. **Register routes** in `src/routes/index.ts`

Example:

```typescript
// 1. Service (src/services/example.service.ts)
export class ExampleService {
  async doSomething(userId: string, data: any) {
    return prisma.example.create({
      data: { ...data, userId }
    });
  }
}

// 2. Controller (src/controllers/example.controller.ts)
export class ExampleController {
  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await exampleService.doSomething(
        req.user!.userId,
        req.body
      );
      res.status(201).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }
}

// 3. Routes (src/routes/example.routes.ts)
router.post('/', authenticate, validate, (req, res, next) =>
  exampleController.create(req, res, next)
);
```

### Adding a Database Model

1. **Update Prisma schema** in `prisma/schema.prisma`
2. **Generate Prisma Client**: `npm run db:generate`
3. **Create migration**: `npm run db:migrate`
4. **Update seed file** if needed
5. **Create service and controller** as shown above

## AI Features

The API integrates with Anthropic's Claude AI for:

1. **Recipe Generation**: Create new recipes from available ingredients
2. **Recipe Analysis**: Get nutritional analysis, substitution suggestions, improvements
3. **Ingredient Suggestions**: Smart recommendations for complementary ingredients

To use AI features, you need an Anthropic API key. Get one at [console.anthropic.com](https://console.anthropic.com).

## Security

- Passwords are hashed using bcrypt
- JWT tokens for authentication
- Helmet for security headers
- CORS configuration
- Input validation on all endpoints
- SQL injection prevention via Prisma ORM

## Error Handling

The API uses consistent error responses:

```json
{
  "success": false,
  "error": "Error message here"
}
```

Common status codes:
- `200`: Success
- `201`: Created
- `400`: Bad Request (validation error)
- `401`: Unauthorized
- `404`: Not Found
- `409`: Conflict (duplicate)
- `500`: Internal Server Error

## Logging

Logs are written to:
- `logs/error.log`: Error-level logs only
- `logs/all.log`: All logs
- Console: Colored output in development

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run `npm run db:generate`, `npm run build`, and `npm run lint`; add regression tests for behavior changes
5. Submit a pull request

## License

MIT

## Support

For issues and questions, please create an issue on GitHub.
