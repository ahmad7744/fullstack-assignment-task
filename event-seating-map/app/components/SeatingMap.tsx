'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useVenue } from '../hooks/useVenue';
import { useTouchGestures } from '../hooks/useTouchGestures';
import { SectionView } from './SectionView';
import type { Seat } from '../types/venue';

interface SeatingMapProps {
  onSeatFocus?: (seat: Seat, sectionId: string, sectionLabel: string, rowIndex: number) => void;
}

export function SeatingMap({ onSeatFocus }: SeatingMapProps) {
  const { venue, loading, error, allSeats } = useVenue();
  const [mouseScale, setMouseScale] = useState(1);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const {
    scale: touchScale,
    position: touchPosition,
    handlers: touchHandlers,
    setScale: setTouchScale,
    setPosition: setTouchPosition,
    resetView: resetTouchView,
  } = useTouchGestures({ minScale: 0.5, maxScale: 4 });

  useEffect(() => {
    setIsTouchDevice('ontouchstart' in window);
  }, []);

  const scale = isTouchDevice ? touchScale : mouseScale;
  const position = isTouchDevice ? touchPosition : mousePosition;

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    setMouseScale(prev => Math.min(Math.max(prev * delta, 0.5), 4));
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button === 0) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - mousePosition.x, y: e.clientY - mousePosition.y });
    }
  }, [mousePosition]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (isDragging) {
      setMousePosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }
  }, [isDragging, dragStart]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleSeatFocus = useCallback((seat: Seat) => {
    const seatInfo = allSeats.get(seat.id);
    if (seatInfo && onSeatFocus) {
      onSeatFocus(seat, seatInfo.sectionId, seatInfo.sectionLabel, seatInfo.rowIndex);
    }
  }, [allSeats, onSeatFocus]);

  const zoomIn = useCallback(() => {
    if (isTouchDevice) {
      setTouchScale(touchScale * 1.2);
    } else {
      setMouseScale(prev => Math.min(prev * 1.2, 4));
    }
  }, [isTouchDevice, touchScale, setTouchScale]);

  const zoomOut = useCallback(() => {
    if (isTouchDevice) {
      setTouchScale(touchScale * 0.8);
    } else {
      setMouseScale(prev => Math.max(prev * 0.8, 0.5));
    }
  }, [isTouchDevice, touchScale, setTouchScale]);

  const resetView = useCallback(() => {
    if (isTouchDevice) {
      resetTouchView();
    } else {
      setMouseScale(1);
      setMousePosition({ x: 0, y: 0 });
    }
  }, [isTouchDevice, resetTouchView]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '+' || e.key === '=') {
        zoomIn();
      } else if (e.key === '-') {
        zoomOut();
      } else if (e.key === '0') {
        resetView();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [zoomIn, zoomOut, resetView]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full bg-zinc-100 dark:bg-zinc-900 rounded-lg">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-zinc-600 dark:text-zinc-400">Loading venue...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full bg-red-50 dark:bg-red-900/20 rounded-lg">
        <div className="text-center text-red-600 dark:text-red-400">
          <p className="font-semibold">Error loading venue</p>
          <p className="text-sm">{error}</p>
        </div>
      </div>
    );
  }

  if (!venue) {
    return null;
  }

  return (
    <div className="relative h-full overflow-hidden bg-zinc-100 dark:bg-zinc-900 rounded-lg">
      <div className="absolute top-4 left-4 z-10 bg-white/90 dark:bg-zinc-800/90 backdrop-blur px-4 py-2 rounded-lg shadow">
        <h2 className="font-bold text-lg text-zinc-900 dark:text-white">{venue.name}</h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          {venue.sections.reduce((total, s) => total + s.rows.reduce((t, r) => t + r.seats.length, 0), 0).toLocaleString()} seats
        </p>
      </div>

      <div className="absolute top-4 right-4 z-10 flex flex-col gap-1">
        <button
          onClick={zoomIn}
          className="w-10 h-10 bg-white dark:bg-zinc-800 rounded-lg shadow flex items-center justify-center text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-colors"
          aria-label="Zoom in"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
        </button>
        <button
          onClick={zoomOut}
          className="w-10 h-10 bg-white dark:bg-zinc-800 rounded-lg shadow flex items-center justify-center text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-colors"
          aria-label="Zoom out"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
          </svg>
        </button>
        <button
          onClick={resetView}
          className="w-10 h-10 bg-white dark:bg-zinc-800 rounded-lg shadow flex items-center justify-center text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-colors"
          aria-label="Reset view"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
          </svg>
        </button>
      </div>

      <div className="absolute bottom-4 right-4 z-10 bg-white/90 dark:bg-zinc-800/90 backdrop-blur px-3 py-1 rounded-full shadow text-sm text-zinc-600 dark:text-zinc-400">
        {Math.round(scale * 100)}%
      </div>

      <div
        ref={containerRef}
        className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={touchHandlers.onTouchStart}
        onTouchMove={touchHandlers.onTouchMove}
        onTouchEnd={touchHandlers.onTouchEnd}
      >
        <svg
          width="100%"
          height="100%"
          viewBox={`0 0 ${venue.map.width} ${venue.map.height}`}
          preserveAspectRatio="xMidYMid meet"
          style={{
            transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
            transformOrigin: 'center center',
            transition: isDragging ? 'none' : 'transform 0.1s ease-out',
          }}
          role="application"
          aria-label="Interactive seating map"
        >
          <rect
            x={venue.map.width / 2 - 150}
            y={180}
            width={300}
            height={60}
            rx={8}
            fill="url(#stageGradient)"
            stroke="#374151"
            strokeWidth={2}
          />
          <text
            x={venue.map.width / 2}
            y={215}
            textAnchor="middle"
            fill="white"
            fontSize={16}
            fontWeight="bold"
          >
            STAGE
          </text>

          <defs>
            <linearGradient id="stageGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#4b5563" />
              <stop offset="100%" stopColor="#1f2937" />
            </linearGradient>
          </defs>

          {venue.sections.map((section) => (
            <SectionView
              key={section.id}
              section={section}
              onSeatFocus={handleSeatFocus}
            />
          ))}
        </svg>
      </div>

      <div className="absolute bottom-4 left-4 z-10 bg-white/90 dark:bg-zinc-800/90 backdrop-blur px-3 py-2 rounded-lg shadow text-xs text-zinc-600 dark:text-zinc-400">
        <p>{isTouchDevice ? 'Pinch to zoom • Drag to pan' : 'Scroll to zoom • Drag to pan'} • Click seat to select</p>
      </div>
    </div>
  );
}
