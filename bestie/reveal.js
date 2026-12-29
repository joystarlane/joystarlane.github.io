(() => {
  'use strict';

  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  const noop = () => {};
  let cancel = noop, chime;

  // These are reused across all rounds, including visits via /game/ and /result/.
  if (!still.matches && !navigator.connection?.saveData) {
    for (const file of ['curtain.webp', 'glint.png', 'star.png']) {
      const image = new Image();
      image.decoding = 'async';
      image.src = '/bestie/reveal/' + file;
    }
  }

  function mute() {
    if (chime) chime.pause();
  }

  function sound() {
    try {
      chime ??= new Audio('/bestie/sfx/pickdone.mp3');
      chime.volume = .48;
      chime.currentTime = 0;
      chime.play().catch(noop);
    } catch { /* Sound is optional, revealing the result isn't. */ }
  }

  // Mirror the game's Image_Screen wings. Keep the overlay outside #stage so
  // replacing the question with the result cannot remove the opening curtain.
  function play(stage, muted, onCovered) {
    cancel();
    if (!stage?.isConnected || stage.hidden) return noop;
    if (document.hidden) {
      onCovered?.();
      return noop;
    }

    let layer, coverTimer, finishTimer, stopped = false, covered = false;
    function stop() {
      if (stopped) return;
      stopped = true;
      clearTimeout(coverTimer);
      clearTimeout(finishTimer);
      document.removeEventListener('visibilitychange', hidden);
      window.removeEventListener('pagehide', hidden);
      layer?.remove();
      layer = null;
      mute();
      cancel = noop;
    }
    function uncover() {
      if (covered || stopped) return;
      covered = true;
      clearTimeout(coverTimer);
      if (!stage.isConnected || stage.hidden) return stop();
      onCovered?.();
      if (layer && !stopped) layer.classList.add('is-opening');
    }
    function hidden() {
      // Settle immediately. No stale timers, sparkle or sound on a later resume.
      try { uncover(); } finally { stop(); }
    }

    cancel = stop;
    document.addEventListener('visibilitychange', hidden);
    window.addEventListener('pagehide', hidden);
    finishTimer = setTimeout(hidden, 1450);
    if (!muted) sound();
    if (still.matches) {
      uncover();
      return stop;
    }

    layer = document.createElement('div');
    layer.className = 'bestie-reveal';
    layer.setAttribute('aria-hidden', 'true');
    for (const side of ['left', 'right']) {
      const wing = document.createElement('div');
      wing.className = 'bestie-wing bestie-' + side;
      layer.append(wing);
    }
    // A small, finite glint burst. No canvas, frame loop or per-frame layout.
    const count = navigator.deviceMemory <= 2 || navigator.hardwareConcurrency <= 2 ? 6 : 12;
    for (let i = 0; i < count; i++) {
      const spark = document.createElement('i');
      const side = i % 2 ? 1 : -1;
      const row = i >> 1;
      spark.style.cssText = 'top:' + (18 + (i * 23) % 64) + '%;--dx:' + (side * (22 + row * 4))
        + 'vw;--dy:' + (-9 + (i * 7) % 16) + 'vh;--delay:' + (i % 5 * 37) + 'ms';
      layer.append(spark);
    }
    if (onCovered) {
      layer.firstChild.addEventListener('animationend', uncover, { once: true });
      coverTimer = setTimeout(uncover, 510); // CSS might be blocked or animations disabled.
    }
    document.body.append(layer);
    if (!onCovered) uncover();
    return stop;
  }

  window.BestieReveal = { play, mute };
})();
