type WheelGesture = Pick<WheelEvent, 'deltaX' | 'deltaY' | 'deltaMode' | 'ctrlKey' | 'shiftKey'>;

// Preserve vertical wheel zoom and Ctrl+wheel trackpad pinch. Horizontal swipes
// (or Shift+wheel) pan instead of being swallowed by the zoom handler.
export function horizontalWheelPan(event: WheelGesture, viewportWidth: number): number | null {
  if (event.ctrlKey) return null;
  const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
  if (!horizontal && !event.shiftKey) return null;
  const delta = horizontal ? event.deltaX : event.deltaY;
  if (!delta) return null;
  const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewportWidth : 1;
  return delta * unit;
}
