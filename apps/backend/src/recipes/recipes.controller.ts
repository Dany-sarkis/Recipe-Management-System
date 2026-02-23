import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiTags, ApiOperation } from '@nestjs/swagger';
import { RecipesService } from './recipes.service';
import { CreateRecipeDto } from './dto/create-recipe.dto';
import { UpdateRecipeDto } from './dto/update-recipe.dto';
import { RecipeQueryDto } from './dto/recipe-query.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('Recipes')
@Controller('recipes')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class RecipesController {
  constructor(private recipesService: RecipesService) {}

  @Get()
  @ApiOperation({ summary: 'List current user recipes with filters and pagination' })
  async findAll(
    @CurrentUser('id') userId: string,
    @Query() query: RecipeQueryDto,
  ) {
    return this.recipesService.findAll(userId, query);
  }

  @Public()
  @Get('feed')
  @ApiOperation({ summary: 'Get public recipe feed' })
  async findPublicFeed(@Query() query: RecipeQueryDto) {
    return this.recipesService.findPublicFeed(query);
  }

  @Get('search')
  @ApiOperation({ summary: 'Search recipes by title, description, or ingredients' })
  async search(
    @CurrentUser('id') userId: string,
    @Query('q') query: string,
    @Query('limit') limit?: number,
  ) {
    return this.recipesService.search(userId, query || '', limit);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single recipe with all details' })
  async findOne(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.recipesService.findOne(id, userId);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new recipe' })
  async create(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateRecipeDto,
  ) {
    return this.recipesService.create(userId, dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an existing recipe' })
  async update(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
    @Body() dto: UpdateRecipeDto,
  ) {
    return this.recipesService.update(id, userId, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete a recipe' })
  async remove(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.recipesService.remove(id, userId);
  }

  @Post(':id/duplicate')
  @ApiOperation({ summary: 'Duplicate a recipe' })
  async duplicate(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.recipesService.duplicate(id, userId);
  }
}
