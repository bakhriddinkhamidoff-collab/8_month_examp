import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  MinLength,
} from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'john_doe' })
  @IsString()
  @IsNotEmpty()
  username: string;

  @ApiProperty({ example: 'john@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'secret123', minLength: 6 })
  @MinLength(6)
  password: string;

  @ApiProperty({ example: 'secret123', minLength: 6 })
  @MinLength(6)
  password_confirm: string;

  @ApiPropertyOptional({ example: 'John' })
  @IsOptional()
  first_name?: string;

  @ApiPropertyOptional({ example: 'Doe' })
  @IsOptional()
  last_name?: string;

  @ApiPropertyOptional({ example: '+998901234567' })
  @IsOptional()
  phone?: string;
}

export class LoginDto {
  @ApiProperty({ example: 'client' })
  @IsString()
  username: string;

  @ApiProperty({ example: 'client123' })
  @IsString()
  password: string;
}

export class RefreshDto {
  @ApiProperty({ description: 'Refresh token received at login' })
  @IsString()
  refresh: string;
}

export class TwoFaVerifyDto {
  @ApiProperty({ example: 'client', description: 'Username from login step' })
  @IsString()
  username: string;

  @ApiProperty({ example: '123456', description: '6-digit TOTP code from authenticator app' })
  @IsString()
  @Length(6, 6)
  code: string;
}

export class Enable2faDto {
  @ApiProperty({ example: '123456', description: '6-digit TOTP code to confirm setup' })
  @IsString()
  @Length(6, 6)
  code: string;
}
