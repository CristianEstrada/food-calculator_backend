# FoodCalc API Documentation

Complete API reference for the FoodCalc backend.

Base URL: `http://localhost:3000/api/v1`

## Authentication

All authenticated endpoints require a Bearer token in the Authorization header:

```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

## Response Format

All responses follow this format:

```json
{
  "success": true|false,
  "data": { ... },
  "message": "Optional message",
  "error": "Error message if success is false"
}
```

---

## Auth Endpoints

### Register User

**POST** `/auth/register`

Register a new user account.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword123"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "name": "John Doe",
      "email": "john@example.com",
      "createdAt": "2024-01-01T00:00:00.000Z"
    },
    "accessToken": "jwt-token",
    "refreshToken": "refresh-token"
  },
  "message": "User registered successfully"
}
```

### Login

**POST** `/auth/login`

Login with email and password.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "securepassword123"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "name": "John Doe",
      "email": "john@example.com"
    },
    "accessToken": "jwt-token",
    "refreshToken": "refresh-token"
  },
  "message": "Logged in successfully"
}
```

### Refresh Token

**POST** `/auth/refresh`

Get a new access token using refresh token.

**Request Body:**
```json
{
  "refreshToken": "your-refresh-token"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "accessToken": "new-jwt-token"
  }
}
```

### Logout

**POST** `/auth/logout`

Revoke a refresh token.

**Request Body:**
```json
{
  "refreshToken": "your-refresh-token"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "message": "Logged out successfully"
  }
}
```

### Get Current User

**GET** `/auth/me`

Get currently authenticated user information.

**Headers:** `Authorization: Bearer {token}`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "John Doe",
    "email": "john@example.com",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

---

## Ingredient Endpoints

### Create Ingredient

**POST** `/ingredients`

Create a new ingredient with nutrition data.

**Headers:** `Authorization: Bearer {token}`

**Request Body:**
```json
{
  "name": "Chicken Breast",
  "defaultUnitId": 1,
  "nutrition": {
    "basis": "per_100g",
    "energyKcal": 165,
    "proteinG": 31,
    "fatG": 3.6,
    "carbsG": 0,
    "sugarG": 0,
    "fiberG": 0,
    "sodiumMg": 74
  },
  "density": {
    "densityGPerMl": 1.05
  }
}
```

**Nutrition Basis Options:**
- `per_100g`: Nutrition values per 100 grams
- `per_100ml`: Nutrition values per 100 milliliters
- `per_unit`: Nutrition values per unit/piece

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "userId": "uuid",
    "name": "Chicken Breast",
    "defaultUnitId": 1,
    "nutrition": { ... },
    "density": { ... },
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  },
  "message": "Ingredient created successfully"
}
```

### Get All Ingredients

**GET** `/ingredients?search=chicken`

Get all user's ingredients with optional search.

**Headers:** `Authorization: Bearer {token}`

**Query Parameters:**
- `search` (optional): Search by ingredient name

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Chicken Breast",
      "defaultUnitId": 1,
      "nutrition": { ... },
      "density": { ... },
      "defaultUnit": {
        "id": 1,
        "code": "g",
        "name": "Gram"
      }
    }
  ]
}
```

### Get Ingredient by ID

**GET** `/ingredients/:id`

Get a specific ingredient.

**Headers:** `Authorization: Bearer {token}`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "Chicken Breast",
    "defaultUnitId": 1,
    "nutrition": { ... },
    "density": { ... },
    "defaultUnit": { ... }
  }
}
```

### Update Ingredient

**PUT** `/ingredients/:id`

Update an ingredient.

**Headers:** `Authorization: Bearer {token}`

**Request Body:** (all fields optional)
```json
{
  "name": "Grilled Chicken Breast",
  "defaultUnitId": 2,
  "nutrition": { ... },
  "density": { ... }
}
```

**Response (200):**
```json
{
  "success": true,
  "data": { ... },
  "message": "Ingredient updated successfully"
}
```

### Delete Ingredient

**DELETE** `/ingredients/:id`

Delete an ingredient.

