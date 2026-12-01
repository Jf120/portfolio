/**
 * Theme & Design-Variant Manager
 * Manages Light/Dark Neo-Brutalist theme (jafc-theme) independently from the
 * Tertiary "cutTheCrap!" raw-HTML variant (jafc-variant).
 * Executes synchronously in <head> to prevent flash of unthemed content.
 */
(function () {
  const STORAGE_KEY = 'jafc-theme';
  const VARIANT_STORAGE_KEY = 'jafc-variant';
  const CTC_VARIANT = 'cut-the-crap';

  function isCtcActive() {
    return document.documentElement.dataset.nbVariant === CTC_VARIANT;
  }

  function getPreferredTheme() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') {
        return saved;
      }
    } catch (_err) {
      // Ignore storage access errors in restricted browsing modes.
    }

    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  }

  function getPreferredVariant() {
    try {
      const param = new URLSearchParams(window.location.search).get('variant');
      if (param === CTC_VARIANT || param === 'default') {
        return param;
      }
    } catch (_err) {
      // Ignore malformed URL search params.
    }

    try {
      const saved = localStorage.getItem(VARIANT_STORAGE_KEY);
      if (saved === CTC_VARIANT || saved === 'default') {
        return saved;
      }
    } catch (_err) {
      // Ignore storage access errors in restricted browsing modes.
    }

    return 'default';
  }

  function syncGoogleFonts(isCtc) {
    document.querySelectorAll('link[href*="fonts.googleapis.com"]').forEach((link) => {
      link.media = isCtc ? 'not all' : 'all';
    });
  }

  function applyTheme(theme) {
    const resolved = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = resolved;
    document.documentElement.style.colorScheme = isCtcActive() ? 'light' : resolved;
    return resolved;
  }

  function applyVariant(variant) {
    const isCtc = variant === CTC_VARIANT;
    const resolved = isCtc ? CTC_VARIANT : 'default';

    if (isCtc) {
      document.documentElement.dataset.nbVariant = CTC_VARIANT;
      document.documentElement.style.colorScheme = 'light';
    } else {
      delete document.documentElement.dataset.nbVariant;
      const activeTheme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
      document.documentElement.style.colorScheme = activeTheme;
    }

    syncGoogleFonts(isCtc);
    return resolved;
  }

  function updateToggleButton(button, theme) {
    if (!button) return;
    const isDark = theme === 'dark';
    button.hidden = isCtcActive();
    button.setAttribute('aria-pressed', String(isDark));
    button.setAttribute(
      'aria-label',
      isDark ? 'Switch to light mode' : 'Switch to dark mode'
    );

    const iconSlot = button.querySelector('[data-theme-icon]');
    const labelSlot = button.querySelector('[data-theme-label]');

    if (iconSlot) {
      iconSlot.innerHTML = isDark
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>'
        : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
    }

    if (labelSlot) {
      labelSlot.textContent = isDark ? 'Light' : 'Dark';
    }
  }

  function updateVariantButton(button, variant) {
    if (!button) return;
    const isCtc = variant === CTC_VARIANT;
    button.setAttribute('aria-pressed', String(isCtc));
    button.setAttribute(
      'aria-label',
      isCtc
        ? 'Turn off cutTheCrap! mode and restore Neo-Brutalist design'
        : 'Enable cutTheCrap! raw HTML design'
    );

    const labelSlot = button.querySelector('[data-ctc-label]');
    const labelText = isCtc ? 'cutTheCrap!: ON' : 'cutTheCrap!';
    if (labelSlot) {
      labelSlot.textContent = labelText;
    } else {
      button.textContent = labelText;
    }
  }

  function syncAllToggles(theme) {
    document.querySelectorAll('#theme-toggle').forEach((btn) => {
      updateToggleButton(btn, theme);
    });
  }

  function syncAllVariantButtons(variant) {
    document.querySelectorAll('[data-ctc-toggle]').forEach((btn) => {
      updateVariantButton(btn, variant);
    });
    syncAllToggles(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
  }

  function notifyEmbeddedIframes(theme) {
    document.querySelectorAll('.sandbox-iframe').forEach((frame) => {
      try {
        if (frame.contentWindow) {
          frame.contentWindow.postMessage({ type: 'JAFC_THEME_CHANGE', theme }, '*');
        }
      } catch (_err) {
        // Ignore cross-origin postMessage errors before frame load.
      }
    });
    try {
      window.dispatchEvent(new CustomEvent('jafc:themechange', { detail: { theme } }));
    } catch (_err) {
      // Ignore event dispatch errors.
    }
  }

  function setTheme(theme, persist = true) {
    const applied = applyTheme(theme);
    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, applied);
      } catch (_err) {
        // Ignore storage access errors.
      }
    }
    syncAllToggles(applied);
    notifyEmbeddedIframes(applied);
    return applied;
  }

  function toggleTheme() {
    const current = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
    return setTheme(current === 'dark' ? 'light' : 'dark', true);
  }

  function setVariant(variant, persist = true) {
    const applied = applyVariant(variant);
    if (persist) {
      try {
        localStorage.setItem(VARIANT_STORAGE_KEY, applied);
      } catch (_err) {
        // Ignore storage access errors.
      }
    }
    syncAllVariantButtons(applied);
    try {
      window.dispatchEvent(new CustomEvent('jafc:variantchange', { detail: { variant: applied } }));
    } catch (_err) {
      // Ignore event dispatch errors.
    }
    return applied;
  }

  function toggleVariant() {
    return setVariant(isCtcActive() ? 'default' : CTC_VARIANT, true);
  }

  // Apply immediately before first paint.
  const initialTheme = applyTheme(getPreferredTheme());
  const initialVariant = applyVariant(getPreferredVariant());

  document.addEventListener('DOMContentLoaded', () => {
    syncGoogleFonts(isCtcActive());
  });

  // Sync with OS preference only if the user has not explicitly saved a preference.
  if (window.matchMedia) {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handleMediaChange = (event) => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved === 'light' || saved === 'dark') return;
      } catch (_err) {
        // Proceed with media update.
      }
      setTheme(event.matches ? 'dark' : 'light', false);
    };

    if (typeof media.addEventListener === 'function') {
      media.addEventListener('change', handleMediaChange);
    }
  }

  window.ThemeManager = {
    getTheme: () => document.documentElement.dataset.theme || initialTheme,
    setTheme,
    toggleTheme,
    syncButton: (btn) => updateToggleButton(btn, document.documentElement.dataset.theme || initialTheme),
    getVariant: () => (isCtcActive() ? CTC_VARIANT : 'default') || initialVariant,
    setVariant,
    toggleVariant,
    syncVariantButton: (btn) => updateVariantButton(btn, isCtcActive() ? CTC_VARIANT : 'default'),
  };
})();
