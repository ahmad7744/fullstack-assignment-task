'use client';

import { useCallback, useRef, useState } from 'react';

interface TouchGestureState {
  scale: number;
  position: { x: number; y: number };
}

interface UseTouchGesturesOptions {
  minScale?: number;
  maxScale?: number;
  initialScale?: number;
  initialPosition?: { x: number; y: number };
}

interface UseTouchGesturesResult {
  scale: number;
  position: { x: number; y: number };
  handlers: {
    onTouchStart: (e: React.TouchEvent) => void;
    onTouchMove: (e: React.TouchEvent) => void;
    onTouchEnd: (e: React.TouchEvent) => void;
  };
  setScale: (scale: number) => void;
  setPosition: (position: { x: number; y: number }) => void;
  resetView: () => void;
}

export function useTouchGestures(options: UseTouchGesturesOptions = {}): UseTouchGesturesResult {
  const {
    minScale = 0.5,
    maxScale = 4,
    initialScale = 1,
    initialPosition = { x: 0, y: 0 },
  } = options;

  const [scale, setScaleState] = useState(initialScale);
  const [position, setPositionState] = useState(initialPosition);

  const touchRef = useRef<{
    startDistance: number;
    startScale: number;
    startPosition: { x: number; y: number };
    startCenter: { x: number; y: number };
    isTwoFinger: boolean;
  } | null>(null);

  const getDistance = (touches: React.TouchList): number => {
    if (touches.length < 2) return 0;
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const getCenter = (touches: React.TouchList): { x: number; y: number } => {
    if (touches.length < 2) {
      return { x: touches[0].clientX, y: touches[0].clientY };
    }
    return {
      x: (touches[0].clientX + touches[1].clientX) / 2,
      y: (touches[0].clientY + touches[1].clientY) / 2,
    };
  };

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      e.preventDefault();
      touchRef.current = {
        startDistance: getDistance(e.touches),
        startScale: scale,
        startPosition: position,
        startCenter: getCenter(e.touches),
        isTwoFinger: true,
      };
    } else if (e.touches.length === 1) {
      touchRef.current = {
        startDistance: 0,
        startScale: scale,
        startPosition: position,
        startCenter: { x: e.touches[0].clientX, y: e.touches[0].clientY },
        isTwoFinger: false,
      };
    }
  }, [scale, position]);

  const onTouchMove = useCallback((e: React.TouchEvent) => {
    if (!touchRef.current) return;

    if (e.touches.length === 2 && touchRef.current.isTwoFinger) {
      e.preventDefault();

      const currentDistance = getDistance(e.touches);
      const currentCenter = getCenter(e.touches);

      const scaleRatio = currentDistance / touchRef.current.startDistance;
      const newScale = Math.min(
        Math.max(touchRef.current.startScale * scaleRatio, minScale),
        maxScale
      );

      const dx = currentCenter.x - touchRef.current.startCenter.x;
      const dy = currentCenter.y - touchRef.current.startCenter.y;

      setScaleState(newScale);
      setPositionState({
        x: touchRef.current.startPosition.x + dx,
        y: touchRef.current.startPosition.y + dy,
      });
    } else if (e.touches.length === 1 && !touchRef.current.isTwoFinger) {
      const dx = e.touches[0].clientX - touchRef.current.startCenter.x;
      const dy = e.touches[0].clientY - touchRef.current.startCenter.y;

      setPositionState({
        x: touchRef.current.startPosition.x + dx,
        y: touchRef.current.startPosition.y + dy,
      });
    }
  }, [minScale, maxScale]);

  const onTouchEnd = useCallback(() => {
    touchRef.current = null;
  }, []);

  const setScale = useCallback((newScale: number) => {
    setScaleState(Math.min(Math.max(newScale, minScale), maxScale));
  }, [minScale, maxScale]);

  const setPosition = useCallback((newPosition: { x: number; y: number }) => {
    setPositionState(newPosition);
  }, []);

  const resetView = useCallback(() => {
    setScaleState(initialScale);
    setPositionState(initialPosition);
  }, [initialScale, initialPosition]);

  return {
    scale,
    position,
    handlers: {
      onTouchStart,
      onTouchMove,
      onTouchEnd,
    },
    setScale,
    setPosition,
    resetView,
  };
}
