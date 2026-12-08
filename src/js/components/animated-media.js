const selector = 'button.animated-media__toggle[data-label-play][data-label-pause]';
/** @type {Set<HTMLButtonElement>} */
const buttons = new Set();

/**
 * Sets the playback state, and plays or pauses a `<video>` frame to match.
 *
 * @param {HTMLButtonElement} button
 * @param {boolean} playing
 */
function setPlaying(button, playing) {
  const media = button.closest('.animated-media');
  if (!media) return;
  media.setAttribute('data-playing', String(playing));
  button.setAttribute(
    'aria-label',
    button.getAttribute(playing ? 'data-label-pause' : 'data-label-play') || '',
  );
  button.querySelector('.animated-media__icon--play')?.toggleAttribute('hidden', playing);
  button.querySelector('.animated-media__icon--pause')?.toggleAttribute('hidden', !playing);
  media.querySelectorAll('video.animated-media__frame').forEach((element) => {
    const video = /** @type {HTMLVideoElement} */ (element);
    if (playing) {
      video.play()?.catch(() => {});
    } else {
      video.pause();
    }
  });
}

/** @param {Event} event */
function toggle(event) {
  const button = /** @type {HTMLButtonElement} */ (event.currentTarget);
  const media = button.closest('.animated-media');
  if (!media) return;
  setPlaying(button, media.getAttribute('data-playing') !== 'true');
}

function prefersReducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

export default {
  /** @param {ParentNode} root */
  on(root = document) {
    root.querySelectorAll(selector).forEach((element) => {
      const button = /** @type {HTMLButtonElement} */ (element);
      button.addEventListener('click', toggle);
      buttons.add(button);
      // Playback starts here rather than from `autoplay`, so media never moves for users who
      // prefer reduced motion; they get a play button instead.
      const media = button.closest('.animated-media');
      if (media?.getAttribute('data-playing') === 'true') {
        setPlaying(button, !prefersReducedMotion());
      }
    });
  },
  off() {
    buttons.forEach((button) => button.removeEventListener('click', toggle));
    buttons.clear();
  },
};
