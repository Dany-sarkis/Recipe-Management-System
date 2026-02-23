import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class RatingsService {
  constructor(private prisma: PrismaService) {}

  async rateRecipe(recipeId: string, userId: string, value: number) {
    const recipe = await this.prisma.recipe.findUnique({ where: { id: recipeId } });
    if (!recipe) {
      throw new NotFoundException('Recipe not found');
    }

    // Upsert: one rating per user per recipe
    const rating = await this.prisma.rating.upsert({
      where: {
        recipeId_userId: {
          recipeId,
          userId,
        },
      },
      update: { value },
      create: {
        recipeId,
        userId,
        value,
      },
    });

    // Calculate new average
    const aggregate = await this.prisma.rating.aggregate({
      where: { recipeId },
      _avg: { value: true },
      _count: { value: true },
    });

    return {
      rating,
      average: aggregate._avg.value ? Number(aggregate._avg.value.toFixed(2)) : 0,
      count: aggregate._count.value,
    };
  }

  async getRecipeRating(recipeId: string, userId?: string) {
    const recipe = await this.prisma.recipe.findUnique({ where: { id: recipeId } });
    if (!recipe) {
      throw new NotFoundException('Recipe not found');
    }

    const aggregate = await this.prisma.rating.aggregate({
      where: { recipeId },
      _avg: { value: true },
      _count: { value: true },
    });

    const result: any = {
      average: aggregate._avg.value ? Number(aggregate._avg.value.toFixed(2)) : 0,
      count: aggregate._count.value,
    };

    // If userId provided, get the user's rating for this recipe
    if (userId) {
      const userRating = await this.prisma.rating.findUnique({
        where: {
          recipeId_userId: {
            recipeId,
            userId,
          },
        },
      });
      result.userRating = userRating?.value || null;
    }

    return result;
  }
}
