/* ==========================================================================
   Josh's Saturday Taipei Picker — Photo Cards, Wait Times, 12 Snacks & Reply
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.TAIPEI_DATA;
  const FRIEND_NAME = DATA.friendName || "Josh";
  const TOUR_DAY_EN = DATA.tourDayEn || "Saturday";
  const TOUR_DAY_ZH = DATA.tourDayZh || "週六";
  const STORAGE_KEY = "josh_taipei_saturday_picks_v2";
  const CANONICAL_BASE_URL = "https://chingjen-taipei.github.io/Private/taipei-day-trip/";

  // Build flat lookup map of all 43 candidate items
  const ALL_ITEMS = [];
  const ITEM_MAP = new Map();

  DATA.sections.ximen.forEach((sub) => {
    sub.items.forEach((item) => {
      ALL_ITEMS.push(item);
      ITEM_MAP.set(item.id, item);
    });
  });

  DATA.sections.snacks.forEach((item) => {
    ALL_ITEMS.push(item);
    ITEM_MAP.set(item.id, item);
  });

  DATA.sections.guidedBlocks.forEach((block) => {
    block.items.forEach((item) => {
      ALL_ITEMS.push(item);
      ITEM_MAP.set(item.id, item);
    });
  });

  // Application State (Personal to Josh + Saturday!)
  const state = {
    selected: new Set(["gd-npm"]), // Pre-check National Palace Museum anchor
    starred: new Set(["gd-npm"]),
    filter: "all",
    pace: "balanced",
    transport: "mix",
    rain: "indoor",
    dietary: new Set(["none"]),
    notes: "",
    isReplayMode: false
  };

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // UTF-8 safe Base64URL encode/decode for Replay Link
  function encodeStateToParam() {
    const payload = {
      p: state.pace,
      t: state.transport,
      r: state.rain,
      f: Array.from(state.dietary),
      m: state.notes.trim(),
      s: Array.from(state.selected),
      k: Array.from(state.starred).filter((id) => state.selected.has(id))
    };
    const json = JSON.stringify(payload);
    const bytes = new TextEncoder().encode(json);
    let bin = "";
    for (let i = 0; i < bytes.length; i++) {
      bin += String.fromCharCode(bytes[i]);
    }
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function decodeParamToState(param) {
    try {
      let b64 = param.replace(/-/g, "+").replace(/_/g, "/");
      while (b64.length % 4 !== 0) b64 += "=";
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) {
        bytes[i] = bin.charCodeAt(i);
      }
      const json = new TextDecoder().decode(bytes);
      const obj = JSON.parse(json);
      if (!obj || typeof obj !== "object") return false;

      state.pace = typeof obj.p === "string" ? obj.p : "balanced";
      state.transport = typeof obj.t === "string" ? obj.t : "mix";
      state.rain = typeof obj.r === "string" ? obj.r : "indoor";
      state.notes = typeof obj.m === "string" ? obj.m : "";
      state.dietary = new Set(Array.isArray(obj.f) && obj.f.length ? obj.f : ["none"]);
      state.selected = new Set(
        (Array.isArray(obj.s) ? obj.s : []).filter((id) => ITEM_MAP.has(id))
      );
      state.starred = new Set(
        (Array.isArray(obj.k) ? obj.k : []).filter((id) => state.selected.has(id))
      );
      return true;
    } catch (e) {
      return false;
    }
  }

  function buildReplayUrl() {
    const base =
      window.location.protocol === "http:" || window.location.protocol === "https:"
        ? window.location.origin + window.location.pathname
        : CANONICAL_BASE_URL;
    return `${base}?r=${encodeStateToParam()}`;
  }

  function saveToLocalStorage() {
    if (state.isReplayMode) return;
    try {
      const payload = {
        pace: state.pace,
        transport: state.transport,
        rain: state.rain,
        dietary: Array.from(state.dietary),
        notes: state.notes,
        selected: Array.from(state.selected),
        starred: Array.from(state.starred)
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (e) {
      // Ignore storage errors
    }
  }

  function loadInitialState() {
    const params = new URLSearchParams(window.location.search);
    const replayParam = params.get("r");
    if (replayParam && decodeParamToState(replayParam)) {
      state.isReplayMode = true;
      return;
    }

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (!saved || typeof saved !== "object") return;
      if (typeof saved.pace === "string") state.pace = saved.pace;
      if (typeof saved.transport === "string") state.transport = saved.transport;
      if (typeof saved.rain === "string") state.rain = saved.rain;
      if (typeof saved.notes === "string") state.notes = saved.notes;
      if (Array.isArray(saved.dietary) && saved.dietary.length) {
        state.dietary = new Set(saved.dietary);
      }
      if (Array.isArray(saved.selected)) {
        state.selected = new Set(saved.selected.filter((id) => ITEM_MAP.has(id)));
      }
      if (Array.isArray(saved.starred)) {
        state.starred = new Set(saved.starred.filter((id) => state.selected.has(id)));
      }
    } catch (e) {
      // Ignore corrupted localStorage
    }
  }

  let toastTimer = null;
  function showToast(enText, zhText) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.innerHTML = `${esc(enText)}<span class="zh">${esc(zhText)}</span>`;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove("show");
    }, 3200);
  }

  // Render a single Photo Candidate Card
  function renderCardHTML(item) {
    const isSelected = state.selected.has(item.id);
    const isStarred = state.starred.has(item.id);

    const weatherIcon =
      item.weather === "indoor" ? "☔" : item.weather === "semi" ? "🌂" : "☀️";
    const isNoWait = item.waitShort && item.waitShort.toLowerCase().includes("no wait");
    const isFood =
      item.category === "restaurant" ||
      item.category === "snack" ||
      item.category === "dessert";

    const sentencesHtml = item.sentences
      .map(
        (s) => `
      <p class="bi-sent">
        <span class="en">${esc(s.en)}</span>
        <span class="zh">${esc(s.zh)}</span>
      </p>`
      )
      .join("");

    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      item.mapQuery
    )}`;

    return `
      <article class="card ${item.anchor ? "is-anchor" : ""} ${isSelected ? "is-selected" : ""}" data-id="${esc(item.id)}" data-weather="${esc(item.weather)}" data-category="${esc(item.category)}">
        <div class="card-media">
          <img src="${esc(item.image)}" alt="${esc(item.name)} (${esc(item.nameZh)})" loading="lazy" decoding="async" />
          <div class="media-badges">
            <span class="media-pill">${weatherIcon} ${esc(item.weatherLabel)} · ${esc(item.weatherLabelZh)}</span>
            ${
              item.anchor
                ? `<span class="media-pill pill-anchor">🏛️ Core Anchor · 核心必排</span>`
                : `<span class="media-pill ${isNoWait ? "pill-nowait" : "pill-wait"}">⏳ ${esc(item.waitShort)} · ${esc(item.waitShortZh)}</span>`
            }
          </div>
        </div>

        <div class="card-body">
          <div class="card-top">
            <div class="badge-row">
              <span class="badge badge-cat">${esc(item.categoryLabel)} · ${esc(item.categoryLabelZh)}</span>
              ${
                item.anchor
                  ? `<span class="badge badge-wait">⏳ ${esc(item.waitShort)} · ${esc(item.waitShortZh)}</span>`
                  : ""
              }
            </div>
          </div>

          <div class="card-title-block">
            <h3>
              ${esc(item.name)}
              <span class="zh">${esc(item.nameZh)}</span>
            </h3>
          </div>

          <div class="card-desc">
            ${sentencesHtml}
          </div>

          <div class="card-meta">
            <div class="meta-item">
              <span class="meta-icon" aria-hidden="true">🕒</span>
              <div class="meta-text">
                <span class="en">${esc(item.hours.en)}</span>
                <span class="zh">${esc(item.hours.zh)}</span>
              </div>
            </div>
            <div class="meta-item ${isFood ? "meta-wait" : ""}">
              <span class="meta-icon" aria-hidden="true">⏳</span>
              <div class="meta-text">
                <span class="en">${esc(item.wait.en)}</span>
                <span class="zh">${esc(item.wait.zh)}</span>
              </div>
            </div>
            <div class="meta-item">
              <span class="meta-icon" aria-hidden="true">📍</span>
              <div class="meta-text">
                <span class="en">${esc(item.transport.en)}</span>
                <span class="zh">${esc(item.transport.zh)}</span>
              </div>
            </div>
            <div class="meta-item">
              <span class="meta-icon" aria-hidden="true">💵</span>
              <div class="meta-text">
                <span class="en">${esc(item.budget.en)}</span>
                <span class="zh">${esc(item.budget.zh)}</span>
              </div>
            </div>
            <div class="meta-item meta-tip">
              <span class="meta-icon" aria-hidden="true">💡</span>
              <div class="meta-text">
                <span class="en">${esc(item.tip.en)}</span>
                <span class="zh">${esc(item.tip.zh)}</span>
              </div>
            </div>
          </div>

          <div class="card-actions">
            <button type="button" class="pick-btn ${isSelected ? "selected" : ""}" data-action="toggle-pick" data-id="${esc(item.id)}" aria-pressed="${isSelected ? "true" : "false"}">
              <span class="pick-check" aria-hidden="true">${isSelected ? "✓" : "+"}</span>
              <span class="pick-btn-text">
                <span class="en-label">${isSelected ? "Added to My Picks" : "Add to My Picks"}</span>
                <span class="zh">${isSelected ? "已加入我的清單" : "勾選加入候選清單"}</span>
              </span>
            </button>

            <button type="button" class="star-btn ${isStarred ? "starred" : ""}" data-action="toggle-star" data-id="${esc(item.id)}" aria-pressed="${isStarred ? "true" : "false"}" title="Mark as Top Must-Do">
              <span>${isStarred ? "★" : "☆"}</span>
              <span>
                Must-Do
                <span class="zh">${isStarred ? "必去首選" : "標記必去"}</span>
              </span>
            </button>

            <a class="map-link" href="${mapsUrl}" target="_blank" rel="noopener noreferrer" title="View on Google Maps">
              <span>🗺️ Map<span class="zh" style="font-size:9.5px;margin-top:0;">地圖</span></span>
            </a>
          </div>
        </div>
      </article>
    `;
  }

  function renderXimenSection() {
    const container = document.getElementById("ximen-container");
    if (!container) return;
    container.innerHTML = DATA.sections.ximen
      .map((sub) => {
        const noteHtml = sub.note
          .map(
            (n) => `
          <p class="bi-sent">
            <span class="en">${esc(n.en)}</span>
            <span class="zh">${esc(n.zh)}</span>
          </p>`
          )
          .join("");

        return `
          <div class="subsection-block" data-block-wrap="${esc(sub.id)}">
            <div class="block-header">
              <div class="block-title-wrap">
                <div class="block-time ximen">
                  ${esc(sub.badge)}
                  <span class="zh" style="color:rgba(255,253,248,0.85);font-size:10.5px;">${esc(sub.badgeZh)}</span>
                </div>
                <div>
                  <h3 class="block-title">
                    ${esc(sub.title)}
                    <span class="zh">${esc(sub.titleZh)}</span>
                  </h3>
                  <div class="block-note">${noteHtml}</div>
                </div>
              </div>
            </div>
            <div class="cards-grid">
              ${sub.items.map(renderCardHTML).join("")}
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderSnacksSection() {
    const container = document.getElementById("snacks-container");
    if (!container) return;
    container.innerHTML = `
      <div class="subsection-block" data-block-wrap="tw-snacks-12">
        <div class="cards-grid">
          ${DATA.sections.snacks.map(renderCardHTML).join("")}
        </div>
      </div>
    `;
  }

  function renderGuidedSection() {
    const container = document.getElementById("guided-container");
    if (!container) return;
    container.innerHTML = DATA.sections.guidedBlocks
      .map((block) => {
        const noteHtml = block.note
          .map(
            (n) => `
          <p class="bi-sent">
            <span class="en">${esc(n.en)}</span>
            <span class="zh">${esc(n.zh)}</span>
          </p>`
          )
          .join("");

        return `
          <div class="subsection-block" data-block-wrap="${esc(block.id)}">
            <div class="block-header">
              <div class="block-title-wrap">
                <div class="block-time">${esc(block.time)}</div>
                <div>
                  <h3 class="block-title">
                    ${esc(block.title)}
                    <span class="zh">${esc(block.titleZh)}</span>
                  </h3>
                  <div class="block-note">${noteHtml}</div>
                </div>
              </div>
            </div>
            <div class="cards-grid">
              ${block.items.map(renderCardHTML).join("")}
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderPreferencePills() {
    const renderGroup = (containerId, options, type) => {
      const container = document.getElementById(containerId);
      if (!container) return;
      container.innerHTML = options
        .map((opt) => {
          const isActive =
            type === "dietary" ? state.dietary.has(opt.id) : state[type] === opt.id;
          return `
            <button type="button" class="opt-pill ${isActive ? "active" : ""}" data-pref-type="${type}" data-pref-val="${esc(opt.id)}" aria-pressed="${isActive ? "true" : "false"}">
              ${esc(opt.en)}
              <span class="zh">${esc(opt.zh)}</span>
            </button>
          `;
        })
        .join("");
    };

    renderGroup("pace-options", DATA.preferenceOptions.pace, "pace");
    renderGroup("transport-options", DATA.preferenceOptions.transport, "transport");
    renderGroup("dietary-options", DATA.preferenceOptions.dietary, "dietary");
    renderGroup("rain-options", DATA.preferenceOptions.rain, "rain");
  }

  function syncCardUI(id) {
    const card = document.querySelector(`.card[data-id="${id}"]`);
    if (!card) return;
    const isSelected = state.selected.has(id);
    const isStarred = state.starred.has(id);

    card.classList.toggle("is-selected", isSelected);

    const pickBtn = card.querySelector('[data-action="toggle-pick"]');
    if (pickBtn) {
      pickBtn.classList.toggle("selected", isSelected);
      pickBtn.setAttribute("aria-pressed", isSelected ? "true" : "false");
      pickBtn.querySelector(".pick-check").textContent = isSelected ? "✓" : "+";
      pickBtn.querySelector(".en-label").textContent = isSelected
        ? "Added to My Picks"
        : "Add to My Picks";
      pickBtn.querySelector(".zh").textContent = isSelected
        ? "已加入我的清單"
        : "勾選加入候選清單";
    }

    const starBtn = card.querySelector('[data-action="toggle-star"]');
    if (starBtn) {
      starBtn.classList.toggle("starred", isStarred);
      starBtn.setAttribute("aria-pressed", isStarred ? "true" : "false");
      starBtn.firstElementChild.textContent = isStarred ? "★" : "☆";
      starBtn.querySelector(".zh").textContent = isStarred ? "必去首選" : "標記必去";
    }
  }

  function applyFilter() {
    const f = state.filter;
    document.querySelectorAll("#filter-chips .chip").forEach((chip) => {
      chip.classList.toggle("active", chip.dataset.filter === f);
    });

    document.querySelectorAll(".card").forEach((card) => {
      const id = card.dataset.id;
      const weather = card.dataset.weather;
      const cat = card.dataset.category;
      let visible = true;

      if (f === "indoor") {
        visible = weather === "indoor";
      } else if (f === "snack") {
        visible = cat === "snack" || cat === "dessert";
      } else if (f === "restaurant") {
        visible = cat === "restaurant";
      } else if (f === "sight") {
        visible = cat === "sight" || cat === "nightlife";
      } else if (f === "selected") {
        visible = state.selected.has(id);
      }

      card.classList.toggle("is-hidden", !visible);
    });

    document.querySelectorAll(".subsection-block").forEach((wrap) => {
      const visibleCards = wrap.querySelectorAll(".card:not(.is-hidden)").length;
      wrap.style.display = visibleCards === 0 ? "none" : "";
    });
  }

  // Build personalized Reply Letter from Josh for Saturday
  function buildReplyText(includeLink = true) {
    const findLabel = (arr, id) => {
      const match = arr.find((o) => o.id === id);
      return match ? `${match.en} (${match.zh})` : id;
    };

    const dietaryList = Array.from(state.dietary).map((id) =>
      findLabel(DATA.preferenceOptions.dietary, id)
    );

    const lines = [];
    lines.push(`${FRIEND_NAME.toUpperCase()}'S ${TOUR_DAY_EN.toUpperCase()} TAIPEI ONE-DAY TRIP PICKS!`);
    lines.push("====================================================");
    lines.push(`Guest: ${FRIEND_NAME} · Tour Day: ${TOUR_DAY_EN} (${TOUR_DAY_ZH})`);
    lines.push(`Base Hotel: Near MRT Ximen Station (捷運西門站)`);
    lines.push(`Preferred Pace: ${findLabel(DATA.preferenceOptions.pace, state.pace)}`);
    lines.push(
      `Transport Style: ${findLabel(DATA.preferenceOptions.transport, state.transport)}`
    );
    lines.push(`If Saturday Rains: ${findLabel(DATA.preferenceOptions.rain, state.rain)}`);
    lines.push(`Food & Dietary: ${dietaryList.join(" · ")}`);
    if (state.notes.trim()) {
      lines.push(`Josh's Note: ${state.notes.trim()}`);
    }
    lines.push("");

    // Guided Saturday Day Trip
    lines.push("--- OUR HOSTED SATURDAY DAY TRIP PICKS (週六我陪你逛一天) ---");
    let guidedCount = 0;
    DATA.sections.guidedBlocks.forEach((block) => {
      const pickedInBlock = block.items.filter((i) => state.selected.has(i.id));
      if (pickedInBlock.length > 0) {
        lines.push(`[${block.time}] ${block.title}`);
        pickedInBlock.forEach((item) => {
          guidedCount++;
          const star = state.starred.has(item.id) ? "★ MUST-DO: " : "• ";
          lines.push(`  ${star}${item.name} (${item.nameZh}) [Wait: ${item.waitShort}]`);
        });
      }
    });
    if (guidedCount === 0) {
      lines.push("  (No Saturday day-trip items checked yet — surprise me!)");
    }

    lines.push("");

    // 12 Taiwanese Street Snacks
    lines.push("--- TAIWANESE STREET-SNACK BUCKET LIST PICKS (想打卡的台灣小吃) ---");
    const pickedSnacks = DATA.sections.snacks.filter((i) => state.selected.has(i.id));
    if (pickedSnacks.length > 0) {
      pickedSnacks.forEach((item) => {
        const star = state.starred.has(item.id) ? "★ MUST-TRY: " : "• ";
        lines.push(`  ${star}${item.name} (${item.nameZh}) — ${item.hours.en}`);
      });
    } else {
      lines.push("  (No street snacks checked yet)");
    }

    lines.push("");

    // Ximending Solo Picks
    lines.push("--- XIMENDING SOLO PICKS FOR PINS & TIPS (西門町自逛吃喝) ---");
    let ximenCount = 0;
    DATA.sections.ximen.forEach((sub) => {
      const pickedInSub = sub.items.filter((i) => state.selected.has(i.id));
      if (pickedInSub.length > 0) {
        lines.push(`[${sub.title}]`);
        pickedInSub.forEach((item) => {
          ximenCount++;
          const star = state.starred.has(item.id) ? "★ TOP PICK: " : "• ";
          lines.push(`  ${star}${item.name} (${item.nameZh})`);
        });
      }
    });
    if (ximenCount === 0) {
      lines.push("  (No Ximending solo picks checked yet)");
    }

    if (includeLink) {
      lines.push("");
      lines.push("--- VIEW JOSH'S EXACT SELECTIONS ON THE WEB PAGE ---");
      lines.push(buildReplayUrl());
    }

    return lines.join("\n");
  }

  function updateSummaryUI() {
    const total = state.selected.size;
    const starCount = Array.from(state.starred).filter((id) =>
      state.selected.has(id)
    ).length;

    const dockCount = document.getElementById("dock-count");
    const dockLabel = document.getElementById("dock-label");
    const dockSub = document.getElementById("dock-sub");
    const previewBadge = document.getElementById("preview-count-badge");
    const previewPre = document.getElementById("reply-preview");

    if (dockCount) dockCount.textContent = String(total);
    if (dockLabel) {
      dockLabel.textContent =
        total === 1
          ? `1 pick selected${starCount ? ` (${starCount} ★)` : ""}`
          : `${total} picks selected${starCount ? ` (${starCount} ★)` : ""}`;
    }
    if (dockSub) {
      dockSub.textContent = `已勾選 ${total} 個候選項目${
        starCount ? `（含 ${starCount} 個必去星號）` : ""
      } — 點右側傳回給我`;
    }
    if (previewBadge) {
      previewBadge.textContent = `${total} selected · 已選 ${total} 項`;
    }
    if (previewPre) {
      previewPre.textContent = buildReplyText(true);
    }

    saveToLocalStorage();
  }

  function syncFormInputsFromState() {
    const notesEl = document.getElementById("pref-notes");
    if (notesEl) notesEl.value = state.notes;
    renderPreferencePills();
  }

  async function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (e) {
        // Fallback below
      }
    }
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch (e) {
      return false;
    }
  }

  function populateHostModal() {
    const body = document.getElementById("host-modal-body");
    if (!body) return;

    const pickedGuided = ALL_ITEMS.filter(
      (i) => i.group === "guided" && state.selected.has(i.id)
    );
    const pickedSnacks = ALL_ITEMS.filter(
      (i) => i.group === "snacks" && state.selected.has(i.id)
    );
    const pickedXimen = ALL_ITEMS.filter(
      (i) => i.group === "ximen" && state.selected.has(i.id)
    );

    const findOpt = (arr, id) => {
      const o = arr.find((x) => x.id === id);
      return o ? `${o.en} / ${o.zh}` : id;
    };

    let html = `
      <div class="modal-item">
        <strong>${esc(FRIEND_NAME)}'s ${esc(TOUR_DAY_EN)} Preferences · ${esc(FRIEND_NAME)} 的${esc(TOUR_DAY_ZH)}行程偏好</strong>
        <span class="zh">
          Pace: ${esc(findOpt(DATA.preferenceOptions.pace, state.pace))}<br/>
          Transport: ${esc(findOpt(DATA.preferenceOptions.transport, state.transport))}<br/>
          Rain Plan: ${esc(findOpt(DATA.preferenceOptions.rain, state.rain))}<br/>
          Dietary: ${esc(
            Array.from(state.dietary)
              .map((id) => findOpt(DATA.preferenceOptions.dietary, id))
              .join(" · ")
          )}
          ${state.notes ? `<br/>Josh's Note: ${esc(state.notes)}` : ""}
        </span>
      </div>
    `;

    html += `<div style="font-weight:700;margin-top:6px;color:var(--jade-dark);">Hosted Saturday Day Trip (${pickedGuided.length}) · 週六我陪你逛一天</div>`;
    if (pickedGuided.length === 0) {
      html += `<div class="modal-item">No hosted items selected.<span class="zh">尚未勾選週六一日遊項目。</span></div>`;
    } else {
      pickedGuided.forEach((item) => {
        const star = state.starred.has(item.id) ? "★ " : "";
        html += `
          <div class="modal-item">
            <strong>${star}[${esc(item.blockLabel)}] ${esc(item.name)}</strong>
            <span class="zh">${esc(item.nameZh)} · 🕒 ${esc(item.hours.zh)} · ⏳ ${esc(item.waitShortZh)}</span>
          </div>
        `;
      });
    }

    html += `<div style="font-weight:700;margin-top:6px;color:#9A5B13;">Taiwanese Street-Snack Bucket List (${pickedSnacks.length}) · 想吃的台灣特色小吃</div>`;
    if (pickedSnacks.length === 0) {
      html += `<div class="modal-item">No snacks checked.<span class="zh">尚未勾選台灣特色小吃。</span></div>`;
    } else {
      pickedSnacks.forEach((item) => {
        const star = state.starred.has(item.id) ? "★ " : "";
        html += `
          <div class="modal-item">
            <strong>${star}${esc(item.name)}</strong>
            <span class="zh">${esc(item.nameZh)} · 🕒 ${esc(item.hours.zh)} · ⏳ ${esc(item.waitShortZh)}</span>
          </div>
        `;
      });
    }

    html += `<div style="font-weight:700;margin-top:6px;color:var(--vermilion);">Ximending Solo Picks (${pickedXimen.length}) · 西門町自逛吃喝</div>`;
    if (pickedXimen.length === 0) {
      html += `<div class="modal-item">No Ximending solo items selected.<span class="zh">尚未勾選西門町自逛項目。</span></div>`;
    } else {
      pickedXimen.forEach((item) => {
        const star = state.starred.has(item.id) ? "★ " : "";
        html += `
          <div class="modal-item">
            <strong>${star}${esc(item.name)}</strong>
            <span class="zh">${esc(item.nameZh)} · 🕒 ${esc(item.hours.zh)} · ⏳ ${esc(item.waitShortZh)}</span>
          </div>
        `;
      });
    }

    body.innerHTML = html;
  }

  function showReplayBannerIfNeeded() {
    if (!state.isReplayMode) return;
    const banner = document.getElementById("replay-banner");
    const title = document.getElementById("replay-title");
    const sub = document.getElementById("replay-subtitle");
    if (!banner) return;

    if (title) {
      title.innerHTML = `📬 Viewing ${esc(FRIEND_NAME)}'s ${esc(TOUR_DAY_EN)} Taipei Picks (${state.selected.size} selected)<span class="zh">正在檢視 ${esc(FRIEND_NAME)} 傳來的${esc(TOUR_DAY_ZH)}台北一日遊回函（共 ${state.selected.size} 項）</span>`;
    }
    if (sub) {
      sub.innerHTML = `All of ${esc(FRIEND_NAME)}'s chosen spots, snacks, Must-Do stars, and food preferences are highlighted below. Click "Open Clean Summary" for a quick host checklist!<span class="zh" style="color:rgba(255,253,248,0.82);margin-top:2px;">下方已標亮 ${esc(FRIEND_NAME)} 勾選的所有景點、台灣小吃、必去星號與飲食偏好；點右側「開啟整理好的行程清單」可一覽完整動線與排隊時間！</span>`;
    }
    banner.classList.add("active");
    populateHostModal();
  }

  function bindEvents() {
    document.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      const action = btn.dataset.action;
      const id = btn.dataset.id;
      if (!id || !ITEM_MAP.has(id)) return;

      if (action === "toggle-pick") {
        if (state.selected.has(id)) {
          state.selected.delete(id);
          state.starred.delete(id);
        } else {
          state.selected.add(id);
        }
        syncCardUI(id);
        if (state.filter === "selected") applyFilter();
        updateSummaryUI();
      } else if (action === "toggle-star") {
        if (!state.selected.has(id)) state.selected.add(id);
        if (state.starred.has(id)) {
          state.starred.delete(id);
        } else {
          state.starred.add(id);
        }
        syncCardUI(id);
        updateSummaryUI();
      }
    });

    const filterWrap = document.getElementById("filter-chips");
    if (filterWrap) {
      filterWrap.addEventListener("click", (e) => {
        const chip = e.target.closest(".chip");
        if (!chip) return;
        state.filter = chip.dataset.filter || "all";
        applyFilter();
      });
    }

    document.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.preset;
        const preset = DATA.presets[key];
        if (!preset) return;
        state.isReplayMode = false;
        state.selected = new Set(preset.ids);
        state.starred = new Set(["gd-npm"]);
        ALL_ITEMS.forEach((item) => syncCardUI(item.id));
        if (state.filter === "selected") applyFilter();
        updateSummaryUI();
        showToast(
          `Loaded "${preset.name}" (${preset.ids.length} picks) — tweak anything you like, ${FRIEND_NAME}!`,
          `已套用「${preset.nameZh}」（共 ${preset.ids.length} 項），歡迎自由微調增減！`
        );
      });
    });

    const resetBtn = document.getElementById("reset-picks-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        state.isReplayMode = false;
        state.selected.clear();
        state.starred.clear();
        ALL_ITEMS.forEach((item) => syncCardUI(item.id));
        state.filter = "all";
        applyFilter();
        updateSummaryUI();
        showToast(
          "Cleared all picks — start fresh anytime!",
          "已清空所有勾選，可以從頭自由挑選！"
        );
      });
    }

    document.addEventListener("click", (e) => {
      const pill = e.target.closest(".opt-pill");
      if (!pill) return;
      const type = pill.dataset.prefType;
      const val = pill.dataset.prefVal;
      if (!type || !val) return;

      if (type === "dietary") {
        if (val === "none") {
          state.dietary = new Set(["none"]);
        } else {
          state.dietary.delete("none");
          if (state.dietary.has(val)) {
            state.dietary.delete(val);
            if (state.dietary.size === 0) state.dietary.add("none");
          } else {
            state.dietary.add(val);
          }
        }
      } else {
        state[type] = val;
      }

      renderPreferencePills();
      updateSummaryUI();
    });

    const notesEl = document.getElementById("pref-notes");
    if (notesEl) {
      notesEl.addEventListener("input", () => {
        state.notes = notesEl.value;
        updateSummaryUI();
      });
    }

    const zhToggle = document.getElementById("zh-toggle-btn");
    const zhLabel = document.getElementById("zh-toggle-label");
    if (zhToggle) {
      zhToggle.addEventListener("click", () => {
        const subtle = document.body.classList.toggle("zh-subtle");
        zhToggle.setAttribute("aria-pressed", subtle ? "true" : "false");
        if (zhLabel) {
          zhLabel.textContent = subtle ? "Chinese: Subtle" : "Chinese: Clear";
        }
      });
    }

    const jumpBtn = document.getElementById("jump-reply-btn");
    if (jumpBtn) {
      jumpBtn.addEventListener("click", () => {
        const target = document.getElementById("reply-section");
        if (target) target.scrollIntoView({ behavior: "smooth" });
      });
    }

    const emailBtn = document.getElementById("send-email-btn");
    if (emailBtn) {
      emailBtn.addEventListener("click", () => {
        const subject = `${FRIEND_NAME}'s ${TOUR_DAY_EN} Taipei Picks!`;
        const body = buildReplyText(true);
        const mailto = `mailto:${encodeURIComponent(
          DATA.hostEmail
        )}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        window.location.href = mailto;
        showToast(
          "Opening your email app with your Saturday Taipei picks pre-filled!",
          "正在開啟信箱並自動帶入完整回函內容（若無預設信箱，也可點紅色按鈕一鍵複製）！"
        );
      });
    }

    const copyReplyBtn = document.getElementById("copy-reply-btn");
    if (copyReplyBtn) {
      copyReplyBtn.addEventListener("click", async () => {
        const ok = await copyToClipboard(buildReplyText(true));
        if (ok) {
          showToast(
            "Reply copied! Paste it into WhatsApp, iMessage, or LINE to send me.",
            "完整回函與互動連結已複製！直接貼到 LINE / WhatsApp / iMessage 傳給我即可。"
          );
        } else {
          showToast(
            "Please select and copy the preview box above.",
            "請直接選取上方的預覽文字框複製傳給我。"
          );
        }
      });
    }

    const shareBtn = document.getElementById("native-share-btn");
    if (shareBtn && navigator.share) {
      shareBtn.style.display = "inline-flex";
      shareBtn.addEventListener("click", async () => {
        try {
          await navigator.share({
            title: `${FRIEND_NAME}'s ${TOUR_DAY_EN} Taipei Picks`,
            text: buildReplyText(false),
            url: buildReplayUrl()
          });
        } catch (e) {
          // User cancelled share sheet
        }
      });
    }

    const copyLinkBtn = document.getElementById("copy-link-btn");
    if (copyLinkBtn) {
      copyLinkBtn.addEventListener("click", async () => {
        const ok = await copyToClipboard(buildReplayUrl());
        if (ok) {
          showToast(
            "Interactive Replay Link copied! Send it to me so I can open all your Saturday picks.",
            "專屬互動重播連結已複製！傳給我點開就能直接看到你勾選的所有選項。"
          );
        }
      });
    }

    const dlBtn = document.getElementById("download-txt-btn");
    if (dlBtn) {
      dlBtn.addEventListener("click", () => {
        const blob = new Blob([buildReplyText(true)], {
          type: "text/plain;charset=utf-8"
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "josh-saturday-taipei-picks.txt";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast(
          "Saved josh-saturday-taipei-picks.txt!",
          "已下載週六行程回函文字檔（josh-saturday-taipei-picks.txt）！"
        );
      });
    }

    const modal = document.getElementById("host-modal");
    const openModalBtn = document.getElementById("open-host-modal-btn");
    const closeModalBtn = document.getElementById("close-host-modal-btn");
    const dismissReplayBtn = document.getElementById("dismiss-replay-btn");

    if (openModalBtn && modal) {
      openModalBtn.addEventListener("click", () => {
        populateHostModal();
        modal.classList.add("open");
        const modalBody = document.getElementById("host-modal-body");
        if (modalBody) modalBody.scrollTop = 0;
      });
    }
    if (closeModalBtn && modal) {
      closeModalBtn.addEventListener("click", () => {
        modal.classList.remove("open");
      });
    }
    if (modal) {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) modal.classList.remove("open");
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && modal.classList.contains("open")) {
          modal.classList.remove("open");
        }
      });
    }
    if (dismissReplayBtn) {
      dismissReplayBtn.addEventListener("click", () => {
        state.isReplayMode = false;
        const banner = document.getElementById("replay-banner");
        if (banner) banner.classList.remove("active");
        saveToLocalStorage();
        showToast(
          "Editing mode unlocked — your changes will auto-save.",
          "已切換為編輯模式，調整後的勾選會自動儲存。"
        );
      });
    }
  }

  // Boot
  loadInitialState();
  renderXimenSection();
  renderSnacksSection();
  renderGuidedSection();
  syncFormInputsFromState();
  applyFilter();
  updateSummaryUI();
  showReplayBannerIfNeeded();
  bindEvents();
})();
