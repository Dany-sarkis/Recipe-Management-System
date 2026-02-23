import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ShareRecipeDto } from './dto/share-recipe.dto';

@Injectable()
export class SharingService {
  constructor(private prisma: PrismaService) {}

  async shareRecipe(recipeId: string, senderId: string, dto: ShareRecipeDto) {
    // Verify recipe exists and sender owns it
    const recipe = await this.prisma.recipe.findUnique({ where: { id: recipeId } });
    if (!recipe) {
      throw new NotFoundException('Recipe not found');
    }

    if (recipe.authorId !== senderId) {
      throw new ForbiddenException('You can only share your own recipes');
    }

    // Find receiver by email
    const receiver = await this.prisma.user.findUnique({
      where: { email: dto.receiverEmail },
    });

    if (!receiver) {
      throw new NotFoundException('User with this email not found');
    }

    // Check if already shared with this user
    const existingShare = await this.prisma.sharedRecipe.findUnique({
      where: {
        recipeId_senderId_receiverId: {
          recipeId,
          senderId,
          receiverId: receiver.id,
        },
      },
    });

    if (existingShare) {
      throw new ConflictException('Recipe already shared with this user');
    }

    return this.prisma.sharedRecipe.create({
      data: {
        recipeId,
        senderId,
        receiverId: receiver.id,
        permission: dto.permission || 'VIEW',
        message: dto.message,
      },
      include: {
        recipe: {
          select: { id: true, title: true, imageUrl: true },
        },
        receiver: {
          select: { id: true, email: true, displayName: true, avatarUrl: true },
        },
      },
    });
  }

  async getReceivedShares(userId: string) {
    return this.prisma.sharedRecipe.findMany({
      where: { receiverId: userId },
      include: {
        recipe: {
          include: {
            author: {
              select: { id: true, displayName: true, avatarUrl: true },
            },
            tags: { include: { tag: true } },
            _count: {
              select: { comments: true, ratings: true },
            },
          },
        },
        sender: {
          select: { id: true, email: true, displayName: true, avatarUrl: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getSentShares(userId: string) {
    return this.prisma.sharedRecipe.findMany({
      where: { senderId: userId },
      include: {
        recipe: {
          select: { id: true, title: true, imageUrl: true },
        },
        receiver: {
          select: { id: true, email: true, displayName: true, avatarUrl: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateShare(shareId: string, userId: string, permission: string) {
    const share = await this.prisma.sharedRecipe.findUnique({
      where: { id: shareId },
    });

    if (!share) {
      throw new NotFoundException('Share not found');
    }

    if (share.senderId !== userId) {
      throw new ForbiddenException('Only the sender can update share permissions');
    }

    return this.prisma.sharedRecipe.update({
      where: { id: shareId },
      data: { permission: permission as any },
      include: {
        receiver: {
          select: { id: true, email: true, displayName: true, avatarUrl: true },
        },
      },
    });
  }

  async revokeShare(shareId: string, userId: string) {
    const share = await this.prisma.sharedRecipe.findUnique({
      where: { id: shareId },
    });

    if (!share) {
      throw new NotFoundException('Share not found');
    }

    if (share.senderId !== userId) {
      throw new ForbiddenException('Only the sender can revoke a share');
    }

    await this.prisma.sharedRecipe.delete({ where: { id: shareId } });

    return { message: 'Share revoked successfully' };
  }
}
