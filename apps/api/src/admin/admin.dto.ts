import { IsArray, IsBoolean, IsIn, IsInt, IsOptional, IsString, Max, Min, MinLength, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateUserStatusDto {
  @IsIn(['ACTIVE', 'DISABLED']) status!: 'ACTIVE' | 'DISABLED';
}

export class StoryDto {
  @IsString() @MinLength(1) title!: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() coverEmoji?: string;
  @IsOptional() @IsString() coverUrl?: string;
  @IsOptional() @IsString() language?: string;
  @IsOptional() @IsInt() @Min(2) @Max(14) ageMin?: number;
  @IsOptional() @IsInt() @Min(2) @Max(14) ageMax?: number;
  @IsOptional() @IsInt() @Min(1) @Max(5) readingLevel?: number;
  @IsOptional() @IsString() category?: string;
  @IsOptional() content?: unknown;
  @IsOptional() @IsString() moralLesson?: string;
  @IsOptional() @IsInt() estimatedMinutes?: number;
  @IsOptional() @IsIn(['DRAFT', 'PUBLISHED', 'ARCHIVED']) status?: string;
}

export class UpdateStoryDto {
  @IsOptional() @IsString() @MinLength(1) title?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() coverEmoji?: string;
  @IsOptional() @IsString() coverUrl?: string;
  @IsOptional() @IsString() language?: string;
  @IsOptional() @IsInt() @Min(2) @Max(14) ageMin?: number;
  @IsOptional() @IsInt() @Min(2) @Max(14) ageMax?: number;
  @IsOptional() @IsInt() @Min(1) @Max(5) readingLevel?: number;
  @IsOptional() @IsString() category?: string;
  @IsOptional() content?: unknown;
  @IsOptional() @IsString() moralLesson?: string;
  @IsOptional() @IsInt() estimatedMinutes?: number;
  @IsOptional() @IsIn(['DRAFT', 'PUBLISHED', 'ARCHIVED']) status?: string;
}

class BookSectionDto {
  @IsString() @MinLength(1) heading!: string;
  @IsString() @MinLength(1) text!: string;
}

export class BookDto {
  @IsString() @MinLength(1) title!: string;
  @IsOptional() @IsString() author?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() coverEmoji?: string;
  @IsOptional() @IsString() coverUrl?: string;
  @IsOptional() @IsString() category?: string;
  @IsOptional() @IsInt() @Min(2) @Max(14) ageMin?: number;
  @IsOptional() @IsInt() @Min(2) @Max(14) ageMax?: number;
  @IsOptional() @IsInt() @Min(1) @Max(5) readingLevel?: number;
  @IsOptional() @IsString() language?: string;
  @IsOptional() @IsString() isbn13?: string;
  @IsOptional() @IsInt() @Min(1400) @Max(2100) publicationYear?: number;
  @IsOptional() @IsArray() @IsString({ each: true }) subjects?: string[];
  @IsOptional() @IsString() sourceName?: string;
  @IsOptional() @IsString() sourceId?: string;
  @IsOptional() @IsString() sourceUrl?: string;
  @IsOptional() @IsString() license?: string;
  @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => BookSectionDto) content?: BookSectionDto[];
  @IsOptional() @IsIn(['DRAFT', 'PUBLISHED', 'ARCHIVED']) status?: string;
}

export class UpdateBookDto {
  @IsOptional() @IsString() @MinLength(1) title?: string;
  @IsOptional() @IsString() author?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() coverEmoji?: string;
  @IsOptional() @IsString() coverUrl?: string;
  @IsOptional() @IsString() category?: string;
  @IsOptional() @IsInt() @Min(2) @Max(14) ageMin?: number;
  @IsOptional() @IsInt() @Min(2) @Max(14) ageMax?: number;
  @IsOptional() @IsInt() @Min(1) @Max(5) readingLevel?: number;
  @IsOptional() @IsString() language?: string;
  @IsOptional() @IsString() isbn13?: string;
  @IsOptional() @IsInt() @Min(1400) @Max(2100) publicationYear?: number;
  @IsOptional() @IsArray() @IsString({ each: true }) subjects?: string[];
  @IsOptional() @IsString() sourceName?: string;
  @IsOptional() @IsString() sourceId?: string;
  @IsOptional() @IsString() sourceUrl?: string;
  @IsOptional() @IsString() license?: string;
  @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => BookSectionDto) content?: BookSectionDto[];
  @IsOptional() @IsIn(['DRAFT', 'PUBLISHED', 'ARCHIVED']) status?: string;
}

export class SettingDto {
  @IsString() key!: string;
  value!: unknown;
}
