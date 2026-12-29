## Unreleased

### Bug Fixes

- Accessibility: The NDS summary list (`.nds-summary`) lays out rows whose
  `<dt>`, `<dd>` and action are direct children, so a summary list with an
  Edit action can be valid HTML. The action goes in a second `<dd>`
  (`<dd class="nds-summary__action">`), as in GOV.UK's summary list; label and
  value stack in the first column and the action sits beside them, centered.
  Rows without an action stack label and value with no gap between them, as
  rows with a `.nds-summary__cell` do. The `.nds-summary__cell` wrapper still
  works, but a `<div>` around the `<dt>`/`<dd>` inside a row, or a button
  beside them, fails axe's `definition-list` and `dlitem` rules and may not
  be read as a description list.

## 10.0.0

### Breaking Changes

- The default (non-NDS) stylesheet and the `uswds` Sass entry in
  `packages-uswds/` and `packages/` now include shared layout and component
  rules. `packages-uswds/_uswds.scss` is a copy of `src/scss/styles.scss`
  instead of a forward of the base USWDS overrides. The previous entry is
  published as `uswds-base`: use `@use 'uswds-base'` to keep only the USWDS
  overrides without the rules below.
  - The `uswds` entry in `packages-uswds/` and `packages/` loads the NDS
    tokens (`tokens/nds`), NDS component partials (`nds/`), and the
    `progress-layout`, `masked-text-toggle`, `password-strength-feedback`, and
    `password-toggle-fallback` partials, which those load paths now include.
    They resolve relative to the entry, so files of the same names on a
    consumer's own load path are not replaced.
  - New unprefixed global classes: `.stack`, `.form`, `.actions`, `.links`
    (flex column with gap, plus `--gap-*` and `--align-*` modifiers), `.flow`,
    `a.link`, `button.link`, `.block-link`, `.copy`, `.copy--centered`,
    `.copy--muted`, `.nowrap`, `.separator`, `.action-row`, `.progress`,
    `.agency-seal`, `.masked-text--toggleable`, `.password-strength`,
    `.code-actions`, `.media-placeholder`, and `.popover-menu-disclosure`.
    Existing markup that already uses one of these names picks up the new
    styles. `.usa-button` children of `.stack`, `.form`, `.actions`, and
    `.links` lose their inline margin, and every link inside `.copy` turns
    red-70 while pressed (`:active`).
  - Other new class and attribute rules: `.nds-search`, `.nds-spinner`,
    `.nds-spinner-status`, `.password-strength-field`, `.status-page__heading`,
    `.troubleshooting-options--cards`, `.usa-phone-input__country-list`, and
    `[data-personal-key]` (which becomes a size container).
    `.input-otp__slots` is hidden, and `.toast[aria-hidden='true']` is
    hidden unless it has `data-open='true'`.
  - An `svg.usa-icon` that is a direct child of `.usa-error-message` is
    hidden.
  - `.usa-combo-box[data-select-only]` has new rules. They are inert without
    the attribute.
  - `dialog.modal` and `.modal` get scroll-lock and scrollbar rules.
  - `.usa-tag` wraps long text (`max-width: 100%`, `overflow-wrap: anywhere`).
  - `.usa-error-message` uses the body line height (1.5).
  - `.usa-accordion__button` and code in `.usa-accordion__content` wrap long
    words (`overflow-wrap: anywhere`).
  - `.usa-radio__input` has new forced-colors styles.
  - A `.usa-show-password` toggle that also has `.usa-input__toggle` is hidden
    unless an ancestor has `data-password-toggle-ready`, which the `password`
    behavior sets. Pages that load this stylesheet without initializing the
    package's `password` behavior (for example through `auto` or
    `password.on()`) no longer show that toggle. A plain `.usa-show-password`
    button is unaffected.
- `tooltip` is reimplemented on top of the USWDS tooltip. Show and hide for
  every `.usa-tooltip` now come from delegated hover and focus handlers that
  keep the tooltip open until both hover and focus leave, reposition it while
  open, hide it when the trigger scrolls out of view, and dismiss it on
  Escape. USWDS's own `tooltip.on()` handlers are no longer attached,
  `teardown` is an alias of `off`, and `init()` only sets up
  `.usa-tooltip[title]` elements.
- The `auto` entry converts `.usa-checkbox__input[data-indeterminate]` to the
  `indeterminate` DOM property and removes the attribute on load. CSS or
  scripts that select or toggle `[data-indeterminate]` on those inputs after
  load no longer see it.
- The `auto` entry initializes the new NDS behaviors on every page. Each one
  is inert without its NDS markup, but `popoverMenu` always adds a
  document-level `toggle` listener. It is not removed by `popoverMenu.off()`,
  and when a menu opens it closes any other open `details` whose direct child
  is a `.popover-menu` and any open `.popover-menu[popover]`. Other `details`
  elements are not affected.
- `password` sets `data-password-toggle-ready` on its root.
- The package entry also exports `showCopyFeedback` and `resetCopyFeedback`.
  They are functions, not behaviors, so code that calls `.on()` on every
  export of the entry must skip them. The `auto` entry does not initialize
  them.
- `comboBox`, `search`, and `password` are wrappers around the USWDS
  behaviors, so they are no longer the same objects that `@uswds/uswds`
  exports.
  `comboBox.on()` also adds a capture-phase `keydown` listener to its root and
  configures `.usa-combo-box[data-select-only]` groups. `search.on()` also
  manages the submit button's `disabled` state in `form.nds-search`. Without
  that markup both behave as before.
- `index.d.ts` re-exports types from `@uswds/uswds` instead of
  `@uswds/uswds/js`, and adds NDS behavior types. The `.` export now has a
  `types` condition for each of `import` and `require` (`index.d.ts` and
  `index.d.cts`), so TypeScript resolves the package's types with
  `moduleResolution` `bundler`, `node16`, and `nodenext`, including from
  CommonJS files.
- The package declares `engines.node` `>=22`, which the build scripts and
  tests already require. Installs on older Node.js versions warn, and fail
  where engines are enforced (`engine-strict` in npm or pnpm, or Yarn Classic).

