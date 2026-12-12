import { ArrayMaxSize, IsArray, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class StartGameDto {
  @ApiProperty() @IsString() childId!: string;
  @ApiProperty({ enum: ['memory-match', 'word-builder', 'math-challenge', 'alphabet-game', 'shape-recognition', 'animal-recognition', 'vocabulary-builder', 'word-matching', 'spelling-game', 'puzzle-game', 'reading-challenge'] })
  @IsString() gameKey!: string;
  @ApiPropertyOptional({ default: 1 }) @IsOptional() @IsInt() @Min(1) @Max(3) difficulty?: number;
}

export class CompleteGameDto {
  @ApiProperty() @IsString() childId!: string;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(0) @Max(3600) durationSeconds?: number;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(0) moves?: number;
  @ApiPropertyOptional({ type: [Number] }) @IsOptional() @IsArray() @ArrayMaxSize(20) @IsInt({ each: true }) answers?: number[];
  @ApiPropertyOptional() @IsOptional() @IsString() formedWord?: string;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(0) pairsFound?: number;
  @ApiPropertyOptional({ description: 'Validated flip sequence (card indexes in turn order) for memory-match' })
  @IsOptional() @IsArray() @ArrayMaxSize(64) @IsInt({ each: true }) flips?: number[];
  @ApiPropertyOptional({ type: [Number] }) @IsOptional() @IsArray() @ArrayMaxSize(12) @IsInt({ each: true }) matchedPairs?: number[];
  @ApiPropertyOptional({ type: [String] }) @IsOptional() @IsArray() @ArrayMaxSize(12) @IsString({ each: true }) selectedOrder?: string[];
}
