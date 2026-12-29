import { useRef } from 'react';

// Leave vertical scrolling and pinch zoom to the browser. A swipe on a
// linked photograph must not also activate the link when the finger lifts.
export default function usePhotoSwipe(move) {
  const start = useRef(null);
  const swiped = useRef(false);
  return {
    onTouchStart({ touches }) {
      swiped.current = false;
      start.current = touches.length === 1 ? touches[0] : null;
    },
    onTouchCancel() {
      start.current = null;
    },
    onTouchEnd({ changedTouches }) {
      const from = start.current;
      start.current = null;
      if (!from) return;
      const to = changedTouches[0];
      const dx = to.clientX - from.clientX;
      const dy = to.clientY - from.clientY;
      if (Math.abs(dx) < 36 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      swiped.current = true;
      move(dx < 0 ? 1 : -1);
    },
    onClickCapture(event) {
      if (swiped.current && event.detail && event.nativeEvent.pointerType !== 'mouse') {
        event.preventDefault();
        event.stopPropagation();
      }
      swiped.current = false;
    },
  };
}
