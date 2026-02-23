import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRecipeDto } from './dto/create-recipe.dto';
import { UpdateRecipeDto } from './dto/update-recipe.dto';
import { RecipeQueryDto } from './dto/recipe-query.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class RecipesService {
  constructor(private prisma: PrismaService) {}

  private flattenTags(recipe: any) {
    if (!recipe?.tags) return recipe;
    return {
      ...recipe,
      tags: recipe.tags.map((rt: any) => rt.tag),
    };
  }

  async create(userId: string, dto: CreateRecipeDto) {
    const totalTimeMinutes =
      (dto.prepTimeMinutes ?? 0) + (dto.cookTimeMinutes ?? 0) || null;

    const recipe = await this.prisma.recipe.create({
      data: {
        title: dto.title,
        description: dto.description,
        servings: dto.servings ?? 4,
        prepTimeMinutes: dto.prepTimeMinutes,
        cookTimeMinutes: dto.cookTimeMinutes,
        totalTimeMinutes,
        difficulty: dto.difficulty ?? 'MEDIUM',
        cuisineType: dto.cuisineType,
        isPublic: dto.isPublic ?? false,
        status: dto.isPublic ? 'PUBLISHED' : 'DRAFT',
        authorId: userId,
        ingredients: {
          create: dto.ingredients.map((ing) => ({
            name: ing.name,
            quantity: ing.quantity,
            unit: ing.unit,
            group: ing.group,
            order: ing.order,
            notes: ing.notes,
          })),
        },
        steps: {
          create: dto.steps.map((step) => ({
            stepNumber: step.stepNumber,
            instruction: step.instruction,
            imageUrl: step.imageUrl,
            timerMinutes: step.timerMinutes,
          })),
        },
        ...(dto.tagIds?.length && {
          tags: {
            create: dto.tagIds.map((tagId) => ({
              tagId,
              userId,
            })),
          },
        }),
      },
      include: {
        ingredients: { orderBy: { order: 'asc' } },
        steps: { orderBy: { stepNumber: 'asc' } },
        tags: { include: { tag: true } },
        author: {
          select: { id: true, displayName: true, avatarUrl: true },
        },
      },
    });

    return this.flattenTags(recipe);
  }

  async findAll(userId: string, query: RecipeQueryDto) {
    const {
      page = 1,
      limit = 12,
      sort = 'createdAt',
      order = 'desc',
      search,
      cuisineType,
      difficulty,
      maxPrepTime,
      tags,
      status,
    } = query;

    const where: Prisma.RecipeWhereInput = {
      authorId: userId,
      ...(search && {
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ],
      }),
      ...(cuisineType && { cuisineType }),
      ...(difficulty && { difficulty }),
      ...(maxPrepTime && { prepTimeMinutes: { lte: maxPrepTime } }),
      ...(status && { status }),
      ...(tags && {
        tags: {
          some: {
            tagId: { in: tags.split(',').map((t) => t.trim()) },
          },
        },
      }),
    };

    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.recipe.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sort]: order },
        include: {
          author: {
            select: { id: true, displayName: true, avatarUrl: true },
          },
          _count: {
            select: { ingredients: true },
          },
          ratings: {
            select: { value: true },
          },
          tags: { include: { tag: true } },
        },
      }),
      this.prisma.recipe.count({ where }),
    ]);

    const recipesWithAggregations = data.map((recipe) => {
      const ratingsValues = recipe.ratings.map((r) => r.value);
      const averageRating =
        ratingsValues.length > 0
          ? ratingsValues.reduce((sum, v) => sum + v, 0) / ratingsValues.length
          : null;

      const { ratings, ...rest } = recipe;
      return this.flattenTags({
        ...rest,
        averageRating,
        ratingsCount: ratingsValues.length,
      });
    });

    return {
      data: recipesWithAggregations,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findPublicFeed(query: RecipeQueryDto) {
    const {
      page = 1,
      limit = 12,
      sort = 'createdAt',
      order = 'desc',
      search,
      cuisineType,
      difficulty,
      maxPrepTime,
      tags,
    } = query;

    const where: Prisma.RecipeWhereInput = {
      isPublic: true,
      status: 'PUBLISHED',
      ...(search && {
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ],
      }),
      ...(cuisineType && { cuisineType }),
      ...(difficulty && { difficulty }),
      ...(maxPrepTime && { prepTimeMinutes: { lte: maxPrepTime } }),
      ...(tags && {
        tags: {
          some: {
            tagId: { in: tags.split(',').map((t) => t.trim()) },
          },
        },
      }),
    };

    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.recipe.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sort]: order },
        include: {
          author: {
            select: { id: true, displayName: true, avatarUrl: true },
          },
          _count: {
            select: { ingredients: true },
          },
          ratings: {
            select: { value: true },
          },
          tags: { include: { tag: true } },
        },
      }),
      this.prisma.recipe.count({ where }),
    ]);

    const recipesWithAggregations = data.map((recipe) => {
      const ratingsValues = recipe.ratings.map((r) => r.value);
      const averageRating =
        ratingsValues.length > 0
          ? ratingsValues.reduce((sum, v) => sum + v, 0) / ratingsValues.length
          : null;

      const { ratings, ...rest } = recipe;
      return this.flattenTags({
        ...rest,
        averageRating,
        ratingsCount: ratingsValues.length,
      });
    });

    return {
      data: recipesWithAggregations,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async search(userId: string, query: string, limit: number = 10) {
    const recipes = await this.prisma.recipe.findMany({
      where: {
        authorId: userId,
        OR: [
          { title: { contains: query, mode: 'insensitive' } },
          { description: { contains: query, mode: 'insensitive' } },
          {
            ingredients: {
              some: {
                name: { contains: query, mode: 'insensitive' },
              },
            },
          },
        ],
      },
      take: limit,
      orderBy: { updatedAt: 'desc' },
      select: {
        id: true,
        title: true,
        description: true,
        imageUrl: true,
        difficulty: true,
        totalTimeMinutes: true,
        cuisineType: true,
        createdAt: true,
      },
    });

    return recipes;
  }

  async findOne(id: string, userId?: string) {
    const recipe = await this.prisma.recipe.findUnique({
      where: { id },
      include: {
        ingredients: { orderBy: { order: 'asc' } },
        steps: { orderBy: { stepNumber: 'asc' } },
        tags: { include: { tag: true } },
        author: {
          select: { id: true, displayName: true, avatarUrl: true },
        },
        comments: {
          include: {
            user: {
              select: { id: true, displayName: true, avatarUrl: true },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        ratings: {
          select: { value: true, userId: true },
        },
      },
    });

    if (!recipe) {
      throw new NotFoundException('Recipe not found');
    }

    const ratingsValues = recipe.ratings.map((r) => r.value);
    const averageRating =
      ratingsValues.length > 0
        ? ratingsValues.reduce((sum, v) => sum + v, 0) / ratingsValues.length
        : null;

    const isFavorited = userId
      ? recipe.ratings.some((r) => r.userId === userId)
      : false;

    const { ratings, ...rest } = recipe;

    return this.flattenTags({
      ...rest,
      averageRating,
      ratingsCount: ratingsValues.length,
      isFavorited,
    });
  }

  async update(id: string, userId: string, dto: UpdateRecipeDto) {
    const existing = await this.prisma.recipe.findUnique({
      where: { id },
      select: { authorId: true },
    });

    if (!existing) {
      throw new NotFoundException('Recipe not found');
    }

    if (existing.authorId !== userId) {
      throw new ForbiddenException('You can only update your own recipes');
    }

    const totalTimeMinutes =
      dto.prepTimeMinutes !== undefined || dto.cookTimeMinutes !== undefined
        ? (dto.prepTimeMinutes ?? 0) + (dto.cookTimeMinutes ?? 0) || null
        : undefined;

    const recipe = await this.prisma.recipe.update({
      where: { id },
      data: {
        ...(dto.title !== undefined && { title: dto.title }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.servings !== undefined && { servings: dto.servings }),
        ...(dto.prepTimeMinutes !== undefined && {
          prepTimeMinutes: dto.prepTimeMinutes,
        }),
        ...(dto.cookTimeMinutes !== undefined && {
          cookTimeMinutes: dto.cookTimeMinutes,
        }),
        ...(totalTimeMinutes !== undefined && { totalTimeMinutes }),
        ...(dto.difficulty !== undefined && { difficulty: dto.difficulty }),
        ...(dto.cuisineType !== undefined && { cuisineType: dto.cuisineType }),
        ...(dto.isPublic !== undefined && {
          isPublic: dto.isPublic,
          status: dto.isPublic ? 'PUBLISHED' : 'DRAFT',
        }),
        ...(dto.ingredients && {
          ingredients: {
            deleteMany: {},
            create: dto.ingredients.map((ing) => ({
              name: ing.name,
              quantity: ing.quantity,
              unit: ing.unit,
              group: ing.group,
              order: ing.order,
              notes: ing.notes,
            })),
          },
        }),
        ...(dto.steps && {
          steps: {
            deleteMany: {},
            create: dto.steps.map((step) => ({
              stepNumber: step.stepNumber,
              instruction: step.instruction,
              imageUrl: step.imageUrl,
              timerMinutes: step.timerMinutes,
            })),
          },
        }),
        ...(dto.tagIds && {
          tags: {
            deleteMany: {},
            create: dto.tagIds.map((tagId) => ({
              tagId,
              userId,
            })),
          },
        }),
      },
      include: {
        ingredients: { orderBy: { order: 'asc' } },
        steps: { orderBy: { stepNumber: 'asc' } },
        tags: { include: { tag: true } },
        author: {
          select: { id: true, displayName: true, avatarUrl: true },
        },
      },
    });

    return this.flattenTags(recipe);
  }

  async remove(id: string, userId: string) {
    const existing = await this.prisma.recipe.findUnique({
      where: { id },
      select: { authorId: true },
    });

    if (!existing) {
      throw new NotFoundException('Recipe not found');
    }

    if (existing.authorId !== userId) {
      throw new ForbiddenException('You can only delete your own recipes');
    }

    await this.prisma.recipe.delete({ where: { id } });

    return { message: 'Recipe deleted successfully' };
  }

  async duplicate(id: string, userId: string) {
    const original = await this.prisma.recipe.findUnique({
      where: { id },
      include: {
        ingredients: { orderBy: { order: 'asc' } },
        steps: { orderBy: { stepNumber: 'asc' } },
      },
    });

    if (!original) {
      throw new NotFoundException('Recipe not found');
    }

    const recipe = await this.prisma.recipe.create({
      data: {
        title: `${original.title} (Copy)`,
        description: original.description,
        servings: original.servings,
        prepTimeMinutes: original.prepTimeMinutes,
        cookTimeMinutes: original.cookTimeMinutes,
        totalTimeMinutes: original.totalTimeMinutes,
        difficulty: original.difficulty,
        cuisineType: original.cuisineType,
        isPublic: false,
        status: 'DRAFT',
        authorId: userId,
        ingredients: {
          create: original.ingredients.map((ing) => ({
            name: ing.name,
            quantity: ing.quantity,
            unit: ing.unit,
            group: ing.group,
            order: ing.order,
            notes: ing.notes,
          })),
        },
        steps: {
          create: original.steps.map((step) => ({
            stepNumber: step.stepNumber,
            instruction: step.instruction,
            imageUrl: step.imageUrl,
            timerMinutes: step.timerMinutes,
          })),
        },
      },
      include: {
        ingredients: { orderBy: { order: 'asc' } },
        steps: { orderBy: { stepNumber: 'asc' } },
        author: {
          select: { id: true, displayName: true, avatarUrl: true },
        },
      },
    });

    return recipe;
  }
}
