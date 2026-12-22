import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import { getProductById } from '@/data/products'
import type { BagItem, ProductConfiguration } from '@/types/bag'

const MAX_QUANTITY = 99

interface BagState {
  items: BagItem[]
  addItem: (configuration: ProductConfiguration) => void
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

      addItem: (configuration) => {
        const product = getProductById(configuration.productId)

        if (
          !product ||
          !product.finishes.includes(configuration.finishId) ||
          !product.materials.includes(configuration.materialId)
        ) {
          return
        }

        const id = createItemId(configuration)

        set((state) => {
          const existingItem = state.items.find((item) => item.id === id)

          if (existingItem) {
            return {
              items: state.items.map((item) =>
                item.id === id
                  ? {
                      ...item,
                      quantity: Math.min(item.quantity + 1, MAX_QUANTITY),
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
                quantity: 1,
              },
            ],
          }
        })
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
                        quantity: Math.min(quantity, MAX_QUANTITY),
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
