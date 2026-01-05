'use client';

import React, { useState } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { useVenue } from '../hooks/useVenue';
import { useAdjacentSeats } from '../hooks/useAdjacentSeats';
import { useSelection } from '../contexts/SelectionContext';
import type { SelectedSeat } from '../types/venue';

interface ToolbarProps {
  onSeatsFound?: (seats: SelectedSeat[]) => void;
}

export function Toolbar({ onSeatsFound }: ToolbarProps) {
  const { theme, setTheme, heatMapEnabled, toggleHeatMap } = useTheme();
  const { venue } = useVenue();
  const { findAdjacentSeats } = useAdjacentSeats();
  const { selectedSeats, toggleSeat, canSelect } = useSelection();
  const [adjacentCount, setAdjacentCount] = useState(2);
  const [searchMessage, setSearchMessage] = useState<string | null>(null);

  const handleFindSeats = () => {
    if (!venue) return;

    const selectedIds = new Set(selectedSeats.map(s => s.id));
    const maxToFind = Math.min(adjacentCount, 8 - selectedSeats.length);

    if (maxToFind <= 0) {
      setSearchMessage('Maximum 8 seats already selected');
      setTimeout(() => setSearchMessage(null), 3000);
      return;
    }

    const result = findAdjacentSeats(venue, maxToFind, selectedIds);

    if (result) {
      result.seats.forEach(seat => {
        toggleSeat(seat, result.sectionId, result.sectionLabel, result.rowIndex);
      });
      setSearchMessage(`Found ${result.seats.length} adjacent seats in ${result.sectionLabel}, Row ${result.rowIndex}`);
      onSeatsFound?.(result.seats);
    } else {
      setSearchMessage(`No ${adjacentCount} adjacent seats available`);
    }

    setTimeout(() => setSearchMessage(null), 3000);
  };

  return (
    <div className="bg-white dark:bg-zinc-800 rounded-lg shadow-lg border border-zinc-200 dark:border-zinc-700 p-4">
      <h3 className="font-semibold text-zinc-900 dark:text-white mb-3">Tools</h3>

      <div className="space-y-4">
        <div>
          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-sm text-zinc-700 dark:text-zinc-300">Heat Map (Price Tiers)</span>
            <button
              onClick={toggleHeatMap}
              className={`relative w-11 h-6 rounded-full transition-colors ${
                heatMapEnabled ? 'bg-purple-600' : 'bg-zinc-300 dark:bg-zinc-600'
              }`}
              role="switch"
              aria-checked={heatMapEnabled}
              aria-label="Toggle heat map"
            >
              <span
                className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                  heatMapEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </label>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Color seats by price tier intensity
          </p>
        </div>

        <div className="border-t border-zinc-200 dark:border-zinc-700 pt-4">
          <label className="block text-sm text-zinc-700 dark:text-zinc-300 mb-2">
            Find Adjacent Seats
          </label>
          <div className="flex gap-2">
            <select
              value={adjacentCount}
              onChange={(e) => setAdjacentCount(Number(e.target.value))}
              className="flex-1 px-3 py-2 bg-zinc-50 dark:bg-zinc-700 border border-zinc-200 dark:border-zinc-600 rounded-lg text-sm text-zinc-900 dark:text-white"
              aria-label="Number of adjacent seats"
            >
              {[2, 3, 4, 5, 6, 7, 8].map(n => (
                <option key={n} value={n}>{n} seats</option>
              ))}
            </select>
            <button
              onClick={handleFindSeats}
              disabled={!canSelect || !venue}
              className="px-4 py-2 bg-purple-600 text-white text-sm font-medium rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Find
            </button>
          </div>
          {searchMessage && (
            <p className="text-xs text-purple-600 dark:text-purple-400 mt-2">
              {searchMessage}
            </p>
          )}
        </div>

        <div className="border-t border-zinc-200 dark:border-zinc-700 pt-4">
          <label className="block text-sm text-zinc-700 dark:text-zinc-300 mb-2">
            Theme
          </label>
          <div className="flex gap-1">
            {(['light', 'dark', 'system'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTheme(t)}
                className={`flex-1 px-3 py-2 text-xs font-medium rounded-lg transition-colors capitalize ${
                  theme === t
                    ? 'bg-purple-600 text-white'
                    : 'bg-zinc-100 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-600'
                }`}
                aria-pressed={theme === t}
              >
                {t === 'system' && (
                  <span className="inline-block mr-1">⚙️</span>
                )}
                {t === 'light' && (
                  <span className="inline-block mr-1">☀️</span>
                )}
                {t === 'dark' && (
                  <span className="inline-block mr-1">🌙</span>
                )}
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
