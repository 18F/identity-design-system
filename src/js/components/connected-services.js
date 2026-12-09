import { acquireDismissal, enforceSingleOpenMenu } from './menu-dismissal.js';

/** @type {Map<Element, () => void>} */
const cleanups = new Map();

export default {
  /** @param {ParentNode} root */
  on(root = document) {
    enforceSingleOpenMenu(root instanceof Document ? root : root.ownerDocument ?? document);
    root.querySelectorAll('.connected-services-page details.connected-service__menu').forEach((menu) => {
      if (!(menu instanceof HTMLDetailsElement) || cleanups.has(menu)) return;
      const release = acquireDismissal(menu);
      /** @param {FocusEvent} event */
      const leaveMenu = (event) => {
        if (menu.open && !(event.relatedTarget instanceof Node && menu.contains(event.relatedTarget))) menu.open = false;
      };
      menu.addEventListener('focusout', leaveMenu);
      cleanups.set(menu, () => {
        release();
        menu.removeEventListener('focusout', leaveMenu);
      });
    });
  },
  off() {
    cleanups.forEach((cleanup) => cleanup());
    cleanups.clear();
  },
};
