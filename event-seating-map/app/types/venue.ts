/**
 * Type definitions for venue and seating data
 */

export type SeatStatus = 'available' | 'reserved' | 'sold' | 'held';

export interface Seat {
  id: string;
  col: number;
  x: number;
  y: number;
  priceTier: number;
  status: SeatStatus;
}

export interface Row {
  index: number;
  seats: Seat[];
}

export interface SectionTransform {
  x: number;
  y: number;
  scale: number;
}

export interface Section {
  id: string;
  label: string;
  transform: SectionTransform;
  rows: Row[];
}

export interface VenueMap {
  width: number;
  height: number;
}

export interface Venue {
  venueId: string;
  name: string;
  map: VenueMap;
  sections: Section[];
}

/**
 * Extended seat type with section and row info for selection tracking
 */
export interface SelectedSeat extends Seat {
  sectionId: string;
  sectionLabel: string;
  rowIndex: number;
  price: number;
}

/**
 * Price tier configuration
 */
export interface PriceTier {
  tier: number;
  price: number;
  label: string;
  color: string;
}

export const PRICE_TIERS: PriceTier[] = [
  { tier: 1, price: 50, label: 'Standard', color: '#22c55e' },
  { tier: 2, price: 75, label: 'Premium', color: '#3b82f6' },
  { tier: 3, price: 100, label: 'VIP', color: '#a855f7' },
];

/**
 * Status colors for seat rendering
 */
export const STATUS_COLORS: Record<SeatStatus, string> = {
  available: '#22c55e', // Will be overridden by price tier
  reserved: '#f59e0b',
  sold: '#6b7280',
  held: '#ef4444',
};

/**
 * Maximum number of seats a user can select
 */
export const MAX_SELECTION = 8;
