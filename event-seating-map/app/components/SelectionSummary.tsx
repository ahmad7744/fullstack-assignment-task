'use client';

import React from 'react';
import { useSelection } from '../contexts/SelectionContext';
import { formatCurrency, calculateTotal } from '../utils/price';
import { MAX_SELECTION } from '../types/venue';

/**
 * Selection summary panel showing selected seats and subtotal
 */
export function SelectionSummary() {
  const { selectedSeats, clearSelection } = useSelection();
  const total = calculateTotal(selectedSeats.map(s => s.price));

  return (
    <div className="bg-white dark:bg-zinc-800 rounded-lg shadow-lg border border-zinc-200 dark:border-zinc-700 overflow-hidden">
      {/* Header */}
      <div className="bg-zinc-50 px-4 py-3">
        <h2 className="text-zinc-900 font-semibold text-lg">Your Selection</h2>
        <p className="text-zinc-500 text-sm">
          {selectedSeats.length} of {MAX_SELECTION} seats selected
        </p>
      </div>

      {/* Selected seats list */}
      <div className="p-4 max-h-80 overflow-y-auto">
        {selectedSeats.length === 0 ? (
          <p className="text-zinc-500 dark:text-zinc-400 text-center py-8">
            No seats selected yet.<br />
            <span className="text-sm">Click on available seats to add them.</span>
          </p>
        ) : (
          <ul className="space-y-2" aria-live="polite">
            {selectedSeats.map((seat) => (
              <li
                key={seat.id}
                className="flex items-center justify-between py-2 px-3 bg-zinc-50 dark:bg-zinc-700 rounded-lg"
              >
                <div>
                  <span className="font-medium text-zinc-900 dark:text-white">
                    {seat.sectionLabel}
                  </span>
                  <span className="text-zinc-500 dark:text-zinc-400 text-sm ml-2">
                    Row {seat.rowIndex}, Seat {seat.col}
                  </span>
                </div>
                <span className="font-semibold text-zinc-900 dark:text-white">
                  {formatCurrency(seat.price)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Footer with total and actions */}
      <div className="border-t border-zinc-200 dark:border-zinc-700 p-4 space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-zinc-600 dark:text-zinc-300 font-medium">Subtotal</span>
          <span className="text-2xl font-bold text-zinc-900 dark:text-white">
            {formatCurrency(total)}
          </span>
        </div>

        <div className="flex gap-2">
          <button
            onClick={clearSelection}
            disabled={selectedSeats.length === 0}
            className="flex-1 px-4 py-2 text-sm font-medium text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-700 rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Clear All
          </button>
          <button
            disabled={selectedSeats.length === 0}
            className="flex-1 px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            Checkout
          </button>
        </div>
      </div>
    </div>
  );
}
