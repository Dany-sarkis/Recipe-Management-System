import { z } from 'zod';

// ==================== Auth Schemas ====================

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  displayName: z.string().min(2, 'Display name must be at least 2 characters').max(50),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

// ==================== Recipe Schemas ====================

export const ingredientSchema = z.object({
  name: z.string().min(1, 'Ingredient name is required'),
  quantity: z.number().positive().nullable().optional(),
  unit: z.string().nullable().optional(),
  group: z.string().nullable().optional(),
  order: z.number().int().min(0).default(0),
  notes: z.string().nullable().optional(),
});

export const stepSchema = z.object({
  stepNumber: z.number().int().positive(),
  instruction: z.string().min(1, 'Instruction is required'),
  imageUrl: z.string().url().nullable().optional(),
  timerMinutes: z.number().int().positive().nullable().optional(),
});

export const createRecipeSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().max(2000).nullable().optional(),
  servings: z.number().int().positive().default(4),
  prepTimeMinutes: z.number().int().positive().nullable().optional(),
  cookTimeMinutes: z.number().int().positive().nullable().optional(),
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']).default('MEDIUM'),
  cuisineType: z.string().nullable().optional(),
  isPublic: z.boolean().default(false),
  ingredients: z.array(ingredientSchema).min(1, 'At least one ingredient is required'),
  steps: z.array(stepSchema).min(1, 'At least one step is required'),
  tagIds: z.array(z.string()).optional(),
});

export const updateRecipeSchema = createRecipeSchema.partial();

export const recipeQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(50).default(12),
  sort: z.enum(['createdAt', 'title', 'prepTimeMinutes', 'averageRating']).default('createdAt'),
  order: z.enum(['asc', 'desc']).default('desc'),
  search: z.string().optional(),
  cuisineType: z.string().optional(),
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']).optional(),
  maxPrepTime: z.coerce.number().int().positive().optional(),
  tags: z.string().optional(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).optional(),
});

// ==================== Collection Schemas ====================

export const createCollectionSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  description: z.string().max(500).nullable().optional(),
  isPublic: z.boolean().default(false),
});

export const updateCollectionSchema = createCollectionSchema.partial();

// ==================== Share Schemas ====================

export const shareRecipeSchema = z.object({
  receiverEmail: z.string().email('Invalid email address'),
  permission: z.enum(['VIEW', 'EDIT']).default('VIEW'),
  message: z.string().max(500).nullable().optional(),
});

// ==================== Comment Schemas ====================

export const createCommentSchema = z.object({
  content: z.string().min(1, 'Comment cannot be empty').max(2000),
});

// ==================== Rating Schema ====================

export const rateRecipeSchema = z.object({
  value: z.number().int().min(1).max(5),
});

// ==================== Type exports from schemas ====================

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CreateRecipeInput = z.infer<typeof createRecipeSchema>;
export type UpdateRecipeInput = z.infer<typeof updateRecipeSchema>;
export type RecipeQueryInput = z.infer<typeof recipeQuerySchema>;
export type CreateCollectionInput = z.infer<typeof createCollectionSchema>;
export type UpdateCollectionInput = z.infer<typeof updateCollectionSchema>;
export type ShareRecipeInput = z.infer<typeof shareRecipeSchema>;
export type CreateCommentInput = z.infer<typeof createCommentSchema>;
export type RateRecipeInput = z.infer<typeof rateRecipeSchema>;
