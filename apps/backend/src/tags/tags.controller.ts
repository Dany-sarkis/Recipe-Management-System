import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { TagsService } from './tags.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';
import { AddTagDto } from './dto/add-tag.dto';
import { SetStatusDto } from './dto/set-status.dto';

@ApiTags('Tags')
@Controller()
export class TagsController {
  constructor(private tagsService: TagsService) {}

  @Public()
  @Get('tags')
  async findAll() {
    return this.tagsService.findAll();
  }

  @Post('recipes/:recipeId/tags')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  async addTagToRecipe(
    @Param('recipeId') recipeId: string,
    @Body() dto: AddTagDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.tagsService.addTagToRecipe(recipeId, dto.tagId, userId);
  }

  @Delete('recipes/:recipeId/tags/:tagId')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  async removeTagFromRecipe(
    @Param('recipeId') recipeId: string,
    @Param('tagId') tagId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.tagsService.removeTagFromRecipe(recipeId, tagId, userId);
  }

  @Post('recipes/:recipeId/favorite')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  async toggleFavorite(
    @Param('recipeId') recipeId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.tagsService.toggleFavorite(recipeId, userId);
  }

  @Post('recipes/:recipeId/status')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  async setStatus(
    @Param('recipeId') recipeId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: SetStatusDto,
  ) {
    return this.tagsService.setStatus(recipeId, userId, dto.status);
  }
}
