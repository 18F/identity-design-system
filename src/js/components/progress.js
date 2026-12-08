/** @param {string} value */
const px = (value) => parseFloat(value) || 0;

/** @type {Map<Element, () => void>} */
const cleanups = new Map();

export default {
  /** @param {ParentNode} root */
  on(root = document) {
    root.querySelectorAll('.progress__scroll').forEach((frame) => {
      const list = frame.querySelector('.progress__stepper');
      if (!(frame instanceof HTMLElement && list instanceof HTMLElement) || cleanups.has(frame)) return;
      const header = frame.closest('.auth-page__top-chrome');
      const brand = header?.querySelector('.auth-page__logo-banner');
      const layout = () => {
        if (header && brand) {
          // The header grid keeps the steps clear of the branding; stack only when the branding,
          // the unwrapped steps, any trailing content and both column gaps don't fit in one row.
          const styles = getComputedStyle(header);
          const gap = px(getComputedStyle(list).columnGap);
          const stepsWidth = Array.from(list.children).reduce(
            (width, item) => width + item.getBoundingClientRect().width, 0,
          ) + gap * Math.max(0, list.children.length - 1);
          const trailingWidth = Array.from(header.children)
            .filter((child) => child !== brand && !child.contains(frame))
            .reduce((width, child) => width + child.getBoundingClientRect().width, 0);
          const rowWidth = brand.getBoundingClientRect().width + stepsWidth + trailingWidth
            + px(styles.paddingInlineStart) + px(styles.paddingInlineEnd) + 2 * px(styles.columnGap);
          header.toggleAttribute('data-progress-overflows', rowWidth > header.clientWidth);
        }
        // Scroll snapping centers the current step; fade the edges where steps are clipped.
        const first = list.firstElementChild;
        const last = list.lastElementChild;
        if (!first || !last) return;
        const view = frame.getBoundingClientRect();
        const clippedLeft = first.getBoundingClientRect().left < view.left - 0.5;
        const clippedRight = last.getBoundingClientRect().right > view.right + 0.5;
        frame.style.setProperty('--progress-left', clippedLeft ? 'transparent' : 'black');
        frame.style.setProperty('--progress-right', clippedRight ? 'transparent' : 'black');
      };
      const resize = new ResizeObserver(layout);
      frame.addEventListener('scroll', layout, { passive: true });
      const observeSizes = () => {
        resize.disconnect();
        [frame, ...list.children].forEach((el) => resize.observe(el));
        if (header && brand) {
          resize.observe(header);
          resize.observe(brand);
        }
        layout();
      };
      const changes = new MutationObserver(observeSizes);
      changes.observe(list, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-current'] });
      observeSizes();
      cleanups.set(frame, () => {
        resize.disconnect();
        changes.disconnect();
        frame.removeEventListener('scroll', layout);
        header?.removeAttribute('data-progress-overflows');
        ['--progress-left', '--progress-right'].forEach((key) => frame.style.removeProperty(key));
      });
    });
  },
  off() {
    cleanups.forEach((cleanup) => cleanup());
    cleanups.clear();
  },
};
