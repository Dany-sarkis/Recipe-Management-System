import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AddTagDto {
  @ApiProperty({ example: 'cuid_tag_id' })
  @IsString()
  tagId: string;
}
