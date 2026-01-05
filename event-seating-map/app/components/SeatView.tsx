'use client';

import React, { memo, useCallback } from 'react';
import type { Seat, SeatStatus } from '../types/venue';
import { useSelection } from '../contexts/SelectionContext';
import { useTheme } from '../contexts/ThemeContext';
import { getTierInfo } from '../utils/price';

interface SeatViewProps {
  seat: Seat;
  sectionId: string;
  sectionLabel: string;
  rowIndex: number;
  onFocus?: (seat: Seat) => void;
}

const HEAT_MAP_COLORS: Record<number, string> = {
  1: '#22c55e',
  2: '#eab308',
  3: '#ef4444',
};

function getSeatColor(
  status: SeatStatus,
  priceTier: number,
  isSelected: boolean,
  heatMapEnabled: boolean
): string {
  if (isSelected) {
    return '#fbbf24';
  }
  
  if (status !== 'available') {
    const statusColors: Record<SeatStatus, string> = {
      available: '#22c55e',
      reserved: '#f59e0b',
      sold: '#4b5563',
      held: '#ef4444',
    };
    return statusColors[status];
  }
  
  if (heatMapEnabled) {
    return HEAT_MAP_COLORS[priceTier] || HEAT_MAP_COLORS[1];
  }
  
  const tierInfo = getTierInfo(priceTier);
  return tierInfo.color;
}

function SeatViewComponent({
  seat,
  sectionId,
  sectionLabel,
  rowIndex,
  onFocus,
}: SeatViewProps) {
  const { toggleSeat, isSelected, canSelect } = useSelection();
  const { heatMapEnabled } = useTheme();
  const selected = isSelected(seat.id);
  const isAvailable = seat.status === 'available';
  const canInteract = isAvailable && (canSelect || selected);

  const handleClick = useCallback(() => {
    if (!canInteract && !selected) return;
    toggleSeat(seat, sectionId, sectionLabel, rowIndex);
  }, [seat, sectionId, sectionLabel, rowIndex, toggleSeat, canInteract, selected]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  }, [handleClick]);

  const handleFocus = useCallback(() => {
    onFocus?.(seat);
  }, [seat, onFocus]);

  const tierInfo = getTierInfo(seat.priceTier);
  const color = getSeatColor(seat.status, seat.priceTier, selected, heatMapEnabled);
  
  const ariaLabel = `Section ${sectionId}, Row ${rowIndex}, Seat ${seat.col}, $${tierInfo.price}, ${seat.status}${selected ? ', selected' : ''}`;

  return (
    <circle
      cx={seat.x}
      cy={seat.y}
      r={1.4}
      fill={color}
      stroke={selected ? '#000' : 'transparent'}
      strokeWidth={selected ? 0.3 : 0}
      role="button"
      tabIndex={isAvailable ? 0 : -1}
      aria-label={ariaLabel}
      aria-pressed={selected}
      aria-disabled={!canInteract && !selected}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      onFocus={handleFocus}
      style={{
        cursor: canInteract || selected ? 'pointer' : 'not-allowed',
        opacity: !isAvailable ? 0.5 : 1,
        outline: 'none',
      }}
      className="seat-circle"
    />
  );
}

export const SeatView = memo(SeatViewComponent, (prevProps, nextProps) => {
  return (
    prevProps.seat.id === nextProps.seat.id &&
    prevProps.seat.status === nextProps.seat.status
  );
});

SeatView.displayName = 'SeatView';
