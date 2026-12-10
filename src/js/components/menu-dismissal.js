/** @type {WeakMap<HTMLDetailsElement, { users: number, stop: () => void }>} */
const registrations = new WeakMap();

/** @type {WeakSet<Document>} */
const exclusiveDocuments = new WeakSet();

/** @param {Element} element */
const isDetailsMenu = (element) =>
  element instanceof HTMLDetailsElement && !!element.querySelector(':scope > .popover-menu');

// Only one menu is open at a time: opening a disclosure or popover menu closes the others.
/** @param {Document} doc */
export function enforceSingleOpenMenu(doc = document) {
  if (exclusiveDocuments.has(doc)) return;
  exclusiveDocuments.add(doc);
  doc.addEventListener('toggle', (event) => {
    const opened = event.target;
    if (!(opened instanceof HTMLElement)) return;
    const isPopover = opened.matches('.popover-menu[popover]');
    if (isPopover ? /** @type {ToggleEvent} */ (event).newState !== 'open'
      : !(isDetailsMenu(opened) && /** @type {HTMLDetailsElement} */ (opened).open)) return;
    doc.querySelectorAll('details[open]').forEach((menu) => {
      if (menu !== opened && isDetailsMenu(menu) && !menu.contains(opened)) {
        /** @type {HTMLDetailsElement} */ (menu).open = false;
      }
    });
    doc.querySelectorAll('.popover-menu[popover]').forEach((menu) => {
      if (menu !== opened && !menu.contains(opened) && menu.matches(':popover-open')) {
        /** @type {HTMLElement} */ (menu).hidePopover();
      }
    });
  }, true);
}

// Registrations are reference-counted, so more than one behavior can acquire the same menu.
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
