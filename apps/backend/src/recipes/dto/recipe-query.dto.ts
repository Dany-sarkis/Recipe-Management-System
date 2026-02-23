import {
  IsOptional,
  IsInt,
  IsPositive,
  IsEnum,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export enum RecipeSortField {
  CREATED_AT = 'createdAt',
  TITLE = 'title',
  PREP_TIME = 'prepTimeMinutes',
}

export enum SortOrder {
  ASC = 'asc',
  DESC = 'desc',
}

export enum RecipeStatusFilter {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  ARCHIVED = 'ARCHIVED',
}

export enum DifficultyFilter {
  EASY = 'EASY',
  MEDIUM = 'MEDIUM',
  HARD = 'HARD',
}

export class RecipeQueryDto {
  @ApiPropertyOptional({ example: 1, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ example: 12, default: 12, maximum: 50 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit?: number = 12;

  @ApiPropertyOptional({ enum: RecipeSortField, default: RecipeSortField.CREATED_AT })
  @IsOptional()
  @IsEnum(RecipeSortField)
  sort?: RecipeSortField = RecipeSortField.CREATED_AT;

  @ApiPropertyOptional({ enum: SortOrder, default: SortOrder.DESC })
  @IsOptional()
  @IsEnum(SortOrder)
  order?: SortOrder = SortOrder.DESC;

  @ApiPropertyOptional({ example: 'banana bread' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ example: 'Italian' })
  @IsOptional()
  @IsString()
  cuisineType?: string;

  @ApiPropertyOptional({ enum: DifficultyFilter })
  @IsOptional()
  @IsEnum(DifficultyFilter)
  difficulty?: DifficultyFilter;

  @ApiPropertyOptional({ example: 30, description: 'Maximum prep time in minutes' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  maxPrepTime?: number;

  @ApiPropertyOptional({
    example: 'cuid1,cuid2',
    description: 'Comma-separated tag IDs',
  })
  @IsOptional()
  @IsString()
  tags?: string;

  @ApiPropertyOptional({ enum: RecipeStatusFilter })
  @IsOptional()
  @IsEnum(RecipeStatusFilter)
  status?: RecipeStatusFilter;
}
