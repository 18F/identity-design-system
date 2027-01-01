const selector = '.usa-combo-box[data-select-only]';
// How long typed characters are remembered as one label prefix.
const TYPE_AHEAD_MS = 500;
/** @type {WeakMap<Element, () => void>} */
const cleanups = new WeakMap();
/** @type {WeakMap<HTMLElement, () => void>} */
const refreshOptions = new WeakMap();

/** @param {Element} group @param {typeof import('@uswds/uswds/js/usa-combo-box').default} comboBox */
function configure(group, comboBox) {
  if (!(group instanceof HTMLElement) || cleanups.has(group)) return;
  const select = group.querySelector('select');
  if (!select) return;
  const initialIndex = select.selectedIndex;
  const enhanced = group.dataset.enhanced;
  comboBox.enhanceComboBox(group);
  const { inputEl: input, clearInputBtnEl: clear, listEl, statusEl } = comboBox.getComboBoxContext(group);
  if (!enhanced) {
    const preferred = group.dataset.defaultValue && Array.from(select.options).find(option =>
      option.value === group.dataset.defaultValue && !option.matches(':disabled'));
    select.selectedIndex = preferred ? preferred.index : initialIndex;
  }
  group.dataset.disableFiltering = 'true';
  // USWDS moves these attributes to its editable input. A readonly input
  // cannot validate, and only the native select is submitted.
  if (input.required) {
    select.required = true;
    input.required = false;
    input.setAttribute('aria-required', 'true');
  }
  select.disabled = input.disabled;
  input.readOnly = true;
  input.removeAttribute('aria-autocomplete');
  clear.classList.add('usa-button', 'usa-button--secondary', 'usa-button--sm');
  // Text this behavior adds is English unless the group supplies its own.
  clear.textContent = group.dataset.labelRemove || 'Remove';
  clear.removeAttribute('aria-label');

  const error = document.createElement('span');
  error.id = `${input.id}--validation`;
  error.className = 'usa-error-message';
  let linkedId = '';
  const clearError = () => {
    if (!linkedId) return;
    error.remove();
    input.removeAttribute('aria-invalid');
    const ids = (input.getAttribute('aria-describedby') || '').split(' ').filter(id => id !== linkedId);
    if (ids.length) input.setAttribute('aria-describedby', ids.join(' '));
    else input.removeAttribute('aria-describedby');
    linkedId = '';
  };
  const sync = () => {
    input.value = select.value ? select.selectedOptions[0].text : '';
    group.classList.toggle('usa-combo-box--pristine', Boolean(select.value));
    comboBox.hideList(group);
    clearError();
  };
  sync();
  const controller = new AbortController();
  const options = { signal: controller.signal };
  // USWDS rebuilds its popup from every option, including disabled optgroups.
  // Keep only choices the native field can actually submit.
  // Unfiltered USWDS rows follow the order of nonempty native options. Bind
  // once per generated row, before pruning: values and labels need not be unique.
  /** @type {WeakMap<Element, HTMLOptionElement>} */
  const sources = new WeakMap();
  const prune = () => {
    if (listEl.hidden) return;
    const rows = Array.from(listEl.querySelectorAll('li[data-value]'));
    const native = Array.from(select.options).filter(option => option.value);
    rows.forEach((row, index) => {
      if (!sources.has(row) && native[index]) sources.set(row, native[index]);
    });
    const enabled = rows.filter(row => {
      const source = sources.get(row);
      return source && select.contains(source) && !source.matches(':disabled');
    });
    const selected = enabled.find(row => sources.get(row)?.selected);
    const focused = enabled.find(row => row === document.activeElement) || selected || enabled[0];
    const lostFocus = rows.some(row => row === document.activeElement && !enabled.includes(row));
    for (const row of rows) if (!enabled.includes(row)) row.remove();
    enabled.forEach((row, index) => {
      row.setAttribute('aria-posinset', String(index + 1));
      row.setAttribute('aria-setsize', String(enabled.length));
    });
    enabled.forEach(row => {
      row.setAttribute('aria-selected', String(row === selected));
      row.classList.toggle('usa-combo-box__list-option--selected', row === selected);
      row.setAttribute('tabindex', row === focused ? '0' : '-1');
      row.classList.toggle('usa-combo-box__list-option--focused', row === focused);
    });
    input.setAttribute('aria-activedescendant', focused?.id || '');
    if (lostFocus) (focused instanceof HTMLElement ? focused : input).focus();
    statusEl.textContent = enabled.length
      ? (group.dataset.labelAvailable || '{count} available.').replace('{count}', String(enabled.length))
      : group.dataset.labelNone || 'No available options.';
    if (!enabled.length) {
      const empty = listEl.querySelector('li') || document.createElement('li');
      if (empty.getAttribute('aria-disabled') === 'true') return;
      empty.className = 'usa-combo-box__list-option--no-results';
      empty.setAttribute('role', 'option');
      empty.setAttribute('aria-disabled', 'true');
      empty.setAttribute('aria-selected', 'false');
      empty.textContent = statusEl.textContent;
      listEl.replaceChildren(empty);
    }
  };
  refreshOptions.set(input, prune);
  const observer = new MutationObserver(records => {
    if (!listEl.hidden && records.some(record => record.type === 'attributes')) comboBox.displayList(input);
    prune();
  });
  observer.observe(listEl, { childList: true });
  observer.observe(select, { attributes: true, subtree: true, attributeFilter: ['disabled'] });
  // Guard same-turn activation, before the mutation observer can run.
  const guard = (/** @type {Event} */ event) => {
    const row = event.target instanceof Element && event.target.closest('li[data-value]');
    if (!row) return;
    if (!sources.has(row)) prune();
    const source = sources.get(row);
    const canSelect = source && select.contains(source) && !source.matches(':disabled');
    if (canSelect && event instanceof KeyboardEvent && !['Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    if (canSelect) {
      source.selected = true;
      sync();
      select.dispatchEvent(new CustomEvent('change', { bubbles: true, detail: { value: source.value } }));
      input.dispatchEvent(new CustomEvent('change', { bubbles: true, detail: { value: input.value } }));
    } else prune();
    input.focus();
  };
  listEl.addEventListener('click', guard, options);
  listEl.addEventListener('keydown', guard, options);
  // Typing moves to the option whose label starts with the typed characters,
  // as it does in a native select. The readonly field cannot filter the list.
  let typed = '';
  let typedAt = 0;
  group.addEventListener('keydown', event => {
    if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
    const target = event.target;
    const onOption = target instanceof Element && listEl.contains(target.closest('li[data-value]'));
    if (target !== input && !onOption) return;
    if (input.disabled || input.getAttribute('aria-disabled') === 'true') return;
    const continuing = typed !== '' && event.timeStamp - typedAt < TYPE_AHEAD_MS;
    // On its own, Space opens the list or chooses the focused option.
    if (event.key === ' ' && !continuing) return;
    event.preventDefault();
    event.stopPropagation();
    typed = continuing ? typed + event.key : event.key;
    typedAt = event.timeStamp;
    if (listEl.hidden) comboBox.displayList(input);
    prune();
    const rows = Array.from(listEl.querySelectorAll('li[data-value]'));
    const letters = typed.toLowerCase();
    // Repeating one letter steps through the options that start with it.
    const repeated = letters.length > 1 && Array.from(letters).every(letter => letter === letters[0]);
    const prefix = repeated ? letters[0] : letters;
    const current = rows.findIndex(row => row === document.activeElement);
    const from = repeated || letters.length === 1 ? current + 1 : Math.max(current, 0);
    const match = [...rows.slice(from), ...rows.slice(0, from)]
      .find(row => (row.textContent || '').trim().toLowerCase().startsWith(prefix));
    if (match instanceof HTMLElement) {
      match.focus();
      prune();
    }
  }, { capture: true, signal: controller.signal });
  // The upstream editable field resolves draft text by value on blur/Escape.
  // A readonly field has no draft; that reconciliation can replace its label
  // with the first same-valued option's label.
  input.addEventListener('change', () => {
    input.value = select.value ? select.selectedOptions[0].text : '';
  }, options);
  select.addEventListener('invalid', event => {
    event.preventDefault();
    // Markup that supplies its own NDS error region (`[data-nds-error]`, as NDS
    // inputs do) reports the message there; this only links it and marks the field.
    const formGroup = group.closest('.usa-form-group') || group;
    const region = formGroup.parentElement?.querySelector(':scope > [data-nds-error]');
    if (!region) {
      if (!error.isConnected) formGroup.after(error);
      error.textContent = select.validationMessage;
    }
    const id = region?.id || error.id;
    if (linkedId !== id) {
      const ids = (input.getAttribute('aria-describedby') || '').split(' ').filter(other => other && other !== linkedId);
      input.setAttribute('aria-describedby', [...ids, id].join(' '));
      linkedId = id;
    }
    input.setAttribute('aria-invalid', 'true');
    const firstInvalid = select.form && Array.from(select.form.elements)
      .find(el => el.matches('input:invalid, select:invalid, textarea:invalid'));
    if (!firstInvalid || firstInvalid === select) input.focus();
  }, options);
  // Autofill and scripts choose on the native select and announce it with a change event.
  select.addEventListener('change', sync, options);
  select.form?.addEventListener('reset', event => {
    // Read the value after the browser restores defaultSelected options.
    setTimeout(() => {
      if (!event.defaultPrevented && !controller.signal.aborted) sync();
    }, 0);
  }, options);
  // Going back to the page, the browser restores the native choice after this
  // script runs and without a change event; the field would show the old one.
  window.addEventListener('pageshow', sync, options);
  cleanups.set(group, () => {
    refreshOptions.delete(input);
    observer.disconnect();
    controller.abort();
    clearError();
    cleanups.delete(group);
  });
}

/** @param {HTMLElement | Document} root */
function groups(root) {
  return root instanceof HTMLElement && root.matches(selector) ? [root] : root.querySelectorAll(selector);
}

/** @param {typeof import('@uswds/uswds/js/usa-combo-box').default} comboBox */
export function withSelectOnly(comboBox) {
  /** @param {KeyboardEvent} event */
  function open(event) {
    const input = event.target;
    if (!(input instanceof HTMLInputElement) || !input.matches(`${selector} > .usa-combo-box__input`)) return;
    if (![' ', 'Enter', 'ArrowDown'].includes(event.key) || input.disabled || input.getAttribute('aria-disabled') === 'true') return;
    event.preventDefault();
    event.stopPropagation();
    comboBox.displayList(input);
    refreshOptions.get(input)?.();
    const { listEl } = comboBox.getComboBoxContext(input);
    const option = listEl.querySelector('li[tabindex="0"]');
    if (option instanceof HTMLElement) option.focus();
  }

  /** @param {HTMLElement} root */
  function on(root = document.body) {
    groups(root).forEach(group => configure(group, comboBox));
    comboBox.on(root);
    root.addEventListener('keydown', open, true);
  }
  /** @param {HTMLElement} root */
  function off(root = document.body) {
    groups(root).forEach(group => cleanups.get(group)?.());
    root.removeEventListener('keydown', open, true);
    comboBox.off(root);
  }
  return {
    ...comboBox, on, off, add: on, remove: off,
    /** @param {HTMLElement | Document} root */
    init(root = document.body) {
      groups(root).forEach(group => configure(group, comboBox));
      comboBox.init(root);
    },
    /** @param {HTMLElement} element */
    enhanceComboBox(element) {
      const group = element.closest(selector);
      if (group) configure(group, comboBox);
      else comboBox.enhanceComboBox(element);
    },
    /** @param {HTMLElement} element */
    disable(element) {
      comboBox.disable(element);
      if (element.closest(selector)) comboBox.getComboBoxContext(element).selectEl.disabled = true;
    },
    /** @param {HTMLElement} element */
    enable(element) {
      comboBox.enable(element);
      if (element.closest(selector)) comboBox.getComboBoxContext(element).selectEl.disabled = false;
    },
  };
}
