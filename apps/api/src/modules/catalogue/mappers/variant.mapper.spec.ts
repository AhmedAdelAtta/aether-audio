import { describe, expect, it } from 'vitest';

import type { InventoryRecord } from '../queries/product.select';

import {
  getAvailableQuantity,
  getAvailability,
  canPurchaseQuantity,
} from './variant.mapper';

function inventory(overrides: Partial<InventoryRecord> = {}): InventoryRecord {
  return {
    quantity: 25,
    reservedQuantity: 5,
    lowStockThreshold: 5,
    trackInventory: true,
    allowBackorder: false,
    ...overrides,
  };
}

describe('Catalogue inventory rules', () => {
  describe('getAvailableQuantity', () => {
    it('subtracts reserved stock', () => {
      expect(getAvailableQuantity(inventory())).toBe(20);
    });

    it('never returns negative availability', () => {
      expect(
        getAvailableQuantity(
          inventory({
            quantity: 2,
            reservedQuantity: 5,
          }),
        ),
      ).toBe(0);
    });

    it('returns zero when inventory is missing', () => {
      expect(getAvailableQuantity(null)).toBe(0);
    });
  });

  describe('getAvailability', () => {
    it('returns IN_STOCK above the threshold', () => {
      expect(getAvailability(inventory())).toBe('IN_STOCK');
    });

    it('returns LOW_STOCK at the threshold', () => {
      expect(
        getAvailability(
          inventory({
            quantity: 10,
            reservedQuantity: 5,
          }),
        ),
      ).toBe('LOW_STOCK');
    });

    it('returns LOW_STOCK below the threshold', () => {
      expect(
        getAvailability(
          inventory({
            quantity: 7,
            reservedQuantity: 5,
          }),
        ),
      ).toBe('LOW_STOCK');
    });

    it('returns OUT_OF_STOCK with no available units', () => {
      expect(
        getAvailability(
          inventory({
            quantity: 5,
            reservedQuantity: 5,
          }),
        ),
      ).toBe('OUT_OF_STOCK');
    });

    it('returns BACKORDER when backorders are enabled', () => {
      expect(
        getAvailability(
          inventory({
            quantity: 0,
            reservedQuantity: 0,
            allowBackorder: true,
          }),
        ),
      ).toBe('BACKORDER');
    });

    it('returns AVAILABLE when tracking is disabled', () => {
      expect(
        getAvailability(
          inventory({
            quantity: 0,
            reservedQuantity: 0,
            trackInventory: false,
          }),
        ),
      ).toBe('AVAILABLE');
    });

    it('returns OUT_OF_STOCK for missing inventory', () => {
      expect(getAvailability(null)).toBe('OUT_OF_STOCK');
    });
  });

  describe('canPurchaseQuantity', () => {
    it('allows one available unit', () => {
      expect(canPurchaseQuantity(inventory())).toBe(true);
    });

    it('allows the exact available quantity', () => {
      expect(canPurchaseQuantity(inventory(), 20)).toBe(true);
    });

    it('rejects quantities above available stock', () => {
      expect(canPurchaseQuantity(inventory(), 21)).toBe(false);
    });

    it('rejects missing inventory', () => {
      expect(canPurchaseQuantity(null, 1)).toBe(false);
    });

    it.each([0, -1, 1.5, NaN, Infinity])(
      'rejects invalid quantity %s',
      (quantity) => {
        expect(canPurchaseQuantity(inventory(), quantity)).toBe(false);
      },
    );

    it('allows backorders above available stock', () => {
      expect(
        canPurchaseQuantity(
          inventory({
            allowBackorder: true,
          }),
          50,
        ),
      ).toBe(true);
    });

    it('allows purchases without inventory tracking', () => {
      expect(
        canPurchaseQuantity(
          inventory({
            quantity: 0,
            reservedQuantity: 0,
            trackInventory: false,
          }),
          50,
        ),
      ).toBe(true);
    });

    it('rejects invalid quantities even with backorders', () => {
      expect(
        canPurchaseQuantity(
          inventory({
            allowBackorder: true,
          }),
          0,
        ),
      ).toBe(false);
    });
  });
});
