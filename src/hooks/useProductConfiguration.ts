import { useSearchParams } from 'react-router'

import { materials } from '@/data/products'

import type { Product, FinishId, MaterialId } from '@/types/product'

import type { ProductConfiguration } from '@/types/bag'

export default function useProductConfiguration(product: Product) {
  const [searchParams, setSearchParams] = useSearchParams()

  const finishParam = searchParams.get('finish')
  const materialParam = searchParams.get('material')

  const finishId =
    product.finishes.find((finish) => finish === finishParam) ?? product.defaultFinish

  const materialId =
    product.materials.find((material) => material === materialParam) ?? product.defaultMaterial

  function setFinish(value: FinishId) {
    if (!product.finishes.includes(value)) return

    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous)

        next.set('finish', value)

        return next
      },
      {
        replace: true,
        preventScrollReset: true,
      },
    )
  }

  function setMaterial(value: MaterialId) {
    if (!product.materials.includes(value)) return

    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous)

        next.set('material', value)

        return next
      },
      {
        replace: true,
        preventScrollReset: true,
      },
    )
  }

  const configuration: ProductConfiguration = {
    productId: product.id,
    finishId,
    materialId,
  }

  const unitPrice = product.price + materials[materialId].priceAdjustment

  const configurationQuery = new URLSearchParams({
    finish: finishId,
    material: materialId,
  }).toString()

  return {
    finishId,
    materialId,
    configuration,
    configurationQuery,
    unitPrice,
    setFinish,
    setMaterial,
  }
}