### New Features

- Add the NDS agency seal (`.agency-seal`), a circular partner-agency seal or
  logo. Size modifiers `--24`, `--48` (default), `--100`, and `--180` cover
  the header, agency rows, page hero, and welcome collage. Set the per-agency
  fill behind the image with the `--nds-agency-seal-bg` custom property, and
  add `--bordered` for a hairline edge on light seals.
- Add agency co-branding to the NDS page shell top chrome
  (`.auth-page__logo-banner-agency`): a 1px rule and a 24px agency seal after
  the Login.gov logo, for service-provider-initiated screens. Composes with
  the top chrome progress slot.
- Populate the NDS overlay (`packages-nds/`, compiled to
  `dist/assets/css/nds/`). Consumers opt in by pointing their Sass load path
  at `packages-nds/`. Changes to the default `packages-uswds/` output are
  listed under Breaking Changes.
  - Tokens: spacing, radius, grid, mixins, color, typography, shadow, motion,
    and focus. Color tokens use semantic families (`base`, `primary`,
    `secondary`, `success`, `warning`, plus `black`, `white`, `disabled`, and
    `info`/`error` aliases), with values aligned to the Figma source.
  - Form controls: buttons (size and variant modifiers, `--icon-only`), text
    input (floating-label group, enhanced input for identity-idp's
    `NDS::InputComponent`), checkbox and radio (bordered, tile, flat, switch,
    indeterminate), fieldset, date fields, one-time-code input, file input,
    search, phone input, SSN input, password strength, and masked text.
  - Components: alert, card, badge, toast, tooltip, modal, accordion,
    progress, process list, popover menu (directional variants), icon,
    clipboard button, status page icon, field readout, summary list, personal
    key, duplicate profiles, location collection, official banner, animated
    media, and link.
  - Layouts: layout primitives, stack and transition utilities, page shell,
    page footer, auth entry, and account navigation.
- Add the `inputOtp`, `inputSsn`, and `phoneInput` JavaScript behaviors (with
  types) for the NDS one-time-code, SSN, and phone inputs.
- Add the NDS JavaScript behaviors (with types) `animatedMedia`, `authEntry`,
  `clipboardButton`, `mfaOptions`, `nativeModal`, `ndsFileInput`,
  `officialBanner`, `pageFooter`, `personalKey`, `popoverMenu`, `progress`,
  `siteHeader`, and `toast`. The `auto` entry initializes them.
- The hero background image is set by the `$identity-hero-image` Sass
  setting, configurable through `uswds-core`.
- Add the NDS fullscreen status message: a `.status-page` layout
  (`__media`, `__heading`, `__rule`, `__body`, `__actions`) that composes the
  status icon, `.divider`, `.copy`, `.actions`, and buttons, plus
  `.nds-status-icon--success` and `.nds-status-icon--info` modifiers.
- NDS: Draw a CSS radial-progress ring before the current progress step's
  label (`--nds-progress-ring-value` sets the fill; defaults to 50%).
- Add the NDS NIST trust badge: `.nist-badge` with `__seal`, `__copy`,
  `__title`, and `__subtitle` elements, plus a single optimized
  `img/nist-badge/nist-seal.svg` exported from Figma.
