---
title: Account navigation
lead: >
  The account navigation is the signed-in chrome: a top header with a user menu
  and a side navigation next to the main content.
---

The account navigation is a full-width chrome layout normally rendered at the
top and side of a signed-in page. In the narrow documentation column below it
appears inset, but on a real page the header spans the full width and the shell
fills the viewport.

## Header

The header holds the logo and a user menu. The menu is a native `<details>`
disclosure using the Popover menu panel, so it opens on click without
JavaScript and flips or shifts to stay inside the viewport; the chevron
rotates while it is open. Below `768px` the user menu is hidden, the logo is
centered and a `.account-mobile-menu` icon button takes its place, opening the
account sections and sign out in a panel.

{% capture example %}
<header class="account-header">
  <a href="{{ site.baseurl }}/" class="account-header__logo-link" aria-label="Login.gov home">
    <img class="account-header__logo" src="{{ site.baseurl }}/assets/img/login-gov-logo.svg" alt="Login.gov">
  </a>
  <div class="account-header__actions">
    <details class="account-header__menu popover-menu-disclosure">
      <summary class="account-header__menu-button">
        <span class="account-header__menu-email">user@example.gov</span>
        <svg class="usa-icon account-header__menu-chevron" aria-hidden="true" role="img"><use xlink:href="{{ site.baseurl }}/assets/img/nds-icons/symbols.svg#chevron-down"></use></svg>
      </summary>
      <div class="popover-menu popover-menu--right">
        <form class="account-mobile-menu__logout-form" method="post">
          <button type="button" class="popover-menu__item">Sign out</button>
        </form>
      </div>
    </details>
    <details class="account-mobile-menu popover-menu-disclosure">
      <summary class="account-mobile-menu__summary" aria-label="Account menu">
        <img class="usa-icon" src="{{ site.baseurl }}/assets/img/nds-icons/library/menu.svg" alt="">
      </summary>
      <div class="popover-menu account-mobile-menu__panel">
        <nav class="account-nav account-nav--mobile" aria-label="Account">
          <ul class="account-nav__list">
            <li class="account-nav__item">
              <a href="{{ site.baseurl }}/dashboard-home/" class="account-nav__link">
                <img class="usa-icon" src="{{ site.baseurl }}/assets/img/nds-icons/library/house.svg" style="--account-nav-current-icon: url('{{ site.baseurl }}/assets/img/nds-icons/library/house-filled.svg')" alt="">
                Home
              </a>
            </li>
            <li class="account-nav__item">
              <a href="{{ site.baseurl }}/account/" class="account-nav__link account-nav__link--current" aria-current="page">
                <img class="usa-icon" src="{{ site.baseurl }}/assets/img/nds-icons/library/profile-circle.svg" style="--account-nav-current-icon: url('{{ site.baseurl }}/assets/img/nds-icons/library/profile-circle-filled.svg')" alt="">
                Account
              </a>
            </li>
            <li class="account-nav__item">
              <a href="{{ site.baseurl }}/authentication-methods/" class="account-nav__link">
                <img class="usa-icon" src="{{ site.baseurl }}/assets/img/nds-icons/library/lock.svg" style="--account-nav-current-icon: url('{{ site.baseurl }}/assets/img/nds-icons/library/lock-filled.svg')" alt="">
                Security
              </a>
            </li>
            <li class="account-nav__item">
              <a href="{{ site.baseurl }}/history/" class="account-nav__link">
                <img class="usa-icon" src="{{ site.baseurl }}/assets/img/nds-icons/library/clock.svg" style="--account-nav-current-icon: url('{{ site.baseurl }}/assets/img/nds-icons/library/clock-filled.svg')" alt="">
                History
              </a>
            </li>
          </ul>
        </nav>
        <div class="account-mobile-menu__logout">
          <form class="account-mobile-menu__logout-form" method="post">
            <button type="button" class="account-nav__link">
              <img class="usa-icon" src="{{ site.baseurl }}/assets/img/nds-icons/library/log-out.svg" alt="">
              Sign out
            </button>
          </form>
        </div>
      </div>
    </details>
  </div>
</header>
{% endcapture %}
{% include helpers/code-example.html code=example %}

### Mobile

Below `768px` the header is 72px tall, the logo is centered and the menu button
sits on the right. Add `.account-header--mobile` to show this layout at any width.

