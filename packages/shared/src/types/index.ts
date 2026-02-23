// ==================== Enums ====================

export enum Difficulty {
  EASY = 'EASY',
  MEDIUM = 'MEDIUM',
  HARD = 'HARD',
}

export enum RecipeStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  ARCHIVED = 'ARCHIVED',
}

export enum TagType {
  STATUS = 'STATUS',
  DIETARY = 'DIETARY',
  MEAL_TYPE = 'MEAL_TYPE',
  CUSTOM = 'CUSTOM',
}

export enum SharePermission {
  VIEW = 'VIEW',
  EDIT = 'EDIT',
  ADMIN = 'ADMIN',
}

// ==================== User ====================

export interface User {
  id: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

// ==================== Recipe ====================

export interface RecipeIngredient {
  id: string;
  name: string;
  quantity: number | null;
  unit: string | null;
  group: string | null;
  order: number;
  notes: string | null;
}

export interface RecipeStep {
  id: string;
  stepNumber: number;
  instruction: string;
  imageUrl: string | null;
  timerMinutes: number | null;
}

export interface Tag {
  id: string;
  name: string;
  type: TagType;
}

export interface Recipe {
  id: string;
  title: string;
  description: string | null;
  servings: number;
  prepTimeMinutes: number | null;
  cookTimeMinutes: number | null;
  totalTimeMinutes: number | null;
  difficulty: Difficulty;
  cuisineType: string | null;
  imageUrl: string | null;
  isPublic: boolean;
  status: RecipeStatus;
  authorId: string;
  author?: User;
  ingredients: RecipeIngredient[];
  steps: RecipeStep[];
  tags: (Tag & { userId?: string | null })[];
  averageRating?: number;
  ratingCount?: number;
  userRating?: number | null;
  isFavorite?: boolean;
  createdAt: string;
  updatedAt: string;
}

// ==================== Collection ====================

export interface Collection {
  id: string;
  name: string;
  description: string | null;
  isPublic: boolean;
  userId: string;
  recipes?: Recipe[];
  recipeCount?: number;
  createdAt: string;
  updatedAt: string;
}

// ==================== Sharing ====================

export interface SharedRecipe {
  id: string;
  recipeId: string;
  senderId: string;
  receiverId: string;
  permission: SharePermission;
  message: string | null;
  recipe?: Recipe;
  sender?: User;
  receiver?: User;
  createdAt: string;
}

// ==================== Social ====================

export interface Comment {
  id: string;
  content: string;
  recipeId: string;
  userId: string;
  user?: User;
  createdAt: string;
  updatedAt: string;
}

export interface Rating {
  id: string;
  value: number;
  recipeId: string;
  userId: string;
}

// ==================== Auth ====================

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginResponse extends AuthTokens {
  user: User;
}

// ==================== API ====================

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiError {
  statusCode: number;
  message: string | string[];
  error: string;
}