- NDS: Add the `.page-footer__experience-notice` A/B opt-out strip ("You're part
  of a group experiencing our refreshed interface." + "Switch to legacy") to the
  page footer layout. Desktop places the copy left and the action right; mobile
  stacks and centers them.
- Add an NDS standalone spinner (`.nds-spinner`): the 20px Figma `loader radial`
  glyph, filled with the current text color, rotating unless the user prefers
  reduced motion.
- NDS: Add code list (`.nds-code-list`), code actions row
  (`.nds-code-actions`), setup steps, focus ring, and MFA option styles for
  backup codes, personal key, and authentication method setup screens.
- NDS: Auth entry layout updates: responsive card widths, agency seal sizes
  (100px desktop, 80px below), and a centered single-action card.
- NDS: Progress edge fades are set in CSS with scroll-driven animation, so they
  render on first paint. Browsers without support keep the script fallback.
  Remove the visible substep counter.
- NDS: Text that the behaviors add can be supplied by the markup, so a page in
  another language can translate it. Each has the current English text as
  its default. The attributes are listed on each component's page:
  `data-label-remove`, `data-label-available`, and `data-label-none` (select);
  `data-label-change`, `data-label-change-multiple`,
  `data-label-selected-file`, `data-label-selected-files`,
  `data-label-selected`, and `data-label-none` (file input);
  `data-label-country` (phone input); `data-label-copy-error`,
  `data-label-print`, `data-label-heading`, and `data-download-name` (personal
  key); `data-label-copied` and `data-label-copy-error` (clipboard button);
  and `data-label-content` (modal).

### Bug Fixes

- NDS: Stop exporting the clipboard copy-feedback helpers as auto-initialized
  behaviors. They are still exported from the package entry point.
- NDS: Keep the auth entry logo 32px below the top of the header at every
  stacked width. It dropped 10px below 768px.
- NDS: Show the auth entry government employee ID action at every viewport
  width; consumers hide it by device instead. Remove the unused desktop-only
  action rule.
- Inline the NDS checkbox checked and indeterminate glyphs as data URIs. They
  were referenced as files that consumers don't ship, so they 404'd.
- Correct the font and image path depth in the NDS bundle, and include the
  repository fonts in the build output.
- `tooltip.on()` with a root that is itself a tooltip trigger closes the
  tooltip when the pointer leaves through the tooltip. It stayed open and kept
  measuring its trigger on every frame.
- NDS: The Social Security number input stores digits entered through an
  input method editor once (they were duplicated), accepts full-width digits,
  and leaves a field that was added after `inputSsn.on()` ran as plain text
  until it is enhanced. Such a field submitted its masked display.
- NDS: The one-time code input removes white space from a pasted code, and
  dashes too when the field accepts only digits. A paste such as `654321`
  followed by a line break, or `654 321`, was refused. A field is treated as
  digits-only when its `pattern` allows only digits at any length (`[0-9]*`,
  `[0-9]{6}`, `\d+`), not only when it is exactly `[0-9]*`; such a field now
  refuses other characters. A complete code inserted in one step replaces the
  value.
- NDS: The select-only combo box (`.usa-combo-box[data-select-only]`) moves to
  the option whose label starts with the characters typed, as a native select
  does. Its field is read-only, so until now typing did nothing and a long
  list could only be stepped through with the arrow keys.
- NDS: In forced colors (Windows High Contrast), alerts keep an edge and their
  status mark, and the one-time code input no longer draws its value a second
  time over the first slot. Other color modes are unchanged.

### Internal

- NDS: Page-specific layouts for single identity-idp screens (account,
  authentication methods, history, dashboard home, connected services, service
  list, consent, and authentication app setup) moved to identity-idp, which
  owns its page-level styles. Their docs pages and the `connectedServices` and
  `totpSetup` behaviors, which were never in a published release, are
  removed. The tokens those styles use stay here.
- Docs: load the NDS stylesheet when the URL has `?ui_test_bucket=nds`, and keep
  the parameter when navigating between pages.
- Remove the `box-sizing` rule for buttons inside `.connected-services` and
  `.consent` from the button overrides. Those are identity-idp page sections,
  and their buttons are already `border-box`.
- Add a `prepare` script so a git commit can be installed and compiled
  (visual-regression CI skips install scripts to keep its snapshots). It
  builds only when the package is installed as a git dependency, which needs
  `make` and the package's devDependencies. Installing in this repository and
  `npm pack` or `npm publish` skip it.
- Snapshots: capture each page in its own browser context, which stops the
  screenshot stalls in CI. If a capture still fails or stalls for 3 seconds,
  retry it in a browser of its own, and fail only if the page has no screenshot
  after 120 seconds.
- Snapshots: bring each page to rest before its screenshot (finish animations
  and transitions, reset ones that repeat forever), so identical builds produce
  identical screenshots. Add a test that the NDS spinner animates.
- Add `npm run watch:link` to mirror source into a linked consumer's package
  directories.
- `make clean` removes the built Sass load paths (`packages/`,
  `packages-uswds/`, and `packages-nds/`), so a publish cannot ship files left
  from an earlier build. `make start` and `npm run build` rebuild them first.
- Bump `json` from 2.21.1 to 2.21.2.
- NDS icons: give the six library icons that had Figma node IDs in their
  filenames and catalog keys descriptive names (`filter-list`,
  `photo-landscape`, `receipt-dollar`, `weather-wind`, `flag-us`, and
  `flag-us-18`), and remove the six unused copies of library drawings from the
  top level of `nds-icons/`. None of these paths were in a published release.

## 9.8.0

- Upgrade USWDS from 3.13.0 to 3.14.0. The accordion icon default, which
  3.14 moved to the leading edge, is pinned back to the trailing edge
  (`$theme-accordion-icon-position: 'end'`) to preserve the prior look;
  3.14's new `.usa-accordion--icon-start` / `.usa-accordion--icon-end`
  modifiers are available for opt-in. Other 3.14 changes flow through,
  notably breadcrumbs now wrap by default (opt into truncation with
  `.usa-breadcrumb--truncate`) and `box-sizing: border-box` is applied to
  block inputs.
- Ship the `packages-nds/nds/` source tree (previously omitted) so the NDS
  overlay entry point `nds/components/index` resolves for consumers pointing
  a Sass load path at `packages-nds/`. The overlay index is an empty
  placeholder in this release; per-component NDS overlays land in follow-ups.

## 9.7.0

- Add a transitional **dual CSS overlay** to support the NDS
  look-and-feel migration. `make build-sass-packages` now emits
  two Sass load-path roots from the same USWDS core:
  - `packages-uswds/` — the legacy USWDS overlay (byte-identical to the
    previous `packages/`).
  - `packages-nds/` — the NDS overlay, configured from a sibling
    `_uswds-core.scss` and NDS design tokens. In this release the NDS token
    stubs are empty, so both overlays compile **byte-identical** output; the
    first visual divergence lands in a follow-up.
  - `packages/` continues to be published as a back-compat alias of
    `packages-uswds/`, so existing `--load-path=.../packages` consumers are
    unaffected.

  Both overlays style the same `.usa-*` class names; consumers opt into the NDS
  look by pointing their Sass load path at `packages-nds/` instead of
  `packages-uswds/`. This is a transitional arrangement for the
  migration and is expected to consolidate in a future release.

## 9.6.0

### Dependencies

- Upgrade USWDS from v3.11.0 to v3.13.0 (see [release notes](https://github.com/uswds/uswds/releases/)). Notable inherited USWDS changes:
  - `usa-tooltip` now enhances non-`<button>` elements that have a `title` attribute
  - `usa-checkbox` and `usa-radio` interactive areas now match the width of their content rather than their container
  - `usa-combo-box` results are re-ordered so options starting with the query appear before options that only contain it
  - `usa-date-picker` calendar labels are automatically localized from the document's `lang` attribute
  - `usa-range` now visually displays the slider's current value
  - `usa-table` header styles are unified across `thead`, `tbody`, and `tfoot` cells
  - `usa-in-page-navigation` gains a `data-minimum-heading-count` opt-out
  - the `xlink:href` sprite references in several components were replaced with `href`
  - `usa-step-indicator` no longer accepts `aria-label` on its wrapper element
  - `usa-time-picker` hint text was updated for clarity.
  - `@uswds/uswds` 3.13 pulls in `lit` as a new runtime dependency. It is only used by the optional `<usa-banner>` Web Component variant. Consumers importing individual component behaviors will not bundle it.
- Upgrade `@18f/identity-stylelint-config` from v4 to v6, which enables `stylelint@17` and `stylelint-config-standard-scss@17`. New stricter rules were auto-fixed across the SCSS overrides in this repository.
- Refresh the rest of the dev-dependency toolchain, including `typescript` (5 → 6), `puppeteer`, `@typescript-eslint`, `stylelint-scss`, and related packages. `tsconfig.json` was switched to `moduleResolution: "bundler"` and a `paths` mapping so `tsc` type-checks against `src/` instead of the compiled `build/` output.

## 9.5.1

### Bug Fixes

- Move `puppeteer` from `dependencies` to `devDependencies`. It is only used for visual regression and accessibility testing and should not be installed by consumers of the package.
- Remove the `postinstall` script that ran `puppeteer browsers install`. This previously ran on every install, including for consumers of the package, downloading a browser they do not need. Developers who run the visual regression or accessibility tests locally can install the browser with `npm run install-browser`.

## 9.5.0

### Dependencies

- Upgrade USWDS from v3.9.0 to v3.11.0 (see [release notes](https://github.com/uswds/uswds/releases/)) ([!25](https://gitlab.login.gov/lg/identity-design-system/-/merge_requests/25), [!27](https://gitlab.login.gov/lg/identity-design-system/-/merge_requests/27))
- Updated dependencies specifier for USWDS to only allow patch-level USWDS version increases. Unlike the Login.gov Design System, USWDS does not follow semantic versioning, and therefore it is not safe to assume that USWDS minor versions contain backwards-compatible changes.

## 9.4.0

### Bug Fixes

- Align Validation component message icons with the first line of the message text.

### Dependencies

- Upgrade USWDS from v3.8.1 to v3.9.0 (see [release notes](https://github.com/uswds/uswds/releases/)) ([!14](https://gitlab.login.gov/lg/identity-design-system/-/merge_requests/14), [!17](https://gitlab.login.gov/lg/identity-design-system/-/merge_requests/17))

## 9.3.0

### Improvements

- Update styling for Default (previously "Other") Alert component variant, for greater distinction from other variants and consistency with U.S. Web Design System. ([#449](https://github.com/18F/identity-design-system/pull/449))
  - It is no longer necessary to assign the `usa-alert--other` class to use these styles, and it can be safely removed. Existing code assigning `usa-alert--other` should continue to display the updated default styles as expected.

### Bug Fixes

- Improve compatibility of badge icon styling for inner Icon component. ([#445](https://github.com/18F/identity-design-system/pull/445))
- Improve text contrast for code syntax highlighting. ([!2](https://gitlab.login.gov/lg/identity-design-system/-/merge_requests/2))

### Dependencies

- Upgrade USWDS from v3.8.0 to v3.8.1 (see [release notes](https://github.com/uswds/uswds/releases/tag/v3.8.1)) ([#448](https://github.com/18F/identity-design-system/pull/448))

## 9.2.0

### Improvements

- Update styling for Alert component for increased contrast and consistency with U.S. Web Design System. ([#439](https://github.com/18F/identity-design-system/pull/439))
- Update styling for Validation component icons for consistency with U.S. Web Design System. ([#441](https://github.com/18F/identity-design-system/pull/441))
- Update markup for badge component to use U.S. Web Design System icons. ([#442](https://github.com/18F/identity-design-system/pull/442))
  - Existing usage will not be affected until the next major release (see "Deprecations").

### Deprecations

- Badge component markup has been updated and will be required in the next major release. ([#442](https://github.com/18F/identity-design-system/pull/442))
- Custom alert icons will be removed in the next major release, use U.S. Web Design System alerts instead.
  - `alerts/error.svg`
  - `alerts/info.svg`
  - `alerts/success.svg`
  - `alerts/unphishable.svg`
  - `alerts/warning.svg`

## 9.1.0

### New Features

- Add SVG format option for favicon image. ([#424](https://github.com/18F/identity-design-system/pull/424))
- Add "centered" variant for banner component. ([#429](https://github.com/18F/identity-design-system/pull/429))

### Improvements

- Update styling for Tag component for consistency with U.S. Web Design System. ([#426](https://github.com/18F/identity-design-system/pull/426))
- Hide collapsed Accordion component content while JavaScript loads. ([#434](https://github.com/18F/identity-design-system/pull/434))

### Dependencies

- Upgrade USWDS from v3.7.1 to v3.8.0 (see [release notes](https://github.com/uswds/uswds/releases/tag/v3.8.0)) ([#425](https://github.com/18F/identity-design-system/pull/425))

## 9.0.0

### Breaking Changes

- [Prose](https://designsystem.digital.gov/components/prose/) styling overrides have been removed. Text formatting should now adhere to the defaults from the U.S. Web Design System. ([#390](https://github.com/18F/identity-design-system/pull/390))
- Drop support for Internet Explorer. ([#387](https://github.com/18F/identity-style-guide/pull/387))
  - Support was indirectly dropped in [v7.0.0](https://github.com/18F/identity-design-system/releases/tag/v7.0.0) via the upgrade to USWDS [v3.0.0](https://designsystem.digital.gov/about/releases/#version-uswds-300), which similarly ended explicit support for Internet Explorer. This package had continued to include Internet Explorer in its [Browserslist](https://browsersl.ist/) configuration, but this has now been removed.
- Remove utility classes for raw color tokens. ([#405](https://github.com/18F/identity-style-guide/pull/405))
  - These colors were usually incorrect because they were using U.S. Web Design System defaults instead of the Login.gov Design System color set.
  - In most common cases, these should be replaced with stateful equivalents ("success" instead of "green") or theme colors ("base" instead of "gray-50").
  - Applies to the following utilities:
    - Background color (`bg-*`)
    - Border color (`border-*`)
    - Text color (`text-*`)
    - Outline color (`outline-*`)
    - Text underline color (`underline-*`)
  - The following colors are removed:
    - `red` (use `error` instead)
    - `orange`
    - `gold`
    - `yellow` (use `warning` instead)
    - `green` (use `success` instead)
    - `mint`
    - `cyan`
    - `blue` (use `primary` instead)
    - `indigo`
    - `violet`
    - `magenta`
    - `gray-10` (use `base-lighter` instead)
    - `gray-30` (use `base-light` instead)
    - `gray-50` (use `base` instead)
    - `gray-70` (use `base-darker` instead)
    - `gray-90` (use `base-darkest` instead)
- Remove images not integral to the design system. ([#410](https://github.com/18F/identity-design-system/pull/410))
  - If you use any of these images, consider proposed alternatives below, or copy [the image from the previous release](https://github.com/18F/identity-design-system/tree/v8.1.2/src/img) into your project:
    - `illustrations/fail.svg` (legacy alert icon, new alert icons will be introduced in a future release)
    - `illustrations/security-key.svg`
    - `angle-arrow-down-white-hover.svg` (use `expand_more` icon instead)
    - `angle-arrow-down-white.svg` (use `expand_more` icon instead)
    - `angle-arrow-down.svg` (use `expand_more` icon instead)
    - `angle-arrow-up-white-hover.svg` (use `expand_less` icon instead)
    - `angle-arrow-up-white.svg` (use `expand_less` icon instead)
    - `angle-arrow-up.svg` (use `expand_less` icon instead)
    - `close-primary.svg` (use `close` icon instead)
    - `close.svg` (use `close` icon instead)
    - `hero.png`
- Align JavaScript component names with U.S. Web Design System. ([#414](https://github.com/18F/identity-design-system/pull/414))
  - `header` is now named `navigation`
  - `validation` is now named `validator`

### Improvements

- Optimize images to reduce their size. ([#411](https://github.com/18F/identity-design-system/pull/411))
- Browser-ready JavaScript bundles are now minified. ([#421](https://github.com/18F/identity-design-system/pull/421))

### New Features

- Add TypeScript types for JavaScript components. ([#413](https://github.com/18F/identity-design-system/pull/413))
- Include `init.js` as both a package entrypoint and precompiled asset within `dist/assets/js`, which provides the functionality of [U.S. Web Design System's `uswds-init.js` script](https://designsystem.digital.gov/components/banner/#using-the-banner-component-2) to reduce the appearance of flashing content during page load. See README Browser-Ready JavaScript Bundles for usage instructions. ([#421](https://github.com/18F/identity-design-system/pull/421))

### Bug Fixes

- Add missing JavaScript exports for `button`, `inPageNavigation`, `inputMask`, `languageSelector`, and `range`. ([#407](https://github.com/18F/identity-design-system/pull/407))
- Fix `dist/assets/js/main.js` compilation to properly consider browser support. ([#421](https://github.com/18F/identity-design-system/pull/421))
- Fix strict ES Module import errors due to lack of fully-qualified file path when importing `auto` entrypoint. ([#422](https://github.com/18F/identity-design-system/pull/422))
- Fix background color when hovering an expanded navigation section on large viewport sizes. ([#418](https://github.com/18F/identity-design-system/pull/418))

### Internal

- Replace code compiler Babel with ESBuild. ([#387](https://github.com/18F/identity-style-guide/pull/381))
  - This is not expected to have a downstream impact, but there may be subtle differences in the compiled code due to this change.

## 8.1.2

### Bug Fixes

- Fix issue with dual export backwards-compatibility resulting in errors loading in CommonJS projects. ([#401](https://github.com/18F/identity-design-system/pull/401))

## 8.1.1

### Bug Fixes

- Fix strict ES Module import errors due to lack of fully-qualified file path. ([#400](https://github.com/18F/identity-design-system/pull/400))

## 8.1.0

### New Features

- Add variant support for danger outline buttons. ([#383](https://github.com/18F/identity-style-guide/pull/383))

### Bug Fixes

- Improve consistency with USWDS disabled buttons styles. ([#383](https://github.com/18F/identity-style-guide/pull/383))
  - [USWDS v3.5.0](https://github.com/uswds/uswds/releases/tag/v3.5.0) removed `.usa-button--disabled` styling in favor of `[aria-disabled="true"]`. This wasn't documented as a breaking change, and it's expected the any `.usa-button--disabled` usage would not be stylized correctly since those changes. You should replace any usage of `usa-button--disabled` with either the `[disabled]` or `[aria-disabled="true"]` attributes.

### Dependencies

- Update USWDS from v3.6.1 to v3.7.1. ([#381](https://github.com/18F/identity-style-guide/pull/381), [#384](https://github.com/18F/identity-design-system/pull/384))
  - See release notes:
    - https://github.com/uswds/uswds/releases/tag/v3.7.0
    - https://github.com/uswds/uswds/releases/tag/v3.7.1

### Internal

- The package is now distributed using native ES Modules as the default output. This should not impact downstream CommonJS projects, as a CommonJS distributable is still included for now. ([#395](https://github.com/18F/identity-design-system/pull/395))

## 8.0.1

### Bug Fixes

- Fix an issue where accordion icons appear smaller when hovering the expander button. ([#379](https://github.com/18F/identity-design-system/pull/379))

## 8.0.0

### Breaking Changes

- Serif fonts are disabled by default. This should not have a noticeable impact in most cases, since the Serif fonts were already previously assigned to Public Sans (a Sans Serif font). ([#374](https://github.com/18F/identity-design-system/pull/374))
- Update USWDS from 3.4.1 to 3.6.1 ([#362](https://github.com/18F/identity-design-system/pull/362), [#375](https://github.com/18F/identity-design-system/pull/375))
  - See release notes:
    - https://github.com/uswds/uswds/releases/tag/v3.5.0
    - https://github.com/uswds/uswds/releases/tag/v3.6.0
    - https://github.com/uswds/uswds/releases/tag/v3.6.1
  - Note "Breaking" changes in the above minor releases. Additionally, the `inputPrefixSuffix` JavaScript named export has been removed.

## 7.1.0

### New Features

- Add custom styling for the Icon List component. ([#368](https://github.com/18F/identity-design-system/pull/368))
- Add new Image Example component. ([#369](https://github.com/18F/identity-design-system/pull/369))

### Improvements

- Fix appearance of borders in segmented "Big" button groups. ([#359](https://github.com/18F/identity-design-system/pull/359))
- Improve compilation time for default package by upwards of 50%. ([#356](https://github.com/18F/identity-design-system/pull/356))

### Bug Fixes

- Fix issue where the Process List "Big" variant would show with the connected line when not rendered in prose content. ([#357](https://github.com/18F/identity-design-system/pull/357))
- Add meta charset to documentation layout to fix visual regressions tests ([#361](https://github.com/18F/identity-design-system/pull/361))

## 7.0.1

### Bug Fixes

- Fix header navigation current link styling regression in 7.0.0 release. ([#352](https://github.com/18F/identity-design-system/pull/352))
- Fix dark background sections to show heading text as white. ([#352](https://github.com/18F/identity-design-system/pull/352))
- Fix issue causing search button widths to collapse when displayed in narrow containers. ([#354](https://github.com/18F/identity-design-system/pull/354))

### Breaking Changes for Undocumented APIs

_Note:_ While these are backwards-incompatible changes, the major version is not being changed because they impact features which were never part of a publicly-documented API.

- Remove `.usa-sidenav--sticky` CSS class. ([#352](https://github.com/18F/identity-design-system/pull/352))

## 7.0.0

### Breaking Changes

- NPM package renamed from `identity-style-guide` to `@18f/identity-design-system`. ([#331](https://github.com/18F/identity-design-system/pull/331))
- Update USWDS from 2.13.3 to 3.4.1. ([#321](https://github.com/18F/identity-style-guide/pull/321))
  - Polyfills have been removed, consistent with current Login.gov browser support
  - The following JavaScript named exports have been renamed or removed:
    - `navigation` is renamed to `header`
    - `validator` is renamed to `validation`
  - Refer to README.md for updated usage instructions, as well as the [U.S. Web Design System migration guide](https://designsystem.digital.gov/documentation/migration/).
- Sass artifacts now require Dart Sass. The Ruby Sass and LibSass (C) compilers are no longer supported. ([#298](https://github.com/18F/identity-style-guide/pull/298))
- To improve performance of the default CSS bundle, responsive utility breakpoints other than `tablet:` have been disabled by default. Previously, `mobile-lg:` and `desktop:` utilities were also enabled. You can restore the original settings by overriding [the `$theme-utility-breakpoints` Sass variable](https://designsystem.digital.gov/documentation/settings/#utilities-settings). ([#298](https://github.com/18F/identity-style-guide/pull/298))
  - Component styling which previously responded to now-disabled breakpoints have been updated to standardize on the `tablet` breakpoint. This affects `usa-button--wide`, `usa-search--big`, and `usa-intro` CSS classes.
- Image URLs in stylesheets are no longer processed by `asset-path-if-exists`. For Rails integrations, consider using [the `$theme-image-path` Sass variable](https://designsystem.digital.gov/documentation/settings/#general-settings) in combination with [Sprockets `resolve_assets_in_css_urls` option](https://github.com/rails/sprockets-rails#initializer-options). ([#298](https://github.com/18F/identity-style-guide/pull/298))
- The deprecated `$image-path` Sass variable setting has been removed. Use `$theme-image-path` instead. ([#298](https://github.com/18F/identity-style-guide/pull/298))
- The deprecated `alerts/success-badge.svg` image has been removed. Use `alerts/success.svg` instead. ([#298](https://github.com/18F/identity-style-guide/pull/298))
- The deprecated `.usa-form-hint` CSS class has been removed. Use `.usa-hint` instead. ([#337](https://github.com/18F/identity-style-guide/pull/337))
- Removed `usa-alert__paragraph` alert helper class. Use [`measure-3` measure utility](https://designsystem.digital.gov/utilities/paragraph-styles/#max-width) instead. ([#298](https://github.com/18F/identity-style-guide/pull/298))
- The Spinner component has been removed (`.lg-spinner`). A new "Loading" component will be made available in a future release. ([#347](https://github.com/18F/identity-style-guide/pull/347))
- The all-white Login.gov logo `login-gov-logo-rev.svg` has been replaced with a new color-reversed version `src/img/login-gov-logo-reverse.svg`. ([#351](https://github.com/18F/identity-style-guide/pull/351))

### New Features

- Add Tag component styles. ([#346](https://github.com/18F/identity-style-guide/pull/346))

## 6.7.0

### Improvements

- Add new "Big" variant of Dropdown component. ([#328](https://github.com/18F/identity-design-system/pull/328))

## 6.6.0

### Improvements

- Add new "Big" variants of Text Input and Textarea components. ([#326](https://github.com/18F/identity-design-system/pull/326))
- Update Text Input styling to adhere to design specification. ([#325](https://github.com/18F/identity-design-system/pull/325))

## 6.5.0

### Improvements

- Increase line-height for accordion heading content to improve readability. ([#316](https://github.com/18F/identity-design-system/pull/316))

## 6.4.2

### Dependencies

- Update USWDS from v2.13.2 to 2.13.3. ([#312](https://github.com/18F/identity-design-system/pull/312))

### Improvements

- Add styles and markdown content for selected and disabled radios and checkboxes. ([#313](https://github.com/18F/identity-design-system/pull/313))

## 6.4.1

### Bug Fixes

- Fix an issue where search field submit buttons would not show text at small viewport sizes. ([#311](https://github.com/18F/identity-design-system/pull/311))

## 6.4.0

### Deprecation Notice

- The `alerts/success-badge.svg` image will be removed in a future major version. Use `alerts/success.svg` instead. ([#306](https://github.com/18F/identity-design-system/pull/306))

### Improvements

- Improve appearance of illustrated tile checkboxes and radio buttons. ([#309](https://github.com/18F/identity-design-system/pull/309))

### Bug Fixes

- Use correct "Success" green color for `alerts/unphishable.svg` icon. ([#306](https://github.com/18F/identity-design-system/pull/306))

### Optimization

- Remove documentation-specific images from published package. ([#300](https://github.com/18F/identity-design-system/pull/300))
- Remove duplicate styles. ([#301](https://github.com/18F/identity-design-system/pull/301))
- Reconcile redundant focus styles with U.S. Web Design System. ([#302](https://github.com/18F/identity-design-system/pull/302))
- Remove documentation site styles from design system artifact. ([#305](https://github.com/18F/identity-design-system/pull/305))
- Reduce size of SVG images. ([#307](https://github.com/18F/identity-design-system/pull/307))

### Dependencies

- Update USWDS from v2.13.1 to 2.13.2. ([#304](https://github.com/18F/identity-design-system/pull/304))
- Update dependencies to resolve vulnerability advisories. ([#308](https://github.com/18F/identity-design-system/pull/308))

## 6.3.3

### Bug Fixes

- Changing the radio tile image size from 1rem to 1.5rem. ([#299](https://github.com/18F/identity-design-system/pull/299))

## 6.3.2

### Improvements

- Line height calculations are improved such that the [desired token size](https://github.com/uswds/uswds/blob/61a0d99f0e6b36c3758948ba6ac46140abc5e585/src/stylesheets/theme/_uswds-theme-typography.scss#L363-L371) will always apply regardless of font family or scale. ([#291](https://github.com/18F/identity-design-system/pull/291))
  - In the case of headings, line-height will fall back to the configured body line-height if the resulting actual line-height would be smaller than body content when using the heading scale.
- Body font size has been increased slightly to restore an effective font size of 1rem. ([#292](https://github.com/18F/identity-design-system/pull/292))
- The Process List component no longer applies vertical padding which would affect its layout relative to surrounding content. ([#290](https://github.com/18F/identity-design-system/pull/290))
- Input hint text is no longer italicized. ([#293](https://github.com/18F/identity-design-system/pull/293))
- New variation of checkbox and radio button tiles with illustrations is added to form fields. ([#296](https://github.com/18F/identity-design-system/pull/296))

## 6.3.1

### Bug Fixes

- Improve vertical spacing in heading of Process List item spanning multiple lines. ([#288](https://github.com/18F/identity-design-system/pull/288))
- Fix external link icon margin when followed by additional text content. ([#289](https://github.com/18F/identity-design-system/pull/289))

## 6.3.0

### New Features

- Field validation success is added to form validation. ([#265](https://github.com/18F/identity-design-system/pull/265))
- Added custom styling for the Process List component. ([#279](https://github.com/18F/identity-design-system/pull/279))

### Improvements

- The default font is now Public Sans for both headings and body copy. This is not being considered a breaking change, as it is the new default guidance. To preserve existing font settings to allow more time to migrate, set `$theme-font-type-sans: 'source-sans-pro';` and `$theme-font-type-serif: 'merriweather';`. ([#264](https://github.com/18F/identity-design-system/pull/264))
- Add Login.gov-specific component configuration. ([#258](https://github.com/18F/identity-design-system/pull/258))
  - [Identifier component](https://designsystem.digital.gov/components/identifier/)
  - Link colors on dark backgrounds
- The default line-height is now set to 1.5. This is not being considered a breaking change, as it is the new default guidance. To preserve existing font settings to allow more time to migrate, set `$theme-body-line-height: 6`. ([#283](https://github.com/18F/identity-design-system/pull/283))
- Overlay is now shown with a lighter backdrop color. ([#260](https://github.com/18F/identity-design-system/pull/260))
- Form Dropdown is now more visually consistent with other form fields. ([#263](https://github.com/18F/identity-design-system/pull/263))
- Form hint text is now shown with an italicized style and increased vertical margins. ([#262](https://github.com/18F/identity-design-system/pull/262))
- Icons for form validation errors are aligned to the top. ([#265](https://github.com/18F/identity-design-system/pull/265))
- The tile variant of checkboxes and radio buttons have a slightly increased font size. ([#281](https://github.com/18F/identity-design-system/pull/281))
- Checkbox and radio labels which span multiple lines should now appear with a consistent line height relative to surrounding body copy. ([#283](https://github.com/18F/identity-design-system/pull/283))
- Search will now show full text labels at all sizes, and uses standardized font tokens. ([#259](https://github.com/18F/identity-design-system/pull/259))

### Bug Fixes

- Fix an issue where `.usa-input--error` would apply the incorrect border color unless also accompanied by `.usa-input`, `.usa-textarea`, or `.usa-select`. ([#275](https://github.com/18F/identity-design-system/pull/275))

### Dependencies

- Upgraded USWDS from v2.12.1 to v2.13.1 (see [release notes](https://github.com/uswds/uswds/releases)) ([#269](https://github.com/18F/identity-design-system/pull/269), [#277](https://github.com/18F/identity-design-system/pull/277), [#280](https://github.com/18F/identity-design-system/pull/280))

## 6.2.0

### New Features

- All theme variables are now set as [default values](https://sass-lang.com/documentation/variables#default-values), allowing you to override them for per-project requirements. ([#247](https://github.com/18F/identity-design-system/pull/247))
  - Note: Since the design system is meant to be an opinionated set of smart defaults, it's recommended to use restraint with variable customization, or at least consider when it may be more appropriate to adjust a setting from the design system itself in order to maintain consistency across projects.
- Responsive variants of width utility classes are now enabled. ([#248](https://github.com/18F/identity-design-system/pull/248))

### Improvements

- Navbar link text is no longer uppercase. ([#249](https://github.com/18F/identity-design-system/pull/249))
- Visual alignment of Badge component is improved, and its markup guidance has been simplified with improved accessibility semantics. ([#251](https://github.com/18F/identity-design-system/pull/251))
- Field validation error messages now use updated styling to always display an icon as part of the error message, and not within the field itself. The modifier classes `usa-input--inline` and `usa-error-message--with-icon` no longer have any effect and can be safely removed. ([#255](https://github.com/18F/identity-design-system/pull/255))
- Focus styles for links and unstyled buttons are now the same. ([#253](https://github.com/18F/identity-design-system/pull/253))

## 6.1.0

### Improvements

- USWDS is upgraded to the latest version, from v2.11.2 to v2.12.1.
- Whitespace in checkbox and radio label markup will no longer cause the label text to be misplaced.
- Margins surrounding an external link icon have been increased slightly.
- Padding and label font size for tile checkboxes and radio buttons have increased slightly.

## 6.0.0

### Breaking Changes

- USWDS is upgraded to the latest version, from v2.9.0 to v2.11.2.
  - The bordered and large styles of checkboxes and radio buttons have updated guidance to improve compatibility with the [USWDS tile style](https://designsystem.digital.gov/components/radio-buttons/). The classes `usa-radio-bordered`, `usa-radio-large`, `usa-checkbox-bordered`, and `usa-checkbox-large` have been removed. Instead, add `usa-radio__input--bordered`, `usa-radio__input--tile`, `usa-checkbox__input--bordered`, `usa-checkbox__input--tile` respectively as modifiers to the element with the class `usa-radio__input` or `usa-checkbox__input`.
- The Accordion component no longer includes a "Close" button. Remove any instances of `<button class="usa-accordion__close-button">` in your project, or references to the `accordionCloseButton` exported member of the JavaScript package.

## 5.1.0

### New Features

- Add support for SASS package entrypoints to limit or control loading of styles, [similar to USWDS components](https://designsystem.digital.gov/components/packages/). Available packages are `packages/required`, `packages/global`, `packages/components`, and `packages/utilities`.
- The Side Navigation component is now documented and includes updated and improved styling. While this should not require any markup changes, you should validate that the updated styling does not conflict with any product-specific styles for side navigation.

### Bug Fixes

- Reduce the border width of the normal outline button to the intended width of `1px` (previously `2px`). The big variant of the outline button is unaffected by this change, and remains `2px`.
- Fix rounded corners on sidebar current page item.
- Fix unintentional rounded corners on search text field.
- Fix utility classes not always applying as expected when applied to components. For example, using `margin-` utility classes on an unstyled button would previously unexpectedly conflict with and not take precedent over the button's own margins.
- Fix all instances of font weight appearance of unstyled buttons in content which applies anti-aliased font smoothing. Previous bug fix attempts had still missed default `:hover` and `:active` states.

## 5.0.3

### Bug Fixes

- Fix font weight appearance of unstyled buttons in content which applies anti-aliased font smoothing.

## 5.0.2

### Bug Fixes

- Fix the appearance of unstyled buttons to appear visually identical to a link.

## 5.0.1

### Bug Fixes

- Fix an issue where a second focus ring effect was still applied to the unstyled button variant.

## 5.0.0

### Breaking Changes

- Several button variants have been removed. These include:
  - Success (`usa-button--success`)
  - Dropdown (`usa-button--dropdown`)
  - Small (`usa-button--small`)
  - Tiny (`usa-button--tiny`)
- The Password Strength Meter component has been removed.

### Improvements

- Link hover and active colors are now distinct.
  - Before: Hover and active colors are both `primary-darker`.
  - After: Hover is `primary-dark`, and active is `primary-darker`.
- Improved support for "Unstyled" button variant
- Add three new button variants to control width:
  - `usa-button--wide` displays a button at a wider (minimum) width at larger viewport displays.
  - `usa-button--flexible-width` displays a button at flexible width regardless of viewport size, and overrides default mobile appearance of full-width buttons.
  - `usa-button--full-width` displays a button at full width regardless of viewport size, and overrides default desktop appearance of flexible-width buttons.

### Bug Fixes

- Fix an issue where focused buttons appear with a double focus ring style.
- Fix an issue where using the "auto" package entrypoint may cause components not to be loaded when used with some bundlers (e.g. Webpack).

### Documentation

- Add documentation for "Big" button variants.
- Rename "Secondary" as "Outline" in buttons documentation.

## 4.0.0

### Breaking Changes

- The Spinner button has been removed (`.usa-button__lg-invokeSpinner`).
- Favicon images have been updated for consistency with the U.S. Web Design System. Existing references to `favicon-16x16.png` should be updated to `favicon-16.png`. `favicon-32x32.png` has been removed. The closest substitute is `favicon-40.png`, at size 40 pixels x 40 pixels.

### Improvements

- New favicon size variations are available. The complete set of pixel sizes are: `16`, `40`, `57`, `72`, `114`, `144`, `192`.

### Bug Fixes

- Fix an issue where builds may produce styles in an unpredictable order.
- Fix an issue where `.usa-display` heading font size was rendered larger than intended.
- Fix an issue where `dropdownButton` was using invalid CommonJS syntax when imported from ES module entrypoint.
- Fix an issue where `.usa-prose` heading margins were not applied consistently.
- Fix an issue where importing subpaths may not resolve correctly using native ES modules.

### Internal

- Replace deprecated USWDS variable references with updated equivalent values.

## 3.0.0

### Breaking Changes

- Updates USWDS from 2.0.3 to 2.9.0. Review [release notes](https://designsystem.digital.gov/about/releases/) for specific changes which may apply. Specific impactful changes include...
  - The Tooltip component is now inherited from USWDS, newly introduced as of USWDS 2.8.0. [See component documentation](https://designsystem.digital.gov/components/tooltip/) for more information. The markup of this component is significantly different than that of the component previously implemented in the Login.gov Design System.
  - Due to a rounding precision fix, line-heights for text may appear larger than it had previously.
  - Guidance for many components has been updated to improve accessibility and usability of markup. Neglecting to update this markup should not result in user-facing regressions, but you are recommended to update to improve end-user experience. Refer to the release notes and related component documentation for specifics:
    - SVG images should include `role="img"`.
    - Numeric fields should use `type="text" inputmode="numeric"` instead of `type="number"`.
    - Search forms should assign `role="search"` to the form element.
    - Banner should be rendered as a `section` element instead of a `div`, and include a descriptive `aria-label`.
    - Footer and hero content should include a descriptive `aria-label`.
    - Graphic list should use `h2` as a heading element instead of `h3`.
- "Official government website" banner text has been updated. Refer to [USWDS guidance](https://designsystem.digital.gov/components/banner/) for updated markup.

### New Features

- The published NPM package can now be imported into a project. Bundlers that support dead-code elimination (Webpack, etc.) can automatically remove unused code to optimize bundle size. Existing usage of JavaScript code from `dist/assets/` is unaffected by these changes.

### Bug Fixes

- Fixed support for multiple dropdown buttons on a page.
