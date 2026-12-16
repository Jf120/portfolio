/**
 * Jargon Toggle Manager (Jargon: OFF / Jargon: ON)
 * Executes synchronously in <head> so case studies default to Plain English
 * without flashing the technical deep-dive sections.
 */
(function () {
  const STORAGE_KEY = 'jafc-jargon';
  const TECH_HASHES = new Set([
    '#architecture',
    '#ai-workflow',
    '#code-highlights',
    '#scale',
    '#scale-heading',
    '#capabilities-heading',
    '#timeline-heading',
    '#engineering-heading',
    '#decisions-heading',
    '#highlights-heading',
    '#challenges-heading',
    '#scope-heading',
    '#sar-heading',
    '#outcome-heading',
  ]);

  function readSavedMode() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'on' || saved === 'off') {
        return saved;
      }
    } catch (_err) {
      // Ignore storage access errors in restricted browsing modes.
    }
    return null;
  }

  function getInitialMode() {
    try {
      const param = new URLSearchParams(window.location.search).get('jargon');
      if (param === 'on' || param === 'off') {
        return param;
      }
    } catch (_err) {
      // Ignore malformed URL search params.
    }

    if (window.location.hash && TECH_HASHES.has(window.location.hash)) {
      return 'on';
    }

    return readSavedMode() || 'off';
  }

  function applyMode(mode) {
    const resolved = mode === 'on' ? 'on' : 'off';
    document.documentElement.dataset.jargon = resolved;
    return resolved;
  }

  function updateToggleUI(root, mode) {
    const isOn = mode === 'on';
    root.querySelectorAll('[data-jargon-choice]').forEach((btn) => {
      const choice = btn.getAttribute('data-jargon-choice');
      const active = (isOn && choice === 'on') || (!isOn && choice === 'off');
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    const hintEl = root.querySelector('[data-jargon-hint]');
    if (hintEl) {
      hintEl.textContent = isOn
        ? 'Showing the full technical version. Flip Jargon OFF if you just want the plain-English story.'
        : 'Showing the plain-English version. Flip Jargon ON for the code, architecture, and specs.';
    }
  }

  function syncControls() {
    const current = document.documentElement.dataset.jargon === 'on' ? 'on' : 'off';
    document.querySelectorAll('jargon-toggle').forEach((el) => {
      updateToggleUI(el, current);
    });
  }

  function setMode(mode, persist = true) {
    const applied = applyMode(mode);
    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, applied);
      } catch (_err) {
        // Ignore storage access errors.
      }
    }
    syncControls();
    try {
      window.dispatchEvent(new CustomEvent('jafc:jargonchange', { detail: { mode: applied } }));
    } catch (_err) {
      // Ignore event dispatch errors.
    }
    return applied;
  }

  function toggleMode() {
    const current = document.documentElement.dataset.jargon === 'on' ? 'on' : 'off';
    return setMode(current === 'on' ? 'off' : 'on', true);
  }

  // Apply before first paint.
  const initialMode = applyMode(getInitialMode());

  document.addEventListener('DOMContentLoaded', () => {
    syncControls();

    // Delegate clicks for bottom-of-story or inline mode switch buttons.
    document.addEventListener('click', (event) => {
      const setBtn = event.target.closest('[data-set-jargon]');
      if (setBtn) {
        const nextMode = setBtn.getAttribute('data-set-jargon') === 'on' ? 'on' : 'off';
        setMode(nextMode, true);
        if (nextMode === 'on' && setBtn.hasAttribute('data-scroll-top')) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
      }

      // If a user clicks an anchor pointing inside a hidden technical section, enable Jargon: ON first.
      const anchor = event.target.closest('a[href^="#"]');
      if (!anchor) return;
      const hash = anchor.getAttribute('href');
      if (!hash || hash === '#') return;
      const target = document.querySelector(hash);
      if (!target) return;

      const hiddenTechAncestor = target.closest('[data-jargon-view="on"]');
      const hiddenPlainAncestor = target.closest('[data-jargon-view="off"]');
      if (hiddenTechAncestor && document.documentElement.dataset.jargon !== 'on') {
        setMode('on', true);
      } else if (hiddenPlainAncestor && document.documentElement.dataset.jargon !== 'off') {
        setMode('off', true);
      }
    });

    // Handle hashchange (back/forward navigation to technical anchors).
    window.addEventListener('hashchange', () => {
      if (!window.location.hash) return;
      const target = document.querySelector(window.location.hash);
      if (target && target.closest('[data-jargon-view="on"]') && document.documentElement.dataset.jargon !== 'on') {
        setMode('on', true);
      }
    });
  });

  window.JargonManager = {
    getMode: () => document.documentElement.dataset.jargon || initialMode,
    setMode,
    toggleMode,
    syncControls,
  };
})();
