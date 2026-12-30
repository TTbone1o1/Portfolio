// React ref for a one-time entrance. Observe the stationary container, not the masked text.
export function revealOnView(element: HTMLElement | null) {
  if (!element || element.dataset.revealed === 'true' || !('IntersectionObserver' in window)) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  element.dataset.revealed = 'false'
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.intersectionRatio < 0.08) return
      element.dataset.revealed = 'true'
      observer.disconnect()
    },
    { threshold: 0.08 },
  )

  observer.observe(element)
  return () => observer.disconnect()
}
