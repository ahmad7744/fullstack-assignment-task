'use client';

import { useState, useEffect, useMemo } from 'react';
import type { Venue, Seat } from '../types/venue';

interface UseVenueResult {
  venue: Venue | null;
  loading: boolean;
  error: string | null;
  allSeats: Map<string, Seat & { sectionId: string; sectionLabel: string; rowIndex: number }>;
}

/**
 * Hook to fetch and manage venue data
 */
export function useVenue(): UseVenueResult {
  const [venue, setVenue] = useState<Venue | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchVenue = async () => {
      try {
        setLoading(true);
        const response = await fetch('/venue.json');
        if (!response.ok) {
          throw new Error('Failed to fetch venue data');
        }
        const data: Venue = await response.json();
        setVenue(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchVenue();
  }, []);

  // Create a flat map of all seats for quick lookups
  const allSeats = useMemo(() => {
    const seatMap = new Map<string, Seat & { sectionId: string; sectionLabel: string; rowIndex: number }>();
    
    if (!venue) return seatMap;

    for (const section of venue.sections) {
      for (const row of section.rows) {
        for (const seat of row.seats) {
          seatMap.set(seat.id, {
            ...seat,
            sectionId: section.id,
            sectionLabel: section.label,
            rowIndex: row.index,
          });
        }
      }
    }

    return seatMap;
  }, [venue]);

  return { venue, loading, error, allSeats };
}
