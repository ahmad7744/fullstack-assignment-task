'use client';

import { useState, useEffect, useCallback } from 'react';
import type { SelectedSeat, Seat, MAX_SELECTION } from '../types/venue';
import { getPriceByTier } from '../utils/price';

const STORAGE_KEY = 'event-seating-selection';

interface UseSeatingSelectionResult {
  selectedSeats: SelectedSeat[];
  toggleSeat: (seat: Seat, sectionId: string, sectionLabel: string, rowIndex: number) => void;
  clearSelection: () => void;
  isSelected: (seatId: string) => boolean;
  canSelect: boolean;
}

/**
 * Parse stored selection from localStorage
 */
function getStoredSelection(): SelectedSeat[] {
  if (typeof window === 'undefined') return [];
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    return JSON.parse(stored) as SelectedSeat[];
  } catch {
    return [];
  }
}

/**
 * Hook to manage seat selection with localStorage persistence
 */
export function useSeatingSelection(): UseSeatingSelectionResult {
  const [selectedSeats, setSelectedSeats] = useState<SelectedSeat[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const stored = getStoredSelection();
    setSelectedSeats(stored);
    setIsHydrated(true);
  }, []);

  // Persist to localStorage on change
  useEffect(() => {
    if (!isHydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(selectedSeats));
  }, [selectedSeats, isHydrated]);

  const isSelected = useCallback((seatId: string): boolean => {
    return selectedSeats.some(s => s.id === seatId);
  }, [selectedSeats]);

  const toggleSeat = useCallback((
    seat: Seat,
    sectionId: string,
    sectionLabel: string,
    rowIndex: number
  ) => {
    // Can't select non-available seats
    if (seat.status !== 'available') return;

    setSelectedSeats(prev => {
      const existingIndex = prev.findIndex(s => s.id === seat.id);
      
      if (existingIndex >= 0) {
        // Deselect
        return prev.filter(s => s.id !== seat.id);
      }
      
      // Check max selection limit
      if (prev.length >= 8) {
        return prev;
      }
      
      // Add to selection
      const selectedSeat: SelectedSeat = {
        ...seat,
        sectionId,
        sectionLabel,
        rowIndex,
        price: getPriceByTier(seat.priceTier),
      };
      
      return [...prev, selectedSeat];
    });
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedSeats([]);
  }, []);

  const canSelect = selectedSeats.length < 8;

  return {
    selectedSeats,
    toggleSeat,
    clearSelection,
    isSelected,
    canSelect,
  };
}
