import { IsBoolean, IsEmail, IsOptional, IsString, MinLength, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: 'parent@example.com' }) @IsEmail() email!: string;
  @ApiProperty({ example: 'DemoPass123!' }) @IsString() @MinLength(8) @MaxLength(128) password!: string;
  @ApiProperty({ example: 'أم ليان' }) @IsString() @MinLength(2) @MaxLength(80) displayName!: string;
  @ApiPropertyOptional({ example: true }) @IsOptional() @IsBoolean() consentAi?: boolean;
}

export class LoginDto {
  @ApiProperty() @IsEmail() email!: string;
  @ApiProperty() @IsString() @MinLength(1) password!: string;
}

export class RefreshDto {
  @ApiProperty() @IsString() refreshToken!: string;
}
