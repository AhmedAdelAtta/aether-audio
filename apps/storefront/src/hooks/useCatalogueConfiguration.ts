import { useSearchParams } from 'react-router'

import type { CatalogueProductDetail, CatalogueVariant } from '@aether/shared'

export default function useCatalogueConfiguration(product: CatalogueProductDetail) {
  const [searchParams, setSearchParams] = useSearchParams()

  const variants = product.variants

  const defaultVariant =
    product.defaultVariant ?? variants.find((variant) => variant.isDefault) ?? variants[0] ?? null

  const requestedFinish = searchParams.get('finish')
  const requestedMaterial = searchParams.get('material')

  const selectedVariant =
    variants.find(
      (variant) =>
        variant.finish.slug === (requestedFinish ?? defaultVariant?.finish.slug) &&
        variant.material.slug === (requestedMaterial ?? defaultVariant?.material.slug),
    ) ??
    variants.find((variant) => variant.finish.slug === requestedFinish) ??
    variants.find((variant) => variant.material.slug === requestedMaterial) ??
    defaultVariant

  const finishId = selectedVariant?.finish.slug ?? ''
  const materialId = selectedVariant?.material.slug ?? ''

  const availableFinishes = product.finishes.filter((finish) =>
    variants.some((variant) => variant.finish.slug === finish.slug),
  )

  const availableMaterials = product.materials.filter((material) =>
    variants.some(
      (variant) => variant.finish.slug === finishId && variant.material.slug === material.slug,
    ),
  )

  function selectVariant(variant: CatalogueVariant) {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous)

        next.set('finish', variant.finish.slug)
        next.set('material', variant.material.slug)

        return next
      },
      {
        replace: true,
        preventScrollReset: true,
      },
    )
  }

  function setFinish(value: string) {
    const variant =
      variants.find((item) => item.finish.slug === value && item.material.slug === materialId) ??
      variants.find((item) => item.finish.slug === value && item.isDefault) ??
      variants.find((item) => item.finish.slug === value)

    if (variant) selectVariant(variant)
  }

  function setMaterial(value: string) {
    const variant = variants.find(
      (item) => item.finish.slug === finishId && item.material.slug === value,
    )

    if (variant) selectVariant(variant)
  }

  function getMaterialVariant(value: string) {
    return (
      variants.find((item) => item.finish.slug === finishId && item.material.slug === value) ?? null
    )
  }

  const configurationQuery = new URLSearchParams({
    finish: finishId,
    material: materialId,
  }).toString()

  return {
    selectedVariant,
    defaultVariant,

    finishId,
    materialId,

    availableFinishes,
    availableMaterials,

    unitPrice: selectedVariant?.price ?? null,
    currency: product.currency,

    isPurchasable: selectedVariant?.isPurchasable ?? false,

    configurationQuery,

    selectVariant,
    setFinish,
    setMaterial,
    getMaterialVariant,
  }
}
