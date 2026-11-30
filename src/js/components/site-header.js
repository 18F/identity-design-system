/** @type {Map<Element, () => void>} */
const cleanups = new Map();
const buttonClasses = ['usa-button', 'usa-button--ghost', 'usa-button--md'];

/** @param {HTMLElement} header */
function initialize(header) {
  const nav = header.querySelector('.usa-nav');
  const list = header.querySelector('.nds-site-header__links');
  const more = header.querySelector('.nds-site-header__overflow-item');
  const disclosure = more?.querySelector('details');
  const trigger = disclosure?.querySelector('summary');
  const menu = disclosure?.querySelector('ul');
  const lang = list?.querySelector('.nds-site-header__language');
  const select = lang?.querySelector('select');
  const signIn = header.querySelector('.nds-site-header__sign-in');
  const opener = header.querySelector('.usa-menu-btn');
  if (!(nav instanceof HTMLElement && list instanceof HTMLElement && more instanceof HTMLElement &&
    disclosure && trigger && menu && lang instanceof HTMLElement && select && signIn &&
    opener instanceof HTMLElement)) return;
  const items = Array.from(list.children).filter(li => li !== more && li !== lang);
  const observer = new MutationObserver(syncExpanded);
  function syncExpanded() {
    header.querySelectorAll('button[aria-expanded]').forEach(button =>
      button.setAttribute('aria-expanded', String(nav?.classList.contains('is-visible'))));
  }
  const restore = () => {
    items.forEach(li => {
      if (li.parentElement !== menu) return;
      const link = li.querySelector('a');
      link?.classList.remove('popover-menu__item');
      link?.classList.add(...buttonClasses);
      list.insertBefore(li, more);
    });
    if (lang.parentElement !== list) list.append(lang);
    more.hidden = true;
  };
  const layout = () => {
    const active = document.activeElement;
    const inList = list.contains(active);
    restore();
    const row = getComputedStyle(opener).display === 'none';
    signIn.classList.toggle('usa-button--secondary', row);
    signIn.classList.toggle('usa-button--md', row);
    signIn.classList.toggle('usa-button--lg', !row);
    if (row && getComputedStyle(header).getPropertyValue('--nds-header-overflow').trim() === '1') {
      const gap = parseFloat(getComputedStyle(list).columnGap);
      const room = list.getBoundingClientRect().width;
      let used = items.reduce((sum, li) => sum + li.getBoundingClientRect().width + gap, lang.offsetWidth);
      if (used > room) {
        more.hidden = false;
        used += more.offsetWidth + gap;
        for (const li of [...items].reverse()) {
          if (used <= room) break;
          used -= li.getBoundingClientRect().width + gap;
          menu.prepend(li);
          const link = li.querySelector('a');
          link?.classList.remove(...buttonClasses);
          link?.classList.add('popover-menu__item');
        }
        if (used > room) menu.append(lang);
      }
    }
    if (more.hidden) disclosure.open = false;
    if (inList && active instanceof HTMLElement && active !== document.activeElement) {
      const target = !nav.getClientRects().length ? opener : active === trigger && more.hidden
        ? select : menu.contains(active) && !disclosure.open ? trigger : active;
      target.focus({ preventScroll: true });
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
  menu.addEventListener('click', event => {
    if (event.target instanceof Element && event.target.closest('a')) disclosure.open = false;
  }, options);
  observer.observe(nav, { attributes: true, attributeFilter: ['class'] });
  header.setAttribute('data-header-ready', '');
  syncExpanded();
  layout();
  cleanups.set(header, () => {
    controller.abort();
    cancelAnimationFrame(frame);
    sizes.disconnect();
    observer.disconnect();
    restore();
    disclosure.open = false;
    header.removeAttribute('data-header-ready');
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
