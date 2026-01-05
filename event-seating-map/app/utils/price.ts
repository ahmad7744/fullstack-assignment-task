import { PRICE_TIERS } from '../types/venue';

/**
 * Get price for a given tier
 */
export function getPriceByTier(tier: number): number {
  const priceTier = PRICE_TIERS.find(pt => pt.tier === tier);
  return priceTier?.price ?? 50; // Default to standard price
}

/**
 * Get tier info by tier number
 */
export function getTierInfo(tier: number) {
  return PRICE_TIERS.find(pt => pt.tier === tier) ?? PRICE_TIERS[0];
}

/**
 * Format currency for display
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

/**
 * Calculate total for selected seats
 */
export function calculateTotal(prices: number[]): number {
  return prices.reduce((sum, price) => sum + price, 0);
}
