import { useEffect } from 'react';

/**
 * Adds an IntersectionObserver to ref that adds class 'visible' when element
 * enters the viewport, triggering CSS fade-up transitions.
 */
export default function useFadeUp(ref, threshold = 0.15) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target); // fire once
        }
      },
      { threshold }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, threshold]);
}
