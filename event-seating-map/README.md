# Event Seating Map

An interactive seating map application built with React, TypeScript, and Next.js 16.

## Architecture & Trade-offs

### Rendering Approach

The application uses **SVG-based rendering** with React components. Each seat is rendered as a `<circle>` element positioned using absolute coordinates from the venue data. This approach was chosen over Canvas for its native accessibility support (aria-labels, keyboard navigation) and CSS styling integration.

**Trade-off**: SVG can be slower than Canvas for extremely large datasets (50k+ elements), but with React.memo and stable callbacks, the app maintains smooth performance with 15,000 seats. For even larger venues, a viewport virtualization layer could be added.

### State Management

Uses **React Context + custom hooks** instead of a heavier state management library like Redux. The selection state is minimal (max 8 seats) and doesn't require complex state transitions.

**Trade-off**: Context causes re-renders of consuming components, but with memoization, only SeatView components whose selection state changes will actually re-render.

### Performance Optimizations

1. **React.memo** on SeatView with custom comparison function
2. **useCallback** for stable event handlers
3. **Flat seat lookup Map** for O(1) seat access by ID
4. **CSS transforms** for zoom/pan (GPU accelerated)

### Persistence

Uses **localStorage** for selection persistence. The selection is serialized on each change and restored on page load via useEffect hydration pattern.

## Running the Application

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Features

- ✅ Interactive SVG seating map with 15,000 seats
- ✅ Click and keyboard (Enter/Space) seat selection
- ✅ Maximum 8 seat selection limit
- ✅ Live selection summary with subtotal
- ✅ Seat details panel on hover/focus
- ✅ localStorage persistence across reloads
- ✅ Zoom/pan controls (scroll + drag)
- ✅ Responsive desktop and mobile layouts
- ✅ Accessibility: aria-labels, focus outlines, keyboard navigation
- ✅ Dark mode support

## TODOs / Future Improvements

- [ ] Add unit tests with Jest + React Testing Library
- [ ] Implement arrow key navigation between seats
- [ ] Add viewport virtualization for 50k+ seats
- [ ] Add touch pinch-zoom for mobile
- [ ] Integrate with actual ticketing backend

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS 4
- **State**: React Context + custom hooks
