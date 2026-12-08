---
title: Code list
lead: Lists single-use codes, such as backup codes, with actions to copy, download, or print them.
---

## Code list

Codes use the mono face and flow down two balanced columns, so reading order
runs down the first column and then the second. When two columns would not fit
a full code, the list falls back to one column. Set `--code-list-item-width`
on `.code-list` for codes longer than 14 characters.

Follow the list with `.code-actions`, the same Copy, Download and Print row the
[Personal key]({{ site.baseurl }}/personal-key/) uses. A hairline rule separates
the row from the codes. When the row is narrow the icons drop so the labels keep
their full column, and at large text sizes the actions stack. Any wrapper around
a button is stretched so the three columns line up.

{% capture example %}
<div class="card">
  <div class="card__inner">
    <div class="card__body">
      <ul class="code-list">
        <li class="code-list__item">WRWB-ZPYK-56P0</li>
        <li class="code-list__item">CKQV-W5Z3-FTPS</li>
        <li class="code-list__item">F912-NAH4-BZ76</li>
        <li class="code-list__item">8EFK-SXSQ-3YAC</li>
        <li class="code-list__item">E0KX-1BT6-6HZ0</li>
        <li class="code-list__item">W1S2-3GZH-WHNB</li>
        <li class="code-list__item">X740-7RMZ-YVM3</li>
        <li class="code-list__item">5G7Z-C8GM-5XBQ</li>
        <li class="code-list__item">5KDS-YCSG-X3YZ</li>
        <li class="code-list__item">XT8Z-VJ6W-E1VK</li>
      </ul>
      <div class="code-actions">
        <div class="code-actions__list">
          {% assign actions = "Copy,Download,Print" | split: "," %}
          {% for label in actions %}
          {% assign action = label | downcase %}
          <button type="button" class="usa-button usa-button--tertiary usa-button--md">
            <svg class="usa-icon" aria-hidden="true" focusable="false"><use href="{{ site.baseurl }}/assets/img/nds-icons/symbols.svg#{{ action }}"></use></svg>
            <span>{{ label }}</span>
          </button>
          {% endfor %}
        </div>
      </div>
    </div>
  </div>
</div>
{% endcapture %}
{% include helpers/code-example.html code=example %}
