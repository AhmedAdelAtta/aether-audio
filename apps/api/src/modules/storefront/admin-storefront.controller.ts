import type {} from 'multer';

import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';

import { FileInterceptor } from '@nestjs/platform-express';

import { ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';

import { SessionAuthGuard } from '../auth/guards/session-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { CsrfGuard } from '../auth/guards/csrf.guard';

import { RequirePermissions } from '../auth/decorators/require-permissions.decorator';

import { StorefrontService } from './storefront.service';

import {
  validateHomepageUpdate,
  validateSettingsUpdate,
  validateHomepageImageField,
} from './storefront.validation';

@ApiTags('Admin — Storefront')
@Controller('admin/storefront')
@UseGuards(SessionAuthGuard, PermissionsGuard, CsrfGuard)
export class AdminStorefrontController {
  constructor(private readonly storefront: StorefrontService) {}

  @Get('homepage')
  @RequirePermissions('storefront:read')
  @ApiOperation({
    summary: 'Get editable homepage content',
  })
  getHomepage() {
    return this.storefront.getHomepage();
  }

  @Patch('homepage')
  @RequirePermissions('storefront:write')
  @ApiOperation({
    summary: 'Update homepage content',
  })
  updateHomepage(@Body() body: unknown) {
    return this.storefront.updateHomepage(validateHomepageUpdate(body));
  }

  @Post('homepage/images/:field')
  @RequirePermissions('storefront:write')
  @ApiConsumes('multipart/form-data')
  @ApiOperation({
    summary: 'Upload a homepage image',
  })
  @UseInterceptors(
    FileInterceptor('file', {
      limits: {
        fileSize: 10 * 1024 * 1024,
        files: 1,
      },
    }),
  )
  uploadHomepageImage(
    @Param('field') field: string,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.storefront.uploadHomepageImage(
      validateHomepageImageField(field),
      file,
    );
  }

  @Get('settings')
  @RequirePermissions('settings:read')
  @ApiOperation({
    summary: 'Get editable storefront settings',
  })
  getSettings() {
    return this.storefront.getSettings();
  }

  @Patch('settings')
  @RequirePermissions('settings:write')
  @ApiOperation({
    summary: 'Update storefront settings',
  })
  updateSettings(@Body() body: unknown) {
    return this.storefront.updateSettings(validateSettingsUpdate(body));
  }
}
