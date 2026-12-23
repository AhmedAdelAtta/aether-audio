import { mkdir, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

import * as catalogue from '../src/data/products'

interface ProductContent {
  id: string
  tagline: string
  description: string
}

function isProductContent(value: unknown): value is ProductContent {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const product = value as Record<string, unknown>

  return (
    typeof product.id === 'string' &&
    typeof product.tagline === 'string' &&
    typeof product.description === 'string'
  )
}

async function main(): Promise<void> {
  const requiredIds = ['aether-one', 'aether-pro', 'aether-air']

  const products = Object.values(catalogue)
    .filter(
      (value): value is ProductContent[] =>
        Array.isArray(value) && value.length > 0 && value.every(isProductContent),
    )
    .find((items) => requiredIds.every((id) => items.some((item) => item.id === id)))

  if (!products) {
    throw new Error('Unable to identify the storefront product catalogue.')
  }

  const content = products
    .filter((product) => requiredIds.includes(product.id))
    .map(({ id, tagline, description }) => ({
      id,
      tagline,
      description,
    }))

  const outputPath = fileURLToPath(
    new URL('../../api/prisma/seeds/generated/product-content.json', import.meta.url),
  )

  await mkdir(dirname(outputPath), {
    recursive: true,
  })

  await writeFile(outputPath, JSON.stringify(content, null, 2) + '\n', 'utf8')

  console.log(`Exported content for ${content.length} products.`)
}

main().catch((error: unknown) => {
  console.error('Catalogue export failed:', error)
  process.exitCode = 1
})