**Headers:** `Authorization: Bearer {token}`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "message": "Ingredient deleted successfully"
  }
}
```

---

## Recipe Endpoints

### Create Recipe

**POST** `/recipes`

Create a new recipe with ingredients.

**Headers:** `Authorization: Bearer {token}`

**Request Body:**
```json
{
  "name": "Grilled Chicken Salad",
  "baseServings": 4,
  "items": [
    {
      "ingredientId": "uuid",
      "qty": 500,
      "unitId": 1,
      "sortOrder": 1,
      "notes": "Grilled and sliced"
    },
    {
      "ingredientId": "uuid",
      "qty": 200,
      "unitId": 1,
      "sortOrder": 2
    }
  ],
  "tags": ["healthy", "high-protein", "salad"]
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "userId": "uuid",
    "name": "Grilled Chicken Salad",
    "baseServings": 4,
    "items": [
      {
        "ingredientId": "uuid",
        "qty": 500,
        "unitId": 1,
        "ingredient": {
          "id": "uuid",
          "name": "Chicken Breast"
        },
        "unit": {
          "id": 1,
          "code": "g",
          "name": "Gram"
        }
      }
    ],
    "tags": [
      {
        "tag": {
          "id": "uuid",
          "name": "healthy"
        }
      }
    ]
  },
  "message": "Recipe created successfully"
}
```

### Get All Recipes

**GET** `/recipes?search=salad&tagId=uuid`

Get all user's recipes.

**Headers:** `Authorization: Bearer {token}`

**Query Parameters:**
- `search` (optional): Search by recipe name
- `tagId` (optional): Filter by tag ID

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Grilled Chicken Salad",
      "baseServings": 4,
      "items": [ ... ],
      "tags": [ ... ]
    }
  ]
}
```

### Get Recipe by ID

**GET** `/recipes/:id`

Get a specific recipe with full details.

**Headers:** `Authorization: Bearer {token}`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "Grilled Chicken Salad",
    "baseServings": 4,
    "items": [
      {
        "ingredient": {
          "id": "uuid",
          "name": "Chicken Breast",
          "nutrition": { ... }
        },
        "qty": 500,
        "unit": { ... }
      }
    ],
    "tags": [ ... ]
  }
}
```

### Update Recipe

**PUT** `/recipes/:id`

Update a recipe.

**Headers:** `Authorization: Bearer {token}`

**Request Body:** (all fields optional)
```json
{
  "name": "Updated Recipe Name",
  "baseServings": 6,
  "items": [ ... ],
  "tags": [ ... ]
}
```

### Delete Recipe

**DELETE** `/recipes/:id`

Delete a recipe.

**Headers:** `Authorization: Bearer {token}`

---

## Calculation Endpoints

### Calculate Recipe

**POST** `/calculations`

Calculate ingredient quantities and nutrition for a target serving size.

**Headers:** `Authorization: Bearer {token}`

**Request Body:**
```json
{
  "recipeId": "uuid",
  "targetMode": "servings",
  "targetValue": 6
}
```

**Target Modes:**
- `servings`: Calculate for a specific number of servings
- `batch`: Multiply recipe by a batch factor

**Response (200):**
```json
{
  "success": true,
  "data": {
    "calcRunId": "uuid",
    "recipeId": "uuid",
    "targetMode": "servings",
    "targetValue": 6,
    "baseServings": 4,
    "multiplier": 1.5,
    "items": [
      {
        "ingredientId": "uuid",
        "ingredientName": "Chicken Breast",
        "qtyOut": 750,
        "unitId": 1,
        "unitCode": "g",
        "nutrition": {
          "energyKcal": 1237.5,
          "proteinG": 232.5,
          "fatG": 27,
          "carbsG": 0,
          "sodiumMg": 555
        }
      }
    ],
    "totalNutrition": {
      "energyKcal": 1500,
      "proteinG": 250,
      "fatG": 30,
      "carbsG": 50,
      "sodiumMg": 600
    }
  },
  "message": "Recipe calculated successfully"
}
```

### Get Calculation History

**GET** `/calculations?recipeId=uuid`

Get calculation history.

**Headers:** `Authorization: Bearer {token}`

**Query Parameters:**
- `recipeId` (optional): Filter by recipe ID

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "recipeId": "uuid",
      "targetMode": "servings",
      "targetValue": 6,
      "baseServings": 4,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "recipe": {
        "id": "uuid",
        "name": "Grilled Chicken Salad"
      },
      "items": [ ... ]
    }
  ]
}
```

