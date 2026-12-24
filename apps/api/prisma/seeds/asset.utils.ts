import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const storageDirectory = resolve(process.cwd(), 'storage');

const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

export function getAssetUrl(storageKey: string): string {
  return `/assets/${storageKey}`;
}

export async function getImageMetadata(storageKey: string) {
  const file = await readFile(resolve(storageDirectory, storageKey));

  if (
    file.length < 33 ||
    !file.subarray(0, 8).equals(PNG_SIGNATURE) ||
    file.toString('ascii', 12, 16) !== 'IHDR'
  ) {
    throw new Error(`Invalid PNG asset: ${storageKey}`);
  }

  const width = file.readUInt32BE(16);
  const height = file.readUInt32BE(20);

  if (width === 0 || height === 0) {
    throw new Error(`Invalid image dimensions: ${storageKey}`);
  }

  return {
    width,
    height,
    fileSize: file.length,
    mimeType: 'image/png',
  };
}

export async function getModelMetadata(storageKey: string) {
  const file = await readFile(resolve(storageDirectory, storageKey));

  if (file.length < 20 || file.toString('ascii', 0, 4) !== 'glTF') {
    throw new Error(`Invalid GLB asset: ${storageKey}`);
  }

  const gltfVersion = file.readUInt32LE(4);
  const declaredLength = file.readUInt32LE(8);

  if (gltfVersion !== 2 || declaredLength !== file.length) {
    throw new Error(`Invalid GLB header: ${storageKey}`);
  }

  return {
    fileSize: file.length,
    mimeType: 'model/gltf-binary',
    checksum: createHash('sha256').update(file).digest('hex'),
  };
}
