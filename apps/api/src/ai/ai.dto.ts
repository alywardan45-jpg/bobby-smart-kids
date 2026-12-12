import { IsInt, IsOptional, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ChatDto {
  @ApiProperty() @IsString() childId!: string;
  @ApiPropertyOptional() @IsOptional() @IsString() conversationId?: string;
  @ApiProperty() @IsString() @MinLength(1) @MaxLength(1000) message!: string;
  @ApiPropertyOptional({ enum: ['ar', 'en'] }) @IsOptional() @IsString() language?: string;
  @ApiPropertyOptional({ example: 'companion', enum: ['auto', 'companion', 'storyteller', 'reading-teacher', 'learning-assistant', 'quiz-master'], description: 'auto (default when omitted) lets Bobby detect the intent himself.' })
  @IsOptional() @IsString() mode?: string;
}

export class GenerateStoryDto {
  @ApiProperty() @IsString() childId!: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(120) topic?: string;
  @ApiPropertyOptional({ default: 3 }) @IsOptional() @IsInt() @Min(2) @Max(5) parts?: number;
  @ApiPropertyOptional() @IsOptional() @IsString() language?: string;
}

export class GenerateQuizDto {
  @ApiProperty() @IsString() childId!: string;
  @ApiProperty() @IsString() @MinLength(2) @MaxLength(120) topic!: string;
  @ApiPropertyOptional({ default: 3 }) @IsOptional() @IsInt() @Min(1) @Max(10) count?: number;
  @ApiPropertyOptional() @IsOptional() @IsString() language?: string;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(1) @Max(3) difficulty?: number;
}
