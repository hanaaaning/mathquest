// ═══════════════════════════════════════════════════════════════════
// MathQuest: Video Opening Petualangan Sinematik (.mp4 + Voice-Over)
// ═══════════════════════════════════════════════════════════════════

let introVideoRAF = null;

function playOpening3D(onDone) {
  const overlay = document.getElementById('intro3d');
  const vid = document.getElementById('introVideo');
  const progEl = document.getElementById('introProgFill');
  const unmuteBtn = document.getElementById('unmuteVideoBtn');
  if (!overlay || !vid) return onDone && onDone();

  overlay.hidden = false;
  window._introDoneCb = onDone || null;
  if (typeof audio !== 'undefined') audio.pauseBgm?.();

  if (unmuteBtn) unmuteBtn.hidden = true;
  if (progEl) progEl.style.width = '0%';

  vid.currentTime = 0;
  vid.muted = typeof audio !== 'undefined' ? audio.muted : false;

  const updateProg = () => {
    if (overlay.hidden) return;
    if (vid.duration && isFinite(vid.duration) && progEl) {
      progEl.style.width = `${Math.min(100, Math.round((vid.currentTime / vid.duration) * 100))}%`;
    }
    introVideoRAF = requestAnimationFrame(updateProg);
  };
  if (introVideoRAF) cancelAnimationFrame(introVideoRAF);
  introVideoRAF = requestAnimationFrame(updateProg);

  vid.onended = () => closeOpening3D();

  const startPlay = () => {
    const p = vid.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        // Browser autoplay policy blocked unmuted audio; start muted & show 1-click unmute button
        vid.muted = true;
        if (unmuteBtn) unmuteBtn.hidden = false;
        vid.play().catch(() => {});
      });
    }
  };
  startPlay();
}

function unmuteIntroVideo() {
  const vid = document.getElementById('introVideo');
  const unmuteBtn = document.getElementById('unmuteVideoBtn');
  if (!vid) return;
  vid.muted = false;
  vid.play().catch(() => {});
  if (unmuteBtn) unmuteBtn.hidden = true;
}

function closeOpening3D() {
  if (introVideoRAF) { cancelAnimationFrame(introVideoRAF); introVideoRAF = null; }
  const overlay = document.getElementById('intro3d');
  const vid = document.getElementById('introVideo');
  if (vid) {
    vid.onended = null;
    try { vid.pause(); } catch {}
  }
  if (overlay) overlay.hidden = true;
  if (typeof audio !== 'undefined') {
    audio.unlock?.();
    audio.play('click');
    audio.tryStartBgm?.('adventure');
  }
  const cb = window._introDoneCb;
  window._introDoneCb = null;
  if (typeof cb === 'function') cb();
}
