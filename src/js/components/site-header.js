import navigation from '@uswds/uswds/js/usa-header';

/** @type {Map<Element, () => void>} */
const cleanups = new Map();

/** @param {HTMLElement} header */
function initialize(header) {
  const nav = header.querySelector('.usa-nav');
  const list = header.querySelector('.nds-site-header__links');
  const lang = list?.querySelector('.nds-site-header__language');
  const select = lang?.querySelector('select');
  const signIn = header.querySelector('.nds-site-header__sign-in');
  const opener = header.querySelector('.usa-menu-btn');
  if (!(nav instanceof HTMLElement && list instanceof HTMLElement &&
    lang instanceof HTMLElement && select && signIn &&
    opener instanceof HTMLElement)) return;
  const items = Array.from(list.children).filter(li => li !== lang);
  const observer = new MutationObserver(syncExpanded);
  function syncExpanded() {
    header.querySelectorAll('button[aria-expanded]').forEach(button =>
      button.setAttribute('aria-expanded', String(nav?.classList.contains('is-visible'))));
  }
  const layout = () => {
    const wasCompact = header.hasAttribute('data-header-compact');
    // Measure the natural row layout first: the compact attribute changes the
    // row's geometry, so it must be absent while measuring.
    header.removeAttribute('data-header-compact');
    const row = getComputedStyle(opener).display === 'none';
    let compact = !row;
    if (row && getComputedStyle(header).getPropertyValue('--nds-header-overflow').trim() === '1') {
      const gap = parseFloat(getComputedStyle(list).columnGap);
      const actions = nav.querySelector('.nds-site-header__actions');
      const navGap = parseFloat(getComputedStyle(nav).columnGap) || 0;
      // The room available to the links, independent of the list's own width:
      // the list shrinks to whatever the actions leave behind, so its width is
      // not a stable signal of whether the links fit.
      const room = nav.clientWidth -
        (actions instanceof HTMLElement ? actions.getBoundingClientRect().width + navGap : 0);
      const used = items.reduce((sum, li) => sum + li.getBoundingClientRect().width + gap, lang.offsetWidth);
      compact = used > room;
    }
    header.toggleAttribute('data-header-compact', compact);
    signIn.classList.toggle('usa-button--secondary', !compact);
    signIn.classList.toggle('usa-button--md', !compact);
    signIn.classList.toggle('usa-button--lg', compact);
    // USWDS closes the drawer on resize only when its close button is already
    // hidden, but the close button hides only once this runs a frame later.
    const closer = nav.querySelector('.usa-nav__close');
    if (wasCompact && !compact && nav.classList.contains('is-visible') && closer &&
      navigation.focusTrap) {
      navigation.toggleNav.call(closer, false);
    }
  };
  const controller = new AbortController();
  const options = { signal: controller.signal };
  let frame = 0;
  const schedule = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(layout);
  };
  window.addEventListener('resize', schedule, options);
  const sizes = new ResizeObserver(schedule);
  sizes.observe(list);
  document.fonts?.addEventListener('loadingdone', schedule, options);
  let pointer = false;
  select.addEventListener('pointerdown', () => { pointer = true; }, options);
  select.addEventListener('keydown', () => { pointer = false; }, options);
  select.addEventListener('blur', () => { pointer = false; }, options);
  select.addEventListener('change', () => { if (pointer) select.blur(); schedule(); }, options);
  observer.observe(nav, { attributes: true, attributeFilter: ['class'] });
  header.setAttribute('data-header-ready', '');
  syncExpanded();
  layout();
  cleanups.set(header, () => {
    controller.abort();
    cancelAnimationFrame(frame);
    sizes.disconnect();
    observer.disconnect();
    header.removeAttribute('data-header-ready');
    header.removeAttribute('data-header-compact');
  });
}

export default {
  /** @param {ParentNode} root */
  on(root = document) {
    root.querySelectorAll('.nds-site-header').forEach(header => {
      if (header instanceof HTMLElement && !cleanups.has(header)) initialize(header);
    });
  },
  off() {
    cleanups.forEach(cleanup => cleanup());
    cleanups.clear();
  },
};
