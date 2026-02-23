import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SetStatusDto {
  @ApiProperty({ example: 'to-try', description: 'Status tag name (e.g., to-try, made-before)' })
  @IsString()
  status: string;
}
