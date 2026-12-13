export function ignoreShortcut(e: KeyboardEvent): boolean {
  const target = e.target;
  return (
    e.defaultPrevented ||
    e.repeat ||
    e.isComposing ||
    e.metaKey ||
    e.ctrlKey ||
    e.altKey ||
    !!document.querySelector("dialog[open]") ||
    (target instanceof HTMLElement &&
      !!target.closest('input,textarea,select,[contenteditable="true"]'))
  );
}
