import {
  IsString,
  IsOptional,
  IsInt,
  IsPositive,
  IsBoolean,
  IsEnum,
  IsArray,
  IsNumber,
  IsUrl,
  MinLength,
  MaxLength,
  ArrayMinSize,
  ValidateNested,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateIngredientDto {
  @ApiProperty({ example: 'All-purpose flour' })
  @IsString()
  @MinLength(1)
  name: string;

  @ApiPropertyOptional({ example: 2.5 })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  quantity?: number;

  @ApiPropertyOptional({ example: 'cups' })
  @IsOptional()
  @IsString()
  unit?: string;

  @ApiPropertyOptional({ example: 'Dry ingredients' })
  @IsOptional()
  @IsString()
  group?: string;

  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(0)
  order: number;

  @ApiPropertyOptional({ example: 'sifted' })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class CreateStepDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @IsPositive()
  stepNumber: number;

  @ApiProperty({ example: 'Preheat the oven to 350F.' })
  @IsString()
  @MinLength(1)
  instruction: string;

  @ApiPropertyOptional({ example: 'https://example.com/step1.jpg' })
  @IsOptional()
  @IsString()
  @IsUrl()
  imageUrl?: string;

  @ApiPropertyOptional({ example: 15 })
  @IsOptional()
  @IsInt()
  @IsPositive()
  timerMinutes?: number;
}

export enum Difficulty {
  EASY = 'EASY',
  MEDIUM = 'MEDIUM',
  HARD = 'HARD',
}

export class CreateRecipeDto {
  @ApiProperty({ example: 'Classic Banana Bread', minLength: 1, maxLength: 200 })
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title: string;

  @ApiPropertyOptional({ example: 'A moist and delicious banana bread recipe.' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 4, default: 4 })
  @IsOptional()
  @IsInt()
  @IsPositive()
  servings?: number = 4;

  @ApiPropertyOptional({ example: 15 })
  @IsOptional()
  @IsInt()
  @IsPositive()
  prepTimeMinutes?: number;

  @ApiPropertyOptional({ example: 60 })
  @IsOptional()
  @IsInt()
  @IsPositive()
  cookTimeMinutes?: number;

  @ApiProperty({ enum: Difficulty, default: Difficulty.MEDIUM })
  @IsOptional()
  @IsEnum(Difficulty)
  difficulty?: Difficulty = Difficulty.MEDIUM;

  @ApiPropertyOptional({ example: 'American' })
  @IsOptional()
  @IsString()
  cuisineType?: string;

  @ApiProperty({ example: false, default: false })
  @IsOptional()
  @IsBoolean()
  isPublic?: boolean = false;

  @ApiProperty({ type: [CreateIngredientDto], minItems: 1 })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateIngredientDto)
  ingredients: CreateIngredientDto[];

  @ApiProperty({ type: [CreateStepDto], minItems: 1 })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateStepDto)
  steps: CreateStepDto[];

  @ApiPropertyOptional({ type: [String], example: ['cuid1', 'cuid2'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tagIds?: string[];
}
