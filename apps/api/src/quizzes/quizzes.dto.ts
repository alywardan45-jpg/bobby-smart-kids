import { ArrayMaxSize, ArrayMinSize, IsArray, IsInt, IsOptional, IsString, Max, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationDto } from '../common/dto';

export class QuizQueryDto extends PaginationDto {
  @ApiPropertyOptional() @IsOptional() @IsString() language?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() topic?: string;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() @Min(2) @Max(14) age?: number;
  @ApiPropertyOptional() @IsOptional() @IsString() childId?: string;
}

export class QuizAnswerDto {
  @ApiProperty() @IsString() questionId!: string;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(0) selectedIndex?: number;
  @ApiPropertyOptional({ description: 'Free-text answer for FILL_BLANK, JSON array string for DRAG_DROP' })
  @IsOptional() @IsString() selectedText?: string;
}

export class SubmitQuizDto {
  @ApiProperty() @IsString() childId!: string;
  @ApiProperty({ type: [QuizAnswerDto] }) @IsArray() @ArrayMinSize(1) @ArrayMaxSize(50) @ValidateNested({ each: true }) @Type(() => QuizAnswerDto)
  answers!: QuizAnswerDto[];
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(0) @Max(7200) timeSeconds?: number;
}
