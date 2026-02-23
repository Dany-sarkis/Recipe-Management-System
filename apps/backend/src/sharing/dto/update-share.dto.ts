import { IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { SharePermissionDto } from './share-recipe.dto';

export class UpdateShareDto {
  @ApiProperty({ enum: SharePermissionDto })
  @IsEnum(SharePermissionDto)
  permission: SharePermissionDto;
}
