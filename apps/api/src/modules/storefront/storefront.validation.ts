import { BadRequestException } from '@nestjs/common';

import type {
  HomepageImageField,
  UpdateHomepageContentRequest,
  UpdateStorefrontSettingsRequest,
} from '@aether/shared';

const homepageTextLimits = {
  heroEyebrow: 120,
  heroHeadlineLine1: 80,
  heroHeadlineLine2: 80,
  heroHeadlineLine3: 80,
  heroDescription: 2000,
  heroImageAlt: 500,
  heroPrimaryCta: 120,
  heroSecondaryCta: 120,

  performanceHeading: 200,
  performanceCta: 120,

  craftsmanshipLabel: 120,
  craftsmanshipHeading: 200,
  craftsmanshipDescription: 3000,
  craftsmanshipImageAlt: 500,
  craftsmanshipCta: 120,

  immersionLabel: 120,
  immersionHeading: 200,
  immersionDescription: 3000,
  immersionImageAlt: 500,
  immersionCta: 120,

  listeningEyebrow: 120,
  listeningHeading: 200,
  listeningHighlight: 200,
  listeningDescription: 2000,

  studioEyebrow: 120,
  studioHeading: 200,
  studioHighlight: 200,
  studioCta: 120,

  collectionEyebrow: 120,
  collectionHeading: 200,
  collectionDescription: 2000,
  collectionCta: 120,

  closingHeading: 200,
  closingHighlight: 200,
  closingDescription: 2000,
  closingCta: 120,
} as const;

const settingsTextLimits = {
  brandName: 120,
  brandTagline: 255,
  seoTitle: 160,
  seoDescription: 500,
  footerText: 500,
} as const;

const optionalHomepageText = new Set([
  'heroEyebrow',
  'heroPrimaryCta',
  'immersionCta',
  'heroHeadlineLine2',
  'heroHeadlineLine3',
  'listeningHighlight',
  'studioHighlight',
  'closingHighlight',
]);

const imageFields = [
  'heroImageUrl',
  'craftsmanshipImageUrl',
  'immersionImageUrl',
] as const;

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function requireObject(body: unknown): Record<string, unknown> {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new BadRequestException('Request body must be an object.');
  }

  return body as Record<string, unknown>;
}

function validateText(
  field: string,
  value: unknown,
  maxLength: number,
  allowEmpty = false,
): string {
  if (typeof value !== 'string') {
    throw new BadRequestException(`${field} must be a string.`);
  }

  const text = value.trim();

  if (!allowEmpty && text.length === 0) {
    throw new BadRequestException(`${field} cannot be empty.`);
  }

  if (text.length > maxLength) {
    throw new BadRequestException(
      `${field} cannot exceed ${maxLength} characters.`,
    );
  }

  return text;
}

export function validateHomepageUpdate(
  body: unknown,
): UpdateHomepageContentRequest {
  const input = requireObject(body);

  const result: Record<string, string | null> = {};

  for (const [field, value] of Object.entries(input)) {
    if (field === 'flagshipProductId') {
      if (
        value !== null &&
        (typeof value !== 'string' || !uuidPattern.test(value))
      ) {
        throw new BadRequestException('Invalid flagship product ID.');
      }

      result[field] = value;
      continue;
    }

    if (!Object.hasOwn(homepageTextLimits, field)) {
      throw new BadRequestException(`Unsupported homepage field: ${field}.`);
    }

    const maxLength =
      homepageTextLimits[field as keyof typeof homepageTextLimits];

    result[field] = validateText(
      field,
      value,
      maxLength,
      optionalHomepageText.has(field),
    );
  }

  return result as UpdateHomepageContentRequest;
}

export function validateSettingsUpdate(
  body: unknown,
): UpdateStorefrontSettingsRequest {
  const input = requireObject(body);

  const result: Record<string, string> = {};

  for (const [field, value] of Object.entries(input)) {
    if (!Object.hasOwn(settingsTextLimits, field)) {
      throw new BadRequestException(`Unsupported settings field: ${field}.`);
    }

    const maxLength =
      settingsTextLimits[field as keyof typeof settingsTextLimits];

    result[field] = validateText(
      field,
      value,
      maxLength,
      field === 'footerText',
    );
  }

  return result as UpdateStorefrontSettingsRequest;
}

export function validateHomepageImageField(field: string): HomepageImageField {
  if (!imageFields.includes(field as HomepageImageField)) {
    throw new BadRequestException('Invalid homepage image field.');
  }

  return field as HomepageImageField;
}
