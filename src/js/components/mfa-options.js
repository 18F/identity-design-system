const VISIBLE_LIMIT = 2;

/** @type {Map<Element, () => void>} */
const cleanups = new Map();

/** @param {Element} item */
const isShown = (item) => Array.from(item.children).some(
  (child) => !(child instanceof HTMLElement && child.hidden),
);

export default {
  /** @param {ParentNode} root */
  on(root = document) {
    root.querySelectorAll('.mfa-options').forEach((list) => {
      const more = list.parentElement?.querySelector(':scope > .mfa-options__more');
      if (!(more instanceof HTMLElement) || cleanups.has(list)) return;
      // Only methods that are shown count toward the first two, so a hidden method
      // (such as an unsupported passkey) never takes a slot.
      const update = () => {
        let shown = 0;
        list.querySelectorAll(':scope > .mfa-options__item').forEach((item) => {
          const visible = isShown(item);
          item.classList.toggle('mfa-options__item--extra', visible && shown >= VISIBLE_LIMIT);
          if (visible) shown += 1;
        });
        more.hidden = list.classList.contains('mfa-options--expanded') || shown <= VISIBLE_LIMIT;
      };
      const expand = () => {
        list.classList.add('mfa-options--expanded');
        more.hidden = true;
        /** @type {HTMLElement | null} */
        const first = list.querySelector('.mfa-options__item--extra :is(button, a)');
        first?.focus();
      };
      const changes = new MutationObserver(update);
      changes.observe(list, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden'] });
      more.addEventListener('click', expand);
      update();
      cleanups.set(list, () => {
        changes.disconnect();
        more.removeEventListener('click', expand);
      });
    });
  },
  off() {
    cleanups.forEach((cleanup) => cleanup());
    cleanups.clear();
  },
};
