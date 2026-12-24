import { useCallback } from 'react'

import { catalogueApi } from '@/services/catalogue'
import { ApiError, resolveAssetUrl } from '@/services/api'

import { useBagStore } from '@/stores/useBagStore'

import type { BagItem, ResolvedBagItem } from '@/types/bag'

import useCatalogueQuery from '@/hooks/useCatalogueQuery'

function unavailableItem(item: BagItem): ResolvedBagItem {
  return {
    ...item,

    variantId: null,
    productName: item.productId,
    productSlug: item.productId,
    tagline: '',
    finishName: item.finishId,
    finishHex: '',
    materialName: item.materialId,
    imageUrl: '',
    imageAlt: '',
    unitPrice: 0,
    currency: 'USD',
    isPurchasable: false,
  }
}

export async function resolveBagItems(
  items: BagItem[],
  signal?: AbortSignal,
): Promise<ResolvedBagItem[]> {
  const productSlugs = [...new Set(items.map((item) => item.productId))]

  const products = await Promise.all(
    productSlugs.map(async (slug) => {
      try {
        return await catalogueApi.getProduct(slug, signal)
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          return null
        }

        throw error
      }
    }),
  )

  return Promise.all(
    items.map(async (item) => {
      const product = products.find((entry) => entry?.slug === item.productId)

      if (!product) {
        return unavailableItem(item)
      }

      const variant = product.variants.find(
        (entry) => entry.finish.slug === item.finishId && entry.material.slug === item.materialId,
      )

      if (!variant) {
        return {
          ...unavailableItem(item),
          productName: product.name,
          productSlug: product.slug,
        }
      }

      const configuration = await catalogueApi.configure(
        product.slug,
        {
          finishSlug: item.finishId,
          materialSlug: item.materialId,
          quantity: item.quantity,
        },
        signal,
      )

      const images = product.media
        .filter((media) => media.type === 'IMAGE' && media.purpose === 'PRODUCT')
        .sort((first, second) => first.sortOrder - second.sortOrder)

      const image =
        images.find((media) => media.finishSlug === item.finishId && media.isPrimary) ??
        images.find((media) => media.finishSlug === item.finishId) ??
        product.primaryImage ??
        images[0] ??
        null

      return {
        ...item,

        variantId: variant.id,
        productName: product.name,
        productSlug: product.slug,
        tagline: product.tagline ?? '',

        finishName: variant.finish.name,
        finishHex: variant.finish.hexColor,

        materialName: variant.material.name,

        imageUrl: resolveAssetUrl(image?.url),
        imageAlt: image?.altText ?? product.name,

        unitPrice: configuration.unitPrice,
        currency: configuration.currency,

        isPurchasable: configuration.canPurchase && configuration.currency === 'USD',
      }
    }),
  )
}

export default function useResolvedBag() {
  const storedItems = useBagStore((state) => state.items)

  const loadItems = useCallback(
    (signal: AbortSignal) => resolveBagItems(storedItems, signal),
    [storedItems],
  )

  const query = useCatalogueQuery(`bag:${JSON.stringify(storedItems)}`, loadItems)

  const items = query.data ?? []

  return {
    items,
    storedItems,

    isLoading: storedItems.length > 0 && query.isLoading,

    error: query.error,
    retry: query.retry,

    hasUnavailableItems: items.some((item) => !item.isPurchasable),
  }
}
