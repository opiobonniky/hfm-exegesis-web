import { useEffect, useRef } from 'react';

/** Sentinel that fires `onEnd` once the list is scrolled near its end.
 * Matches the admin lists' paging: observe against the shell's scroll root and
 * prefetch a little before the sentinel is actually visible. */
export function useScrollEnd(enabled: boolean, onEnd: () => void, rootMargin = '0px 0px 600px 0px') {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const target = ref.current;
    if (!enabled || !target || typeof IntersectionObserver === 'undefined') return;
    const root = target.closest('[data-scroll-root]') as HTMLElement | null;
    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) onEnd();
      },
      { root, rootMargin },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [enabled, onEnd, rootMargin]);
  return ref;
}
