---
title: Animated media
lead: Media with a play and pause toggle overlay.
---

## Animated media

The `.animated-media` component overlays a `.animated-media__toggle` button on
an image or animated frame. The `data-playing` attribute selects whether the
`--play` or `--pause` icon shows. The `--desktop` and `--mobile` modifiers swap
sources at the 768px breakpoint.

The button owns the playback state. A `<video class="animated-media__frame">`
plays and pauses with the button, and pausing freezes CSS animation inside any
other frame. Leave `autoplay` off: the script starts media marked
`data-playing="true"`, or shows it paused when the user prefers reduced motion.
Give a video a `poster` to show until it plays. This example
starts paused and uses CSS to pause and resume a moving dot without resetting
its position.

{% capture example %}
<div class="animated-media" data-playing="false">
  <div class="animated-media__frame media-placeholder demo-track" aria-hidden="true">
    <span class="demo-traveler"></span>
  </div>
  <button class="animated-media__toggle usa-button usa-button--secondary usa-button--sm usa-button--icon-only"
    type="button" data-label-play="Play animation" data-label-pause="Pause animation" aria-label="Play animation">
    <span class="animated-media__icon animated-media__icon--play" aria-hidden="true"><svg class="usa-icon" aria-hidden="true"><use href="{{ site.baseurl }}/assets/img/nds-icons/symbols.svg#play-icon-20"></use></svg></span>
    <span class="animated-media__icon animated-media__icon--pause" aria-hidden="true" hidden><svg class="usa-icon" aria-hidden="true"><use href="{{ site.baseurl }}/assets/img/nds-icons/symbols.svg#pause"></use></svg></span>
  </button>
</div>
<style>
  @keyframes demo-travel { to { left: 88%; } }
  .animated-media .demo-track { aspect-ratio: 16 / 9; position: relative; }
  .animated-media .demo-traveler {
    position: absolute; left: 8%; top: 48%; width: 1rem; height: 1rem;
    background: currentColor; border-radius: 50%;
    animation: demo-travel 3s ease-in-out infinite alternate paused;
  }
  .animated-media[data-playing="true"] .demo-traveler { animation-play-state: running; }
</style>
{% endcapture %}
{% include helpers/code-example.html code=example %}
