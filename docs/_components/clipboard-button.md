---
title: Clipboard button
lead: >
  Use a Primary button to copy a value to the clipboard.
---

## Clipboard button

Use the shared Primary `.usa-button` without a clipboard style modifier.
After a successful copy, the label briefly reads “Copied!” before returning to “Copy to clipboard”.
When a copy also shows a confirmation toast, call `showCopyFeedback(control, { resetAfter: 0 })`
and `resetCopyFeedback(control)` when the toast dismisses, so the label and toast end together.

{% capture example %}
<lg-clipboard-button data-nds-copy clipboard-text="1234-5678">
  <button type="button" class="usa-button">
    <span class="clipboard-label">
      <span>Copy to clipboard</span>
      <span data-copy-confirmation hidden>Copied!</span>
    </span>
  </button>
  <span role="status" data-copy-status></span>
</lg-clipboard-button>
{% endcapture %}
{% include helpers/code-example.html code=example %}

## Text added by the script

The script adds some text of its own. It is English unless the `lg-clipboard-button` element supplies it,
which is how a page in another language translates it.

| Attribute | Default |
| --- | --- |
| `data-label-copied` | Copied. |
| `data-label-copy-error` | Copy unavailable. Try again. |

`data-label-copied` is only used when the control has no `[data-copy-confirmation]` label.
