import { IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class PresignDto {
  @ApiProperty({ example: 'owl.png' }) @IsString() @MaxLength(120) fileName!: string;
  @ApiProperty({ example: 'image/png' }) @IsString() mimeType!: string;
  @ApiProperty({ example: 204800 }) @IsInt() @Min(1) @Max(10485760) sizeBytes!: number;
  @ApiPropertyOptional({ example: 'story-cover' }) @IsOptional() @IsString() purpose?: string;
}
