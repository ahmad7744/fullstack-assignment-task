'use client';

import React, { memo } from 'react';
import type { Section, Seat } from '../types/venue';
import { SeatView } from './SeatView';

interface SectionViewProps {
  section: Section;
  onSeatFocus?: (seat: Seat) => void;
}

/**
 * Section component that renders all rows and seats within a section
 */
function SectionViewComponent({ section, onSeatFocus }: SectionViewProps) {
  return (
    <g
      transform={`translate(${section.transform.x}, ${section.transform.y}) scale(${section.transform.scale})`}
      aria-label={section.label}
    >
      {/* Section label */}
      <text
        x={section.rows[0]?.seats[Math.floor(section.rows[0]?.seats.length / 2)]?.x ?? 0}
        y={(section.rows[0]?.seats[0]?.y ?? 0) - 10}
        textAnchor="middle"
        fontSize="8"
        fill="#64748b"
        fontWeight="600"
        aria-hidden="true"
      >
        {section.label}
      </text>
      
      {/* Render all seats */}
      {section.rows.map((row) => (
        <g key={row.index} aria-label={`Row ${row.index}`}>
          {row.seats.map((seat) => (
            <SeatView
              key={seat.id}
              seat={seat}
              sectionId={section.id}
              sectionLabel={section.label}
              rowIndex={row.index}
              onFocus={onSeatFocus}
            />
          ))}
        </g>
      ))}
    </g>
  );
}

export const SectionView = memo(SectionViewComponent);
SectionView.displayName = 'SectionView';
