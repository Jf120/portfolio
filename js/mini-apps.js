/**
 * Interactive Case Study Mini-Apps (Pure Vanilla ES6+ JS)
 * 1. JMF Survey: Live Colleague Disambiguation & N×N Matrix Generator (#jmf-mini-app)
 * 2. Family Captions: Multi-User Light-Table & Transactional Edit History (#family-mini-app)
 * 3. BeeNight: Dual-Surface TV Broadcast + Mobile Host + Web Audio (#beenight-mini-app)
 * 4. Timeline: 3-Tier Date Resolver, Timezone Guard & Chronicle (#timeline-mini-app)
 * 5. MLPP Anatomical Model: Hosted English & Español Teaser Embed (#mlpp-mini-app)
 * 6. ElizaPlaybill: Hosted 7-Page Digital Playbill Demo Embed (#playbill-mini-app)
 */
document.addEventListener('DOMContentLoaded', () => {
  const { escapeHtml } = window.PortfolioUtils;

  const notify = (msg) => {
    if (typeof window.showToast === 'function') {
      window.showToast(msg);
    }
  };

  const isCtcActive = () => document.documentElement.dataset.nbVariant === 'cut-the-crap';

  const EXTERNAL_DEMO_LINKS = {
    'jmf-mini-app': {
      href: 'https://jmfsurvey-demo.onrender.com/',
      label: 'Open Standalone Demo ↗',
    },
    'mlpp-mini-app': {
      href: 'https://mayanlanguages.wiki/anatomical-model',
      label: 'Open Full 9-Language Model ↗',
    },
    'beenight-mini-app': {
      href: 'https://spelling-bee-3n84.onrender.com/',
      label: 'Launch Live BeeNight App ↗',
    },
    'playbill-mini-app': {
      href: 'https://playbill-demo.jafh.dev/',
      label: 'Open Standalone Playbill Demo ↗',
    },
  };

  function ensureDisabledNotices() {
    Object.keys(EXTERNAL_DEMO_LINKS).concat(['family-mini-app', 'timeline-mini-app']).forEach((id) => {
      const section = document.getElementById(id);
      if (!section || section.querySelector('.ctc-miniapp-notice')) return;
      const shell = section.querySelector('.sandbox-shell');
      if (!shell || !shell.parentNode) return;

      const ext = EXTERNAL_DEMO_LINKS[id];
      const extLink = ext
        ? `<a href="${escapeHtml(ext.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(ext.label)}</a>`
        : '';

      const notice = document.createElement('div');
      notice.className = 'ctc-miniapp-notice';
      notice.setAttribute('role', 'note');
      notice.innerHTML = `
        <p class="ctc-miniapp-notice-copy">
          Interactive browser mini-app is disabled in <strong>cutTheCrap!</strong> mode.
        </p>
        <div class="ctc-miniapp-notice-actions">
          ${extLink}
          <button type="button" class="btn btn-sm" data-disable-ctc>
            Turn off cutTheCrap! to run mini-app
          </button>
        </div>
      `;
      shell.parentNode.insertBefore(notice, shell);
    });
  }

  let suspendBeeAudio = null;

  function suspendMiniApps() {
    document.querySelectorAll('.sandbox-iframe').forEach((frame) => {
      const currentSrc = frame.getAttribute('src');
      if (currentSrc) {
        frame.dataset.ctcSrc = currentSrc;
        frame.removeAttribute('src');
      }
    });
    if (typeof suspendBeeAudio === 'function') {
      suspendBeeAudio();
    }
  }

  /* ========================================================================
     1. JMF SURVEY MINI-APP: Peer Selector + Live N×N Matrix Sandbox
     ======================================================================== */
  const jmfRoot = document.getElementById('jmf-mini-app');
  let jmfInitialized = false;
  function initJmf() {
    if (!jmfRoot || jmfInitialized) return;
    jmfInitialized = true;
    const ROSTER = [
      { id: 0, code: 'ML', name: 'Maria Lopez', dept: 'Logistics', branch: 'North Hub' },
      { id: 1, code: 'CM', name: 'Carlos Mendez', dept: 'Field Ops', branch: 'Central' },
      { id: 2, code: 'AL', name: 'Ana Lucia', dept: 'Finance', branch: 'HQ' },
      { id: 3, code: 'DM', name: 'Diego Morales', dept: 'IT Systems', branch: 'HQ' },
      { id: 4, code: 'SP', name: 'Sofia Perez', dept: 'HR Ops', branch: 'South' },
    ];

    const WEIGHTS = [5, 4, 3];
    const normalizeText = (txt) =>
      String(txt || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();

    // Pre-seeded realistic cohort selections (array of nominated colleague IDs in rank order)
    const state = {
      respondentId: 1,
      searchQuery: '',
      nominations: {
        0: [1, 2, 4],
        1: [0, 3],
        2: [3, 0, 1],
        3: [1, 2],
        4: [0, 2, 3],
      },
    };

    const respondentSelect = document.getElementById('jmf-respondent-select');
    const searchInput = document.getElementById('jmf-roster-search');
    const rosterGrid = document.getElementById('jmf-roster-grid');
    const selectionChips = document.getElementById('jmf-selection-chips');
    const matrixWrap = document.getElementById('jmf-matrix-wrap');
    const resetBtn = document.getElementById('jmf-reset-btn');
    const exportBtn = document.getElementById('jmf-export-csv-btn');

    const renderJmf = () => {
      const currentNominees = state.nominations[state.respondentId] || [];
      const terms = normalizeText(state.searchQuery).trim().split(/\s+/).filter(Boolean);

      const visibleRoster = ROSTER.filter((person) => {
        if (!terms.length) return true;
        const haystack = normalizeText(`${person.name} ${person.dept} ${person.branch}`);
        return terms.every((t) => haystack.includes(t));
      });

      if (rosterGrid) {
        if (!visibleRoster.length) {
          rosterGrid.innerHTML = `<p style="font-size: var(--text-sm);">No colleagues matched "${escapeHtml(state.searchQuery)}".</p>`;
        } else {
          rosterGrid.innerHTML = visibleRoster
            .map((person) => {
              const isSelf = person.id === state.respondentId;
              const rankIdx = currentNominees.indexOf(person.id);
              const isSelected = rankIdx !== -1;
              const weight = isSelected ? WEIGHTS[rankIdx] : null;

              const badgeText = isSelf
                ? 'SELF (BLOCKED)'
                : isSelected
                ? `#${rankIdx + 1} · WT ${weight}`
                : 'SELECT';

              return `
                <button
                  type="button"
                  class="roster-card-btn${isSelected ? ' is-selected' : ''}"
                  data-nominee-id="${person.id}"
                  ${isSelf ? 'disabled aria-disabled="true"' : ''}
                >
                  <span class="roster-avatar" aria-hidden="true">${escapeHtml(person.code)}</span>
                  <span class="roster-meta">
                    <strong>${escapeHtml(person.name)}</strong>
                    <small>${escapeHtml(person.dept)} · ${escapeHtml(person.branch)}</small>
                  </span>
                  <span class="weight-chip">${badgeText}</span>
                </button>
              `;
            })
            .join('');
        }
      }

      if (selectionChips) {
        if (!currentNominees.length) {
          selectionChips.innerHTML =
            '<span class="eyebrow">No peers selected yet — click up to 3 cards above.</span>';
        } else {
          selectionChips.innerHTML = currentNominees
            .map((id, idx) => {
              const p = ROSTER[id];
              return `<span class="nb-tag nb-tag--amber">#${idx + 1}: ${escapeHtml(
                p.code
              )} (Wt ${WEIGHTS[idx]})</span>`;
            })
            .join('');
        }
      }

      if (matrixWrap) {
        const headerCols = ROSTER.map((col) => `<th scope="col">${escapeHtml(col.code)}</th>`).join('');
        const bodyRows = ROSTER.map((rowPerson) => {
          const isActiveRow = rowPerson.id === state.respondentId;
          const picks = state.nominations[rowPerson.id] || [];

          const cells = ROSTER.map((colPerson) => {
            if (rowPerson.id === colPerson.id) {
              return `<td class="matrix-cell-diag">0</td>`;
            }
            const idx = picks.indexOf(colPerson.id);
            const val = idx !== -1 ? WEIGHTS[idx] : 0;
            return `<td class="${val > 0 ? 'matrix-cell-nonzero' : ''}">${val}</td>`;
          }).join('');

          return `
            <tr class="${isActiveRow ? 'matrix-row-active' : ''}">
              <th scope="row">${escapeHtml(rowPerson.code)}${isActiveRow ? ' ★' : ''}</th>
              ${cells}
            </tr>
          `;
        }).join('');

        matrixWrap.innerHTML = `
          <table class="matrix-table" aria-label="Live weighted N by N sociometric adjacency matrix">
            <thead>
              <tr>
                <th scope="col">From \\ To</th>
                ${headerCols}
              </tr>
            </thead>
            <tbody>${bodyRows}</tbody>
          </table>
        `;
      }
    };

    if (respondentSelect) {
      respondentSelect.innerHTML = ROSTER.map(
        (p) => `<option value="${p.id}">${escapeHtml(p.name)} (${escapeHtml(p.branch)})</option>`
      ).join('');
      respondentSelect.value = String(state.respondentId);
      respondentSelect.addEventListener('change', (e) => {
        state.respondentId = Number(e.target.value);
        renderJmf();
      });
    }

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        state.searchQuery = e.target.value;
        renderJmf();
      });
    }

    if (rosterGrid) {
      rosterGrid.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-nominee-id]');
        if (!btn || btn.disabled) return;
        const nomineeId = Number(btn.dataset.nomineeId);
        if (nomineeId === state.respondentId) return;

        const list = state.nominations[state.respondentId] || [];
        const existingIdx = list.indexOf(nomineeId);

        if (existingIdx !== -1) {
          list.splice(existingIdx, 1);
        } else {
          if (list.length >= WEIGHTS.length) {
            notify(`Max ${WEIGHTS.length} ranked picks reached — remove one first.`);
            return;
          }
          list.push(nomineeId);
        }
        state.nominations[state.respondentId] = list;
        renderJmf();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        state.nominations[state.respondentId] = [];
        state.searchQuery = '';
        if (searchInput) searchInput.value = '';
        renderJmf();
        notify(`Cleared picks for ${ROSTER[state.respondentId].name}`);
      });
    }

    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        const header = ['Respondent', ...ROSTER.map((p) => p.name)].join(',');
        const lines = ROSTER.map((rowP) => {
          const picks = state.nominations[rowP.id] || [];
          const vals = ROSTER.map((colP) => {
            if (rowP.id === colP.id) return 0;
            const idx = picks.indexOf(colP.id);
            return idx !== -1 ? WEIGHTS[idx] : 0;
          });
          return [rowP.name, ...vals].join(',');
        });
        const csvContent = [header, ...lines].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'jmf_sna_sample_matrix.csv';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        notify('Exported live N×N adjacency CSV');
      });
    }

    const iframeContainer = document.getElementById('jmf-iframe-container');
    const embedIframe = document.getElementById('jmf-embed-iframe');
    const localFallback = document.getElementById('jmf-local-fallback');
    const reloadIframeBtn = document.getElementById('jmf-reload-iframe-btn');
    const barLabel = document.getElementById('jmf-sandbox-bar-label');
    const statusLabel = document.getElementById('jmf-embed-status');
    const modeButtons = Array.from(jmfRoot.querySelectorAll('[data-jmf-mode]'));

    modeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-jmf-mode');
        modeButtons.forEach((b) =>
          b.classList.toggle('is-active', b.getAttribute('data-jmf-mode') === mode)
        );
        const isIframe = mode === 'iframe';
        if (iframeContainer) iframeContainer.hidden = !isIframe;
        if (localFallback) localFallback.hidden = isIframe;
        if (reloadIframeBtn) reloadIframeBtn.hidden = !isIframe;
        if (barLabel) {
          barLabel.textContent = isIframe
            ? 'https://jmfsurvey-demo.onrender.com/?embed=1'
            : 'sna_selector_sandbox.js — Local Fallback Roster';
        }
        if (statusLabel) {
          statusLabel.textContent = isIframe
            ? 'Live Iframe · Anonymized SNA Cohort'
            : 'Order Encodes Weight: #1 = 5 · #2 = 4 · #3 = 3';
        }
      });
    });

    if (embedIframe) {
      if (!embedIframe.getAttribute('src') && embedIframe.dataset.ctcSrc) {
        embedIframe.src = embedIframe.dataset.ctcSrc;
      }
      embedIframe.addEventListener('load', () => {
        try {
          const currentTheme =
            (window.ThemeManager && window.ThemeManager.getTheme()) ||
            document.documentElement.dataset.theme ||
            'light';
          if (embedIframe.contentWindow) {
            embedIframe.contentWindow.postMessage(
              { type: 'JAFC_THEME_CHANGE', theme: currentTheme },
              '*'
            );
          }
        } catch (_err) {
          // Ignore cross-origin errors.
        }
      });
    }

    if (reloadIframeBtn && embedIframe) {
      reloadIframeBtn.addEventListener('click', () => {
        embedIframe.src = 'https://jmfsurvey-demo.onrender.com/?embed=1';
        notify('Reloading embedded JMF Survey mini-app...');
      });
    }

    window.addEventListener('message', (event) => {
      if (
        event.data &&
        event.data.type === 'JAFC_MINI_APP_HEIGHT' &&
        typeof event.data.height === 'number' &&
        embedIframe
      ) {
        const nextHeight = Math.max(640, Math.min(2000, Math.ceil(event.data.height)));
        embedIframe.style.height = `${nextHeight}px`;
      }
    });

    renderJmf();
  }

  /* ========================================================================
     2. FAMILY CAPTIONS MINI-APP: Reunion Light-Table + Audit Trail
     ======================================================================== */
  const familyRoot = document.getElementById('family-mini-app');
  let familyInitialized = false;
  function initFamily() {
    if (!familyRoot || familyInitialized) return;
    familyInitialized = true;
    const PHOTOS = [
      {
        uuid: '8F3A-102C',
        stem: 'Reunion_Porch_1988',
        taken: 'Jul 1988 · Twin Falls',
        svg: `<svg viewBox="0 0 160 120" fill="none" aria-hidden="true">
          <rect width="160" height="120" fill="#e6dfd1"/>
          <rect x="14" y="20" width="132" height="80" fill="#8ecae6" stroke="#111315" stroke-width="3"/>
          <circle cx="52" cy="54" r="11" fill="#ffb703" stroke="#111315" stroke-width="2.5"/>
          <path d="M32 100C32 82 72 82 72 100" fill="#fb8500" stroke="#111315" stroke-width="2.5"/>
          <circle cx="104" cy="58" r="10" fill="#fffdf8" stroke="#111315" stroke-width="2.5"/>
          <path d="M84 100C84 84 124 84 124 100" fill="#111315"/>
        </svg>`,
      },
      {
        uuid: 'D419-77EA',
        stem: 'Sunday_Tamales_1974',
        taken: 'Dec 1974 · Guatemala',
        svg: `<svg viewBox="0 0 160 120" fill="none" aria-hidden="true">
          <rect width="160" height="120" fill="#fffdf8"/>
          <rect x="16" y="16" width="128" height="88" fill="#ffb703" stroke="#111315" stroke-width="3"/>
          <rect x="34" y="64" width="92" height="40" fill="#e6dfd1" stroke="#111315" stroke-width="2.5"/>
          <circle cx="62" cy="48" r="12" fill="#8ecae6" stroke="#111315" stroke-width="2.5"/>
          <circle cx="98" cy="48" r="12" fill="#fb8500" stroke="#111315" stroke-width="2.5"/>
        </svg>`,
      },
      {
        uuid: '2C08-51BF',
        stem: 'Chevy_Drive_1966',
        taken: 'Aug 1966 · Route 89',
        svg: `<svg viewBox="0 0 160 120" fill="none" aria-hidden="true">
          <rect width="160" height="120" fill="#e6dfd1"/>
          <rect x="14" y="18" width="132" height="84" fill="#fb8500" stroke="#111315" stroke-width="3"/>
          <path d="M24 82L54 50L86 72L118 46L146 82Z" fill="#fffdf8" stroke="#111315" stroke-width="2.5"/>
          <rect x="44" y="78" width="72" height="18" fill="#111315"/>
          <circle cx="58" cy="96" r="7" fill="#8ecae6" stroke="#111315" stroke-width="2"/>
          <circle cx="102" cy="96" r="7" fill="#8ecae6" stroke="#111315" stroke-width="2"/>
        </svg>`,
      },
    ];

    const state = {
      contributor: 'Uncle Bob',
      selectedUuid: '8F3A-102C',
      editingCaptionId: null,
      nextId: 4,
      captions: [
        {
          id: 1,
          photoUuid: '8F3A-102C',
          contributor: 'Chris',
          people: 'Grandpa Joe & Aunt Clara',
          place: 'Twin Falls Front Porch, 1988',
          confidence: 'pretty sure',
          story: 'Taken right after the July 4th picnic before everyone drove home.',
          updatedAt: 'v1 initial',
        },
        {
          id: 2,
          photoUuid: 'D419-77EA',
          contributor: 'Aunt Elena',
          people: 'Abuela Sofia & Mom',
          place: 'Zone 1 Kitchen',
          confidence: 'just guessing',
          story: 'Looks like Christmas Eve morning wrapping corn husks.',
          updatedAt: 'v1 initial',
        },
      ],
      history: [],
    };

    const contributorSelect = document.getElementById('family-contributor-select');
    const lightTableEl = document.getElementById('family-lighttable');
    const existingCaptionsEl = document.getElementById('family-existing-captions');
    const historyLogEl = document.getElementById('family-history-log');
    const sidecarPreEl = document.getElementById('family-sidecar-preview');
    const formEl = document.getElementById('family-caption-form');
    const peopleInput = document.getElementById('family-people-input');
    const placeInput = document.getElementById('family-place-input');
    const confSelect = document.getElementById('family-confidence-select');
    const storyInput = document.getElementById('family-story-input');
    const submitBtn = document.getElementById('family-submit-btn');
    const cancelEditBtn = document.getElementById('family-cancel-edit-btn');

    const renderFamily = () => {
      const photo = PHOTOS.find((p) => p.uuid === state.selectedUuid) || PHOTOS[0];
      const photoCaptions = state.captions.filter((c) => c.photoUuid === photo.uuid);
      const photoHistory = state.history.filter((h) => h.photoUuid === photo.uuid);

      if (lightTableEl) {
        lightTableEl.innerHTML = PHOTOS.map((item) => {
          const count = state.captions.filter((c) => c.photoUuid === item.uuid).length;
          const isActive = item.uuid === state.selectedUuid;
          return `
            <button
              type="button"
              class="lighttable-card${isActive ? ' is-active' : ''}"
              data-photo-uuid="${escapeHtml(item.uuid)}"
            >
              <div class="lighttable-art">${item.svg}</div>
              <strong style="font-size: var(--text-xs);">${escapeHtml(item.stem)}</strong>
              <small style="font-family: var(--font-mono); font-size: 0.68rem;">
                ${count} ${count === 1 ? 'Note' : 'Notes'} · ${escapeHtml(item.uuid)}
              </small>
            </button>
          `;
        }).join('');
      }

      if (existingCaptionsEl) {
        if (!photoCaptions.length) {
          existingCaptionsEl.innerHTML =
            '<div class="history-item">No relative notes logged yet. Be the first contributor below.</div>';
        } else {
          existingCaptionsEl.innerHTML = photoCaptions
            .map((cap) => {
              const isOwn = cap.contributor === state.contributor;
              return `
                <article class="history-item">
                  <div style="display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
                    <strong>${escapeHtml(cap.contributor)} · <code>${escapeHtml(cap.confidence)}</code></strong>
                    <span style="font-family: var(--font-mono);">${escapeHtml(cap.updatedAt)}</span>
                  </div>
                  <div><strong>People:</strong> ${escapeHtml(cap.people || '—')} · <strong>Place:</strong> ${escapeHtml(cap.place || '—')}</div>
                  <p style="font-size: var(--text-xs);">${escapeHtml(cap.story)}</p>
                  ${
                    isOwn
                      ? `<button type="button" class="btn btn-sm btn-surface" data-edit-caption-id="${cap.id}" style="width: fit-content; margin-top: 0.25rem;">Edit Own Note (Triggers Audit Tx)</button>`
                      : ''
                  }
                </article>
              `;
            })
            .join('');
        }
      }

      if (historyLogEl) {
        if (!photoHistory.length) {
          historyLogEl.innerHTML =
            '<div class="history-item">No overwrites logged yet. Edit one of your own notes to trigger an atomic <code>caption_history</code> snapshot.</div>';
        } else {
          historyLogEl.innerHTML = photoHistory
            .map(
              (entry) => `
                <div class="history-item history-item--audit">
                  <strong>ARCHIVED ${escapeHtml(entry.snapshotVersion)} · ${escapeHtml(entry.contributor)}</strong>
                  <span>Old Story: "${escapeHtml(entry.story)}" (${escapeHtml(entry.people)})</span>
                </div>
              `
            )
            .join('');
        }
      }

      if (sidecarPreEl) {
        const lines = [
          `FILE: ${photo.stem}_${photo.uuid.toLowerCase()}.jpg`,
          `UUID: ${photo.uuid}`,
          `DATE_EST: ${photo.taken}`,
          `--- CONTRIBUTOR STORIES (${photoCaptions.length}) ---`,
          ...(photoCaptions.length
            ? photoCaptions.map(
                (c, i) =>
                  `[${i + 1}] ${c.contributor} (${c.confidence}) | People: ${c.people || 'N/A'}\n    "${c.story}"`
              )
            : ['(No stories recorded yet)']),
        ];
        sidecarPreEl.textContent = lines.join('\n');
      }

      if (submitBtn) {
        submitBtn.textContent = state.editingCaptionId
          ? 'Update Note (Commit Audit Tx) →'
          : `Save Note as ${state.contributor} →`;
      }
      if (cancelEditBtn) {
        cancelEditBtn.hidden = !state.editingCaptionId;
      }
    };

    if (contributorSelect) {
      contributorSelect.addEventListener('change', (e) => {
        state.contributor = e.target.value;
        state.editingCaptionId = null;
        if (formEl) formEl.reset();
        renderFamily();
      });
    }

    if (lightTableEl) {
      lightTableEl.addEventListener('click', (e) => {
        const card = e.target.closest('[data-photo-uuid]');
        if (!card) return;
        state.selectedUuid = card.dataset.photoUuid;
        state.editingCaptionId = null;
        if (formEl) formEl.reset();
        renderFamily();
      });
    }

    if (existingCaptionsEl) {
      existingCaptionsEl.addEventListener('click', (e) => {
        const editBtn = e.target.closest('[data-edit-caption-id]');
        if (!editBtn) return;
        const id = Number(editBtn.dataset.editCaptionId);
        const cap = state.captions.find((c) => c.id === id);
        if (!cap) return;
        state.editingCaptionId = id;
        if (peopleInput) peopleInput.value = cap.people;
        if (placeInput) placeInput.value = cap.place;
        if (confSelect) confSelect.value = cap.confidence;
        if (storyInput) storyInput.value = cap.story;
        renderFamily();
        if (storyInput) storyInput.focus();
      });
    }

    if (cancelEditBtn) {
      cancelEditBtn.addEventListener('click', () => {
        state.editingCaptionId = null;
        if (formEl) formEl.reset();
        renderFamily();
      });
    }

    if (formEl) {
      formEl.addEventListener('submit', (e) => {
        e.preventDefault();
        const story = (storyInput?.value || '').trim();
        if (!story) {
          notify('Write a quick memory before saving.');
          return;
        }

        const people = (peopleInput?.value || '').trim() || 'Family members';
        const place = (placeInput?.value || '').trim() || 'Family Reunion';
        const confidence = confSelect?.value || 'pretty sure';

        if (state.editingCaptionId) {
          const existing = state.captions.find((c) => c.id === state.editingCaptionId);
          if (existing) {
            state.history.unshift({
              photoUuid: existing.photoUuid,
              contributor: existing.contributor,
              people: existing.people,
              story: existing.story,
              snapshotVersion: existing.updatedAt,
            });
            existing.people = people;
            existing.place = place;
            existing.confidence = confidence;
            existing.story = story;
            existing.updatedAt = `v${state.history.length + 1} updated`;
            notify('Previous version preserved in caption_history');
          }
          state.editingCaptionId = null;
        } else {
          state.captions.push({
            id: state.nextId++,
            photoUuid: state.selectedUuid,
            contributor: state.contributor,
            people,
            place,
            confidence,
            story,
            updatedAt: 'v1 initial',
          });
          notify(`Saved note from ${state.contributor}`);
        }

        formEl.reset();
        renderFamily();
      });
    }

    renderFamily();
  }

  /* ========================================================================
     3. BEENIGHT MINI-APP: Dual-Surface TV Broadcast + Mobile Host + Web Audio
     ======================================================================== */
  const beeRoot = document.getElementById('beenight-mini-app');
  let beeInitialized = false;
  function initBeeNight() {
    if (!beeRoot || beeInitialized) return;
    beeInitialized = true;
    const WORDS = [
      {
        word: 'SERENDIPITY',
        phonetic: '/ˌser.ənˈdɪp.ɪ.ti/',
        difficulty: 'Tier 2 · 150 pts',
        definition: 'Finding valuable or delightful things unexpectedly.',
      },
      {
        word: 'SILHOUETTE',
        phonetic: '/ˌsɪl.uˈet/',
        difficulty: 'Tier 2 · 150 pts',
        definition: 'Dark outline of someone seen against a bright backdrop.',
      },
      {
        word: 'ONOMATOPOEIA',
        phonetic: '/ˌɒn.əˌmæt.əˈpiː.ə/',
        difficulty: 'Tier 3 · 250 pts',
        definition: 'A word phonetically imitating the sound it names.',
      },
      {
        word: 'PHARAOH',
        phonetic: '/ˈfeə.rəʊ/',
        difficulty: 'Tier 1 · 100 pts',
        definition: 'Ruler in ancient Egypt.',
      },
    ];

    const createInitialPlayers = () => [
      { id: 0, name: 'Eliza', bio: 'Broadway & theater trivia buff', score: 300, streak: 2 },
      { id: 1, name: 'Chris', bio: 'Reunion storyteller & host ally', score: 250, streak: 1 },
      { id: 2, name: 'Mateo', bio: 'Quick-draw underdog', score: 150, streak: 1 },
      { id: 3, name: 'Hannah', bio: 'Calm final-round strategist', score: 100, streak: 0 },
    ];

    const state = {
      stage: 'ACTIVE_TURN',
      turnIdx: 0,
      wordIdx: 0,
      hintsRevealed: 1,
      lightBroadcast: false,
      audioUnlocked: false,
      lastEvent: 'state:sync (BroadcastChannel <5ms)',
      players: createInitialPlayers(),
    };

    let audioCtx = null;
    suspendBeeAudio = () => {
      try {
        if (audioCtx && audioCtx.state === 'running') {
          audioCtx.suspend().catch(() => {});
        }
      } catch (_err) {
        // Ignore AudioContext suspend errors.
      }
    };
    const playTone = (type) => {
      try {
        const AudioCtor = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtor) return;
        if (!audioCtx) audioCtx = new AudioCtor();
        if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
        const now = audioCtx.currentTime;

        if (type === 'correct') {
          [523.25, 659.25, 783.99, 987.77, 1046.5].forEach((freq, idx) => {
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'triangle';
            const start = now + idx * 0.065;
            const dur = idx === 4 ? 0.45 : 0.2;
            osc.frequency.setValueAtTime(freq, start);
            gain.gain.setValueAtTime(0.001, start);
            gain.gain.exponentialRampToValueAtTime(0.14, start + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start(start);
            osc.stop(start + dur);
          });
        } else {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(165, now);
          osc.frequency.linearRampToValueAtTime(115, now + 0.28);
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.exponentialRampToValueAtTime(0.12, now + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(now);
          osc.stop(now + 0.3);
        }
        state.audioUnlocked = true;
      } catch {}
    };

    const stageBtns = Array.from(document.querySelectorAll('[data-bee-stage]'));
    const tvThemeBtn = document.getElementById('beenight-tv-theme-btn');
    const resetBtn = document.getElementById('beenight-reset-btn');
    const syncBadge = document.getElementById('beenight-sync-badge');
    const hostPane = document.getElementById('beenight-host-pane');
    const tvPane = document.getElementById('beenight-tv-pane');

    const renderBeeNight = () => {
      const currentPlayer = state.players[state.turnIdx % state.players.length];
      const currentWord = WORDS[state.wordIdx % WORDS.length];
      const sortedPlayers = [...state.players].sort((a, b) => b.score - a.score);

      stageBtns.forEach((btn) => {
        const isActive = btn.dataset.beeStage === state.stage;
        btn.classList.toggle('is-active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));
      });

      if (syncBadge) {
        syncBadge.textContent = state.lastEvent;
      }

      if (hostPane) {
        let stageControls = '';
        if (state.stage === 'LOBBY') {
          stageControls = `
            <div class="bee-host-card">
              <span class="eyebrow">LOBBY CONTESTANT PRESENTATION MODE</span>
              <p style="font-size: var(--text-sm);">Spotlighted on TV: <strong>${escapeHtml(currentPlayer.name)}</strong> — ${escapeHtml(currentPlayer.bio)}</p>
              <div class="hero-cta-group" style="margin-top: 0;">
                <button type="button" class="btn btn-sm btn-surface" data-bee-action="next-bio">Next Contestant Intro</button>
                <button type="button" class="btn btn-sm btn-primary" data-bee-action="start-turn">Start Turn (ACTIVE_TURN) →</button>
              </div>
            </div>
          `;
        } else if (state.stage === 'ACTIVE_TURN') {
          stageControls = `
            <div class="bee-host-card">
              <span class="eyebrow">PRIVATE TELEPROMPTER (HIDDEN FROM TV)</span>
              <div style="display: flex; justify-content: space-between; gap: 0.5rem; flex-wrap: wrap; align-items: baseline;">
                <strong style="font-size: 1.2rem; font-family: var(--font-mono);">${escapeHtml(currentWord.word)}</strong>
                <span class="nb-tag nb-tag--amber">${escapeHtml(currentWord.difficulty)}</span>
              </div>
              <p style="font-size: var(--text-xs);"><strong>Phonetic:</strong> <code>${escapeHtml(currentWord.phonetic)}</code></p>
              <p style="font-size: var(--text-xs);"><strong>Def:</strong> ${escapeHtml(currentWord.definition)}</p>
            </div>
            <div class="hero-cta-group" style="margin-top: 0;">
              <button type="button" class="btn btn-sm btn-primary" id="bee-correct-btn" data-bee-action="correct">✓ Correct (+150 + Streak)</button>
              <button type="button" class="btn btn-sm btn-accent" id="bee-wrong-btn" data-bee-action="wrong">✕ Wrong</button>
              <button type="button" class="btn btn-sm btn-surface" id="bee-hint-btn" data-bee-action="hint">Reveal Letter (${state.hintsRevealed}/${currentWord.word.length})</button>
              <button type="button" class="btn btn-sm btn-surface" data-bee-action="skip">Skip Turn →</button>
            </div>
          `;
        } else if (state.stage === 'LEADERBOARD') {
          stageControls = `
            <div class="bee-host-card">
              <span class="eyebrow">STANDINGS &amp; ROUND TRANSITION</span>
              <p style="font-size: var(--text-sm);">Up next on deck: <strong>${escapeHtml(state.players[(state.turnIdx + 1) % state.players.length].name)}</strong>.</p>
              <div class="hero-cta-group" style="margin-top: 0;">
                <button type="button" class="btn btn-sm btn-primary" data-bee-action="next-round">Advance Next Speaker →</button>
                <button type="button" class="btn btn-sm btn-secondary" data-bee-action="goto-podium">Open Winners Podium</button>
              </div>
            </div>
          `;
        } else {
          stageControls = `
            <div class="bee-host-card">
              <span class="eyebrow">PODIUM FINALE CONTROLS</span>
              <p style="font-size: var(--text-sm);">Champion in Lead: <strong>${escapeHtml(sortedPlayers[0].name)}</strong> (${sortedPlayers[0].score} pts).</p>
              <div class="hero-cta-group" style="margin-top: 0;">
                <button type="button" class="btn btn-sm btn-primary" data-bee-action="fanfare">🔊 Replay Victory Chime</button>
                <button type="button" class="btn btn-sm btn-surface" data-bee-action="reset">Reset Party Match</button>
              </div>
            </div>
          `;
        }

        hostPane.innerHTML = `
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
            <span class="eyebrow">1. MOBILE HOST REMOTE (/host?room=BEE-4821)</span>
            <span class="nb-tag nb-tag--sky">Stage: ${escapeHtml(state.stage)}</span>
          </div>
          <p style="font-size: var(--text-xs);">
            Notice stage-driven decluttering: only controls relevant to <code>${escapeHtml(state.stage)}</code> render. Judging updates the TV screen &amp; synthesizes Web Audio chimes.
          </p>
          ${stageControls}
        `;
      }

      if (tvPane) {
        let tvBody = '';
        if (state.stage === 'LOBBY') {
          tvBody = `
            <div class="bee-spotlight">
              <span class="eyebrow" style="color: #111315;">NOW INTRODUCING ON STAGE</span>
              <h4>${escapeHtml(currentPlayer.name)}</h4>
              <p>${escapeHtml(currentPlayer.bio)}</p>
            </div>
            <p style="font-size: var(--text-xs);">Waiting for Host QR tap to launch round... (${state.players.length} contestants checked in)</p>
          `;
        } else if (state.stage === 'ACTIVE_TURN') {
          const slots = currentWord.word
            .split('')
            .map((ch, idx) => {
              const show = idx < state.hintsRevealed;
              return `<span class="bee-letter-tile">${show ? escapeHtml(ch) : '_'}</span>`;
            })
            .join('');
          tvBody = `
            <div class="bee-spotlight">
              <div style="display: flex; justify-content: space-between; gap: 0.5rem; flex-wrap: wrap;">
                <span class="eyebrow" style="color: #111315;">SPELLING NOW · STREAK ${currentPlayer.streak}</span>
                <strong>${escapeHtml(currentPlayer.name)} (${currentPlayer.score} pts)</strong>
              </div>
              <h4>Listen carefully to the host...</h4>
              <div class="bee-letter-slots" aria-label="Progressive hint tiles">${slots}</div>
            </div>
            <p style="font-size: var(--text-xs);">${escapeHtml(currentWord.difficulty)} · Words solved stay encrypted from contestants until judged.</p>
          `;
        } else if (state.stage === 'LEADERBOARD') {
          tvBody = `
            <div class="bee-standings-list">
              ${sortedPlayers
                .map(
                  (p, i) => `
                  <div class="bee-standing-row${i === 0 ? ' is-leader' : ''}">
                    <span>#${i + 1} ${escapeHtml(p.name)}</span>
                    <span>${p.score} pts · Streak ${p.streak}</span>
                  </div>
                `
                )
                .join('')}
            </div>
          `;
        } else {
          tvBody = `
            <div class="bee-spotlight">
              <span class="eyebrow" style="color: #111315;">HOUSEWARMING CHAMPIONS PODIUM</span>
              <h4>🏆 1st: ${escapeHtml(sortedPlayers[0].name)} — ${sortedPlayers[0].score} pts</h4>
              <p>2nd: ${escapeHtml(sortedPlayers[1].name)} (${sortedPlayers[1].score}) · 3rd: ${escapeHtml(sortedPlayers[2].name)} (${sortedPlayers[2].score})</p>
            </div>
          `;
        }

        tvPane.innerHTML = `
          <div class="bee-tv-stage${state.lightBroadcast ? ' is-light-broadcast' : ''}">
            <div class="bee-tv-top">
              <span class="eyebrow">2. LIVING-ROOM TV STAGE (/tv)</span>
              <span class="nb-tag nb-tag--amber">ROOM: BEE-4821</span>
            </div>
            ${tvBody}
          </div>
        `;
      }
    };

    stageBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.stage = btn.dataset.beeStage || 'ACTIVE_TURN';
        state.lastEvent = `stage:set -> ${state.stage}`;
        renderBeeNight();
      });
    });

    if (tvThemeBtn) {
      tvThemeBtn.addEventListener('click', () => {
        state.lightBroadcast = !state.lightBroadcast;
        tvThemeBtn.textContent = state.lightBroadcast
          ? 'TV Palette: Broadcast Dark'
          : 'TV Palette: Matinee Light';
        state.lastEvent = `config:updateTheme -> ${state.lightBroadcast ? 'Matinee' : 'Broadcast Dark'}`;
        renderBeeNight();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        state.players = createInitialPlayers();
        state.stage = 'ACTIVE_TURN';
        state.turnIdx = 0;
        state.wordIdx = 0;
        state.hintsRevealed = 1;
        state.lastEvent = 'game:reset -> localStorage restored';
        renderBeeNight();
        notify('BeeNight party room reset cleanly');
      });
    }

    if (hostPane) {
      hostPane.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-bee-action]');
        if (!btn) return;
        const action = btn.dataset.beeAction;
        const player = state.players[state.turnIdx % state.players.length];
        const word = WORDS[state.wordIdx % WORDS.length];

        if (action === 'next-bio') {
          state.turnIdx = (state.turnIdx + 1) % state.players.length;
          state.lastEvent = `lobby:focus -> ${state.players[state.turnIdx].name}`;
        } else if (action === 'start-turn') {
          state.stage = 'ACTIVE_TURN';
          state.hintsRevealed = 1;
          state.lastEvent = 'stage:set -> ACTIVE_TURN';
        } else if (action === 'hint') {
          if (state.hintsRevealed < word.word.length) state.hintsRevealed += 1;
          state.lastEvent = `turn:hintRevealed (${state.hintsRevealed}/${word.word.length})`;
        } else if (action === 'correct') {
          player.streak += 1;
          const pts = 150 + Math.max(0, player.streak - 1) * 50;
          player.score += pts;
          state.wordIdx = (state.wordIdx + 1) % WORDS.length;
          state.stage = 'LEADERBOARD';
          state.hintsRevealed = 1;
          playTone('correct');
          state.lastEvent = `judge:CORRECT (+${pts} pts · Web Audio Chime)`;
          notify(`${player.name} scored +${pts} pts!`);
        } else if (action === 'wrong') {
          player.streak = 0;
          state.wordIdx = (state.wordIdx + 1) % WORDS.length;
          state.stage = 'LEADERBOARD';
          state.hintsRevealed = 1;
          playTone('wrong');
          state.lastEvent = `judge:WRONG (Streak reset · Buzzer SFX)`;
          notify(`${player.name} missed — streak reset`);
        } else if (action === 'skip') {
          state.wordIdx = (state.wordIdx + 1) % WORDS.length;
          state.turnIdx = (state.turnIdx + 1) % state.players.length;
          state.hintsRevealed = 1;
          state.lastEvent = 'turn:skip -> next speaker';
        } else if (action === 'next-round') {
          state.turnIdx = (state.turnIdx + 1) % state.players.length;
          state.stage = 'ACTIVE_TURN';
          state.hintsRevealed = 1;
          state.lastEvent = `turn:advance -> ${state.players[state.turnIdx].name}`;
        } else if (action === 'goto-podium') {
          state.stage = 'PODIUM';
          playTone('correct');
          state.lastEvent = 'stage:PODIUM (Fanfare triggered)';
        } else if (action === 'fanfare') {
          playTone('correct');
          state.lastEvent = 'audio:playCorrectChime (C5->C6)';
        } else if (action === 'reset') {
          state.players = createInitialPlayers();
          state.stage = 'ACTIVE_TURN';
          state.turnIdx = 0;
          state.wordIdx = 0;
          state.hintsRevealed = 1;
          state.lastEvent = 'game:reset -> initial state';
        }
        renderBeeNight();
      });
    }

    renderBeeNight();
  }

  /* ========================================================================
     4. TIMELINE MINI-APP: 3-Tier Date Resolver, Timezone Guard & Chronicle
     ======================================================================== */
  const tlRoot = document.getElementById('timeline-mini-app');
  let tlInitialized = false;
  function initTimeline() {
    if (!tlRoot || tlInitialized) return;
    tlInitialized = true;
    const createInitialPhotos = () => [
      {
        id: 'mem-1',
        filename: 'IMG_0192.JPG',
        title: 'First Bicycle in Guatemala City',
        caption: 'Training wheels off on the neighborhood sidewalk.',
        tier: 'Tier 1 · EXIF DateTimeOriginal',
        dateIso: '1999-05-14',
        year: 1999,
        needsReview: false,
        gpsDms: '14°38\'05"N 90°30\'47"W',
        gpsDec: '14.6347, -90.5131 (Guatemala City)',
        sizeInfo: '3.4 MB → 610 KB Blob',
      },
      {
        id: 'mem-2',
        filename: 'IMG_20140719_162044.jpg',
        title: 'Cobán Highland Roadtrip',
        caption: 'EXIF stripped by messaging app—recovered via filename regex.',
        tier: 'Tier 2 · Filename Regex (IMG_YYYYMMDD)',
        dateIso: '2014-07-19',
        year: 2014,
        needsReview: false,
        gpsDms: '',
        gpsDec: '',
        sizeInfo: '2.1 MB → 490 KB Blob',
      },
      {
        id: 'mem-3',
        filename: 'childhood_shoebox_scan_04.jpg',
        title: 'Family Reunion Backyard',
        caption: 'Scanned print with file.lastModified = today; routed to Review Queue.',
        tier: 'Tier 3 · Flagged (needsReview: true)',
        dateIso: '2022-09-06',
        year: 2022,
        needsReview: true,
        gpsDms: '',
        gpsDec: '',
        sizeInfo: '4.2 MB → 720 KB Blob',
      },
      {
        id: 'mem-4',
        filename: 'DSC_0841.JPG',
        title: 'Autumn Canyon Trail',
        caption: 'Afternoon hike with full EXIF & GPS coordinates preserved.',
        tier: 'Tier 1 · EXIF DateTimeOriginal',
        dateIso: '2023-10-14',
        year: 2023,
        needsReview: false,
        gpsDms: '40°39\'51"N 111°49\'18"W',
        gpsDec: '40.6642, -111.8217 (Salt Lake County, UT)',
        sizeInfo: '4.8 MB → 780 KB Blob',
      },
    ];

    const state = {
      filter: 'all',
      useSafeLocalParser: true,
      heicDropped: false,
      activeIdx: 0,
      lastEvent: 'idb:hydrated (by-timestamp index · 4 photos)',
      photos: createInitialPhotos(),
    };

    const formatDisplayDate = (isoStr, useSafe) => {
      const m = String(isoStr).match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (!m) return isoStr;
      const y = Number(m[1]);
      const mo = Number(m[2]) - 1;
      const d = Number(m[3]);
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      if (useSafe) {
        return `${months[mo]} ${d}, ${y} (12:00 Local Noon)`;
      }
      // Simulate Western Hemisphere UTC-6 midnight shift (shifts backward 1 calendar day)
      const utcShifted = new Date(Date.UTC(y, mo, d, 0, 0, 0) - 6 * 3600 * 1000);
      return `${months[utcShifted.getUTCMonth()]} ${utcShifted.getUTCDate()}, ${utcShifted.getUTCFullYear()} (⚠️ UTC Midnight -1d Shift!)`;
    };

    const filterBtns = Array.from(tlRoot.querySelectorAll('[data-tl-filter]'));
    const heicBtn = document.getElementById('timeline-heic-btn');
    const tzBtn = document.getElementById('timeline-tz-btn');
    const resetBtn = document.getElementById('timeline-reset-btn');
    const syncBadge = document.getElementById('timeline-sync-badge');
    const ingestPane = document.getElementById('timeline-ingest-pane');
    const chroniclePane = document.getElementById('timeline-chronicle-pane');

    const renderTimeline = () => {
      const sorted = [...state.photos].sort((a, b) => a.dateIso.localeCompare(b.dateIso));
      const filtered = sorted.filter((p) => {
        if (state.filter === 'review') return p.needsReview;
        if (state.filter === 'gps') return Boolean(p.gpsDec);
        return true;
      });

      if (state.activeIdx >= sorted.length) state.activeIdx = 0;
      const activePhoto = sorted[state.activeIdx] || sorted[0];

      filterBtns.forEach((btn) => {
        const mode = btn.dataset.tlFilter;
        const isActive = mode === state.filter;
        btn.classList.toggle('is-active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));
        if (mode === 'all') btn.textContent = `All Memories (${sorted.length})`;
        if (mode === 'review') {
          const revCount = sorted.filter((p) => p.needsReview).length;
          btn.textContent = `Needs Date Review (${revCount})`;
        }
        if (mode === 'gps') {
          const gpsCount = sorted.filter((p) => Boolean(p.gpsDec)).length;
          btn.textContent = `GPS Mapped (${gpsCount})`;
        }
      });

      if (syncBadge) syncBadge.textContent = state.lastEvent;

      if (ingestPane) {
        const cardsHtml = filtered.length
          ? filtered
              .map((p) => {
                const isSelected = p.id === activePhoto.id;
                const badgeCls = p.needsReview ? 'nb-tag--orange' : p.gpsDec ? 'nb-tag--sky' : 'nb-tag--amber';
                return `
                  <div class="tl-queue-card${isSelected ? ' is-selected' : ''}">
                    <div style="display: flex; justify-content: space-between; gap: 0.5rem; flex-wrap: wrap; align-items: center;">
                      <strong style="font-family: var(--font-mono); font-size: var(--text-xs);">${escapeHtml(p.filename)}</strong>
                      <span class="nb-tag ${badgeCls}">${escapeHtml(p.tier)}</span>
                    </div>
                    <p style="font-size: var(--text-xs);">${escapeHtml(p.title)} · <code>${escapeHtml(p.sizeInfo)}</code></p>
                    <div style="display: flex; justify-content: space-between; gap: 0.5rem; flex-wrap: wrap; align-items: center;">
                      <span style="font-family: var(--font-mono); font-size: var(--text-xs);">
                        Resolved: <strong>${escapeHtml(formatDisplayDate(p.dateIso, state.useSafeLocalParser))}</strong>
                      </span>
                      <div style="display: flex; gap: 0.35rem; flex-wrap: wrap;">
                        ${
                          p.needsReview
                            ? `<button type="button" class="btn btn-sm btn-primary" data-tl-approve="${escapeHtml(p.id)}">✓ Confirm Date</button>`
                            : ''
                        }
                        <button type="button" class="btn btn-sm btn-surface" data-tl-select="${escapeHtml(p.id)}">Inspect →</button>
                      </div>
                    </div>
                  </div>
                `;
              })
              .join('')
          : `<p style="font-size: var(--text-xs);">No memories match this filter. Switch back to All Memories.</p>`;

        ingestPane.innerHTML = `
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
            <span class="eyebrow">1. 3-TIER INGESTION &amp; DATE REVIEW QUEUE</span>
            <span class="nb-tag ${state.useSafeLocalParser ? 'nb-tag--sky' : 'nb-tag--orange'}">
              ${state.useSafeLocalParser ? 'Local Noon Guard Active' : 'UTC Midnight Bug Simulated'}
            </span>
          </div>
          <p style="font-size: var(--text-xs);">
            Pre-extracts EXIF &amp; GPS before Web Worker compression. Toggle the Date Parser button above to see how <code>parseLocalDateInput</code> prevents Western Hemisphere off-by-one date shifts.
          </p>
          <div class="tl-queue-list">${cardsHtml}</div>
        `;
      }

      if (chroniclePane && activePhoto) {
        const yearPills = sorted
          .map(
            (p, idx) => `
              <button type="button" class="filter-btn${p.id === activePhoto.id ? ' is-active' : ''}" data-tl-step="${idx}">
                ${p.year}
              </button>
            `
          )
          .join('');

        chroniclePane.innerHTML = `
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
            <span class="eyebrow">2. PRESENTATION CHRONICLE (by-timestamp)</span>
            <span class="nb-tag nb-tag--amber">ENTRY #0${state.activeIdx + 1} / 0${sorted.length}</span>
          </div>
          <div class="filter-pills" aria-label="Year minimap">${yearPills}</div>
          <div class="tl-chronicle-card">
            <div style="display: flex; justify-content: space-between; gap: 0.5rem; flex-wrap: wrap;">
              <span class="eyebrow">${escapeHtml(activePhoto.filename)}</span>
              <strong>${escapeHtml(formatDisplayDate(activePhoto.dateIso, state.useSafeLocalParser))}</strong>
            </div>
            <h4>${escapeHtml(activePhoto.title)}</h4>
            <p>${escapeHtml(activePhoto.caption)}</p>
          </div>
          <div class="tl-gps-box">
            <span class="eyebrow">EXIF DMS → DECIMAL LEAFLET MAP PIN</span>
            <p style="font-size: var(--text-xs); font-family: var(--font-mono);">
              ${
                activePhoto.gpsDec
                  ? `📍 DMS: ${escapeHtml(activePhoto.gpsDms)} → Decimal: ${escapeHtml(activePhoto.gpsDec)}`
                  : '📍 No GPS EXIF present on this memory (Map panel hidden in Presentation Mode).'
              }
            </p>
          </div>
          <div class="hero-cta-group" style="margin-top: 0;">
            <button type="button" class="btn btn-sm btn-surface" data-tl-nav="-1">← Prev Memory (ArrowUp)</button>
            <button type="button" class="btn btn-sm btn-primary" data-tl-nav="1">Next Memory (ArrowDown) →</button>
          </div>
        `;
      }
    };

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.filter = btn.dataset.tlFilter || 'all';
        state.lastEvent = `chronicle:filter -> ${state.filter}`;
        renderTimeline();
      });
    });

    if (heicBtn) {
      heicBtn.addEventListener('click', () => {
        if (!state.heicDropped) {
          state.heicDropped = true;
          state.photos.push({
            id: 'mem-5',
            filename: 'IMG_4092.HEIC → .jpg',
            title: 'Arches Red Rock Sunset (Lazy HEIC)',
            caption: 'Converted on demand via dynamic import("heic2any") with EXIF & GPS preserved.',
            tier: 'Tier 1 · Lazy heic2any + EXIF',
            dateIso: '2025-04-18',
            year: 2025,
            needsReview: false,
            gpsDms: '38°41\'00"N 109°34\'00"W',
            gpsDec: '38.6833, -109.5667 (Moab, UT)',
            sizeInfo: '5.1 MB HEIC → 640 KB JPEG Blob',
          });
          heicBtn.textContent = '✓ .HEIC Decoded (heic2any Loaded)';
          state.lastEvent = 'import("heic2any") -> converted IMG_4092.HEIC + saved Blob';
          notify('Lazy-loaded heic2any & indexed IMG_4092.HEIC!');
        } else {
          state.lastEvent = 'heic2any:cached (already imported on demand)';
        }
        renderTimeline();
      });
    }

    if (tzBtn) {
      tzBtn.addEventListener('click', () => {
        state.useSafeLocalParser = !state.useSafeLocalParser;
        tzBtn.textContent = state.useSafeLocalParser
          ? 'Parser: parseLocalDateInput (Safe)'
          : 'Parser: Raw new Date() (UTC -1d Bug)';
        state.lastEvent = state.useSafeLocalParser
          ? 'utils:parseLocalDateInput -> anchored at 12:00 local noon'
          : 'bug:new Date("YYYY-MM-DD") -> parsed as UTC midnight (-1 day shift!)';
        renderTimeline();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        state.photos = createInitialPhotos();
        state.filter = 'all';
        state.useSafeLocalParser = true;
        state.heicDropped = false;
        state.activeIdx = 0;
        if (heicBtn) heicBtn.textContent = '+ Drop iPhone .HEIC Photo';
        if (tzBtn) tzBtn.textContent = 'Parser: parseLocalDateInput (Safe)';
        state.lastEvent = 'idb:reset -> restored 4 initial memories';
        renderTimeline();
        notify('Timeline chronicle reset');
      });
    }

    if (ingestPane) {
      ingestPane.addEventListener('click', (e) => {
        const approveBtn = e.target.closest('[data-tl-approve]');
        if (approveBtn) {
          const id = approveBtn.dataset.tlApprove;
          const item = state.photos.find((p) => p.id === id);
          if (item) {
            item.needsReview = false;
            item.tier = 'Tier 3 · Verified via parseLocalDateInput';
            state.lastEvent = `review:verified (${item.filename} -> ${item.dateIso})`;
            notify(`Verified date for ${item.filename}`);
            renderTimeline();
          }
          return;
        }

        const selectBtn = e.target.closest('[data-tl-select]');
        if (selectBtn) {
          const id = selectBtn.dataset.tlSelect;
          const sorted = [...state.photos].sort((a, b) => a.dateIso.localeCompare(b.dateIso));
          const idx = sorted.findIndex((p) => p.id === id);
          if (idx !== -1) {
            state.activeIdx = idx;
            state.lastEvent = `useObjectUrl:mounted (${sorted[idx].filename})`;
            renderTimeline();
          }
        }
      });
    }

    if (chroniclePane) {
      chroniclePane.addEventListener('click', (e) => {
        const stepBtn = e.target.closest('[data-tl-step]');
        if (stepBtn) {
          state.activeIdx = Number(stepBtn.dataset.tlStep) || 0;
          state.lastEvent = `yearMinimap:jump -> index ${state.activeIdx}`;
          renderTimeline();
          return;
        }

        const navBtn = e.target.closest('[data-tl-nav]');
        if (navBtn) {
          const delta = Number(navBtn.dataset.tlNav) || 1;
          const len = state.photos.length;
          state.activeIdx = (state.activeIdx + delta + len) % len;
          state.lastEvent = `keyboardNav:step -> ENTRY #0${state.activeIdx + 1}`;
          renderTimeline();
        }
      });
    }

    renderTimeline();
  }

  /* ========================================================================
     5. MLPP ANATOMICAL MODEL EMBED: Auto-Resize & Live Theme Sync (#mlpp-mini-app)
     ======================================================================== */
  const mlppRoot = document.getElementById('mlpp-mini-app');
  let mlppInitialized = false;
  function initMlpp() {
    if (!mlppRoot || mlppInitialized) return;
    mlppInitialized = true;
    const MLPP_ORIGIN = 'https://mlpp-anatomical-model-demo.onrender.com';
    const mlppIframe = document.getElementById('mlpp-embed-iframe');
    const mlppReloadBtn = document.getElementById('mlpp-reload-iframe-btn');

    const getCurrentTheme = () => {
      const theme =
        (window.ThemeManager && window.ThemeManager.getTheme()) ||
        document.documentElement.dataset.theme ||
        'light';
      return theme === 'dark' ? 'dark' : 'light';
    };

    const buildEmbedUrl = (theme) =>
      `${MLPP_ORIGIN}/?embed=1&theme=${encodeURIComponent(theme === 'dark' ? 'dark' : 'light')}`;

    const postThemeToMlpp = (theme) => {
      if (!mlppIframe || !mlppIframe.contentWindow) return;
      try {
        mlppIframe.contentWindow.postMessage(
          { type: 'JAFC_THEME_CHANGE', theme: theme === 'dark' ? 'dark' : 'light' },
          MLPP_ORIGIN
        );
      } catch (_err) {
        // Ignore cross-origin errors while the frame initializes.
      }
    };

    if (mlppIframe) {
      const expectedSrc = buildEmbedUrl(getCurrentTheme());
      if (mlppIframe.getAttribute('src') !== expectedSrc) {
        mlppIframe.src = expectedSrc;
      }

      mlppIframe.addEventListener('load', () => {
        postThemeToMlpp(getCurrentTheme());
      });
    }

    if (mlppReloadBtn && mlppIframe) {
      mlppReloadBtn.addEventListener('click', () => {
        mlppIframe.src = buildEmbedUrl(getCurrentTheme());
        notify('Reloading embedded Anatomical Model preview...');
      });
    }

    window.addEventListener('jafc:themechange', (event) => {
      const nextTheme =
        event.detail && event.detail.theme ? event.detail.theme : getCurrentTheme();
      postThemeToMlpp(nextTheme);
    });

    window.addEventListener('message', (event) => {
      if (event.origin !== MLPP_ORIGIN) return;
      if (
        event.data &&
        event.data.type === 'JAFC_MINI_APP_HEIGHT' &&
        typeof event.data.height === 'number' &&
        Number.isFinite(event.data.height) &&
        event.data.height > 0 &&
        mlppIframe
      ) {
        const nextHeight = Math.max(480, Math.min(5000, Math.ceil(event.data.height)));
        mlppIframe.style.height = `${nextHeight}px`;
      }
    });
  }

  /* ========================================================================
     6. ELIZAPLAYBILL DEMO EMBED: Auto-Resize & Live Theme Sync (#playbill-mini-app)
     ======================================================================== */
  const playbillRoot = document.getElementById('playbill-mini-app');
  let playbillInitialized = false;
  function initPlaybill() {
    if (!playbillRoot || playbillInitialized) return;
    playbillInitialized = true;
    const PLAYBILL_ORIGIN = 'https://playbill-demo.jafh.dev';
    const playbillIframe = document.getElementById('playbill-embed-iframe');
    const playbillReloadBtn = document.getElementById('playbill-reload-iframe-btn');

    const getCurrentTheme = () => {
      const theme =
        (window.ThemeManager && window.ThemeManager.getTheme()) ||
        document.documentElement.dataset.theme ||
        'light';
      return theme === 'dark' ? 'dark' : 'light';
    };

    const buildEmbedUrl = (theme) =>
      `${PLAYBILL_ORIGIN}/?embed=1&theme=${encodeURIComponent(theme === 'dark' ? 'dark' : 'light')}`;

    const postThemeToPlaybill = (theme) => {
      if (!playbillIframe || !playbillIframe.contentWindow) return;
      try {
        playbillIframe.contentWindow.postMessage(
          { type: 'JAFC_THEME_CHANGE', theme: theme === 'dark' ? 'dark' : 'light' },
          PLAYBILL_ORIGIN
        );
      } catch (_err) {
        // Ignore cross-origin errors while the frame initializes.
      }
    };

    if (playbillIframe) {
      const expectedSrc = buildEmbedUrl(getCurrentTheme());
      if (playbillIframe.getAttribute('src') !== expectedSrc) {
        playbillIframe.src = expectedSrc;
      }

      playbillIframe.addEventListener('load', () => {
        postThemeToPlaybill(getCurrentTheme());
      });
    }

    if (playbillReloadBtn && playbillIframe) {
      playbillReloadBtn.addEventListener('click', () => {
        playbillIframe.src = buildEmbedUrl(getCurrentTheme());
        notify('Reloading embedded Playbill demo...');
      });
    }

    window.addEventListener('jafc:themechange', (event) => {
      const nextTheme =
        event.detail && event.detail.theme ? event.detail.theme : getCurrentTheme();
      postThemeToPlaybill(nextTheme);
    });

    window.addEventListener('message', (event) => {
      if (event.origin !== PLAYBILL_ORIGIN) return;
      if (
        event.data &&
        event.data.type === 'JAFC_MINI_APP_HEIGHT' &&
        typeof event.data.height === 'number' &&
        Number.isFinite(event.data.height) &&
        event.data.height > 0 &&
        playbillIframe
      ) {
        const nextHeight = Math.max(640, Math.min(3000, Math.ceil(event.data.height)));
        playbillIframe.style.height = `${nextHeight}px`;
      }
    });
  }

  function restoreMiniApps() {
    initJmf();
    initFamily();
    initBeeNight();
    initTimeline();
    initMlpp();
    initPlaybill();

    const jmfFrame = document.getElementById('jmf-embed-iframe');
    if (jmfFrame && !jmfFrame.getAttribute('src') && jmfFrame.dataset.ctcSrc) {
      jmfFrame.src = jmfFrame.dataset.ctcSrc;
    }

    const mlppFrame = document.getElementById('mlpp-embed-iframe');
    if (mlppFrame && !mlppFrame.getAttribute('src')) {
      const theme =
        (window.ThemeManager && window.ThemeManager.getTheme()) ||
        document.documentElement.dataset.theme ||
        'light';
      const resolvedTheme = theme === 'dark' ? 'dark' : 'light';
      const nextUrl = `https://mlpp-anatomical-model-demo.onrender.com/?embed=1&theme=${encodeURIComponent(
        resolvedTheme
      )}`;
      mlppFrame.dataset.ctcSrc = nextUrl;
      mlppFrame.src = nextUrl;
    }

    const playbillFrame = document.getElementById('playbill-embed-iframe');
    if (playbillFrame && !playbillFrame.getAttribute('src')) {
      const theme =
        (window.ThemeManager && window.ThemeManager.getTheme()) ||
        document.documentElement.dataset.theme ||
        'light';
      const resolvedTheme = theme === 'dark' ? 'dark' : 'light';
      const nextUrl = `https://playbill-demo.jafh.dev/?embed=1&theme=${encodeURIComponent(
        resolvedTheme
      )}`;
      playbillFrame.dataset.ctcSrc = nextUrl;
      playbillFrame.src = nextUrl;
    }
  }

  ensureDisabledNotices();

  if (isCtcActive()) {
    suspendMiniApps();
  } else {
    restoreMiniApps();
  }

  window.addEventListener('jafc:variantchange', (event) => {
    const variant = event.detail && event.detail.variant;
    if (variant === 'cut-the-crap') {
      suspendMiniApps();
    } else {
      restoreMiniApps();
    }
  });
});

