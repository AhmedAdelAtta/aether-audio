import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import { getProductById } from '@/data/products'
import type { BagItem, ProductConfiguration } from '@/types/bag'

export const MAX_BAG_ITEM_QUANTITY = 99

interface BagState {
  items: BagItem[]
  addItem: (configuration: ProductConfiguration, quantity?: number) => number
  removeItem: (id: string) => void
  setQuantity: (id: string, quantity: number) => void
  clearBag: () => void
}

function createItemId(configuration: ProductConfiguration): string {
  return [configuration.productId, configuration.finishId, configuration.materialId].join(':')
}

export const useBagStore = create<BagState>()(
  persist(
    (set) => ({
      items: [],

      addItem: (configuration, quantity = 1) => {
        const product = getProductById(configuration.productId)

        if (
          !product ||
          !product.finishes.includes(configuration.finishId) ||
          !product.materials.includes(configuration.materialId) ||
          !Number.isSafeInteger(quantity) ||
          quantity <= 0
        ) {
          return 0
        }

        const id = createItemId(configuration)

        let addedQuantity = 0

        set((state) => {
          const existingItem = state.items.find((item) => item.id === id)

          const currentQuantity = existingItem?.quantity ?? 0

          const nextQuantity = Math.min(currentQuantity + quantity, MAX_BAG_ITEM_QUANTITY)

          addedQuantity = Math.max(0, nextQuantity - currentQuantity)

          if (addedQuantity === 0) {
            return state
          }

          if (existingItem) {
            return {
              items: state.items.map((item) =>
                item.id === id
                  ? {
                      ...item,
                      quantity: nextQuantity,
                    }
                  : item,
              ),
            }
          }

          return {
            items: [
              ...state.items,
              {
                ...configuration,
                id,
                quantity: nextQuantity,
              },
            ],
          }
        })

        return addedQuantity
      },

      removeItem: (id) => {
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        }))
      },

      setQuantity: (id, quantity) => {
        if (!Number.isSafeInteger(quantity)) return

        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter((item) => item.id !== id)
              : state.items.map((item) =>
                  item.id === id
                    ? {
                        ...item,
                        quantity: Math.min(quantity, MAX_BAG_ITEM_QUANTITY),
                      }
                    : item,
                ),
        }))
      },

      clearBag: () => set({ items: [] }),
    }),
    {
      name: 'aether-shopping-bag',
      version: 1,
      partialize: (state) => ({
        items: state.items,
      }),
    },
  ),
)
