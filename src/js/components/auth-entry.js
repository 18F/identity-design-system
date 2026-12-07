/** @type {Map<Element, () => void>} */
const cleanups = new Map();

/**
 * Whether the element's text spans more than one line.
 *
 * @param {Element} element
 */
function isWrapped(element) {
  const walker = element.ownerDocument.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const range = element.ownerDocument.createRange();
  let top = Infinity;
  let bottom = -Infinity;
  let lineHeight = 0;
  while (walker.nextNode()) {
    range.selectNodeContents(walker.currentNode);
    for (const rect of range.getClientRects()) {
      top = Math.min(top, rect.top);
      bottom = Math.max(bottom, rect.bottom);
      lineHeight = Math.max(lineHeight, rect.height);
    }
  }
  return lineHeight > 0 && bottom - top > lineHeight * 1.5;
}

export default {
  /** @param {ParentNode} root */
  on(root = document) {
    root.querySelectorAll('.auth-entry__whats-new').forEach((callout) => {
      const intro = callout.querySelector('.auth-entry__whats-new-intro');
      if (!intro || cleanups.has(callout)) return;
      // The pill radius only fits one line of intro text; a wrapped intro gets the 24px radius.
      const update = () => callout.toggleAttribute('data-wrapped', isWrapped(intro));
      const resize = new ResizeObserver(update);
      resize.observe(intro);
      update();
      cleanups.set(callout, () => {
        resize.disconnect();
        callout.removeAttribute('data-wrapped');
      });
    });
  },
  off() {
    cleanups.forEach((cleanup) => cleanup());
    cleanups.clear();
  },
};
