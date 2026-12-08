---
title: Agency seal
lead: >
  An agency seal is a circular partner-agency seal or logo, shown in the
  header, in agency rows, and above page headings.
---

## Agency seal

Apply `.agency-seal` to a wrapper around an `.agency-seal__image`, or directly
to an `<img>`. The seal crops the image to a circle and scales it to cover the
circle. The default size is 48px, which is the size used in consent and agency
rows. The examples use the U.S. General Services Administration seal as sample
artwork; the component does not supply a default agency image.

{% capture example %}
<span class="agency-seal">
  <img class="agency-seal__image" src="{{ site.baseurl }}/img/sample-agency-seal.webp" alt="U.S. General Services Administration">
</span>
{% endcapture %}
{% include helpers/code-example.html code=example %}

## Sizes

Add a size modifier to match where the seal is used.

### 24px

Use `.agency-seal--24` in the header, next to the Login.gov logo.

{% capture example %}
<span class="agency-seal agency-seal--24" style="--nds-agency-seal-bg: #151038">
  <img class="agency-seal__image" src="{{ site.baseurl }}/img/sample-agency-seal.webp" alt="U.S. General Services Administration">
</span>
{% endcapture %}
{% include helpers/code-example.html code=example %}

### 48px

Use `.agency-seal--48` (or no size modifier) in consent and agency rows.

{% capture example %}
<span class="agency-seal agency-seal--48" style="--nds-agency-seal-bg: #151038">
  <img class="agency-seal__image" src="{{ site.baseurl }}/img/sample-agency-seal.webp" alt="U.S. General Services Administration">
</span>
{% endcapture %}
{% include helpers/code-example.html code=example %}

### 80px

Use `.agency-seal--80` when a heading needs a smaller seal than the 100px hero.

{% capture example %}
<span class="agency-seal agency-seal--80">
  <img class="agency-seal__image" src="{{ site.baseurl }}/img/sample-agency-seal.webp" alt="U.S. General Services Administration">
</span>
{% endcapture %}
{% include helpers/code-example.html code=example %}

### 100px

Use `.agency-seal--100` when a seal must stay 100px on every screen size.

{% capture example %}
<span class="agency-seal agency-seal--100" style="--nds-agency-seal-bg: #151038">
  <img class="agency-seal__image" src="{{ site.baseurl }}/img/sample-agency-seal.webp" alt="U.S. General Services Administration">
</span>
{% endcapture %}
{% include helpers/code-example.html code=example %}

### Hero

Use `.agency-seal--hero` for the seal above a page heading, such as sign in, create account, identity verification welcome and
"Identity verified". It is 100px, or 80px below the small breakpoint. Put the
agency name under it.

{% capture example %}
<span class="agency-seal agency-seal--hero">
  <img class="agency-seal__image" src="{{ site.baseurl }}/img/sample-agency-seal.webp" alt="">
</span>
{% endcapture %}
{% include helpers/code-example.html code=example %}

### 180px

Use `.agency-seal--180` in the dashboard welcome modal collage.

{% capture example %}
<span class="agency-seal agency-seal--180">
  <img class="agency-seal__image" src="{{ site.baseurl }}/img/sample-agency-seal.webp" alt="U.S. General Services Administration">
</span>
{% endcapture %}
{% include helpers/code-example.html code=example %}

## Background color

Seals that don't fill their circle show a background color behind the image.
The color depends on the agency, so set it with the `--nds-agency-seal-bg`
custom property instead of adding a class per agency. The default is white.
Seals have no border, because not every seal is circular.

{% capture example %}
<span class="agency-seal agency-seal--100" style="--nds-agency-seal-bg: #151038">
  <img class="agency-seal__image" src="{{ site.baseurl }}/img/sample-agency-seal.webp" alt="U.S. General Services Administration">
</span>
<span class="agency-seal agency-seal--100 margin-top-2">
  <img class="agency-seal__image" src="{{ site.baseurl }}/img/sample-agency-seal.webp" alt="U.S. General Services Administration">
</span>
{% endcapture %}
{% include helpers/code-example.html code=example %}

## Single image

When there is no need for a wrapper, apply the classes directly to the `<img>`.

{% capture example %}
<img class="agency-seal agency-seal--48" src="{{ site.baseurl }}/img/sample-agency-seal.webp" alt="U.S. General Services Administration">
{% endcapture %}
{% include helpers/code-example.html code=example %}

## Accessibility

- **Decorative:** if the agency name is visible next to the seal, for example in
  a consent row or in a heading that names the agency, use `alt=""` so screen
  readers don't announce the name twice.
- **Informative:** if the seal is the only thing that identifies the agency,
  for example the 24px seal in the header, set `alt` to the agency name (for
  example `alt="U.S. Department of Veterans Affairs"`). Don't add words like
  "seal" or "logo".
- Don't rely on the background color to convey meaning.
