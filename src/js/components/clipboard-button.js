// Opt-in fallback for consumers that do not provide the app's custom element.
/** @type {Set<Element>} */
const controls = new Set();
/** @type {Map<Element, number>} */
const resets = new Map();

/** @param {Element} control */
export function resetCopyFeedback(control) {
  window.clearTimeout(resets.get(control));
  resets.delete(control);
  control.removeAttribute('data-copied');
  const confirmation = control.querySelector('[data-copy-confirmation]');
  confirmation?.setAttribute('hidden', '');
  confirmation?.previousElementSibling?.removeAttribute('hidden');
  const status = control.querySelector('[data-copy-status]');
  if (status) status.textContent = '';
}

export const COPY_FEEDBACK_MS = 2000;

/**
 * Swaps the control's label for its `[data-copy-confirmation]` label and announces it.
 * The label reverts after `resetAfter` milliseconds; pass 0 to revert it yourself with
 * `resetCopyFeedback`, for example when a confirmation toast dismisses.
 *
 * @param {Element} control
 * @param {{ resetAfter?: number }} [options]
 */
export function showCopyFeedback(control, { resetAfter = COPY_FEEDBACK_MS } = {}) {
  const confirmation = control.querySelector('[data-copy-confirmation]');
  if (confirmation) {
    resetCopyFeedback(control);
    control.setAttribute('data-copied', '');
    confirmation.removeAttribute('hidden');
    confirmation.previousElementSibling?.setAttribute('hidden', '');
    if (resetAfter > 0) {
      resets.set(control, window.setTimeout(() => resetCopyFeedback(control), resetAfter));
    }
  }
  const status = control.querySelector('[data-copy-status]');
  if (status) {
    status.classList.toggle('usa-sr-only', Boolean(confirmation));
    status.textContent = confirmation?.textContent ||
      control.getAttribute('data-label-copied') || 'Copied.';
  }
}

/** @param {Event} event */
async function copy(event) {
  const control = /** @type {Element} */ (event.currentTarget);
  const button = event.target instanceof Element && event.target.closest('button');
  if (!button || button.matches(':disabled, [aria-disabled="true"]')) return;
  const value = control.getAttribute('clipboard-text');
  if (!value || customElements.get('lg-clipboard-button')) return;
  const status = control.querySelector('[data-copy-status]');
  if (status && !control.hasAttribute('data-copied')) status.textContent = '';
  try {
    await navigator.clipboard.writeText(value);
  } catch {
    if (!controls.has(control)) return;
    if (status) {
      resetCopyFeedback(control);
      status.classList.remove('usa-sr-only');
      status.textContent = control.getAttribute('data-label-copy-error') || 'Copy unavailable. Try again.';
    }
    control.dispatchEvent(new Event('nds:copy-error', { bubbles: true }));
    return;
  }
  if (!controls.has(control)) return;
  showCopyFeedback(control);
  control.dispatchEvent(new Event('nds:copied', { bubbles: true }));
}

export default {
  /** @param {ParentNode} root */
  on(root = document) {
    root.querySelectorAll('lg-clipboard-button[data-nds-copy]').forEach((control) => {
      control.addEventListener('click', copy);
      controls.add(control);
    });
  },
  off() {
    controls.forEach((control) => {
      control.removeEventListener('click', copy);
      if (resets.has(control)) resetCopyFeedback(control);
    });
    controls.clear();
  },
};
