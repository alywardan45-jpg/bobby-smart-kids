import { ArrayMaxSize, IsArray, IsDateString, IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateChildDto {
  @ApiProperty({ example: 'ليان' }) @IsString() @MinLength(1) @MaxLength(40) displayName!: string;
  @ApiProperty({ example: '2018-05-10' }) @IsDateString() dateOfBirth!: string;
  @ApiPropertyOptional({ example: 'ar', enum: ['ar', 'en'] }) @IsOptional() @IsIn(['ar', 'en']) preferredLanguage?: string;
  @ApiPropertyOptional({ example: '🦉' }) @IsOptional() @IsString() avatarEmoji?: string;
  @ApiPropertyOptional({ example: 2 }) @IsOptional() @IsInt() @Min(1) @Max(5) readingLevel?: number;
  @ApiPropertyOptional({ example: 2 }) @IsOptional() @IsInt() @Min(1) @Max(5) learningLevel?: number;
  @ApiPropertyOptional({ example: ['الحيوانات', 'الفضاء'] }) @IsOptional() @IsArray() @ArrayMaxSize(10) @IsString({ each: true }) interests?: string[];
  @ApiPropertyOptional() @IsOptional() @IsArray() @ArrayMaxSize(10) @IsString({ each: true }) favoriteSubjects?: string[];
  @ApiPropertyOptional({ example: 60 }) @IsOptional() @IsInt() @Min(5) @Max(480) dailyUsageLimitMinutes?: number;
}

export class UpdateChildDto {
  @ApiPropertyOptional() @IsOptional() @IsString() @MinLength(1) @MaxLength(40) displayName?: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() dateOfBirth?: string;
  @ApiPropertyOptional({ enum: ['ar', 'en'] }) @IsOptional() @IsIn(['ar', 'en']) preferredLanguage?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() avatarEmoji?: string;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(1) @Max(5) readingLevel?: number;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(1) @Max(5) learningLevel?: number;
  @ApiPropertyOptional() @IsOptional() @IsArray() @ArrayMaxSize(10) @IsString({ each: true }) interests?: string[];
  @ApiPropertyOptional() @IsOptional() @IsArray() @ArrayMaxSize(10) @IsString({ each: true }) favoriteSubjects?: string[];
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(5) @Max(480) dailyUsageLimitMinutes?: number;
}
