import { useDebounceFn, useEventListener } from '@vueuse/core';
import type { Ref, ShallowRef } from 'vue';
import { clampDepth } from './zoomLayers';

const WHEEL_SPEED = 0.0022;

/** Mouse wheel, trackpad and two-finger pinch on `area` move `depth`; it settles on the nearest stage afterwards. */
export function useZoomGestures(area: Readonly<ShallowRef<HTMLElement | null>>, depth: Ref<number>, stages: () => number) {
  const settle = useDebounceFn(() => {
    depth.value = Math.round(depth.value);
  }, 260);

  function move(by: number) {
    depth.value = clampDepth(depth.value + by, stages());
    settle();
  }

  useEventListener(
    area,
    'wheel',
    (event: WheelEvent) => {
      const outwards = event.deltaY > 0;
      // at either end the wheel scrolls the page, so nobody gets stuck on the scene
      if ((outwards && depth.value <= 0) || (!outwards && depth.value >= stages() - 1)) {
        return;
      }
      event.preventDefault();
      // one notch of a mouse wheel is about 100, but some report 1000 or 3 lines
      const pixels = event.deltaMode === WheelEvent.DOM_DELTA_PIXEL ? event.deltaY : event.deltaY * 34;
      move(-Math.max(-260, Math.min(260, pixels)) * WHEEL_SPEED);
    },
    { passive: false },
  );

  let apart = 0;
  const distance = ([a, b]: TouchList) => Math.hypot(a!.clientX - b!.clientX, a!.clientY - b!.clientY);
  useEventListener(area, 'touchstart', (event: TouchEvent) => {
    apart = event.touches.length === 2 ? distance(event.touches) : 0;
  });
  useEventListener(area, 'touchmove', (event: TouchEvent) => {
    if (event.touches.length === 2 && apart > 0) {
      const now = distance(event.touches);
      move(Math.log2(now / apart) * 1.4);
      apart = now;
    }
  });
}