{% capture example %}
<header class="account-header account-header--mobile">
  <a href="{{ site.baseurl }}/" class="account-header__logo-link" aria-label="Login.gov home">
    <img class="account-header__logo" src="{{ site.baseurl }}/assets/img/login-gov-logo.svg" alt="Login.gov">
  </a>
  <div class="account-header__actions">
    <details class="account-mobile-menu popover-menu-disclosure">
      <summary class="account-mobile-menu__summary" aria-label="Account menu">
        <img class="usa-icon" src="{{ site.baseurl }}/assets/img/nds-icons/library/menu.svg" alt="">
      </summary>
      <div class="popover-menu account-mobile-menu__panel">
        <nav class="account-nav account-nav--mobile" aria-label="Account">
          <ul class="account-nav__list">
            <li class="account-nav__item">
              <a href="{{ site.baseurl }}/dashboard-home/" class="account-nav__link">
                <img class="usa-icon" src="{{ site.baseurl }}/assets/img/nds-icons/library/house.svg" alt="">
                Home
              </a>
            </li>
            <li class="account-nav__item">
              <a href="{{ site.baseurl }}/account/" class="account-nav__link account-nav__link--current" aria-current="page">
                <img class="usa-icon" src="{{ site.baseurl }}/assets/img/nds-icons/library/profile-circle.svg" alt="">
                Account
              </a>
            </li>
            <li class="account-nav__item">
              <a href="{{ site.baseurl }}/authentication-methods/" class="account-nav__link">
                <img class="usa-icon" src="{{ site.baseurl }}/assets/img/nds-icons/library/lock.svg" alt="">
                Security
              </a>
            </li>
            <li class="account-nav__item">
              <a href="{{ site.baseurl }}/history/" class="account-nav__link">
                <img class="usa-icon" src="{{ site.baseurl }}/assets/img/nds-icons/library/clock.svg" alt="">
                History
              </a>
            </li>
          </ul>
        </nav>
        <div class="account-mobile-menu__logout">
          <form class="account-mobile-menu__logout-form" method="post">
            <button type="button" class="account-nav__link">
              <img class="usa-icon" src="{{ site.baseurl }}/assets/img/nds-icons/library/log-out.svg" alt="">
              Sign out
            </button>
          </form>
        </div>
      </div>
    </details>
  </div>
</header>
{% endcapture %}
{% include helpers/code-example.html code=example %}

## Side navigation

`.account-nav` lists the account sections. Mark the active section with
`aria-current="page"` and `.account-nav__link--current`. Use the outline icon
as the image source and its filled library counterpart for `--account-nav-current-icon`.

{% capture example %}
<nav class="account-nav" aria-label="Account">
  <ul class="account-nav__list">
    <li class="account-nav__item">
      <a href="{{ site.baseurl }}/dashboard-home/" class="account-nav__link">
        <img class="usa-icon" src="{{ site.baseurl }}/assets/img/nds-icons/library/house.svg" style="--account-nav-current-icon: url('{{ site.baseurl }}/assets/img/nds-icons/library/house-filled.svg')" alt="">
        Home
      </a>
    </li>
    <li class="account-nav__item">
      <a href="{{ site.baseurl }}/account/" class="account-nav__link account-nav__link--current" aria-current="page">
        <img class="usa-icon" src="{{ site.baseurl }}/assets/img/nds-icons/library/profile-circle.svg" style="--account-nav-current-icon: url('{{ site.baseurl }}/assets/img/nds-icons/library/profile-circle-filled.svg')" alt="">
        Account
      </a>
    </li>
    <li class="account-nav__item">
      <a href="{{ site.baseurl }}/authentication-methods/" class="account-nav__link">
        <img class="usa-icon" src="{{ site.baseurl }}/assets/img/nds-icons/library/lock.svg" style="--account-nav-current-icon: url('{{ site.baseurl }}/assets/img/nds-icons/library/lock-filled.svg')" alt="">
        Security
      </a>
    </li>
    <li class="account-nav__item">
      <a href="{{ site.baseurl }}/history/" class="account-nav__link">
        <img class="usa-icon" src="{{ site.baseurl }}/assets/img/nds-icons/library/clock.svg" style="--account-nav-current-icon: url('{{ site.baseurl }}/assets/img/nds-icons/library/clock-filled.svg')" alt="">
        History
      </a>
    </li>
  </ul>
</nav>
{% endcapture %}
{% include helpers/code-example.html code=example %}
