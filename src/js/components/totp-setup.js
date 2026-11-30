import { showToast } from './toast.js';

/** @type {Map<Element, () => void>} */
const cleanups = new Map();

export default {
  /** @param {ParentNode} root */
  on(root = document) {
    root.querySelectorAll('form.nds-totp-setup').forEach((form) => {
      if (cleanups.has(form)) return;
      const nickname = form.querySelector('[data-totp-nickname]');
      const code = form.querySelector('[data-totp-code]');
      const submit = form.querySelector('button[type="submit"]');
      if (
        !(nickname instanceof HTMLInputElement) ||
        !(code instanceof HTMLInputElement) ||
        !(submit instanceof HTMLButtonElement)
      )
        return;
      const update = () => {
        submit.disabled = !nickname.value.trim() || !code.validity.valid;
      };
      const toast = form.querySelector('.toast');
      const error = form.querySelector('[data-copy-error]');
      /** @type {(() => void) | undefined} */
      let close;
      /** @param {Event} event */
      const reset = event => {
        setTimeout(() => { if (!event.defaultPrevented && cleanups.has(form)) update(); }, 0);
      };
      const copied = () => {
        if (error) error.textContent = '';
        if (toast instanceof HTMLElement) close = showToast(toast, form);
      };
      const failed = () => {
        close?.();
        if (error)
          error.textContent = 'Copy unavailable. Select the setup code and copy it manually.';
      };
      update();
      form.addEventListener('input', update);
      form.addEventListener('reset', reset);
      form.addEventListener('nds:copied', copied);
      form.addEventListener('nds:copy-error', failed);
      cleanups.set(form, () => {
        close?.();
        form.removeEventListener('reset', reset);
        form.removeEventListener('input', update);
        form.removeEventListener('nds:copied', copied);
        form.removeEventListener('nds:copy-error', failed);
      });
    });
  },
  off() {
    cleanups.forEach((cleanup) => cleanup());
    cleanups.clear();
  },
};
