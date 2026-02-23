import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AddRecipeToCollectionDto {
  @ApiProperty({ example: 'cuid_recipe_id' })
  @IsString()
  recipeId: string;
}
