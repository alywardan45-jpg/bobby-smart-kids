import { IsIn, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationDto } from '../common/dto';

export class ContentQueryDto extends PaginationDto {
  @ApiPropertyOptional() @IsOptional() @IsString() q?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() category?: string;
  @ApiPropertyOptional({ enum: ['ar', 'en'] }) @IsOptional() @IsIn(['ar', 'en']) language?: string;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() @Min(2) @Max(14) age?: number;
  @ApiPropertyOptional() @IsOptional() @IsString() childId?: string;
}

export class FavoriteDto {
  @IsString() childId!: string;
  @IsOptional() @IsString() storyId?: string;
  @IsOptional() @IsString() bookId?: string;
}

export class ReadingProgressDto {
  @IsString() childId!: string;
  @IsOptional() @IsString() storyId?: string;
  @IsOptional() @IsString() bookId?: string;
  @IsInt() @Min(0) @Max(100) progressPercent!: number;
  @IsOptional() @IsInt() @Min(0) currentPartIndex?: number;
}
