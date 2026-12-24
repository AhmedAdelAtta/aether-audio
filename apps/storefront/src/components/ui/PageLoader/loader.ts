export function setInitialLoaderVisible(visible: boolean) {
  window.dispatchEvent(
    new CustomEvent('aether:loader', {
      detail: visible,
    }),
  )
}
