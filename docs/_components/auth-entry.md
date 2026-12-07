---
title: Auth entry
lead: >
  The auth entry layout pairs a marketing column with the sign-in card on the
  entry page.
---

## Auth entry

The full `auth-entry` layout is a two-column entry page composed by the page
shell: a marketing column beside the sign-in card, reflowing to a single column
on narrow viewports. The full-width layout is not shown here; the examples below
demonstrate the self-contained pieces that render on their own.

## Callout

The callout pairs static intro text with a tertiary link button. Only the
button navigates to the announcement. Its corners are fully rounded while the
intro fits on one line; the `authEntry` script adds `data-wrapped` when the
intro wraps, which switches the corners to a 24px radius.

{% capture example %}
<div class="auth-entry__whats-new">
  <span class="auth-entry__whats-new-intro">Passkeys are here.</span>
  <a href="https://www.login.gov/what-is-login/" class="usa-button usa-button--tertiary usa-button--sm usa-button--flexible-width">
    <span>See what's new</span>
    <svg class="usa-icon" aria-hidden="true"><use href="{{ site.baseurl }}/assets/img/nds-icons/symbols.svg#arrow-right"></use></svg>
  </a>
</div>
{% endcapture %}
{% include helpers/code-example.html code=example %}

## Marketing copy

The marketing column pairs a headline with body copy.

{% capture example %}
<div class="auth-entry__copy">
  <h1 class="auth-entry__headline">Sign in or create an account</h1>
  <p class="auth-entry__body">One account gives you secure access to participating government agencies.</p>
</div>
{% endcapture %}
{% include helpers/code-example.html code=example %}

## Card

The `auth-entry__card` is a surface for sign-in content. The heading, fields,
actions, and notice shown here are an example composition, not required slots.

{% capture example %}
{% include helpers/auth-entry-card.html id_prefix="auth-entry" heading="Sign in" %}
{% endcapture %}
{% include helpers/code-example.html code=example %}

## Card with seal

This example adds only the Agency Seal and a placeholder agency name above
the heading. Supply the name and artwork for your context, or omit the group.

{% capture example %}
{% include helpers/auth-entry-card.html id_prefix="auth-entry-seal" agency="Agency name" seal="sample-agency-seal.webp" heading="Sign in" %}
{% endcapture %}
{% include helpers/code-example.html code=example %}

## Alert above the card

Wrap an alert and the card in `.auth-entry__card-column` to show the alert directly above the card, at the card's width, 16px apart.

{% capture example %}
<div class="auth-entry__card-column">
  <div class="usa-alert usa-alert--info">
    <div class="usa-alert__body">
      <p class="usa-alert__text">For your security, we signed you out.</p>
    </div>
  </div>
  <div class="auth-entry__card">…</div>
</div>
{% endcapture %}
{% include helpers/code-example.html code=example %}

## Single-action card

Add `.auth-entry__card--centered` to a card that holds an intro and one action but no form fields. Its content keeps a minimum height and centers vertically, or starts at the top under a seal. Add `.auth-entry__back` to an icon-only back button to pin it to the card's top corner.

{% capture example %}
<div class="auth-entry__card auth-entry__card--centered">
  <a class="usa-button usa-button--secondary usa-button--icon-only auth-entry__back" href="#" aria-label="Back">…</a>
  <section class="auth auth--form-page">…</section>
</div>
{% endcapture %}
{% include helpers/code-example.html code=example %}
