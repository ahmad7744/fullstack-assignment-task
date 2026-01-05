'use client';

import React from 'react';
import { PRICE_TIERS } from '../types/venue';

/**
 * Legend showing seat status and price tier colors
 */
export function Legend() {
  const statusItems = [
    { label: 'Available', color: '#22c55e', info: 'Click to select' },
    { label: 'Selected', color: '#fbbf24', info: 'Your selection' },
    { label: 'Reserved', color: '#f59e0b', info: 'Temporarily held' },
    { label: 'Sold', color: '#4b5563', info: 'Not available' },
    { label: 'Held', color: '#ef4444', info: 'In checkout' },
  ];

  return (
    <div className="bg-white dark:bg-zinc-800 rounded-lg p-4 shadow-lg border border-zinc-200 dark:border-zinc-700">
      <h3 className="font-semibold text-zinc-900 dark:text-white mb-3">Legend</h3>
      
      {/* Status legend */}
      <div className="mb-4">
        <h4 className="text-xs uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2">Status</h4>
        <div className="grid grid-cols-2 gap-2">
          {statusItems.map((item) => (
            <div key={item.label} className="flex items-center gap-2">
              <span
                className="w-4 h-4 rounded-full flex-shrink-0"
                style={{ backgroundColor: item.color }}
              />
              <span className="text-sm text-zinc-700 dark:text-zinc-300">{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Price tier legend */}
      <div>
        <h4 className="text-xs uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2">Price Tiers</h4>
        <div className="space-y-1">
          {PRICE_TIERS.map((tier) => (
            <div key={tier.tier} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className="w-4 h-4 rounded-full flex-shrink-0"
                  style={{ backgroundColor: tier.color }}
                />
                <span className="text-sm text-zinc-700 dark:text-zinc-300">{tier.label}</span>
              </div>
              <span className="text-sm font-medium text-zinc-900 dark:text-white">${tier.price}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
