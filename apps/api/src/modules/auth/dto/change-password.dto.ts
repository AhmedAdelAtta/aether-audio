import { ApiProperty } from '@nestjs/swagger';

import { IsString, MinLength, MaxLength } from 'class-validator';

import {
  MIN_ADMIN_PASSWORD_LENGTH,
  MAX_ADMIN_PASSWORD_LENGTH,
} from '@aether/shared';

import type { AdminChangePasswordRequest } from '@aether/shared';

export class ChangePasswordDto implements AdminChangePasswordRequest {
  @ApiProperty({
    format: 'password',
    writeOnly: true,
  })
  @IsString()
  @MinLength(1)
  @MaxLength(MAX_ADMIN_PASSWORD_LENGTH)
  currentPassword!: string;

  @ApiProperty({
    format: 'password',
    writeOnly: true,
    minLength: MIN_ADMIN_PASSWORD_LENGTH,
    maxLength: MAX_ADMIN_PASSWORD_LENGTH,
  })
  @IsString()
  @MinLength(MIN_ADMIN_PASSWORD_LENGTH)
  @MaxLength(MAX_ADMIN_PASSWORD_LENGTH)
  newPassword!: string;
}
