'use client';

import React, { createContext, useContext, ReactNode } from 'react';
import { useSeatingSelection } from '../hooks/useSeatingSelection';
import type { SelectedSeat, Seat } from '../types/venue';

interface SelectionContextValue {
  selectedSeats: SelectedSeat[];
  toggleSeat: (seat: Seat, sectionId: string, sectionLabel: string, rowIndex: number) => void;
  clearSelection: () => void;
  isSelected: (seatId: string) => boolean;
  canSelect: boolean;
}

const SelectionContext = createContext<SelectionContextValue | null>(null);

interface SelectionProviderProps {
  children: ReactNode;
}

/**
 * Provider component for seat selection state
 */
export function SelectionProvider({ children }: SelectionProviderProps) {
  const selectionState = useSeatingSelection();

  return (
    <SelectionContext.Provider value={selectionState}>
      {children}
    </SelectionContext.Provider>
  );
}

/**
 * Hook to access selection context
 */
export function useSelection(): SelectionContextValue {
  const context = useContext(SelectionContext);
  if (!context) {
    throw new Error('useSelection must be used within a SelectionProvider');
  }
  return context;
}