### Get Calculation by ID

**GET** `/calculations/:id`

Get a specific calculation run.

**Headers:** `Authorization: Bearer {token}`

---

## Unit Endpoints

### Get All Units

**GET** `/units`

Get all available units.

**Headers:** `Authorization: Bearer {token}`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "code": "g",
      "name": "Gram",
      "groupId": 1,
      "group": {
        "id": 1,
        "code": "mass"
      }
    }
  ]
}
```

### Get All Unit Groups

**GET** `/units/groups`

Get all unit groups.

**Headers:** `Authorization: Bearer {token}`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "code": "mass",
      "units": [
        { "id": 1, "code": "g", "name": "Gram" },
        { "id": 2, "code": "kg", "name": "Kilogram" }
      ]
    }
  ]
}
```

### Get Units by Group

**GET** `/units/groups/:groupCode`

Get all units in a specific group.

**Headers:** `Authorization: Bearer {token}`

---

## AI Endpoints

### Generate Recipe

**POST** `/ai/generate-recipe`

Generate a new recipe from ingredients using AI.

**Headers:** `Authorization: Bearer {token}`

**Request Body:**
```json
{
  "ingredientIds": ["uuid1", "uuid2", "uuid3"],
  "preferences": {
    "cuisineType": "Mediterranean",
    "mealType": "dinner",
    "difficulty": "medium",
    "servings": 4
  }
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "name": "Mediterranean Chicken Bowl",
    "description": "A delicious and healthy Mediterranean-style bowl",
    "servings": 4,
    "difficulty": "medium",
    "estimatedTime": "35 minutes",
    "ingredients": [
      {
        "ingredientId": "uuid",
        "qty": 400,
        "unitId": 1
      }
    ],
    "instructions": [
      "Preheat oven to 200°C",
      "Season chicken with herbs",
      "..."
    ],
    "tags": ["mediterranean", "healthy", "bowl"]
  },
  "message": "Recipe generated successfully"
}
```

### Analyze Recipe

**POST** `/ai/analyze-recipe/:recipeId`

Get AI analysis and suggestions for a recipe.

**Headers:** `Authorization: Bearer {token}`

**Request Body:**
```json
{
  "analysisType": "nutritional"
}
```

**Analysis Types:**
- `nutritional`: Nutritional analysis and balance
- `substitutions`: Ingredient substitution suggestions
- `improvements`: Recipe improvement suggestions
- `scaling`: Advice for scaling the recipe

**Response (200):**
```json
{
  "success": true,
  "data": {
    "analysis": "Full AI-generated analysis text...",
    "suggestions": [
      "Add more vegetables for fiber",
      "Consider using olive oil instead of butter"
    ],
    "warnings": [
      "High sodium content - consider reducing salt"
    ]
  }
}
```

### Suggest Ingredients

**POST** `/ai/suggest-ingredients`

Get AI suggestions for complementary ingredients.

**Headers:** `Authorization: Bearer {token}`

**Request Body:**
```json
{
  "existingIngredientIds": ["uuid1", "uuid2"],
  "cuisineType": "Italian"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    "uuid3",
    "uuid4",
    "uuid5"
  ]
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "error": "Validation failed",
  "details": [
    {
      "field": "email",
      "message": "Valid email is required"
    }
  ]
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "error": "Authentication token required"
}
```

### 404 Not Found
```json
{
  "success": false,
  "error": "Recipe not found"
}
```

### 409 Conflict
```json
{
  "success": false,
  "error": "Ingredient with this name already exists"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "error": "Internal server error"
}
```

---

## Rate Limiting

Currently no rate limiting is implemented. This should be added in production.

## Pagination

Currently pagination is not implemented for list endpoints. They return all results. Consider adding pagination for production use with large datasets.
