import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TagsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.tag.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async addTagToRecipe(recipeId: string, tagId: string, userId?: string) {
    const recipe = await this.prisma.recipe.findUnique({ where: { id: recipeId } });
    if (!recipe) {
      throw new NotFoundException('Recipe not found');
    }

    const tag = await this.prisma.tag.findUnique({ where: { id: tagId } });
    if (!tag) {
      throw new NotFoundException('Tag not found');
    }

    return this.prisma.recipeTag.create({
      data: {
        recipeId,
        tagId,
        userId: userId || null,
      },
      include: {
        tag: true,
      },
    });
  }

  async removeTagFromRecipe(recipeId: string, tagId: string, userId?: string) {
    const recipeTag = await this.prisma.recipeTag.findFirst({
      where: {
        recipeId,
        tagId,
        userId: userId || null,
      },
    });

    if (!recipeTag) {
      throw new NotFoundException('Tag not found on this recipe');
    }

    return this.prisma.recipeTag.delete({
      where: { id: recipeTag.id },
    });
  }

  async toggleFavorite(recipeId: string, userId: string) {
    const recipe = await this.prisma.recipe.findUnique({ where: { id: recipeId } });
    if (!recipe) {
      throw new NotFoundException('Recipe not found');
    }

    // Find the "favorite" tag
    let favoriteTag = await this.prisma.tag.findUnique({
      where: { name: 'favorite' },
    });

    // Create the favorite tag if it doesn't exist
    if (!favoriteTag) {
      favoriteTag = await this.prisma.tag.create({
        data: { name: 'favorite', type: 'STATUS' },
      });
    }

    // Check if the user already has this recipe as favorite
    const existing = await this.prisma.recipeTag.findFirst({
      where: {
        recipeId,
        tagId: favoriteTag.id,
        userId,
      },
    });

    if (existing) {
      await this.prisma.recipeTag.delete({ where: { id: existing.id } });
      return { isFavorite: false };
    } else {
      await this.prisma.recipeTag.create({
        data: {
          recipeId,
          tagId: favoriteTag.id,
          userId,
        },
      });
      return { isFavorite: true };
    }
  }

  async setStatus(recipeId: string, userId: string, statusName: string) {
    const recipe = await this.prisma.recipe.findUnique({ where: { id: recipeId } });
    if (!recipe) {
      throw new NotFoundException('Recipe not found');
    }

    // Validate that the statusName corresponds to a STATUS type tag
    const statusTag = await this.prisma.tag.findFirst({
      where: {
        name: statusName,
        type: 'STATUS',
      },
    });

    if (!statusTag) {
      throw new BadRequestException(
        `Invalid status tag: "${statusName}". Must be a valid STATUS type tag.`,
      );
    }

    // Remove existing STATUS tags for this recipe+user
    const existingStatusTags = await this.prisma.recipeTag.findMany({
      where: {
        recipeId,
        userId,
        tag: { type: 'STATUS' },
      },
    });

    if (existingStatusTags.length > 0) {
      await this.prisma.recipeTag.deleteMany({
        where: {
          id: { in: existingStatusTags.map((t) => t.id) },
        },
      });
    }

    // Add the new status tag
    return this.prisma.recipeTag.create({
      data: {
        recipeId,
        tagId: statusTag.id,
        userId,
      },
      include: {
        tag: true,
      },
    });
  }

  async getRecipeTags(recipeId: string, userId: string) {
    const recipe = await this.prisma.recipe.findUnique({ where: { id: recipeId } });
    if (!recipe) {
      throw new NotFoundException('Recipe not found');
    }

    const recipeTags = await this.prisma.recipeTag.findMany({
      where: { recipeId },
      include: { tag: true },
    });

    return recipeTags.map((rt) => ({
      id: rt.id,
      tag: rt.tag,
      isPerUser: rt.userId !== null,
      isOwnTag: rt.userId === userId,
    }));
  }
}
