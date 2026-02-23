import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { SharingService } from './sharing.service';
import { ShareRecipeDto } from './dto/share-recipe.dto';
import { UpdateShareDto } from './dto/update-share.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Sharing')
@Controller()
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class SharingController {
  constructor(private sharingService: SharingService) {}

  @Post('recipes/:recipeId/share')
  async shareRecipe(
    @Param('recipeId') recipeId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: ShareRecipeDto,
  ) {
    return this.sharingService.shareRecipe(recipeId, userId, dto);
  }

  @Get('sharing/received')
  async getReceivedShares(@CurrentUser('id') userId: string) {
    return this.sharingService.getReceivedShares(userId);
  }

  @Get('sharing/sent')
  async getSentShares(@CurrentUser('id') userId: string) {
    return this.sharingService.getSentShares(userId);
  }

  @Patch('sharing/:shareId')
  async updateShare(
    @Param('shareId') shareId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: UpdateShareDto,
  ) {
    return this.sharingService.updateShare(shareId, userId, dto.permission);
  }

  @Delete('sharing/:shareId')
  async revokeShare(
    @Param('shareId') shareId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.sharingService.revokeShare(shareId, userId);
  }
}
