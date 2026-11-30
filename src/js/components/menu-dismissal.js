/** @type {WeakMap<HTMLDetailsElement, { users: number, stop: () => void }>} */
const registrations = new WeakMap();

// Standalone connectedServices and popoverMenu may initialize the same menu.
/** @param {HTMLDetailsElement} menu */
export function acquireDismissal(menu) {
  let registration = registrations.get(menu);
  if (!registration) {
    const controller = new AbortController();
    const options = { signal: controller.signal };
    menu.addEventListener('keydown', event => {
      if (!menu.open || event.key !== 'Escape' || event.defaultPrevented) return;
      menu.open = false;
      menu.querySelector('summary')?.focus();
    }, options);
    menu.ownerDocument.addEventListener('pointerdown', event => {
      if (menu.open && event.target instanceof Node && !menu.contains(event.target)) menu.open = false;
    }, options);
    registration = { users: 0, stop: () => controller.abort() };
    registrations.set(menu, registration);
  }
  registration.users++;
  return () => {
    if (--registration.users === 0) {
      registration.stop();
      registrations.delete(menu);
    }
  };
}
