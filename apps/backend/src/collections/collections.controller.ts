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
import { CollectionsService } from './collections.service';
import { CreateCollectionDto } from './dto/create-collection.dto';
import { UpdateCollectionDto } from './dto/update-collection.dto';
import { AddRecipeToCollectionDto } from './dto/add-recipe-to-collection.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Collections')
@Controller('collections')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class CollectionsController {
  constructor(private collectionsService: CollectionsService) {}

  @Post()
  async create(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateCollectionDto,
  ) {
    return this.collectionsService.create(userId, dto);
  }

  @Get()
  async findAll(@CurrentUser('id') userId: string) {
    return this.collectionsService.findAll(userId);
  }

  @Get(':id')
  async findOne(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.collectionsService.findOne(id, userId);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
    @Body() dto: UpdateCollectionDto,
  ) {
    return this.collectionsService.update(id, userId, dto);
  }

  @Delete(':id')
  async remove(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.collectionsService.remove(id, userId);
  }

  @Post(':id/recipes')
  async addRecipe(
    @Param('id') collectionId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: AddRecipeToCollectionDto,
  ) {
    return this.collectionsService.addRecipe(collectionId, dto.recipeId, userId);
  }

  @Delete(':id/recipes/:recipeId')
  async removeRecipe(
    @Param('id') collectionId: string,
    @Param('recipeId') recipeId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.collectionsService.removeRecipe(collectionId, recipeId, userId);
  }
}
