'use client';

import { useCallback } from 'react';
import type { Venue, Seat, SelectedSeat } from '../types/venue';
import { getPriceByTier } from '../utils/price';

interface AdjacentSeatsResult {
  seats: SelectedSeat[];
  sectionId: string;
  sectionLabel: string;
  rowIndex: number;
}

export function useAdjacentSeats() {
  const findAdjacentSeats = useCallback((
    venue: Venue,
    count: number,
    selectedSeatIds: Set<string>
  ): AdjacentSeatsResult | null => {
    if (count < 1 || count > 8) return null;

    for (const section of venue.sections) {
      for (const row of section.rows) {
        const availableSeats = row.seats.filter(
          seat => seat.status === 'available' && !selectedSeatIds.has(seat.id)
        );

        availableSeats.sort((a, b) => a.col - b.col);

        let consecutiveStart = 0;
        let consecutiveCount = 0;

        for (let i = 0; i < availableSeats.length; i++) {
          if (i === 0 || availableSeats[i].col === availableSeats[i - 1].col + 1) {
            consecutiveCount++;
          } else {
            consecutiveStart = i;
            consecutiveCount = 1;
          }

          if (consecutiveCount >= count) {
            const foundSeats = availableSeats.slice(
              consecutiveStart,
              consecutiveStart + count
            );

            return {
              seats: foundSeats.map(seat => ({
                ...seat,
                sectionId: section.id,
                sectionLabel: section.label,
                rowIndex: row.index,
                price: getPriceByTier(seat.priceTier),
              })),
              sectionId: section.id,
              sectionLabel: section.label,
              rowIndex: row.index,
            };
          }
        }
      }
    }

    return null;
  }, []);

  return { findAdjacentSeats };
}
