import {
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  RepeatWrapping,
  RGBAFormat,
  SRGBColorSpace,
} from 'three'

type TextureKind = 'carbon' | 'leather'

export function createMaterialTexture(kind: TextureKind) {
  const size = 128
  const pixels = new Uint8Array(size * size * 4)

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const index = (y * size + x) * 4

      let value: number

      if (kind === 'carbon') {
        const blockX = Math.floor(x / 16)
        const blockY = Math.floor(y / 16)

        const horizontal = (blockX + blockY) % 2 === 0

        const fibre = horizontal ? Math.sin((y * Math.PI) / 2) : Math.sin((x * Math.PI) / 2)

        const ridge = horizontal
          ? Math.sin(((x % 16) / 16) * Math.PI)
          : Math.sin(((y % 16) / 16) * Math.PI)

        value = (horizontal ? 66 : 40) + fibre * 7 + ridge * 15
      } else {
        const noise = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453

        value = 110 + (noise - Math.floor(noise)) * 90
      }

      pixels[index] = value
      pixels[index + 1] = value
      pixels[index + 2] = value
      pixels[index + 3] = 255
    }
  }

  const texture = new DataTexture(pixels, size, size, RGBAFormat)

  texture.wrapS = RepeatWrapping
  texture.wrapT = RepeatWrapping

  texture.repeat.set(kind === 'carbon' ? 8 : 12, kind === 'carbon' ? 8 : 12)

  texture.magFilter = LinearFilter
  texture.minFilter = LinearMipmapLinearFilter
  texture.generateMipmaps = true

  if (kind === 'carbon') {
    texture.colorSpace = SRGBColorSpace
  }

  texture.needsUpdate = true

  return texture
}
