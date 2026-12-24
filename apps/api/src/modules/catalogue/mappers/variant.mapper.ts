import type { CatalogueAvailability, CatalogueVariant } from '@aether/shared';

import type { InventoryRecord, VariantRecord } from '../queries/product.select';

import { mapFinish } from './finish.mapper';
import { mapMaterial } from './material.mapper';

export function getAvailableQuantity(
  inventory: InventoryRecord | null,
): number {
  if (!inventory) {
    return 0;
  }

  return Math.max(0, inventory.quantity - inventory.reservedQuantity);
}

export function getAvailability(
  inventory: InventoryRecord | null,
): CatalogueAvailability {
  if (!inventory) {
    return 'OUT_OF_STOCK';
  }

  if (!inventory.trackInventory) {
    return 'AVAILABLE';
  }

  const available = getAvailableQuantity(inventory);

  if (available === 0) {
    return inventory.allowBackorder ? 'BACKORDER' : 'OUT_OF_STOCK';
  }

  if (available <= inventory.lowStockThreshold) {
    return 'LOW_STOCK';
  }

  return 'IN_STOCK';
}

export function canPurchaseQuantity(
  inventory: InventoryRecord | null,
  quantity = 1,
): boolean {
  if (!inventory || !Number.isInteger(quantity) || quantity < 1) {
    return false;
  }

  if (!inventory.trackInventory) {
    return true;
  }

  if (inventory.allowBackorder) {
    return true;
  }

  return getAvailableQuantity(inventory) >= quantity;
}

export function mapVariant(
  variant: VariantRecord,
  currency: string,
): CatalogueVariant {
  return {
    id: variant.id,
    sku: variant.sku,

    finish: mapFinish(variant.finish),
    material: mapMaterial(variant.material),

    price: variant.price,
    compareAtPrice: variant.compareAtPrice,
    currency,

    weightGrams: variant.weightGrams,

    isDefault: variant.isDefault,
    sortOrder: variant.sortOrder,

    availability: getAvailability(variant.inventory),

    isPurchasable: canPurchaseQuantity(variant.inventory),
  };
}
