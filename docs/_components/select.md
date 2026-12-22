---
title: Select
lead: Choose one option from a list. This Select does not accept typed text or filter the options.
---

{% include helpers/base-component.html component="select" %}

Typing moves to the option whose label starts with the typed characters, as in
a native select: the list opens at the first match, the same letter again
moves to the next one, and letters typed in quick succession match a longer
prefix. Enter or Space then chooses the option.

## Default

{% capture example %}
<div class="usa-form-group usa-input-group--floating">
<label for="ab84" class="usa-label">Dropdown label</label>
<div class="usa-combo-box" data-select-only data-placeholder=" ">
  <select id="ab84" name="selection" class="usa-select">
    <option value>- Select -</option>
    <option value="value1">Option A</option>
    <option value="value2">Option B</option>
    <option value="value3">Option C</option>
  </select>
</div>
</div>
{% endcapture %}
{% include helpers/code-example.html code=example %}

## Text added by the script

The script adds some text of its own. It is English unless the `.usa-combo-box[data-select-only]` element supplies it,
which is how a page in another language translates it.

| Attribute | Default |
| --- | --- |
| `data-label-remove` | Remove |
| `data-label-available` | `{count}` available. |
| `data-label-none` | No available options. |

`{count}` is replaced with the number of options.
