'use client';

import React, { useState, useCallback } from 'react';
import { ThemeProvider } from './contexts/ThemeContext';
import { SelectionProvider } from './contexts/SelectionContext';
import { SeatingMap } from './components/SeatingMap';
import { SelectionSummary } from './components/SelectionSummary';
import { SeatDetails } from './components/SeatDetails';
import { Legend } from './components/Legend';
import { Toolbar } from './components/Toolbar';
import type { Seat } from './types/venue';

export default function Home() {
  const [focusedSeat, setFocusedSeat] = useState<{
    seat: Seat;
    sectionId: string;
    sectionLabel: string;
    rowIndex: number;
  } | null>(null);

  const handleSeatFocus = useCallback((
    seat: Seat,
    sectionId: string,
    sectionLabel: string,
    rowIndex: number
  ) => {
    setFocusedSeat({ seat, sectionId, sectionLabel, rowIndex });
  }, []);

  return (
    <ThemeProvider>
      <SelectionProvider>
        <div className="min-h-screen bg-gradient-to-br from-zinc-50 to-zinc-100 dark:from-zinc-950 dark:to-zinc-900">
          <header className="bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 px-4 py-4">
            <div className="max-w-7xl mx-auto flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                  Event Seating Map
                </h1>
                <p className="text-zinc-500 dark:text-zinc-400 text-sm">
                  Select up to 8 seats for your event
                </p>
              </div>
              <div className="hidden sm:flex items-center gap-4 text-sm text-zinc-500 dark:text-zinc-400">
                <span>Use Tab to navigate</span>
                <span>•</span>
                <span>Enter to select</span>
              </div>
            </div>
          </header>

          <main className="max-w-7xl mx-auto p-4">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 h-[calc(100vh-140px)]">
              <div className="lg:col-span-3 h-full min-h-[400px]">
                <SeatingMap onSeatFocus={handleSeatFocus} />
              </div>

              <div className="lg:col-span-1 space-y-4 overflow-y-auto">
                <SelectionSummary />
                
                <Toolbar />
                
                <SeatDetails
                  seat={focusedSeat?.seat ?? null}
                  sectionId={focusedSeat?.sectionId}
                  sectionLabel={focusedSeat?.sectionLabel}
                  rowIndex={focusedSeat?.rowIndex}
                />

                <Legend />
              </div>
            </div>
          </main>
        </div>
      </SelectionProvider>
    </ThemeProvider>
  );
}
