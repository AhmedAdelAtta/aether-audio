import { copyFile, mkdir, stat } from 'node:fs/promises';

import { dirname, join, resolve } from 'node:path';

import { fileURLToPath } from 'node:url';

import { constants } from 'node:fs';

const scriptDirectory = dirname(fileURLToPath(import.meta.url));

const apiDirectory = resolve(scriptDirectory, '..');

const seedAssets = join(apiDirectory, 'seed-assets');

const storageDirectory = join(apiDirectory, 'storage');

const productImages = {
  'aether-one': [
    'aether-one-packshot.png',
    'aether-one-hero.png',
    'aether-one-detail.png',
    'aether-one-lifestyle.png',
    'aether-one-titanium.png',
    'aether-one-porcelain.png',
    'aether-one-forest.png',
  ],

  'aether-pro': [
    'aether-pro-packshot.png',
    'aether-pro-detail.png',
    'aether-pro-lifestyle.png',
    'aether-pro-obsidian.png',
  ],

  'aether-air': [
    'aether-air-packshot.png',
    'aether-air-detail.png',
    'aether-air-lifestyle.png',
    'aether-air-porcelain.png',
  ],
};

const studioImages = [
  'aether-one-obsidian.png',
  'aether-one-titanium.png',
  'aether-one-porcelain.png',
  'aether-one-forest.png',
];

const assets = [];

for (const [product, images] of Object.entries(productImages)) {
  for (const image of images) {
    assets.push({
      source: join(seedAssets, 'images', image),
      destination: join(storageDirectory, 'products', product, image),
    });
  }
}

for (const image of studioImages) {
  assets.push({
    source: join(seedAssets, 'images', 'studio', image),
    destination: join(storageDirectory, 'studio', 'aether-one', image),
  });
}

assets.push(
  {
    source: join(seedAssets, 'models', 'aether-one.glb'),
    destination: join(
      storageDirectory,
      'models',
      'aether-one',
      'aether-one.glb',
    ),
  },
  {
    source: join(seedAssets, 'hero.png'),
    destination: join(storageDirectory, 'homepage', 'hero.png'),
  },
);

async function syncAssets() {
  console.log('==============================');
  console.log('AETHER asset synchronization');
  console.log('==============================');

  // Validate every source before copying.
  for (const asset of assets) {
    const metadata = await stat(asset.source);

    if (!metadata.isFile() || metadata.size === 0) {
      throw new Error(`Invalid source asset: ${asset.source}`);
    }
  }

  let totalBytes = 0;

  for (const asset of assets) {
    await mkdir(dirname(asset.destination), { recursive: true });

    try {
      await copyFile(asset.source, asset.destination, constants.COPYFILE_EXCL);
    } catch (error) {
      if (error?.code !== 'EEXIST') {
        throw error;
      }

      console.log(
        `Preserved: ${asset.destination.replace(`${storageDirectory}/`, '')}`,
      );

      const metadata = await stat(asset.destination);

      totalBytes += metadata.size;

      continue;
    }

    const metadata = await stat(asset.destination);

    totalBytes += metadata.size;

    console.log(
      `Copied: ${asset.destination.replace(`${storageDirectory}/`, '')}`,
    );
  }

  console.log('\nSynchronization summary:');

  console.table({
    'Assets available': assets.length,
    'Total size (MB)': (totalBytes / 1024 / 1024).toFixed(2),
  });

  console.log('Asset synchronization successful.');
}

syncAssets().catch((error) => {
  console.error('Asset synchronization failed:', error);

  process.exitCode = 1;
});
