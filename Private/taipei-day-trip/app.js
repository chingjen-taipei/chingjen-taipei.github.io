/* ==========================================================================
   Taipei Day Trip Picker — Interactive Selection, Filters, Presets & Reply Flow
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.TAIPEI_DATA;
  const STORAGE_KEY = "taipei_day_trip_picks_v1";
  const CANONICAL_BASE_URL = "https://chingjen-taipei.github.io/Private/taipei-day-trip/";

  // Build flat lookup map of all candidate items
  const ALL_ITEMS = [];
  const ITEM_MAP = new Map();

  DATA.sections.ximen.forEach((sub) => {
    sub.items.forEach((item) => {
      ALL_ITEMS.push(item);
      ITEM_MAP.set(item.id, item);
    });
  });

  DATA.sections.guidedBlocks.forEach((block) => {
    block.items.forEach((item) => {
      ALL_ITEMS.push(item);
      ITEM_MAP.set(item.id, item);
    });
  });

  // Application State
  const state = {
    selected: new Set(["gd-npm"]), // Pre-check National Palace Museum anchor
    starred: new Set(["gd-npm"]),
    filter: "all",
    name: "",
    date: "",
    pace: "balanced",
    transport: "mix",
    rain: "indoor",
    dietary: new Set(["none"]),
    notes: "",
    isReplayMode: false
  };

  // Safe HTML escaping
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
      n: state.name.trim(),
      d: state.date.trim(),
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

      state.name = typeof obj.n === "string" ? obj.n : "";
      state.date = typeof obj.d === "string" ? obj.d : "";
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

  // LocalStorage persistence
  function saveToLocalStorage() {
    if (state.isReplayMode) return;
    try {
      const payload = {
        name: state.name,
        date: state.date,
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
      // Ignore storage quota / private mode errors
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
      if (typeof saved.name === "string") state.name = saved.name;
      if (typeof saved.date === "string") state.date = saved.date;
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

  // Toast helper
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

  // Render a single Candidate Card
  function renderCardHTML(item) {
    const isSelected = state.selected.has(item.id);
    const isStarred = state.starred.has(item.id);

    const weatherBadgeClass =
      item.weather === "indoor"
        ? "badge-rain"
        : item.weather === "semi"
        ? "badge-semi"
        : "badge-sunny";
    const weatherIcon =
      item.weather === "indoor" ? "☔" : item.weather === "semi" ? "🌂" : "☀️";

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
        <div class="card-top">
          <div class="badge-row">
            ${
              item.anchor
                ? `<span class="badge badge-anchor">🏛️ Core Anchor · 核心必排</span>`
                : ""
            }
            <span class="badge ${weatherBadgeClass}">${weatherIcon} ${esc(item.weatherLabel)} · ${esc(item.weatherLabelZh)}</span>
            <span class="badge badge-cat">${esc(item.categoryLabel)} · ${esc(item.categoryLabelZh)}</span>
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
      </article>
    `;
  }

  // Render Ximending Section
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

  // Render Guided Day-Trip Section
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

  // Render Preference Option Pills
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

  // Update visual state of a single card without full re-render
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

  // Apply active category/weather/selected filter across all cards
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

    // Dim or hide subsection blocks that have zero matching cards
    document.querySelectorAll(".subsection-block").forEach((wrap) => {
      const visibleCards = wrap.querySelectorAll(".card:not(.is-hidden)").length;
      wrap.style.display = visibleCards === 0 ? "none" : "";
    });
  }

  // Build human-readable Reply Letter Text (English + Chinese place names for easy reading!)
  function buildReplyText(includeLink = true) {
    const findLabel = (arr, id) => {
      const match = arr.find((o) => o.id === id);
      return match ? `${match.en} (${match.zh})` : id;
    };

    const dietaryList = Array.from(state.dietary).map((id) =>
      findLabel(DATA.preferenceOptions.dietary, id)
    );

    const lines = [];
    const who = state.name.trim() || "Your Friend";
    lines.push(`HI! HERE ARE MY TAIPEI ONE-DAY TRIP PICKS (${who.toUpperCase()})`);
    lines.push("====================================================");
    if (state.date.trim()) {
      lines.push(`Target Date: ${state.date.trim()}`);
    }
    lines.push(`Base Hotel: Near MRT Ximen Station (捷運西門站)`);
    lines.push(`Preferred Pace: ${findLabel(DATA.preferenceOptions.pace, state.pace)}`);
    lines.push(
      `Transport Style: ${findLabel(DATA.preferenceOptions.transport, state.transport)}`
    );
    lines.push(`If It Rains: ${findLabel(DATA.preferenceOptions.rain, state.rain)}`);
    lines.push(`Food & Dietary: ${dietaryList.join(" · ")}`);
    if (state.notes.trim()) {
      lines.push(`Extra Notes: ${state.notes.trim()}`);
    }
    lines.push("");

    // Part II: Guided Day Trip grouped by time block
    lines.push("--- OUR HOSTED TAIPEI DAY TRIP PICKS (我陪你逛一天) ---");
    let guidedCount = 0;
    DATA.sections.guidedBlocks.forEach((block) => {
      const pickedInBlock = block.items.filter((i) => state.selected.has(i.id));
      if (pickedInBlock.length > 0) {
        lines.push(`[${block.time}] ${block.title}`);
        pickedInBlock.forEach((item) => {
          guidedCount++;
          const star = state.starred.has(item.id) ? "★ MUST-DO: " : "• ";
          lines.push(`  ${star}${item.name} (${item.nameZh})`);
        });
      }
    });
    if (guidedCount === 0) {
      lines.push("  (No hosted day-trip candidates checked yet — surprise me!)");
    }

    lines.push("");

    // Part I: Ximending Solo Picks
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
      lines.push("--- VIEW MY EXACT SELECTIONS ON THE WEB PAGE ---");
      lines.push(buildReplayUrl());
    }

    return lines.join("\n");
  }

  // Update floating dock, live preview box, and badge counts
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
          ? `1 candidate picked${starCount ? ` (${starCount} ★)` : ""}`
          : `${total} candidates picked${starCount ? ` (${starCount} ★)` : ""}`;
    }
    if (dockSub) {
      dockSub.textContent = `已勾選 ${total} 個候選項目${
        starCount ? `（含 ${starCount} 個必去星號）` : ""
      } — 點右側確認並傳送回函`;
    }
    if (previewBadge) {
      previewBadge.textContent = `${total} selected · 已選 ${total} 項`;
    }
    if (previewPre) {
      previewPre.textContent = buildReplyText(true);
    }

    saveToLocalStorage();
  }

  // Sync input values from state
  function syncFormInputsFromState() {
    const nameEl = document.getElementById("pref-name");
    const dateEl = document.getElementById("pref-date");
    const notesEl = document.getElementById("pref-notes");
    if (nameEl) nameEl.value = state.name;
    if (dateEl) dateEl.value = state.date;
    if (notesEl) notesEl.value = state.notes;
    renderPreferencePills();
  }

  // Copy text cleanly with fallback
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

  // Populate & open Host Quick-View Modal (for Replay Mode)
  function populateHostModal() {
    const body = document.getElementById("host-modal-body");
    if (!body) return;

    const pickedGuided = ALL_ITEMS.filter(
      (i) => i.group === "guided" && state.selected.has(i.id)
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
        <strong>Friend &amp; Preferences · 好友與行程偏好</strong>
        <span class="zh">
          Name: ${esc(state.name || "Friend")} ${
      state.date ? `· Date: ${esc(state.date)}` : ""
    }<br/>
          Pace: ${esc(findOpt(DATA.preferenceOptions.pace, state.pace))}<br/>
          Transport: ${esc(findOpt(DATA.preferenceOptions.transport, state.transport))}<br/>
          Rain Plan: ${esc(findOpt(DATA.preferenceOptions.rain, state.rain))}<br/>
          Dietary: ${esc(
            Array.from(state.dietary)
              .map((id) => findOpt(DATA.preferenceOptions.dietary, id))
              .join(" · ")
          )}
          ${state.notes ? `<br/>Notes: ${esc(state.notes)}` : ""}
        </span>
      </div>
    `;

    html += `<div style="font-weight:700;margin-top:6px;color:var(--jade-dark);">Hosted Taipei Day Trip (${pickedGuided.length}) · 我陪你逛一天</div>`;
    if (pickedGuided.length === 0) {
      html += `<div class="modal-item">No hosted items selected.<span class="zh">尚未勾選一日遊項目。</span></div>`;
    } else {
      pickedGuided.forEach((item) => {
        const star = state.starred.has(item.id) ? "★ " : "";
        html += `
          <div class="modal-item">
            <strong>${star}[${esc(item.blockLabel)}] ${esc(item.name)}</strong>
            <span class="zh">${esc(item.blockLabelZh)} · ${esc(item.nameZh)} — ${esc(item.transport.zh)}</span>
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
            <span class="zh">${esc(item.nameZh)} — ${esc(item.transport.zh)}</span>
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

    const friendName = state.name.trim() || "Your Friend";
    if (title) {
      title.innerHTML = `📬 Viewing ${esc(friendName)}'s Taipei Picks (${state.selected.size} selected)<span class="zh">正在檢視 ${esc(friendName)} 傳來的台北一日遊勾選回函（共 ${state.selected.size} 項）</span>`;
    }
    if (sub) {
      sub.innerHTML =
        `All of their chosen spots, Must-Do stars, and food preferences are highlighted below. Click "Open Clean Summary" for a quick host checklist!<span class="zh" style="color:rgba(255,253,248,0.82);margin-top:2px;">下方已標亮好友勾選的所有地點、必去星號與飲食偏好；點右側「開啟整理好的行程清單」可一覽完整動線！</span>`;
    }
    banner.classList.add("active");
    populateHostModal();
  }

  // Event Wiring
  function bindEvents() {
    // Card toggle pick & toggle star via delegation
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

    // Filter chips
    const filterWrap = document.getElementById("filter-chips");
    if (filterWrap) {
      filterWrap.addEventListener("click", (e) => {
        const chip = e.target.closest(".chip");
        if (!chip) return;
        state.filter = chip.dataset.filter || "all";
        applyFilter();
      });
    }

    // One-click presets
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
          `Loaded "${preset.name}" (${preset.ids.length} picks) — feel free to customize!`,
          `已套用「${preset.nameZh}」（共 ${preset.ids.length} 項），歡迎隨時微調增減！`
        );
      });
    });

    // Reset button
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

    // Preference pill toggles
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

    // Text inputs
    const bindInput = (id, key) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("input", () => {
        state[key] = el.value;
        updateSummaryUI();
      });
    };
    bindInput("pref-name", "name");
    bindInput("pref-date", "date");
    bindInput("pref-notes", "notes");

    // Chinese subtitle contrast toggle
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

    // Floating dock jump button
    const jumpBtn = document.getElementById("jump-reply-btn");
    if (jumpBtn) {
      jumpBtn.addEventListener("click", () => {
        const target = document.getElementById("reply-section");
        if (target) target.scrollIntoView({ behavior: "smooth" });
      });
    }

    // Send Reply via Email (mailto:)
    const emailBtn = document.getElementById("send-email-btn");
    if (emailBtn) {
      emailBtn.addEventListener("click", () => {
        const friend = state.name.trim() || "Your Friend";
        const subject = `My Taipei Day Trip Picks! — ${friend}`;
        const body = buildReplyText(true);
        const mailto = `mailto:${encodeURIComponent(
          DATA.hostEmail
        )}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        window.location.href = mailto;
        showToast(
          "Opening your email app with your Taipei picks pre-filled!",
          "正在開啟信箱並自動帶入完整回函內容（若無預設信箱，也可點紅色按鈕一鍵複製）！"
        );
      });
    }

    // Copy full reply for iMessage / WhatsApp / LINE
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

    // Native mobile share (when supported)
    const shareBtn = document.getElementById("native-share-btn");
    if (shareBtn && navigator.share) {
      shareBtn.style.display = "inline-flex";
      shareBtn.addEventListener("click", async () => {
        try {
          await navigator.share({
            title: "My Taipei Day Trip Picks",
            text: buildReplyText(false),
            url: buildReplayUrl()
          });
        } catch (e) {
          // User cancelled share sheet
        }
      });
    }

    // Copy Replay Link only
    const copyLinkBtn = document.getElementById("copy-link-btn");
    if (copyLinkBtn) {
      copyLinkBtn.addEventListener("click", async () => {
        const ok = await copyToClipboard(buildReplayUrl());
        if (ok) {
          showToast(
            "Interactive Replay Link copied! Send it to me so I can open all your picks.",
            "專屬互動重播連結已複製！傳給我點開就能直接看到你勾選的所有選項。"
          );
        }
      });
    }

    // Download .txt backup
    const dlBtn = document.getElementById("download-txt-btn");
    if (dlBtn) {
      dlBtn.addEventListener("click", () => {
        const blob = new Blob([buildReplyText(true)], {
          type: "text/plain;charset=utf-8"
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "my-taipei-day-trip-picks.txt";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast(
          "Saved my-taipei-day-trip-picks.txt!",
          "已下載行程回函文字檔（my-taipei-day-trip-picks.txt）！"
        );
      });
    }

    // Replay banner modal controls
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
  renderGuidedSection();
  syncFormInputsFromState();
  applyFilter();
  updateSummaryUI();
  showReplayBannerIfNeeded();
  bindEvents();
})();
