/**
 * Lightweight runtime detection for mobile / coarse-pointer / reduced-motion devices.
 * Used to keep desktop visuals untouched while preventing GPU overload and
 * excessive background bandwidth on phones & embedded mobile WebViews.
 */
export function isMobileLiteMode(): boolean {
  if (typeof window === 'undefined') return false
  const reducedMotion =
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true
  const coarsePointer =
    window.matchMedia?.('(pointer: coarse)').matches === true
  const narrowViewport = window.innerWidth <= 820
  return reducedMotion || coarsePointer || narrowViewport
}
