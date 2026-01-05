'use client';

import React from 'react';
import type { Seat } from '../types/venue';
import { getTierInfo, formatCurrency } from '../utils/price';

interface SeatDetailsProps {
  seat: Seat | null;
  sectionId?: string;
  sectionLabel?: string;
  rowIndex?: number;
}

/**
 * Status badge component
 */
function StatusBadge({ status }: { status: string }) {
  const statusConfig: Record<string, { bg: string; text: string }> = {
    available: { bg: 'bg-green-100', text: 'text-green-800' },
    reserved: { bg: 'bg-amber-100', text: 'text-amber-800' },
    sold: { bg: 'bg-gray-100', text: 'text-gray-800' },
    held: { bg: 'bg-red-100', text: 'text-red-800' },
  };

  const config = statusConfig[status] ?? statusConfig.available;

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize ${config.bg} ${config.text}`}>
      {status}
    </span>
  );
}

/**
 * Seat details panel/tooltip showing information about focused seat
 */
export function SeatDetails({ seat, sectionId, sectionLabel, rowIndex }: SeatDetailsProps) {
  if (!seat) {
    return (
      <div className="bg-white dark:bg-zinc-800 rounded-lg p-4 shadow-lg border border-zinc-200 dark:border-zinc-700">
        <p className="text-zinc-500 dark:text-zinc-400 text-sm">
          Hover or focus on a seat to see details
        </p>
      </div>
    );
  }

  const tierInfo = getTierInfo(seat.priceTier);
  const price = formatCurrency(tierInfo.price);

  return (
    <div className="bg-white dark:bg-zinc-800 rounded-lg p-4 shadow-lg border border-zinc-200 dark:border-zinc-700">
      <div className="flex items-start justify-between mb-3">
        <h3 className="font-semibold text-zinc-900 dark:text-white">
          Seat {sectionId}-{rowIndex}-{String(seat.col).padStart(2, '0')}
        </h3>
        <StatusBadge status={seat.status} />
      </div>
      
      <dl className="space-y-2 text-sm">
        <div className="flex justify-between">
          <dt className="text-zinc-500 dark:text-zinc-400">Section</dt>
          <dd className="text-zinc-900 dark:text-white font-medium">{sectionLabel}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-zinc-500 dark:text-zinc-400">Row</dt>
          <dd className="text-zinc-900 dark:text-white font-medium">{rowIndex}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-zinc-500 dark:text-zinc-400">Seat</dt>
          <dd className="text-zinc-900 dark:text-white font-medium">{seat.col}</dd>
        </div>
        <div className="flex justify-between items-center">
          <dt className="text-zinc-500 dark:text-zinc-400">Tier</dt>
          <dd className="flex items-center gap-2">
            <span 
              className="w-3 h-3 rounded-full" 
              style={{ backgroundColor: tierInfo.color }}
            />
            <span className="text-zinc-900 dark:text-white font-medium">
              {tierInfo.label}
            </span>
          </dd>
        </div>
        <div className="flex justify-between pt-2 border-t border-zinc-200 dark:border-zinc-700">
          <dt className="text-zinc-500 dark:text-zinc-400">Price</dt>
          <dd className="text-zinc-900 dark:text-white font-bold text-lg">{price}</dd>
        </div>
      </dl>

      {seat.status === 'available' && (
        <p className="mt-3 text-xs text-green-600 dark:text-green-400">
          Click or press Enter to select
        </p>
      )}
    </div>
  );
}
