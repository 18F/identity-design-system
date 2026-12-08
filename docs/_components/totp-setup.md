---
title: Authentication app setup
lead: >
  The authentication app (TOTP) setup layout walks a user through adding
  Login.gov to an authenticator app in four numbered steps.
---

## Authentication app setup

The layout is a form page built from shared components. Each step is a
[card]({{ site.baseurl }}/cards/) inside a `.setup-steps` list, headed in its
`.card__stack` by a single-item `<ol start="N">` with `.setup-steps__heading`
so the step number hangs outside wrapped heading text. Step 3 pairs the
`.nds-totp-setup__qrcode` block with a [Field readout with a copy action]({{ site.baseurl }}/field-readout/#with-a-copy-action).
Setup confirms a successful copy with a toast instead of the standalone checkmark.
The steps are followed by a [flat checkbox]({{ site.baseurl }}/checkbox-flat/)
card and the page actions.

The QR code is 220px wide, or 180px on small viewports. The step list gap
narrows from 16px to 12px on small viewports.

The QR artwork is a non-scannable illustration; this preview does not enroll an
account or verify a code. Copy the sample setup code to see the confirmation toast.

### Empty

Continue becomes available after a nonblank nickname and six digits are entered.

{% capture example %}
{% include helpers/totp-setup.html prefix="totp1" %}
{% endcapture %}
{% include helpers/code-example.html code=example %}

### Filled

Both examples use the same form. Edit either field to check its state.

{% capture example %}
{% include helpers/totp-setup.html prefix="totp2" filled=true %}
{% endcapture %}
{% include helpers/code-example.html code=example %}
