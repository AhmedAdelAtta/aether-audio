interface MediaSeed {
  productSlug: string;
  storageKey: string;
  finishSlug?: string;
  altText: string;
  isPrimary?: boolean;
  sortOrder: number;
}

function productImage(
  productSlug: string,
  suffix: string,
  altText: string,
  sortOrder: number,
  finishSlug?: string,
  isPrimary = false,
): MediaSeed {
  return {
    productSlug,
    storageKey: `products/${productSlug}/${productSlug}-${suffix}.png`,
    finishSlug,
    altText,
    sortOrder,
    isPrimary,
  };
}

export const media: MediaSeed[] = [
  // AETHER ONE

  productImage(
    'aether-one',
    'packshot',
    'AETHER ONE headphones',
    1,
    undefined,
    true,
  ),

  productImage('aether-one', 'hero', 'AETHER ONE product photography', 2),

  productImage('aether-one', 'detail', 'AETHER ONE design details', 3),

  productImage(
    'aether-one',
    'lifestyle',
    'AETHER ONE lifestyle photography',
    4,
  ),

  productImage(
    'aether-one',
    'titanium',
    'AETHER ONE in Titanium',
    5,
    'titanium',
  ),

  productImage(
    'aether-one',
    'porcelain',
    'AETHER ONE in Porcelain',
    6,
    'porcelain',
  ),

  productImage('aether-one', 'forest', 'AETHER ONE in Forest', 7, 'forest'),

  // AETHER PRO

  productImage(
    'aether-pro',
    'packshot',
    'AETHER PRO headphones',
    1,
    undefined,
    true,
  ),

  productImage('aether-pro', 'detail', 'AETHER PRO design details', 2),

  productImage(
    'aether-pro',
    'lifestyle',
    'AETHER PRO lifestyle photography',
    3,
  ),

  productImage(
    'aether-pro',
    'obsidian',
    'AETHER PRO in Obsidian',
    4,
    'obsidian',
  ),

  // AETHER AIR

  productImage(
    'aether-air',
    'packshot',
    'AETHER AIR earbuds',
    1,
    undefined,
    true,
  ),

  productImage('aether-air', 'detail', 'AETHER AIR design details', 2),

  productImage(
    'aether-air',
    'lifestyle',
    'AETHER AIR lifestyle photography',
    3,
  ),

  productImage(
    'aether-air',
    'porcelain',
    'AETHER AIR in Porcelain',
    4,
    'porcelain',
  ),

  // Studio-specific finish previews

  ...['obsidian', 'titanium', 'porcelain', 'forest'].map(
    (finish, index): MediaSeed => ({
      productSlug: 'aether-one',
      storageKey: `studio/aether-one/aether-one-${finish}.png`,
      finishSlug: finish,
      altText: `AETHER ONE Studio preview - ${finish}`,
      sortOrder: 100 + index,
      isPrimary: false,
    }),
  ),
];

export const modelAsset = {
  productSlug: 'aether-one',
  name: 'AETHER ONE Premium Headphone Model',
  version: 1,
  storageKey: 'models/aether-one/aether-one.glb',
  mimeType: 'model/gltf-binary',
};
