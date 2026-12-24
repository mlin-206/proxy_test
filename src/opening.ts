export const openingDismissed = 'proxy:opening-dismissed'

export function afterOpening() {
  if (!document.querySelector('.opening:not(.dismissed)')) return Promise.resolve()
  return new Promise<void>((resolve) => {
    window.addEventListener(openingDismissed, () => resolve(), { once: true })
  })
}
