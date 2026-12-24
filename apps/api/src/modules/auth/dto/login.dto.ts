import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

import { IsEmail, IsString, MinLength, MaxLength } from 'class-validator';

import {
  MAX_ADMIN_EMAIL_LENGTH,
  MAX_ADMIN_PASSWORD_LENGTH,
} from '@aether/shared';

import type { AdminLoginRequest } from '@aether/shared';

export class LoginDto implements AdminLoginRequest {
  @ApiProperty({
    example: 'admin',
    maxLength: MAX_ADMIN_EMAIL_LENGTH,
  })
  @Transform(({ value }) => {
    if (typeof value !== 'string') {
      return value;
    }

    const normalized = value.trim().toLowerCase();

    return normalized === 'admin' ? 'admin@aether.demo' : normalized;
  })
  @IsEmail()
  @MaxLength(MAX_ADMIN_EMAIL_LENGTH)
  email!: string;

  @ApiProperty({
    format: 'password',
    writeOnly: true,
    minLength: 1,
    maxLength: MAX_ADMIN_PASSWORD_LENGTH,
  })
  @IsString()
  @MinLength(1)
  @MaxLength(MAX_ADMIN_PASSWORD_LENGTH)
  password!: string;
}
