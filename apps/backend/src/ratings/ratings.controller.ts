import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { RatingsService } from './ratings.service';
import { RateRecipeDto } from './dto/rate-recipe.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('Ratings')
@Controller()
export class RatingsController {
  constructor(private ratingsService: RatingsService) {}

  @Post('recipes/:recipeId/rate')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  async rateRecipe(
    @Param('recipeId') recipeId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: RateRecipeDto,
  ) {
    return this.ratingsService.rateRecipe(recipeId, userId, dto.value);
  }

  @Public()
  @Get('recipes/:recipeId/rating')
  async getRecipeRating(
    @Param('recipeId') recipeId: string,
    @CurrentUser('id') userId?: string,
  ) {
    return this.ratingsService.getRecipeRating(recipeId, userId);
  }
}
