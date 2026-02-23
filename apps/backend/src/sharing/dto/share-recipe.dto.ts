import { IsEmail, IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum SharePermissionDto {
  VIEW = 'VIEW',
  EDIT = 'EDIT',
}

export class ShareRecipeDto {
  @ApiProperty({ example: 'friend@example.com' })
  @IsEmail()
  receiverEmail: string;

  @ApiProperty({ enum: SharePermissionDto, default: SharePermissionDto.VIEW })
  @IsOptional()
  @IsEnum(SharePermissionDto)
  permission?: SharePermissionDto = SharePermissionDto.VIEW;

  @ApiPropertyOptional({ example: 'Try this recipe!', maxLength: 500 })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  message?: string;
}
