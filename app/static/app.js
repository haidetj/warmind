"use strict";
(function () {
  const $ = s => document.querySelector(s);
  const el = (tag, attrs, kids) => {
    const n = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === "class") n.className = v; else if (k === "text") n.textContent = v; else n.setAttribute(k, v === true ? "" : v);
    }
    (kids || []).forEach(c => c != null && c !== false && n.appendChild(typeof c === "string" || typeof c === "number" ? document.createTextNode(String(c)) : c));
    return n;
  };
  // ======================================================================= icons
  // One line-icon set in the app's own style replaces every emoji / pictograph in the UI:
  // a pass over the DOM swaps each mapped character in text for its SVG (currentColor), as
  // things render. Dropdown options and titles can't hold SVG, so there the character is dropped.
  const ICON_SVG = {
    medal: '<path d="M7 2l4 7M17 2l-4 7"/><circle cx="12" cy="15" r="5.5"/><path d="M12 12.5l.9 1.8 2 .3-1.4 1.4.3 2-1.8-1-1.8 1 .3-2-1.4-1.4 2-.3z"/>',
    locker: '<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M12 3v18M9.5 11v2M14.5 11v2M5 7h14"/>',
    star: '<path d="M12 3l2.6 6.1 6.4.5-4.9 4.2 1.5 6.4L12 16.8l-5.6 3.4 1.5-6.4L3 9.6l6.4-.5z"/>',
    roster: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.2"/><circle cx="4.5" cy="12" r="1.2"/><circle cx="4.5" cy="18" r="1.2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    pin: '<path d="M12 21v-6M8 3h8l-1 6 3 3.5H6L9 9z"/>',
    anchor: '<circle cx="12" cy="5" r="2"/><path d="M12 7v14M5 13a7 7 0 0 0 14 0M8.5 10.5h7M3.5 13.5H6M18 13.5h2.5"/>',
    home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
    swap: '<path d="M4 8h15l-3.5-3.5M20 16H5l3.5 3.5"/>',
    diamond: '<path d="M12 3l9 9-9 9-9-9z"/>',
    play: '<path d="M7 4.5l12 7.5-12 7.5z"/>',
    edit: '<path d="M4 20h4L19.5 8.5l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    refresh: '<path d="M20 12a8 8 0 1 1-2.35-5.65"/><path d="M20 4v4.5h-4.5"/>',
    go: '<path d="M4 12h15M13 6l6 6-6 6"/>',
    grid: '<rect x="4" y="4" width="7" height="7"/><rect x="13" y="4" width="7" height="7"/><rect x="4" y="13" width="7" height="7"/><rect x="13" y="13" width="7" height="7"/>',
    planet: '<circle cx="12" cy="12" r="5.5"/><ellipse cx="12" cy="12" rx="10.5" ry="3.2" transform="rotate(-20 12 12)"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    cross: '<path d="M6 6l12 12M18 6L6 18"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>',
    flag: '<path d="M5 21V3.5M5 4h12.5l-2.5 4.5 2.5 4.5H5"/>',
    hex: '<path d="M12 2.5l8.2 4.75v9.5L12 21.5l-8.2-4.75v-9.5z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.2 4-6.2 8-6.2s7 2 8 6.2"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M8 7.5h8M8 11h6"/>',
    marker: '<path d="M12 21.5s-7-6.3-7-11.5a7 7 0 0 1 14 0c0 5.2-7 11.5-7 11.5z"/><circle cx="12" cy="10" r="2.5"/>',
    up: '<path d="M6 16l6-8 6 8z" class="f"/>',
    down: '<path d="M6 8l6 8 6-8z" class="f"/>',
    alert: '<path d="M12 3.5l9.5 17h-19z"/><path d="M12 10v5M12 17.6v.1"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8.2-8 9.5C7.5 20.2 4 17 4 12V6z"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    gauge: '<path d="M3.5 18a8.5 8.5 0 1 1 17 0"/><path d="M12 18l4.5-6.5M7 18h.1M17 18h.1"/>',
    copy: '<rect x="8.5" y="8.5" width="12" height="12"/><path d="M15.5 8.5V3.5h-12v12h5"/>',
    skull: '<path d="M5 11a7 7 0 1 1 14 0v4h-2.5v4h-9v-4H5z"/><circle cx="9.2" cy="11.2" r="1.5"/><circle cx="14.8" cy="11.2" r="1.5"/><path d="M11 19v-2.5M13 19v-2.5"/>',
    satellite: '<path d="M10 10l4 4"/><path d="M4.5 9.5l3-3 4 4-3 3zM12.5 17.5l3-3 4 4-3 3z"/><path d="M15 4.5a4.5 4.5 0 0 1 4.5 4.5M15 1.5a7.5 7.5 0 0 1 7.5 7.5"/>',
    burst: '<path d="M12 2v5M12 17v5M2 12h5M17 12h5M5 5l3.5 3.5M15.5 15.5L19 19M19 5l-3.5 3.5M8.5 15.5L5 19"/>',
    waves: '<path d="M3 8.5c3-3 6 3 9 0s6 3 9 0M3 15.5c3-3 6 3 9 0s6 3 9 0"/>',
    mind: '<path d="M12 2.5l9.5 9.5-9.5 9.5L2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
    ring: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',
    crosshair: '<circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.6v.1"/>',
    swords: '<path d="M4 3l11 11M20 3L9 14M3.5 15.5l5 5M20.5 15.5l-5 5M6 18l2.5-2.5M18 18l-2.5-2.5"/>',
    lock: '<rect x="5" y="11" width="14" height="10"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/>',
    share: '<path d="M12 15V3.5M7 8l5-5 5 5M5 14v7h14v-7"/>',
    tri: '<path d="M9 6l6 6-6 6"/>',
    search: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.5 5.5"/>',
    bolt: '<path d="M13 2L5 13h6l-1 9 8-11h-6z"/>',
    brain: '<path d="M9.5 4A2.8 2.8 0 0 0 6.7 6.6 2.9 2.9 0 0 0 4.5 9.4c0 .9.4 1.7 1 2.2a3 3 0 0 0 .9 4.6A2.8 2.8 0 0 0 9.5 20c1.4 0 2.5-1 2.5-2.4V6.4A2.4 2.4 0 0 0 9.5 4z"/><path d="M14.5 4a2.8 2.8 0 0 1 2.8 2.6 2.9 2.9 0 0 1 2.2 2.8c0 .9-.4 1.7-1 2.2a3 3 0 0 1-.9 4.6A2.8 2.8 0 0 1 14.5 20c-1.4 0-2.5-1-2.5-2.4"/><path d="M8.6 9.6c.9 0 1.6.6 1.6 1.4M15.4 9.6c-.9 0-1.6.6-1.6 1.4M9 15c.8-.2 1.5-.9 1.6-1.8M15 15c-.8-.2-1.5-.9-1.6-1.8"/>',
  };
  const ICON_CHARS = { "🎖": "medal", "🗄": "locker", "★": "star", "☰": "roster", "＋": "plus", "📌": "pin", "⚓": "anchor", "⌂": "home",
    "⇄": "swap", "◇": "diamond", "▶": "play", "✎": "edit", "⟳": "refresh", "↺": "refresh", "➤": "go", "▦": "grid", "✦": "planet",
    "✓": "check", "✗": "cross", "✕": "close", "↗": "external", "⚑": "flag", "⬡": "hex", "◉": "user", "▤": "book", "📍": "marker",
    "▲": "up", "▼": "down", "⚠": "alert", "⛨": "shield", "🔗": "link", "⛽": "gauge", "⧉": "copy", "☠": "skull", "🛰": "satellite",
    "✹": "burst", "≋": "waves", "◈": "mind", "◆": "diamond", "◎": "ring", "⌖": "crosshair", "ⓘ": "info", "⚔": "swords", "🔒": "lock",
    "⇪": "share", "▸": "tri", "⚲": "search", "🏴": "flag", "🧠": "brain" };
  ICON_SVG.close = ICON_SVG.cross;
  const ICON_RE = new RegExp("(" + Object.keys(ICON_CHARS).map(c => c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")️?", "u");
  const ICON_RE_G = new RegExp(ICON_RE.source, "gu");
  const STRIP_RE = new RegExp("(" + Object.keys(ICON_CHARS).join("|") + "|‍|️)\\s?", "gu");
  function ico(name) {
    const sp = document.createElement("span"); sp.className = "ico ico-" + name; sp.setAttribute("aria-hidden", "true");
    sp.innerHTML = '<svg viewBox="0 0 24 24" focusable="false">' + (ICON_SVG[name] || ICON_SVG.diamond) + "</svg>";
    return sp;
  }
  function iconize(root) {
    if (!root) return;
    if (root.nodeType === 3) { swapText(root); return; }
    if (root.nodeType !== 1) return;
    const tag = root.tagName;
    if (tag === "OPTION" || tag === "TITLE" || tag === "OPTGROUP") { if (ICON_RE.test(root.textContent)) root.textContent = root.textContent.replace(STRIP_RE, ""); if (tag !== "OPTGROUP") return; }
    if (tag === "SCRIPT" || tag === "STYLE" || tag === "TEXTAREA" || tag === "svg" || tag === "SVG" || root.closest && root.closest("svg")) return;
    for (const a of ["aria-label", "title", "placeholder"]) { const v = root.getAttribute && root.getAttribute(a); if (v && ICON_RE.test(v)) root.setAttribute(a, v.replace(STRIP_RE, "")); }
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => ICON_RE.test(n.nodeValue) ? 1 : 3 });
    const hits = []; let n; while ((n = w.nextNode())) hits.push(n);
    hits.forEach(swapText);
    root.querySelectorAll && root.querySelectorAll("option, optgroup, [title], [aria-label]").forEach(x => {
      if ((x.tagName === "OPTION") && ICON_RE.test(x.textContent)) x.textContent = x.textContent.replace(STRIP_RE, "");
      for (const a of ["aria-label", "title", "label"]) { const v = x.getAttribute(a); if (v && ICON_RE.test(v)) x.setAttribute(a, v.replace(STRIP_RE, "")); }
    });
  }
  function swapText(t) {
    const p = t.parentNode; if (!p || !ICON_RE.test(t.nodeValue)) return;
    const ptag = p.nodeName;
    if (ptag === "OPTION" || ptag === "TITLE" || ptag === "TEXTAREA" || ptag === "SCRIPT" || ptag === "STYLE" || (p.closest && p.closest("svg"))) {
      if (ptag === "OPTION" || ptag === "TITLE") t.nodeValue = t.nodeValue.replace(STRIP_RE, ""); return;
    }
    const frag = document.createDocumentFragment(); let last = 0; const v = t.nodeValue;
    v.replace(ICON_RE_G, (m, ch, off) => { if (off > last) frag.appendChild(document.createTextNode(v.slice(last, off))); frag.appendChild(ico(ICON_CHARS[ch])); last = off + m.length; return m; });
    if (last < v.length) frag.appendChild(document.createTextNode(v.slice(last)));
    p.replaceChild(frag, t);
  }
  new MutationObserver(ms => ms.forEach(m => {
    if (m.type === "characterData") swapText(m.target);
    else m.addedNodes.forEach(iconize);
  })).observe(document.documentElement, { subtree: true, childList: true, characterData: true });
  document.addEventListener("DOMContentLoaded", () => iconize(document.body));
  if (document.body) iconize(document.body);

  const app = $("#app");
  const LID = new URLSearchParams(location.search).get("l");
  const LOCKER_PAGE = !LID && new URLSearchParams(location.search).has("locker");
  const ROSTER_PAGE = !LID && !LOCKER_PAGE && new URLSearchParams(location.search).has("roster");
  const ROOM_ID = !LID && !LOCKER_PAGE && !ROSTER_PAGE ? new URLSearchParams(location.search).get("room") : null;
  const COSTS_PAGE = !LID && new URLSearchParams(location.search).has("costs");
  const LOGIC_PAGE = !LID && new URLSearchParams(location.search).has("logic");
  const INTEL_PAGE = !LID && new URLSearchParams(location.search).has("intel");
  let META = null, STATE = null, pollT = null, busy = false, lastSig = "";

  // ======================================================================= i18n
  const I18N = window.WM_I18N || { langs: [["en", "English"]], dict: { en: {} } };
  I18N.langs = I18N.langs.filter(x => x[0] === "en" || I18N.dict[x[0]]);   // only offer languages that ship a dictionary
  const LANGS = I18N.langs.map(x => x[0]);
  let LANG = (() => {
    try { const s = localStorage.getItem("wm_lang"); if (s && LANGS.indexOf(s) >= 0) return s; } catch (e) {}
    const n = (navigator.language || "en").slice(0, 2).toLowerCase();
    return LANGS.indexOf(n) >= 0 ? n : "en";
  })();
  const dictOf = l => I18N.dict[l] || {};
  function has(key) { return dictOf(LANG)[key] != null || dictOf("en")[key] != null; }
  function t(key, p) {
    const s = dictOf(LANG)[key] != null ? dictOf(LANG)[key] : dictOf("en")[key] != null ? dictOf("en")[key] : key;
    return p ? String(s).replace(/\{(\w+)\}/g, (m, k) => (p[k] != null ? p[k] : m)) : s;
  }
  // A server phrase {k, p}: translate by key, translating params that are themselves keys.
  function tp(ph, fallback) {
    if (!ph || !ph.k || !has(ph.k)) return fallback || "";
    const p = Object.assign({}, ph.p || {});
    if (p.style) p.style = styleLabel(p.style);
    if (p.axis) p.axis = t("axis." + p.axis);
    if (p.why) p.why = t(p.why);
    return t(ph.k, p);
  }
  const styleLabel = k => (has("ps." + k + ".label") ? t("ps." + k + ".label") : k);
  // roles a diver can ask for (HARDPOINT, HAMMER, …): name + what it does for the squad
  const roleName = k => ((META.roles || []).find(r => r.key === k) || {}).name || k;
  const roleBlurb = r => { const key = "role." + r.name.replace(/ /g, "_") + ".blurb"; return has(key) ? t(key) : r.blurb; };
  function roleSelect(cur, onPick) {
    const sel = el("select", { "aria-label": t("me.role") }, [el("option", { value: "any" }, [t("me.role.any")]),
      ...(META.roles || []).map(r => el("option", { value: r.key }, [r.name]))]);
    sel.value = cur || "any";
    const hint = el("div", { class: "hint", style: "margin:6px 0 0" });
    const paint = () => { const r = (META.roles || []).find(x => x.key === sel.value); hint.textContent = r ? roleBlurb(r) : t("me.role.any.hint"); };
    paint(); sel.onchange = async () => { paint(); await onPick(sel.value); };
    return { sel, hint };
  }
  function styleSelect(cur, onPick) {
    const sel = el("select", { "aria-label": t("me.style") }, (META.archetypes || []).map(k => el("option", { value: k }, [styleLabel(k)])));
    if (cur) sel.value = cur;
    const hint = el("div", { class: "hint", style: "margin:6px 0 0" });
    const paint = () => { const ps = (META.play_styles || []).find(x => x.key === sel.value); hint.textContent = ps ? (has("ps." + ps.key + ".desc") ? t("ps." + ps.key + ".desc") : ps.desc) : ""; };
    paint(); sel.onchange = async () => { paint(); await onPick(sel.value); };
    return { sel, hint };
  }
  const nf = n => (n == null ? "—" : Number(n).toLocaleString(LANG));

  function initLang() {
    const s = $("#lang"); s.innerHTML = "";
    if (LANGS.length < 2) { s.parentNode.style.display = "none"; return; }
    I18N.langs.forEach(([c, n]) => s.appendChild(el("option", { value: c }, [n])));
    s.value = LANG; s.setAttribute("aria-label", t("lang.label"));
    document.documentElement.lang = LANG;
    s.onchange = () => {
      LANG = s.value;
      try { localStorage.setItem("wm_lang", LANG); } catch (e) {}
      document.documentElement.lang = LANG; s.setAttribute("aria-label", t("lang.label"));
      if (LOGIC_PAGE) renderLogic(); else if (INTEL_PAGE) renderIntel(); else if (LOCKER_PAGE) renderLocker(); else if (ROSTER_PAGE) renderRoster(); else if (ROOM_ID) renderRoom(); else if (COSTS_PAGE) renderCosts(); else if (!LID) renderHome(); else if (STATE) { lastSig = ""; render(); }
    };
  }

  // ======================================================================= storage
  const store = {
    creator: lid => { try { return localStorage.getItem("wm_creator_" + lid); } catch (e) { return null; } },
    setCreator: (lid, tk) => { try { localStorage.setItem("wm_creator_" + lid, tk); } catch (e) {} },
    me: lid => { try { return JSON.parse(localStorage.getItem("wm_me_" + lid)); } catch (e) { return null; } },
    setMe: (lid, o) => { try { localStorage.setItem("wm_me_" + lid, JSON.stringify(o)); } catch (e) {} },
    locker: () => { try { const v = JSON.parse(localStorage.getItem("wm_locker")); return v && v.id && v.key ? v : null; } catch (e) { return null; } },
    setLocker: o => { try { localStorage.setItem("wm_locker", JSON.stringify(o)); } catch (e) {} },
    rooms: () => { try { return JSON.parse(localStorage.getItem("wm_rooms")) || []; } catch (e) { return []; } },
    addRoom: id => { try { const r = store.rooms().filter(x => x !== id); r.unshift(id); localStorage.setItem("wm_rooms", JSON.stringify(r.slice(0, 30))); } catch (e) {} },
    lastRoom: () => { try { return localStorage.getItem("wm_lastroom") || ""; } catch (e) { return ""; } },
    setLastRoom: id => { try { localStorage.setItem("wm_lastroom", id || ""); } catch (e) {} },
    roomFounder: id => { try { return localStorage.getItem("wm_roomc_" + id); } catch (e) { return null; } },
  };
  // war-room calls say who's asking (the locker's callsign goes in the log), when the device has a locker
  const rhead = () => { const L = store.locker(); return L ? { "x-locker-id": L.id, "x-locker": L.key } : {}; };
  const rpost = (path, body, token) => api(path, { method: "POST", headers: Object.assign({ "content-type": "application/json" }, rhead(), token ? { "x-token": token } : {}), body: JSON.stringify(body || {}) });
  let ROOMS = null;   // the rooms this device / profile knows, for the pickers
  async function loadRooms() {
    try { ROOMS = (await rpost("/api/rooms/summary", { ids: store.rooms() })).rooms || []; } catch (e) { ROOMS = ROOMS || []; }
    return ROOMS;
  }
  // the locker's own calls carry its key
  const lget = path => { const L = store.locker(); return api(path, { headers: { "x-locker": L ? L.key : "" } }); };
  const lpost = (path, body) => { const L = store.locker(); return api(path, { method: "POST", headers: { "content-type": "application/json", "x-locker": L ? L.key : "" }, body: JSON.stringify(body || {}) }); };
  const lfd = (path, fd) => { const L = store.locker(); return api(path, { method: "POST", headers: { "x-locker": L ? L.key : "" }, body: fd }); };
  // every diver gets a locker: link this device's (or make one, adopting the diver) — once per war table
  async function ensureLocker(pid, ptoken) {
    const L = store.locker();
    if (L) { await lpost("/api/locker/" + L.id + "/link", { player_id: pid, player_token: ptoken }); return L; }
    const r = await jpost("/api/locker", { player_id: pid, player_token: ptoken });
    const nl = { id: r.locker_id, key: r.locker_key }; store.setLocker(nl); return nl;
  }

  // ======================================================================= api
  async function api(path, opts) {
    let r;
    try { r = await fetch(path, opts); } catch (e) { throw new Error(t("err.reach")); }
    // 502/503/504 come from the host while a new version deploys (disk-backed services restart)
    if ([502, 503, 504].indexOf(r.status) >= 0) throw new Error(t("err.redeploy"));
    if (!r.ok) { let m = r.statusText; try { m = (await r.json()).detail || m; } catch (e) {} throw new Error(m); }
    return r.status === 204 ? {} : r.json();
  }
  const jpost = (path, body, token) => api(path, { method: "POST", headers: Object.assign({ "content-type": "application/json" }, token ? { "x-token": token } : {}), body: JSON.stringify(body) });
  const fdpost = (path, fd, token) => api(path, { method: "POST", headers: token ? { "x-token": token } : {}, body: fd });

  // ======================================================================= galactic war (community API, cached server-side)
  let WAR = null, warAt = 0, warP = null, moOpen = false;
  function loadWar() {
    if (warP && Date.now() - warAt < 120000) return warP;
    warAt = Date.now();
    warP = api("/api/war").then(w => (WAR = w && w.ok ? w : null), () => (WAR = null));
    return warP;
  }
  function timeLeft(iso) {
    const ms = Date.parse(iso) - Date.now();
    if (!(ms > 0)) return "";
    const h = Math.floor(ms / 3600000);
    return h >= 48 ? t("war.days", { n: Math.floor(h / 24) }) : t("war.hours", { n: Math.max(1, h) });
  }
  function moPct(o) {
    const ts = o.tasks || [];
    // overall: the mean of each task's progress (a count task counts its share; a planet task is 0 or 100)
    return Math.round(ts.reduce((a, x) => a + (x.goal ? x.pct : x.done ? 100 : 0), 0) / Math.max(1, ts.length));
  }
  // nixie tubes: each character in its own glowing glass cell
  const nixie = str => el("span", { class: "nixie", "aria-label": String(str) }, String(str).split("").map(c => el("span", { class: "nx" + (/[0-9A-Za-z]/.test(c) ? "" : " sep"), "aria-hidden": "true" }, [c])));
  const metText = (t0, t1) => { const s = Math.max(0, Math.floor((t1 || Date.now() / 1000) - t0)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
    return (h > 99 ? Math.floor(h / 24) + "d" : String(h).padStart(2, "0")) + ":" + String(m).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); };
  let metTimer = null;
  // falling code behind the hero: slow, faint, stops when the hero leaves the page
  function rain(cv) {
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = cv.getContext("2d"), G = "01ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄ⊕△▽◇Ж§¥".split("");
    let cols = [], w = 0, h = 0, fs = 14, last = 0;
    const size = () => { w = cv.width = cv.offsetWidth; h = cv.height = cv.offsetHeight; cols = Array.from({ length: Math.ceil(w / fs) }, () => Math.random() * -h / fs); };
    size();
    const step = ts => {
      if (!cv.isConnected) return;
      if (ts - last > 80) { last = ts;
        if (cv.offsetWidth !== w) size();
        ctx.fillStyle = "rgba(4,6,4,.18)"; ctx.fillRect(0, 0, w, h);
        ctx.font = fs + "px monospace";
        cols.forEach((y, i) => { ctx.fillStyle = Math.random() < .04 ? "#e8ffef" : "#5dff95"; ctx.fillText(G[(Math.random() * G.length) | 0], i * fs, y * fs);
          cols[i] = y * fs > h && Math.random() > .975 ? 0 : y + 1; });
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  const meter = pct => el("div", { class: "meter", role: "img", "aria-label": pct + "%" }, [el("i", { style: "width:" + Math.max(0, Math.min(100, pct || 0)) + "%" })]);
  // The current Major Order as a fold: one line closed, briefing + tasks open.
  // new here? the two things that get a diver into the loop: finish the profile, get to a war table.
  // Shown until both are done (or dismissed); everything else on Home can wait.
  async function startStrip() {
    const L = store.locker(); if (!L) return null;
    try { if (localStorage.getItem("wm_start_done")) return null; } catch (e) {}
    let lk; try { lk = await lget("/api/locker/" + L.id); } catch (e) { return null; }
    let hasTable = false; try { hasTable = !!localStorage.getItem("wm_last_lobby"); } catch (e) {}
    const prof = (lk.history || []).length > 0 && lk.gear_set;
    if (prof && hasTable) { try { localStorage.setItem("wm_start_done", "1"); } catch (e) {} return null; }
    const step = (done, n, title, href, cta, primary) => el("div", { class: "ststep" + (done ? " done" : "") }, [el("span", { class: "sudot" }, [done ? "✓" : String(n)]),
      el("b", {}, [title]), done ? null : el("a", { class: "btn sm" + (primary ? " primary" : ""), href: href }, [cta])]);
    const x = el("button", { type: "button", class: "btn sm ghost", "aria-label": t("gf.done") }, ["×"]);
    const card = panel("GO-01", t("st.title"), { tone: "amber" }, [
      el("div", { class: "hint", style: "margin:0 0 8px" }, [t("st.hint")]),
      step(prof, 1, t("st.profile"), "/?tab=me", t("st.profile.go"), !prof),
      step(hasTable, 2, t("st.table"), "/?tab=tables", t("st.table.go"), prof && !hasTable),
      el("div", { class: "btnrow", style: "margin-top:4px;justify-content:flex-end" }, [x])]);
    x.onclick = () => { try { localStorage.setItem("wm_start_done", "1"); } catch (e) {} card.remove(); };
    iconize(card); return card;
  }
  // the war card: each Major Order as one short line (title, time left, progress; tap for the tasks), then
  // where each front stands; a front tile zooms the map to it
  function warBrief() {
    const mos = el("div", { class: "stack", style: "gap:6px" }), fr = el("div", { class: "ftiles" });
    const card = panel("SYS-00", t("war.title"), { status: t("war.live"), statusKind: "ok" }, [mos, fr]);
    loadWar().then(w => {
      if (!w) { card.remove(); return; }
      (w.orders || []).forEach(o => mos.appendChild(moCard(o)));
      if (!(w.orders || []).length) mos.appendChild(el("div", { class: "hint", style: "margin:0" }, [t("hm.nomo")]));
    });
    loadGalaxy().then(G => {
      if (!G || !G.ok) return;
      const now = Date.now() / 1000;
      [["automatons", "a"], ["terminids", "t"], ["illuminate", "i"]].forEach(([f, o]) => {
        const held = G.planets.filter(p => p.o === o), act = G.planets.filter(p => p.act && p.enemy === f);
        const def = G.planets.filter(p => p.ev && p.ev.f === o && (!p.ev.end || p.ev.end > now));
        const divers = act.reduce((s, p) => s + (p.pl || 0), 0), mo = act.some(p => p.mo);
        if (!held.length && !act.length && !def.length) return;
        const b = el("button", { type: "button", class: "ftile f-" + f }, [
          el("b", {}, [(mo ? "★ " : "") + t("faction." + f)]),
          el("span", { class: "fx" }, [el("i", {}, [nf(held.length)]), el("small", {}, [t("war.f.held")])]),
          el("span", { class: "fx" }, [el("i", {}, [nf(act.length)]), el("small", {}, [t("war.f.fronts")])]),
          el("span", { class: "fx" }, [el("i", {}, [divers >= 10000 ? (divers / 1000).toFixed(divers >= 100000 ? 0 : 1) + "k" : nf(divers)]), el("small", {}, [t("war.f.divers")])]),
          def.length ? el("small", { class: "fdef" }, ["⚠ " + t("war.f.defences", { n: def.length })]) : null]);
        b.onclick = () => { const wr = document.querySelector(".galwrap"); if (wr) wr.scrollIntoView({ behavior: "smooth", block: "center" }); if (window.wmGalaxyFront) window.wmGalaxyFront(o); };
        fr.appendChild(b);
      });
      iconize(fr);
    });
    return card;
  }
  // one Major Order, short: title, time left and progress; tap to open the briefing and tasks
  function moCard(o) {
    const pct = moPct(o), left = timeLeft(o.expires);
    const d = el("details", { class: "mo mocard" });
    d.appendChild(el("summary", {}, [
      el("div", { class: "mohd" }, [el("span", { class: "mok" }, ["★ " + t("war.mo")]), left ? el("span", { class: "mol" }, [left]) : null, el("span", { class: "mop" }, [pct + "%"])]),
      el("div", { class: "mot" }, [o.title]), meter(pct)]));
    d.appendChild(moBody(o, true));
    return d;
  }
  function moBody(o, noMeter) {
    const pct = moPct(o), mp = ((WAR && WAR.planets) || []).filter(p => p.mo).map(p => p.name);
    return el("div", { class: "mob" }, [
      noMeter ? null : meter(pct),
      o.briefing ? el("p", {}, [o.briefing]) : null,
      el("ol", { class: "motasks" }, (o.tasks || []).map(x => el("li", { class: x.done || x.pct >= 100 ? "done" : null }, [
        x.kind ? el("b", {}, [t("war.k." + x.kind, { who: x.faction ? t("faction." + x.faction) : x.planet }) + ": "]) : null,
        x.goal ? nf(x.got) + " / " + nf(x.goal) + " (" + x.pct + "%)" : x.done ? "✓ " + t("war.task.done") : t("war.task.open")]))),
      mp.length ? el("div", { class: "hint", style: "margin:0" }, [t("war.mo.planets") + ": " + mp.join(" · ")]) : null,
      el("div", { class: "hint", style: "margin:0" }, [t("war.source") + (WAR && WAR.stale ? " · " + t("war.stale") : "")]),
    ]);
  }
  function moStrip(o) {
    const pct = moPct(o), left = timeLeft(o.expires);
    const d = el("details", { class: "mo", open: moOpen ? true : null });
    d.addEventListener("toggle", () => { moOpen = d.open; });
    d.appendChild(el("summary", {}, [
      el("span", { class: "mok" }, ["★ " + t("war.mo")]),
      el("span", { class: "mot" }, [o.title]),
      left ? el("span", { class: "mol" }, [left]) : null,
      el("span", { class: "mop" }, [pct + "%"]),
    ]));
    const mp = ((WAR && WAR.planets) || []).filter(p => p.mo).map(p => p.name);
    d.appendChild(el("div", { class: "mob" }, [
      meter(pct),
      o.briefing ? el("p", {}, [o.briefing]) : null,
      el("ol", { class: "motasks" }, (o.tasks || []).map(x => el("li", { class: x.done || x.pct >= 100 ? "done" : null }, [
        x.kind ? el("b", {}, [t("war.k." + x.kind, { who: x.faction ? t("faction." + x.faction) : x.planet }) + ": "]) : null,
        x.goal ? nf(x.got) + " / " + nf(x.goal) + " (" + x.pct + "%)" : x.done ? "✓ " + t("war.task.done") : t("war.task.open")]))),
      mp.length ? el("div", { class: "hint", style: "margin:0" }, [t("war.mo.planets") + ": " + mp.join(" · ")]) : null,
      el("div", { class: "hint", style: "margin:0" }, [t("war.source") + (WAR && WAR.stale ? " · " + t("war.stale") : "")]),
    ]));
    return d;
  }
  function planetLabel(p) {
    return (p.mo ? "★ " : "") + p.name + " · " + t("faction." + p.enemy) + (p.defense ? " · " + t("war.defense") : "") +
      " · " + t("war.divers", { n: nf(p.players) });
  }
  function warPanel(full, noMO, folded) {
    const body = el("div", { class: "stack", style: "gap:10px" }, [termLoading()]);
    // folded (Home): the planet-by-planet list sits closed under the map; the war card up top has the summary
    const sum = el("summary", {}, ["▤ " + t("war.byplanet")]);
    const card = folded ? el("details", { class: "fold panel warfold", style: "padding:0" }, [sum, el("div", { class: "body" }, [body])])
      : panel("SYS-00", t("war.title"), { status: t("war.live"), statusKind: "ok" }, [body]);
    loadWar().then(w => {
      if (!w || (!w.orders.length && !w.planets.length)) { card.remove(); return; }
      body.innerHTML = "";
      if (folded) sum.textContent = "▤ " + t("war.byplanet") + " · " + w.planets.length;
      if (!noMO) w.orders.forEach(o => body.appendChild(moStrip(o)));
      const top = full ? w.planets : w.planets.slice(0, 8);
      if (top.length) body.appendChild(el("div", { class: "fronts" }, [el("span", { class: "label" }, [t("war.fronts")])].concat(top.map(p =>
        el("div", { class: "front f-" + p.enemy }, [
          el("div", { class: "fn" }, [(p.mo ? "★ " : "") + p.name, el("span", { class: "fs" }, [[t("faction." + p.enemy), p.defense ? t("war.defense") : null, p.biome].filter(Boolean).join(" · ")])]),
          el("div", { class: "fp" }, [t("war.divers", { n: nf(p.players) })]),
          p.progress != null ? meter(p.progress) : null,
          p.hazard_names.length ? el("div", { class: "fh" }, [p.hazard_names.join(" · ")]) : null,
          full ? (() => { const b = el("button", { class: "btn sm", type: "button" }, ["⚑ " + t("war.here")]);
            b.onclick = async () => { b.disabled = true; try { await startTable(p.name, 4, p.name); } catch (e) { toast(e.message); b.disabled = false; } }; return b; })() : null,
        ])))));
    });
    return card;
  }

  // ======================================================================= feedback
  let toastT;
  function toast(m) { const n = $("#toast"); n.textContent = m; n.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => n.classList.remove("show"), 2600); }
  function setStatus(node, kind, msg) {
    if (!node) return;
    node.className = "upstatus " + kind; node.innerHTML = "";
    if (kind === "working") node.appendChild(el("span", { class: "spin", "aria-hidden": "true" }));
    node.appendChild(el("span", {}, [msg]));
    node.style.display = "flex";
  }
  const lines = (prefix, n) => Array.from({ length: n }, (_, i) => t(prefix + (i + 1)));
  // rotating Helldivers-flavoured status while a model call is in flight; returns stop()
  // long work (screenshot reads, reviews, building loadouts): a lidar sweep over the status line while it runs
  function workTicker(node, ls) {
    let i = Math.floor(Math.random() * ls.length);
    setStatus(node, "working", ls[i]);
    let scan = null;
    if (node && node.parentNode) { scan = lidar(64); scan.classList.add("lidar-mini"); node.parentNode.insertBefore(scan, node); }
    const tm = setInterval(() => { i = (i + 1) % ls.length; const s = node.querySelector("span:not(.spin)"); if (s) s.textContent = ls[i]; }, 2400);
    return () => { clearInterval(tm); if (scan) { scan.remove(); scan = null; } };
  }
  // a lidar map: a point cloud of rolling terrain in perspective, with scan waves rolling through it (phosphor green,
  // the wave front amber). Draws while it's on the page; a still frame for reduced motion.
  function lidar(h) {
    const cv = el("canvas", { class: "lidar", "aria-hidden": "true" }); cv.style.height = h + "px";
    const COLS = 46, ROWS = 20, still = matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seed = Math.random() * 100;
    const height = (x, z) => Math.sin(x * 2.1 + seed) * .35 + Math.cos(z * 1.7 + x * .8 + seed) * .3 + Math.sin(x * 5.3 - z * 3.1) * .12 + Math.cos(z * 6.2 + seed) * .08;
    let t0 = performance.now(), raf = 0;
    const draw = now => {
      if (!cv.isConnected) { if (raf) cancelAnimationFrame(raf); return; }
      const dpr = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth || 300, H = cv.clientHeight || h;
      if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      const g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      const t = (now - t0) / 1000, wave = (t * .42) % 1.25, wave2 = ((t * .42) + .62) % 1.25;   // two sweeps, near to far
      for (let r = ROWS - 1; r >= 0; r--) {
        const z = r / (ROWS - 1), persp = 1 / (1 + z * 2.2), y0 = H * (.18 + .82 * persp * .95);
        for (let c = 0; c < COLS; c++) {
          const xn = (c / (COLS - 1) - .5), x = W / 2 + xn * W * 1.15 * persp, hgt = height(xn * 3, z * 3);
          const y = y0 - hgt * H * .32 * persp;
          const d = Math.min(Math.abs(z - wave), Math.abs(z - wave2)), hit = Math.max(0, 1 - d / .07);
          const a = (.14 + .5 * persp) * (1 - z * .45) + hit * .8, s = (.6 + persp * 1.4) * (1 + hit * .9);
          g.fillStyle = hit > .25 ? "rgba(255," + Math.round(170 + 60 * hit) + ",80," + Math.min(1, a) + ")" : "rgba(120,255,170," + a.toFixed(3) + ")";
          g.fillRect(x - s / 2, y - s / 2, s, s);
        }
      }
      g.fillStyle = "rgba(120,255,170,.05)"; g.fillRect(0, (t * 40) % H, W, 1.2);   // a faint scan line
      if (!still) raf = requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
    return cv;
  }
  // short waits: a terminal line typing itself, cursor blinking; content then scans in over it
  const TERM_LINES = ["ESTABLISHING UPLINK", "DECRYPTING TRANSMISSION", "SYNCING WAR FEED", "QUERYING SUPER EARTH COMMAND", "COMPILING TACTICAL DATA"];
  function termLoading() {
    const line = TERM_LINES[Math.floor(Math.random() * TERM_LINES.length)], txt = el("span"), box = el("div", { class: "termload", role: "status", "aria-label": t("home.loading") }, [el("b", {}, ["> "]), txt, el("i", { class: "cur" }, ["█"])]);
    let k = 0; const tm = setInterval(() => { if (!box.isConnected && k > 0) return clearInterval(tm); k = Math.min(line.length, k + 2); txt.textContent = line.slice(0, k) + (k >= line.length ? "…" : ""); if (k >= line.length) clearInterval(tm); }, 28);
    return box;
  }
  // full-screen "regenerating loadouts" screen: themed lines, held for at least `min` ms so it registers
  async function regenScreen(work, min) {
    const ov = el("div", { class: "regen", role: "status", "aria-live": "polite" }, [
      el("div", { class: "box" }, [lidar(150), el("div", { class: "rt" }, [t("regen.title")]), el("div", { class: "upstatus working" })])]);
    document.body.appendChild(ov);
    const st = ov.querySelector(".upstatus"), ls = lines("tick.gen.", 6); let li = 0; setStatus(st, "working", ls[0]);
    const tk = setInterval(() => { li = (li + 1) % ls.length; const s = st.querySelector("span:not(.spin)"); if (s) s.textContent = ls[li]; }, 2400), stop = () => clearInterval(tk);
    const t0 = Date.now();
    try { return await work; }
    finally {
      await new Promise(r => setTimeout(r, Math.max(0, (min || 1500) - (Date.now() - t0))));
      stop(); ov.remove();
    }
  }
  // lock upload controls until the request succeeds or fails
  function lockControls(els, locked) {
    els.forEach(c => {
      if (!c) return;
      c.classList.toggle("locked", locked); c.setAttribute("aria-disabled", String(locked));
      const inp = c.tagName === "INPUT" ? c : c.querySelector("input");
      if (inp) { inp.disabled = locked; if (!locked && inp.type === "file") inp.value = ""; }
      if (c.tagName === "BUTTON") c.disabled = locked;
    });
  }
  function copy(text, msg) {
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(() => toast(msg), () => {
      const ta = el("textarea"); ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch (e) {} document.body.removeChild(ta); toast(msg);
    });
  }

  // ======================================================================= building blocks
  function panel(pid, title, opts, kids) {
    opts = opts || {};
    const ps = opts.status ? el("span", { class: "ps " + (opts.statusKind || "info") }, [opts.status]) : null;
    return el("section", { class: "panel" + (opts.tone ? " " + opts.tone : ""), id: opts.id }, [
      el("div", { class: "ph" }, [el("span", { class: "pid" }, [pid]), el("span", { class: "pt" }, [title]), ps]),
    ].concat(kids || []));
  }
  // item name -> wiki link (opens a new tab), so any diver can double-check a pick
  const wk = name => { const u = META && META.wiki && META.wiki[name]; return u ? el("a", { class: "wk", href: u, target: "_blank", rel: "noopener" }, [name]) : name; };
  const tag = (cls, text, title) => el("span", { class: "tag " + (cls || ""), title: title }, [text]);
  const fileBtn = (cls, text, multiple) => el("label", { class: "btn filebtn " + (cls || "") }, [text, el("input", { type: "file", accept: "image/*", multiple: multiple ? "" : null })]);

  // ======================================================================= Ask WARMIND
  // top of every page: ask anything about stats, gear and tactics; answered with your numbers, your table
  // and the app's data. The conversation lives in this tab (sessionStorage) only.
  function askFab() {
    const fab = document.querySelector(".langfab"); if (!fab || fab.querySelector(".askbtn")) return;
    const b = el("button", { type: "button", class: "askbtn", "aria-label": t("ask.title") }, ["◈ ", el("b", {}, ["WARMIND"]), el("span", {}, [" · " + t("ask.short")])]);
    b.onclick = askDialog; fab.insertBefore(b, fab.firstChild);
  }
  function askDialog() {
    let hist = []; try { hist = JSON.parse(sessionStorage.getItem("wm_ask") || "[]"); } catch (e) {}
    const dlg = el("dialog", { class: "modal askdlg", "aria-label": t("ask.title") });
    const x = el("button", { type: "button", class: "btn sm", "aria-label": t("gf.done") }, ["×"]); x.onclick = () => dlg.close();
    const log = el("div", { class: "asklog", role: "log", "aria-live": "polite" });
    const q = el("textarea", { rows: "2", maxlength: "600", placeholder: t("ask.ph") });
    const go = el("button", { type: "button", class: "btn primary" }, ["◈ " + t("ask.send")]);
    const clear = el("button", { type: "button", class: "btn sm" }, [t("ask.clear")]);
    const msg = (role, text) => el("div", { class: "askmsg " + role }, [el("div", { class: "who" }, [role === "user" ? t("ask.you") : "WARMIND"]), el("div", { class: "txt" }, [text])]);
    const paint = () => { log.innerHTML = "";
      if (!hist.length) {
        log.appendChild(el("div", { class: "hint", style: "margin:0 0 8px" }, [t(store.locker() ? "ask.intro" : "ask.signin")]));
        const chips = el("div", { class: "chips" });
        // at a war table with a mission: questions about this mission, this front and this kit
        const tm = LID && STATE && STATE.mission && STATE.mission.mission_id ? STATE.mission : null;
        const mn = tm && ((META.missions || []).find(z => z.id === tm.mission_id) || {}).name;
        const qs = tm ? [t("ask.t1", { m: mn || "—" }), t("ask.t2", { d: tm.difficulty || 7, f: t("faction." + (tm.faction || "automatons")) }), t("ask.t3"),
          tm.planet_name ? t("ask.t4", { p: tm.planet_name }) : t("ask.s3")]
          : ["ask.s1", "ask.s2", "ask.s3", "ask.s4"].map(k => t(k));
        qs.forEach(v => { const c = el("button", { type: "button", class: "chip" }, [v]); c.onclick = () => { q.value = v; send(); }; chips.appendChild(c); });
        log.appendChild(chips);
      }
      hist.forEach(h => log.appendChild(msg(h.role, h.text))); log.scrollTop = log.scrollHeight; };
    const save = () => { try { sessionStorage.setItem("wm_ask", JSON.stringify(hist.slice(-20))); } catch (e) {} };
    async function send() {
      const v = q.value.trim(); if (v.length < 2 || go.disabled) return;
      if (!store.locker()) { toast(t("ask.signin")); return; }
      const prior = hist.slice(-6);
      hist.push({ role: "user", text: v }); q.value = ""; paint();
      const wait = el("div", { class: "askmsg assistant pending" }, [el("div", { class: "who" }, ["WARMIND"]), el("div", { class: "txt" }, [el("span", { class: "spin", "aria-hidden": "true" }), " " + t("ask.thinking")])]);
      log.appendChild(wait); log.scrollTop = log.scrollHeight; go.disabled = true;
      try {
        const r = await rpost("/api/ask", { q: v, history: prior, lobby_id: LID || null, lang: LANG });
        hist.push({ role: "assistant", text: r.answer }); save();
      } catch (e) { hist.push({ role: "assistant", text: "⚠ " + e.message }); }
      finally { go.disabled = false; paint(); q.focus(); }
    }
    go.onclick = send;
    q.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } });
    clear.onclick = () => { hist = []; save(); paint(); };
    dlg.append(el("div", { class: "mhead" }, [el("b", {}, ["◈ " + t("ask.title")]), x]),
      el("div", { class: "mbody" }, [log, el("div", { class: "hint", style: "margin:6px 0" }, [LID ? t("ask.ctx.table") : t("ask.ctx")]), q,
        el("div", { class: "btnrow", style: "margin:6px 0 0" }, [go, clear])]));
    dlg.addEventListener("close", () => dlg.remove());
    document.body.appendChild(dlg); dlg.showModal ? dlg.showModal() : dlg.setAttribute("open", "");
    paint(); setTimeout(() => q.focus(), 30);
  }

  // ======================================================================= boot
  initLang();
  askFab();
  // device handoff: a "use on another device" link carries #me=<pid>.<token>
  (function claimFromHash() {
    const m = location.hash.match(/^#me=([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)$/);
    const lk = location.hash.match(/^#locker=([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)$/);   // a locker opened on another device
    if (lk) { store.setLocker({ id: lk[1], key: lk[2] }); history.replaceState(null, "", location.pathname + location.search); return; }
    if (!m || !LID) return;
    store.setMe(LID, { id: m[1], token: m[2] });
    history.replaceState(null, "", location.pathname + location.search);   // don't leave the token in the address bar
  })();
  (async function boot() {
    META = await api("/api/meta");
    // you are your callsign: home, war tables and the locker need it; roster, rooms and costs are open to look at
    if (!store.locker() && !ROSTER_PAGE && !ROOM_ID && !COSTS_PAGE && !LOGIC_PAGE && !INTEL_PAGE) return renderGate();
    if (store.locker()) await syncTables();
    appNav();
    if (LOCKER_PAGE) return renderLocker();
    if (ROSTER_PAGE) return renderRoster();
    if (ROOM_ID) return renderRoom();
    if (COSTS_PAGE) return renderCosts();
    if (LOGIC_PAGE) return renderLogic();
    if (INTEL_PAGE) return renderIntel();
    if (!LID) return renderHome();
    startPolling();
    loadWar().then(w => { if (w && STATE && !busy) { lastSig = ""; tick(); } });
  })().catch(e => { app.innerHTML = ""; app.appendChild(el("div", { class: "alert red" }, [el("b", {}, ["ERR"]), t("err.start", { msg: e.message })])); });

  // ======================================================================= app nav
  // always at the bottom of every page: your profile, the table you're on (or were last on),
  // war tables, war rooms, the roster. On home it switches tabs in place.
  let homeShow = null;   // set by renderHome: switch a home tab without reloading
  // five tabs, by flow: Home (the war) · Table (tonight) · Intel (the enemy) · Squad (tables, rooms, roster) · Me
  const SQUAD_SUBS = ["tables", "rooms", "roster"];
  function navHere() {
    if (LID) return "table";
    if (LOCKER_PAGE || LOGIC_PAGE) return "me";
    if (ROSTER_PAGE || ROOM_ID) return "squad";
    if (INTEL_PAGE) return "intel";
    if (COSTS_PAGE) return "me";
    const k = new URLSearchParams(location.search).get("tab") || "home";
    return k === "front" ? "home" : SQUAD_SUBS.includes(k) ? "squad" : k;
  }
  function appNav() {
    let old = document.querySelector(".appnav"); if (old) old.remove();
    let last = null; try { last = JSON.parse(localStorage.getItem("wm_last_lobby") || "null"); } catch (e) {}
    const tableId = LID || (last && last.id), tableName = LID ? (STATE && STATE.name) || (last && last.name) : last && last.name;
    const here = navHere();
    let sq = "tables"; try { sq = localStorage.getItem("wm_squadsub") || "tables"; } catch (e) {}
    const items = [
      ["home", "⌂", t("nav.home"), "/"],
      ["table", "⚔", t("nav.table"), tableId ? "/?l=" + tableId : "/?tab=tables", tableId ? tableName || "" : t("nav.table.none")],
      ["intel", "☠", t("nav.intel"), "/?intel"],
      ["squad", "⚓", t("nav.squad"), "/?tab=" + (SQUAD_SUBS.includes(sq) ? sq : "tables")],
      ["me", "◉", t("nav.you"), "/?tab=me"],
    ];
    const nav = el("nav", { class: "appnav", "aria-label": t("nav.label") }, items.map(([k, ic, label, href, sub]) => {
      const a = el("a", { href: href, class: "an-" + k, "aria-current": k === here ? "page" : null }, [
        el("span", { class: "ic", "aria-hidden": "true" }, [ic]), el("b", {}, [label]), sub != null ? el("small", {}, [sub]) : null]);
      a.onclick = e => {   // on home, the home tabs switch in place
        if (homeShow && !LID && !LOCKER_PAGE && !ROSTER_PAGE && !ROOM_ID && !COSTS_PAGE && !LOGIC_PAGE && !INTEL_PAGE && ["home", "me", "squad"].includes(k)) {
          e.preventDefault(); homeShow(k); window.scrollTo(0, 0); markNav(k); }
      };
      return a; }));
    document.body.appendChild(nav); document.body.classList.add("hasnav");
  }
  // a tab's pages, as one toggle on top of each of them (Squad: war tables · war rooms · roster; Me: profile ·
  // locker · logic). It replaces the old Home / Open locker / Roster buttons, which repeated the bottom nav.
  const SECTION_TABS = { squad: [["tables", "ht.tables", "/?tab=tables"], ["rooms", "ht.rooms", "/?tab=rooms"], ["roster", "ros.title", "/?tab=roster"]],
                         me: [["me", "ht.me", "/?tab=me"], ["locker", "lk.title", "/?locker"], ["logic", "nav.logic", "/?logic"]] };
  function sectionTabs(group, active, onPick) {
    const seg = el("div", { class: "seg sectabs", role: "tablist" });
    SECTION_TABS[group].forEach(([k, lab, href]) => {
      const b = el("button", { type: "button", role: "tab", "data-k": k, "aria-selected": String(k === active) }, [t(lab)]);
      b.onclick = () => { if (onPick && onPick(k) !== false) return;
        const go = () => { location.href = href; };
        if (typeof gearDirty === "function" && gearDirty()) guardGear(go); else go(); };
      seg.appendChild(b); });
    return seg;
  }
  function markNav(k) { if (SQUAD_SUBS.includes(k)) k = "squad";
    document.querySelectorAll(".appnav a").forEach(a => a.setAttribute("aria-current", a.classList.contains("an-" + k) ? "page" : "false")); }

  // ======================================================================= who you are
  // the profile's war tables (made or joined) come back to any device it signs in on
  async function syncTables() {
    const L = store.locker(); if (!L) return;
    try {
      const r = await lget("/api/locker/" + L.id + "/tables");
      (r.tables || []).forEach(x => {
        if (x.creator_token && !store.creator(x.lobby_id)) store.setCreator(x.lobby_id, x.creator_token);
        if (x.player_id && !store.me(x.lobby_id)) store.setMe(x.lobby_id, { id: x.player_id, token: x.player_token });
      });
      // a new device (or a table made elsewhere): the nav's Table tab opens your latest open table
      const live = (r.tables || []).find(x => !x.folded);
      if (live && !localStorage.getItem("wm_last_lobby")) localStorage.setItem("wm_last_lobby", JSON.stringify({ id: live.lobby_id, name: live.name || "" }));
    } catch (e) { if (/not your locker/i.test(e.message)) { try { localStorage.removeItem("wm_locker"); } catch (e2) {} } }
  }
  function signOut() {
    if (!confirm(t("prof.signout.q"))) return;
    try {
      const drop = [];
      for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^wm_(locker|creator_|me_|rooms|lastroom|roomc_|gear|tab_|last_lobby)/.test(k)) drop.push(k); }
      drop.forEach(k => localStorage.removeItem(k));
    } catch (e) {}
    location.href = "/";
  }
  async function renderGate() {
    app.innerHTML = ""; app.className = "stack";
    const cs = el("input", { type: "text", id: "gate-cs", maxlength: "24", autocomplete: "username", placeholder: t("lk.callsign.ph"), autocapitalize: "off", spellcheck: "false" });
    const pin = el("input", { type: "password", id: "gate-pin", maxlength: "8", inputmode: "numeric", autocomplete: "current-password", placeholder: "••••", pattern: "[0-9]*" });
    const go = el("button", { class: "btn primary wide", type: "button" }, ["➤ " + t("gate.go")]);
    const status = el("div", { class: "upstatus", role: "status", "aria-live": "polite" });
    const extra = el("div", { class: "stack", style: "gap:8px" });
    const done = (r, created) => {
      store.setLocker({ id: r.locker_id, key: r.locker_key });
      try { if (created) sessionStorage.setItem("wm_chat_new", r.callsign || cs.value.trim()); } catch (e) {}
      toast(created ? t("prof.done", { name: r.callsign || cs.value.trim() }) : t("gate.welcome", { name: r.callsign }));
      setTimeout(() => location.reload(), 600);
    };
    go.onclick = async () => {
      const v = cs.value.trim(), p = pin.value.trim();
      extra.innerHTML = "";
      if (!v) { cs.focus(); toast(t("prof.need")); return; }
      if (!/^[0-9]{4,8}$/.test(p)) { pin.focus(); toast(t("gate.pin.need")); return; }
      go.disabled = true; setStatus(status, "working", t("gate.checking"));
      try {
        const r = await jpost("/api/signin", { callsign: v, pin: p });
        if (r.new) {   // nobody has this callsign: it becomes yours, unless it looks like a typo of one that exists
          const create = async () => { setStatus(status, "working", t("gate.creating"));
            try { const c = await jpost("/api/locker", { callsign: v, pin: p }); done(Object.assign({ callsign: v }, c), true); }
            catch (e) { setStatus(status, "err", e.message); go.disabled = false; } };
          if ((r.similar || []).length) {
            status.style.display = "none";
            const row = el("div", { class: "btnrow", style: "margin:0" }, r.similar.map(n => { const b = el("button", { class: "btn sm primary", type: "button" }, [n]);
              b.onclick = () => { cs.value = n; extra.innerHTML = ""; go.click(); }; return b; }));
            const mine = el("button", { class: "btn sm", type: "button" }, ["＋ " + t("gate.create", { name: v })]); mine.onclick = () => { extra.innerHTML = ""; create(); };
            row.appendChild(mine);
            extra.append(el("div", { class: "hint", style: "margin:0" }, [t("gate.didyou")]), row);
            go.disabled = false; return;
          }
          return create();
        }
        done(r, false);
      } catch (e) { setStatus(status, "err", e.message); go.disabled = false; }
    };
    [cs, pin].forEach(x => x.addEventListener("keydown", e => { if (e.key === "Enter") go.click(); }));
    let ctx = null;
    if (LID) { try { const l = await api("/api/lobby/" + LID); ctx = t("gate.join", { name: l.name || "Squad" }); } catch (e) {} }
    app.appendChild(el("section", { class: "hero gatehero" }, [el("div", { class: "hero-body" }, [
      el("div", { class: "eyebrow" }, [t("app.eyebrow")]),
      el("div", { class: "wordmark", style: "font-size:clamp(40px,11vw,72px)" }, ["WARMIND"]),
      el("div", { class: "tag-line" }, [t("app.tagline")])])]));
    app.appendChild(panel("ID-01", ctx || t("gate.title"), { tone: "amber" }, [
      el("div", { class: "hint", style: "margin:0 0 12px" }, [t("gate.hint")]),
      el("div", { class: "field" }, [el("label", { class: "label", for: "gate-cs" }, [t("me.callsign")]), cs]),
      el("div", { class: "field" }, [el("label", { class: "label", for: "gate-pin" }, [t("gate.pin")]), pin]),
      go, status, extra,
      el("div", { class: "hint" }, [t("gate.pin.hint")]),
      el("div", { class: "hint gateskip" }, ["◇ " + t("gate.skipgear")]),
      el("div", { class: "btnrow", style: "justify-content:center" }, [el("a", { class: "btn sm", href: "/?tab=roster" }, ["☰ " + t("ros.open")])]),
    ]));
    setTimeout(() => cs.focus(), 50);
  }

  // ======================================================================= home
  function renderHome() {
    app.innerHTML = ""; app.className = "stack boot";
    const name = el("input", { type: "text", id: "sq-name", placeholder: t("home.name.ph"), maxlength: "40", autocomplete: "off" });
    let size = 4;
    const sizeSeg = el("div", { class: "seg big", role: "group", "aria-label": t("home.size.label") });
    [1, 2, 3, 4].forEach(n => {
      const b = el("button", { type: "button", "aria-pressed": String(n === size) }, [String(n)]);
      b.onclick = () => { size = n; sizeSeg.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b))); };
      sizeSeg.appendChild(b);
    });
    const deploy = el("button", { class: "btn primary wide deploy", type: "button" }, ["▶ " + t("home.deploy")]);
    deploy.onclick = async () => {
      deploy.disabled = true; deploy.textContent = "▶ " + t("home.deploying");
      try {
        await startTable(name.value.trim() || "Squad", size, null, roomSel.value || null);
      } catch (e) { toast(e.message); deploy.disabled = false; deploy.textContent = "▶ " + t("home.deploy"); }
    };
    name.addEventListener("keydown", e => { if (e.key === "Enter") deploy.click(); });
    // attribute the new table to one of your war rooms (it opens on the room's mission)
    const roomSel = el("select", { id: "sq-room" }, [el("option", { value: "" }, [t("room.none")])]);
    const roomHint = el("div", { class: "hint", style: "margin:6px 0 0" });
    const roomFld = el("div", { class: "field", hidden: true }, [el("label", { class: "label", for: "sq-room" }, ["> " + t("room.pick")]), roomSel, roomHint]);
    const paintRoomHint = () => { const r = (ROOMS || []).find(x => x.id === roomSel.value);
      roomHint.textContent = r ? (r.mission_name ? t("room.opens", { m: r.mission_name.name + (r.planet ? " · " + r.planet : "") }) : r.planet ? t("room.opens", { m: r.planet }) : t("room.nomission")) : ""; };
    roomSel.onchange = paintRoomHint;
    loadRooms().then(rs => { if (!rs.length) return; rs.forEach(r => roomSel.appendChild(el("option", { value: r.id }, [r.name + " · " + r.ship])));
      if (rs.some(r => r.id === store.lastRoom())) roomSel.value = store.lastRoom(); roomFld.hidden = false; paintRoomHint(); });

    const term = el("div", { class: "term", "aria-hidden": "true" });
    // Home in three tabs: Welcome (who you are, how it works) / Front (the live war) / War tables
    // you land on your profile; the war, your rooms, your tables and the welcome sit beside it
    // the bottom nav is the only nav: Home (the war, your rooms' orders, medals in play), Profile, War tables, War rooms, Roster
    // top panes: Home, Me, Squad; Squad has sub-tabs: War tables · War rooms · Roster (?tab=tables|rooms|roster)
    let ht = new URLSearchParams(location.search).get("tab") || "home";
    if (ht === "front") ht = "home";
    let sub = "tables"; try { sub = localStorage.getItem("wm_squadsub") || "tables"; } catch (e) {}
    if (SQUAD_SUBS.includes(ht)) { sub = ht; ht = "squad"; }
    if (!["home", "me", "squad"].includes(ht)) ht = "home";
    if (!SQUAD_SUBS.includes(sub)) sub = "tables";
    const panes = {};
    ["home", "me", "squad"].forEach(k => { panes[k] = el("div", { class: "stack homepane", "data-k": k }); });
    const subSeg = sectionTabs("squad", sub, k => { show(k); });
    SQUAD_SUBS.forEach(k => { panes[k] = el("div", { class: "stack homepane sqsub", "data-k": k }); });
    panes.squad.append(subSeg, panes.tables, panes.rooms, panes.roster);
    let rosterLoaded = false;
    const show = k => {
      if (SQUAD_SUBS.includes(k)) { sub = k; k = "squad"; }
      ht = k; try { localStorage.setItem("wm_hometab", k); if (k === "squad") localStorage.setItem("wm_squadsub", sub); } catch (e) {}
      markNav(k);
      try { history.replaceState(null, "", k === "home" ? "/" : "/?tab=" + (k === "squad" ? sub : k)); } catch (e) {}   // back links return to this tab
      ["home", "me", "squad"].forEach(x => { panes[x].hidden = x !== k; });
      SQUAD_SUBS.forEach(x => { panes[x].hidden = x !== sub; });
      subSeg.querySelectorAll("button").forEach(b => b.setAttribute("aria-selected", String(b.dataset.k === sub)));
      const sqa = document.querySelector(".appnav a.an-squad"); if (sqa) sqa.setAttribute("href", "/?tab=" + sub);
      if (k === "squad" && sub === "roster" && !rosterLoaded) { rosterLoaded = true; rosterPane(panes.roster); } };
    ["home", "me", "squad"].forEach(k => app.appendChild(panes[k]));
    homeShow = show;

    // --- Home: the Major Order, your war rooms' standing orders, the medals in play at your tables, the front
    const how = el("button", { class: "btn sm", type: "button" }, ["? " + t("home.how")]);
    how.onclick = howModal;
    homePane(panes.home);
    panes.me.appendChild(sectionTabs("me", "me", k => k === "me" ? undefined : false));
    profilePane(panes.me).then(() => panes.me.appendChild(panel("ME-09", t("me.more"), {}, [
      el("div", { class: "morelinks" }, [
        el("a", { class: "morelink", href: "/?locker" }, [el("b", {}, ["🗄 " + t("lk.open")]), el("small", {}, [t("me.more.locker")])]),
        el("a", { class: "morelink", href: "/?logic" }, [el("b", {}, ["🧠 " + t("nav.logic")]), el("small", {}, [t("me.more.logic")])]),
        el("a", { class: "morelink", href: "/?costs" }, [el("b", {}, ["⛽ " + t("cost.title")]), el("small", {}, [t("me.more.costs")])])])])));

    // --- the war at a glance: the Major Order (tap for detail) and each front, then the map; the
    // planet-by-planet list stays folded under it
    panes.home.insertBefore(warBrief(), panes.home.firstChild);
    startStrip().then(s => { if (s) panes.home.insertBefore(s, panes.home.firstChild); });
    panes.home.insertBefore(galaxyPanel(), panes.home.children[1] || null);
    panes.home.insertBefore(warPanel(true, true, true), panes.home.children[2] || null);
    const fmFold2 = el("details", { class: "fold panel fmfold", style: "padding:0" }, [el("summary", {}, ["▤ " + t("gl.title") + " — " + t("gl.teaser")])]);
    fmFold2.addEventListener("toggle", () => { if (fmFold2.open && fmFold2.children.length < 2) fmFold2.appendChild(manualBody()); });
    panes.home.appendChild(fmFold2);
    panes.home.appendChild(el("div", { class: "btnrow", style: "justify-content:center" }, [how, feedbackBtn()]));
    if (META.vision && META.vision.mock) panes.home.appendChild(el("div", { class: "alert" }, [el("b", {}, [t("alert.mock.t")]), t("alert.mock")]));

    // --- War rooms: the squad's lasting homes
    roomsPane(panes.rooms);

    // --- War tables: start one, join one, yours
    panes.tables.appendChild(panel("SYS-T", t("home.new"), { tone: "amber" }, [el("div", { class: "console" }, [
      el("div", { class: "field" }, [el("label", { class: "label", for: "sq-name" }, ["> " + t("home.name.label")]), name]),
      el("div", { class: "field" }, [el("span", { class: "label" }, ["> " + t("home.size.label")]), sizeSeg]),
      roomFld, deploy])]));
    const codeIn = el("input", { type: "text", id: "join-code", placeholder: t("home.code.ph"), maxlength: "200", autocomplete: "off",
      autocapitalize: "off", spellcheck: "false" });
    const codeGo = el("button", { class: "btn primary", type: "button" }, ["➤ " + t("home.code.go")]);
    codeGo.onclick = async () => {
      const raw = codeIn.value.trim(), m = raw.match(/[?&]l=([A-Za-z0-9_-]+)/);
      const code = (m ? m[1] : raw).replace(/[^A-Za-z0-9_-]/g, "").toLowerCase();
      if (!code) { codeIn.focus(); toast(t("home.code.need")); return; }
      codeGo.disabled = true;
      try { await api("/api/lobby/" + code); location.search = "?l=" + code; }
      catch (e) {
        try { await api("/api/room/" + code); location.search = "?room=" + code; }   // a war room's code works here too
        catch (e2) { toast(t("home.code.bad")); codeGo.disabled = false; }
      }
    };
    codeIn.addEventListener("keydown", e => { if (e.key === "Enter") codeGo.click(); });
    panes.tables.appendChild(panel("SYS-00", t("home.code.title"), {}, [el("div", { class: "joincode" }, [codeIn, codeGo])]));
    const tablesSlot = el("div", { class: "slot" }); panes.tables.appendChild(tablesSlot);
    renderMyLobbies(tablesSlot);
    show(ht);
  }
  // Home's briefing: what's in play for you right now
  function homePane(pane) {
    const body = el("div", { class: "stack", style: "gap:12px" }, [termLoading()]);
    pane.appendChild(panel("HQ-01", t("hm.title"), { tone: "amber" }, [body]));
    const L = store.locker();
    Promise.all([loadWar(), L ? lget("/api/locker/" + L.id + "/home").catch(() => null) : Promise.resolve(null)]).then(([w, h]) => {
      body.innerHTML = "";
      body.appendChild(el("div", { class: "sub-h first" }, [t("hm.orders")]));   // the Major Order sits in the war card above the map
      const ords = (h && h.orders) || [];
      if (!ords.length) body.appendChild(el("div", { class: "hint", style: "margin:0" }, [t("hm.orders.none")]));
      ords.forEach(o => body.appendChild(el("a", { class: "hmorder", href: "/?room=" + o.room_id + fromHere() }, [
        el("div", { class: "t" }, [el("b", {}, [o.title]), el("small", {}, [" · ⚓ " + o.room])]),
        el("div", { class: "p" }, [meter(Math.round(100 * o.progress / (o.target || 1))), el("span", {}, [nf(o.progress) + " / " + nf(o.target)])])])));
      body.appendChild(el("div", { class: "sub-h" }, [t("hm.medals")]));
      const ip = (h && h.inplay) || [];
      if (!ip.length) body.appendChild(el("div", { class: "hint", style: "margin:0" }, [t("hm.medals.none")]));
      ip.forEach(x => {
        const chips = (x.mission_oaths || []).map(o => tag("cyan", "★ " + t("oath." + o.oath + ".medal") + " · " + t("hm.thismission")))
          .concat((x.op_oaths || []).map(o => tag(o.passed === false ? "red" : "amber", (o.passed === false ? "✗ " : "● ") + t("oath." + o.oath + ".medal") + " · " +
            (o.passed === false ? t("hm.lost") : t("hm.opprog", { n: o.missions || 0, m: x.of })))));
        body.appendChild(el("a", { class: "hmplay", href: "/?l=" + x.lobby_id }, [
          el("div", {}, [el("b", {}, [x.name]), el("small", {}, [" · " + [(x.mission && x.mission.name), x.legacy ? null : t("op.of", { n: x.drop, m: x.of })].filter(Boolean).join(" · ")])]),
          el("div", { class: "chips" }, chips)]));
      });
      const md = (h && h.medals) || [];
      if (md.length) body.appendChild(el("div", { class: "hmrecent" }, [el("span", { class: "label", style: "margin:0" }, [t("hm.recent")]),
        ...md.map(m => tag("", "🎖 " + m.medal.name + (m.mission ? " · " + m.mission : "")))]));
      if (!L) body.appendChild(el("div", { class: "hint" }, [t("hm.signin")]));
    });
  }

  // a new war table; `planet` (a war-feed planet name) pre-picks the mission's planet in the editor
  async function startTable(nm, size, planet, roomId) {
    const fd = new FormData(); fd.append("name", nm); fd.append("squad_size", String(size || 4));
    if (roomId) { fd.append("room_id", roomId); store.addRoom(roomId); store.setLastRoom(roomId); }
    const L = store.locker(); if (L) { fd.append("locker_id", L.id); fd.append("locker_key", L.key);
      try { const lk = await lget("/api/locker/" + L.id); if (lk && lk.callsign) fd.append("callsign", lk.callsign); } catch (e) {} }
    const r = await fdpost("/api/lobby", fd);
    store.setCreator(r.lobby_id, r.creator_token);
    if (planet) try { localStorage.setItem("wm_preplanet_" + r.lobby_id, planet); localStorage.setItem("wm_tab_" + r.lobby_id, "2"); } catch (e) {}
    location.search = "?l=" + r.lobby_id;
  }
  function howModal() {
    const dlg = el("dialog", { class: "modal", "aria-label": t("home.j.title") });
    const x = el("button", { type: "button", class: "btn sm", "aria-label": t("gf.done") }, ["×"]); x.onclick = () => dlg.close();
    dlg.append(el("div", { class: "mhead" }, [el("b", {}, [t("home.j.title")]), x]),
      el("div", { class: "mbody" }, [el("div", { class: "journey" }, [1, 2, 3].map(i =>
        el("div", { class: "st" }, [el("div", { class: "n" }, ["0" + i]), el("div", { class: "t" }, [t("home.j" + i + ".t")]), el("div", { class: "d" }, [t("home.j" + i + ".d")])])))]));
    dlg.addEventListener("close", () => dlg.remove());
    dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
    document.body.appendChild(dlg);
    dlg.showModal ? dlg.showModal() : dlg.setAttribute("open", "");
  }

  // ======================================================================= war rooms
  function roomsPane(pane) {
    const nm = el("input", { type: "text", id: "room-name", maxlength: "40", placeholder: t("room.name.ph"), autocomplete: "off" });
    const mk = el("button", { class: "btn primary", type: "button" }, ["＋ " + t("room.create2")]);
    mk.onclick = async () => {
      mk.disabled = true;
      try { const r = await rpost("/api/room", { name: nm.value.trim() });
        try { localStorage.setItem("wm_roomc_" + r.room_id, r.creator_token); } catch (e) {}
        store.addRoom(r.room_id); store.setLastRoom(r.room_id); location.href = "/?room=" + r.room_id; }
      catch (e) { toast(e.message); mk.disabled = false; }
    };
    nm.addEventListener("keydown", e => { if (e.key === "Enter") mk.click(); });
    const list = el("div", { class: "stack", style: "gap:8px" }, [termLoading()]);
    pane.appendChild(panel("RM-01", t("room.yours"), {}, [el("div", { class: "hint", style: "margin:0 0 10px" }, [t("room.what")]), list]));
    // join one by its code (or a pasted room link)
    const code = el("input", { type: "text", id: "room-code", maxlength: "200", placeholder: t("room.code.ph"), autocomplete: "off", autocapitalize: "off", spellcheck: "false" });
    const jn = el("button", { class: "btn primary", type: "button" }, ["➤ " + t("room.join")]);
    jn.onclick = async () => {
      const raw = code.value.trim(), m = raw.match(/[?&]room=([A-Za-z0-9_-]+)/), c = (m ? m[1] : raw).replace(/[^A-Za-z0-9_-]/g, "").toLowerCase();
      if (!c) { code.focus(); toast(t("home.code.need")); return; }
      jn.disabled = true;
      try { await api("/api/room/" + c); store.addRoom(c); location.href = "/?room=" + c; } catch (e) { toast(t("room.gone")); jn.disabled = false; }
    };
    code.addEventListener("keydown", e => { if (e.key === "Enter") jn.click(); });
    pane.appendChild(panel("RM-02", t("ht.rooms"), { tone: "amber" }, [
      el("div", { class: "field" }, [el("label", { class: "label", for: "room-name" }, ["> " + t("room.name")]), nm]),
      el("div", { class: "btnrow" }, [mk]), el("div", { class: "hint" }, [t("room.new.hint")]),
      el("div", { class: "field", style: "margin-top:16px" }, [el("label", { class: "label", for: "room-code" }, ["> " + t("room.joincode")]), el("div", { class: "joincode" }, [code, jn])])]));
    loadRooms().then(rs => {
      list.innerHTML = "";
      if (!rs.length) { list.appendChild(el("div", { class: "hint", style: "margin:0" }, [t("room.noneyet.here")])); return; }
      rs.forEach(r => list.appendChild(el("a", { class: "roomrow", href: "/?room=" + r.id }, [
        el("div", {}, [el("b", {}, [r.name]), el("small", {}, [r.ship])]),
        el("div", { class: "rm" }, [r.mission_name ? r.mission_name.name + (r.planet ? " · " + r.planet : "") : r.planet || t("room.nomission"),
          el("span", { class: "nixie-s" }, [" · " + t("room.ntables", { n: r.tables })])])])));
    });
  }

  let ROOM = null;
  const rget = id => api("/api/room/" + encodeURIComponent(id), { headers: Object.assign({}, rhead(), store.roomFounder(id) ? { "x-token": store.roomFounder(id) } : {}) });
  const fpost = (path, body) => rpost(path, body, ROOM && store.roomFounder(ROOM.id));   // founder actions
  const setRoom = r => { if (r.founder == null && ROOM) r.founder = ROOM.founder; ROOM = r; return r; };
  const logLine = e => {
    const p = Object.assign({}, e.p || {});
    if (e.k === "log.drop") {
      const bits = [p.kills != null ? t("lk.r.kills", { n: nf(p.kills) }) : null, p.deaths != null ? t("lk.r.deaths", { n: nf(p.deaths) }) : null].filter(Boolean).join(", ");
      return t("log.drop", { who: p.who || "?", mission: p.mission || "—", bits: bits || "—" }) + ((p.medals || []).length ? " 🎖 " + p.medals.join(", ") : "");
    }
    if (e.k === "log.award") return t(p.note ? "log.award.cite" : "log.award", { who: p.who || "?", award: p.award || "", note: p.note || "" });
    if (e.k === "log.neworder" || e.k === "log.order") p.title = p.title || orderTitle({ kind: p.kind, target: p.n, params: p.params || {} });
    p.who = p.who || t("room.someone"); p.ship = (ROOM && ROOM.ship) || "";
    return has(e.k) ? t(e.k, p) : (e.t || "");
  };
  const orderTitle = o => o.title || t("ord.k." + o.kind, { n: nf(o.target), planet: (o.params || {}).planet || "", min: (o.params || {}).min || "" });
  async function renderRoom() {
    app.innerHTML = ""; app.className = "stack";
    const bl = backLink(); if (bl) app.appendChild(el("div", { class: "lknav" }, [bl]));
    app.appendChild(sectionTabs("squad", "rooms"));
    const body = el("div", { class: "stack" }, [termLoading()]);
    app.appendChild(body);
    try { ROOM = await rget(ROOM_ID); }
    catch (e) { body.innerHTML = ""; body.appendChild(panel("ERR", t("room.title"), { tone: "red" }, [el("div", { class: "hint" }, [t("room.gone")])])); return; }
    store.addRoom(ROOM.id);
    const L = store.locker();   // visiting the room's link brings your profile aboard
    if (L && !ROOM.members.some(m => m.id === L.id)) { try { await rpost("/api/room/" + ROOM.id + "/join", {}); ROOM = await rget(ROOM.id); } catch (e) {} }
    if (L && ROOM.members.some(m => m.id === L.id)) store.setLastRoom(ROOM.id);   // your next war table defaults to this room
    loadWar();
    paintRoom(body);
    let sig = JSON.stringify(ROOM);
    const poll = setInterval(async () => {   // the room is shared: pick up what others change
      if (!document.body.contains(body)) return clearInterval(poll);
      if (document.hidden || body.querySelector("details.fold[open], .kwrap.open") || document.querySelector("dialog[open]") || document.activeElement && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return;
      try { const r = await rget(ROOM.id); const s2 = JSON.stringify(r); if (s2 !== sig) { sig = s2; ROOM = r; paintRoom(body); } } catch (e) {}
    }, 15000);
  }
  function paintRoom(body) {
    const R0 = ROOM; body.innerHTML = "";
    const founder = store.roomFounder(R0.id);
    // the plaque
    const st = R0.stats;
    const statCell = (k, v) => el("div", { class: "rstat" }, [nixie(String(v)), el("small", {}, [t(k)])]);
    const share = el("button", { class: "btn sm", type: "button" }, ["⧉ " + t("room.copy")]); share.onclick = () => copy(location.origin + "/?room=" + R0.id, t("dc.copied"));
    let rename = null;
    if (founder) { rename = el("button", { class: "btn sm", type: "button" }, ["✎ " + t("room.rename")]);
      rename.onclick = async () => { const n = prompt(t("room.name"), R0.name); if (n == null) return; const sh = prompt(t("room.ship"), R0.ship); if (sh == null) return;
        try { ROOM = await rpost("/api/room/" + R0.id + "/name", { name: n, ship: sh }, founder); paintRoom(body); } catch (e) { toast(e.message); } }; }
    body.appendChild(panel("RM-00", t("room.title"), { tone: "amber", status: "⚓ " + t("room.code") + " " + R0.id, statusKind: "warn" }, [
      el("div", { class: "plaque" }, [el("div", { class: "big" }, [R0.name]), el("div", { class: "ship" }, [R0.ship]),
        el("div", { class: "hint", style: "margin:4px 0 0" }, [t("room.since", { d: dt(R0.created_at) })])]),
      el("div", { class: "rstats" }, [statCell("room.s.nights", st.nights), statCell("room.s.tables", st.tables), statCell("room.s.drops", st.drops),
        statCell("room.s.medals", st.medals), statCell("room.s.kills", nf(st.kills))]),
      R0.ribbons.length ? el("div", { class: "ribbons" }, R0.ribbons.map(k => el("span", { class: "ribbon r-" + k, title: t("rib." + k + ".d") }, [t("rib." + k)]))) : null,
      el("div", { class: "btnrow" }, [share, rename, (() => { const L = store.locker(); if (!L || !R0.members.some(m => m.id === L.id)) return null;
        const lv = el("button", { class: "btn sm red", type: "button" }, [t("room.leave")]);
        lv.onclick = async () => { if (!confirm(t("room.leave.q", { name: R0.name }))) return;
          try { await rpost("/api/room/" + R0.id + "/leave", {});
            try { localStorage.setItem("wm_rooms", JSON.stringify(store.rooms().filter(x => x !== R0.id))); if (store.lastRoom() === R0.id) store.setLastRoom(""); } catch (e) {}
            toast(t("room.left")); location.href = "/?tab=rooms"; } catch (e) { toast(e.message); } };
        return lv; })()])]));
    // the founder's pinned message to the crew
    if (R0.message || R0.founder) {
      const mk = [];
      if (R0.message) mk.push(el("div", { class: "rmsg" }, [R0.message]), el("div", { class: "hint", style: "margin:4px 0 0" }, [t("room.msg.at", { d: dt(R0.message_at) })]));
      else mk.push(el("div", { class: "hint", style: "margin:0" }, [t("room.msg.none")]));
      if (R0.founder) {
        const ta = el("textarea", { rows: "3", maxlength: "500", placeholder: t("room.msg.ph") }); ta.value = R0.message || "";
        const sv = el("button", { class: "btn sm primary", type: "button" }, [t("room.msg.save")]);
        sv.onclick = async () => { sv.disabled = true; try { setRoom(await fpost("/api/room/" + R0.id + "/message", { message: ta.value })); toast(t("room.msg.saved")); paintRoom(body); } catch (e) { toast(e.message); sv.disabled = false; } };
        mk.push(el("details", { class: "fold" }, [el("summary", {}, ["✎ " + t(R0.message ? "room.msg.edit" : "room.msg.set")]), el("div", { class: "body" }, [ta, el("div", { class: "btnrow" }, [sv])])]));
      }
      body.appendChild(panel("RM-01", t("room.msg"), { tone: "amber" }, mk));
    }
    // tonight: the room's mission and a table on it
    body.appendChild(roomMissionPanel(body));
    body.appendChild(roomOrdersPanel(body));
    body.appendChild(roomAwardsPanel(body));
    // tables
    const row = x => el("a", { class: "roomrow st-" + x.status, href: "/?l=" + x.id + fromHere() }, [
      el("div", {}, [el("b", {}, [x.name]), el("small", {}, [dt(x.at)])]),
      el("div", { class: "rm" }, [statusTag(x.status), " " + (x.mission ? x.mission.name + " · D" + x.mission.difficulty : t("home.meta.nomission")) + " · " + x.players + "/" + (x.squad_size || 4)])]);
    const groups = [["open", R0.tables.filter(x => x.status === "open" || x.status === "debriefing" || x.status === "between")], ["done", R0.tables.filter(x => x.status === "done")],
      ["folded", R0.tables.filter(x => x.status === "folded")]];
    const tk = [];
    if (!R0.tables.length) tk.push(el("div", { class: "hint", style: "margin:0" }, [t("room.notables")]));
    groups.forEach(([k, list]) => { if (!list.length) return;
      const items = el("div", { class: "stack", style: "gap:6px" }, list.slice(0, k === "open" ? 20 : 8).map(row));
      tk.push(el("div", { class: "sub-h" + (tk.length ? "" : " first") }, [t("tbl.group." + k) + " · " + list.length]), k === "open" ? items : el("details", { class: "fold" }, [el("summary", {}, [t("tbl.show", { n: list.length })]), el("div", { class: "body" }, [items])])); });
    const nOpen = groups[0][1].length, nDone = groups[1][1].length;
    body.appendChild(panel("RM-04", t("room.tables"), { status: t("tbl.counts", { o: nOpen, d: nDone }), statusKind: "info" }, tk));
    // crew
    if (R0.members.length) body.appendChild(panel("RM-05", t("room.crew"), { status: String(R0.members.length), statusKind: "info" }, [el("div", { class: "chips" },
      R0.members.map(m => m.public ? el("a", { class: "chip", href: "/?roster=" + m.id + fromHere() }, [m.callsign]) : el("span", { class: "chip" }, [m.callsign])))]));
    // planets fought
    const pl = Object.entries(st.planets || {}).sort((a, b) => b[1] - a[1]);
    if (pl.length) body.appendChild(panel("RM-06", t("room.planets"), {}, [el("div", { class: "chips" }, pl.map(([n, c]) => el("span", { class: "chip" }, ["📍 " + n + " ×" + c])))]));
    // ship's log
    body.appendChild(panel("RM-07", t("room.log"), {}, [el("ol", { class: "shiplog" }, R0.log.map(e => el("li", {}, [
      el("span", { class: "ts" }, [dt(e.at) + " " + new Date(e.at * 1000).toISOString().slice(11, 16)]), el("span", {}, [logLine(e)])])))]));
  }
  // Awards the founder names: a name, a line on what it's for, an icon; given to crew members with
  // a citation. Holders keep them on their profiles (and their Discord card).
  const AWARD_ICONS = ["medal", "star", "skull", "shield", "crosshair", "bolt", "burst", "flag", "anchor", "swords", "satellite", "waves", "planet", "mind", "ring", "hex"];
  const awardBadge = icon => { const b = el("span", { class: "awbadge", "aria-hidden": "true" }); b.appendChild(ico(icon || "medal")); return b; };
  function roomAwardsPanel(body) {
    const R0 = ROOM, kids = [];
    const aw = R0.awards || [];
    if (!aw.length) kids.push(el("div", { class: "hint", style: "margin:0" }, [t(R0.founder ? "aw.none.founder" : "aw.none")]));
    aw.forEach(a => {
      const counts = {}; a.holders.forEach(h => { counts[h.id] = counts[h.id] || { n: 0, h: h }; counts[h.id].n++; });
      const chips = Object.values(counts).map(({ n, h }) => h.public ? el("a", { class: "chip aw", href: "/?roster=" + h.id + fromHere() }, [h.callsign + (n > 1 ? " ×" + n : "")])
        : el("span", { class: "chip aw" }, [h.callsign + (n > 1 ? " ×" + n : "")]));
      const cites = a.holders.slice().reverse().slice(0, 4).map(h => el("li", {}, [el("span", { class: "ct" }, [el("b", {}, [h.callsign]), h.note ? " · “" + h.note + "”" : "", el("small", {}, [" · " + dt(h.at)])]),
        R0.founder ? (() => { const x = el("button", { class: "btn sm xs", type: "button", "aria-label": t("aw.revoke"), title: t("aw.revoke") }, ["×"]);
          x.onclick = async () => { if (!confirm(t("aw.revoke.q", { who: h.callsign, award: a.name }))) return;
            try { setRoom(await fpost("/api/room/" + R0.id + "/grants/" + h.grant_id + "/revoke", {})); toast(t("aw.revoked")); paintRoom(body); } catch (e) { toast(e.message); } }; return x; })() : null]));
      const head = el("div", { class: "awhead" }, [awardBadge(a.icon), el("div", { class: "awt" }, [el("b", {}, [a.name]), a.description ? el("small", {}, [a.description]) : null])]);
      if (R0.founder) head.appendChild(kebab([
        ["aw.edit", "", () => awardDialog(a, body)],
        ["aw.retire", "red", async () => { if (!confirm(t("aw.retire.q", { award: a.name }))) return;
          try { setRoom(await fpost("/api/room/" + R0.id + "/awards/" + a.id, { retire: true })); paintRoom(body); } catch (e) { toast(e.message); } }]]));
      kids.push(el("div", { class: "award" }, [head,
        chips.length ? el("div", { class: "chips" }, chips) : el("div", { class: "hint", style: "margin:6px 0 0" }, [t("aw.nobody")]),
        cites.length ? el("ul", { class: "awcites" }, cites) : null,
        R0.founder ? (() => { const g = el("button", { class: "btn sm", type: "button" }, ["＋ " + t("aw.grant")]); g.onclick = () => grantDialog(a, body); return el("div", { class: "btnrow", style: "margin:8px 0 0" }, [g]); })() : null]));
    });
    if (R0.founder) { const n = el("button", { class: "btn sm primary", type: "button" }, ["＋ " + t("aw.new")]); n.onclick = () => awardDialog(null, body);
      kids.push(el("div", { class: "btnrow" }, [n])); }
    else if (aw.length) kids.push(el("div", { class: "hint" }, [t("aw.founder")]));
    return panel("RM-08", t("aw.title"), { status: aw.length ? String(aw.length) : "", statusKind: "info", tone: "violet" }, kids);
  }
  function roomDialog(title, kids, onSave, saveLabel) {
    const dlg = el("dialog", { class: "modal fbmodal", "aria-label": title });
    const x = el("button", { type: "button", class: "btn sm", "aria-label": t("gf.done") }, ["×"]); x.onclick = () => dlg.close();
    const sv = el("button", { type: "button", class: "btn primary" }, [saveLabel]);
    sv.onclick = async () => { sv.disabled = true; try { if (await onSave() !== false) dlg.close(); } catch (e) { toast(e.message); } sv.disabled = false; };
    dlg.append(el("div", { class: "mhead" }, [el("b", {}, [title]), x]), el("div", { class: "mbody" }, [...kids, el("div", { class: "btnrow" }, [sv])]));
    dlg.addEventListener("close", () => dlg.remove());
    dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
    document.body.appendChild(dlg); dlg.showModal ? dlg.showModal() : dlg.setAttribute("open", "");
    return dlg;
  }
  function awardDialog(a, body) {
    const R0 = ROOM;
    const name = el("input", { type: "text", maxlength: "40", placeholder: t("aw.name.ph") }); name.value = a ? a.name : "";
    const desc = el("input", { type: "text", maxlength: "160", placeholder: t("aw.desc.ph") }); desc.value = a ? a.description : "";
    let icon = a ? a.icon : "medal";
    const grid = el("div", { class: "awicons", role: "group", "aria-label": t("aw.icon") }, AWARD_ICONS.map(k => {
      const b = el("button", { type: "button", class: "awpick", "aria-pressed": String(k === icon), "aria-label": k }, [awardBadge(k)]);
      b.onclick = () => { icon = k; grid.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b))); }; return b; }));
    const lab = (k, n) => el("div", { class: "field" }, [el("span", { class: "label" }, [t(k)]), n]);
    roomDialog(t(a ? "aw.edit" : "aw.new"), [lab("aw.name", name), lab("aw.desc", desc), lab("aw.icon", grid)], async () => {
      if (!name.value.trim()) { name.focus(); toast(t("aw.name.need")); return false; }
      const body2 = { name: name.value.trim(), description: desc.value.trim(), icon: icon };
      setRoom(await fpost("/api/room/" + R0.id + "/awards" + (a ? "/" + a.id : ""), body2)); toast(t(a ? "aw.saved" : "aw.created")); paintRoom(body);
    }, t(a ? "aw.save" : "aw.create"));
    setTimeout(() => name.focus(), 50);
  }
  function grantDialog(a, body) {
    const R0 = ROOM;
    const who = el("select", {}, [el("option", { value: "" }, [t("aw.pick")]), ...R0.members.map(m => el("option", { value: m.id }, [m.callsign]))]);
    const note = el("textarea", { rows: "3", maxlength: "200", placeholder: t("aw.note.ph") });
    const lab = (k, n) => el("div", { class: "field" }, [el("span", { class: "label" }, [t(k)]), n]);
    roomDialog(t("aw.grant.title", { award: a.name }), [el("div", { class: "awhead", style: "margin-bottom:10px" }, [awardBadge(a.icon), el("div", { class: "awt" }, [el("b", {}, [a.name]), a.description ? el("small", {}, [a.description]) : null])]),
      R0.members.length ? lab("aw.to", who) : el("div", { class: "hint" }, [t("aw.nocrew")]), lab("aw.note", note)], async () => {
      if (!who.value) { who.focus(); toast(t("aw.pick.need")); return false; }
      setRoom(await fpost("/api/room/" + R0.id + "/awards/" + a.id + "/grant", { locker_id: who.value, note: note.value.trim() }));
      toast(t("aw.granted", { who: who.options[who.selectedIndex].textContent, award: a.name })); paintRoom(body);
    }, t("aw.give"));
  }
  // a diver's awards (profile, locker, public profile)
  function awardList(list) {
    if (!list || !list.length) return [];
    return [el("div", { class: "sub-h" }, [t("aw.title")]), el("div", { class: "lkawards" }, list.map(a => el("div", { class: "lkaward" }, [awardBadge(a.icon),
      el("div", {}, [el("b", {}, [a.name]), a.note ? el("div", { class: "cite" }, ["“" + a.note + "”"]) : a.description ? el("div", { class: "cite" }, [a.description]) : null,
        el("small", {}, [a.room_id ? el("a", { href: "/?room=" + a.room_id + fromHere() }, [a.room || t("room.title")]) : (a.room || ""), " · " + dt(a.at)])])])))];
  }

  function roomMissionPanel(body) {
    const R0 = ROOM, m = R0.mission;
    const kids = [];
    if (m) kids.push(el("div", { class: "rmis" }, [
      el("b", {}, [(R0.mission_name && R0.mission_name.name) || t("room.anymission")]),
      el("div", { class: "hint", style: "margin:2px 0 0" }, [[t("faction." + m.faction), "D" + m.difficulty, t("mode." + m.mode), m.planet_name ? "📍 " + m.planet_name : null].filter(Boolean).join(" · ")]),
      R0.mission_by ? el("div", { class: "hint", style: "margin:2px 0 0" }, [t("room.setby", { who: R0.mission_by })]) : null]));
    else kids.push(el("div", { class: "hint", style: "margin:0" }, [t("room.nomission.long")]));
    // open tonight's table
    const nm = el("input", { type: "text", maxlength: "40", value: t("room.night", { n: (R0.stats.nights || 0) + 1 }), "aria-label": t("home.name.label") });
    let size = 4; const sz = el("div", { class: "seg", role: "group", "aria-label": t("home.size.label") });
    [1, 2, 3, 4].forEach(n => { const b = el("button", { type: "button", "aria-pressed": String(n === size) }, [String(n)]); b.onclick = () => { size = n; sz.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b))); }; sz.appendChild(b); });
    const go = el("button", { class: "btn primary", type: "button" }, ["▶ " + t("room.open.table")]);
    go.onclick = async () => { go.disabled = true; try { await startTable(nm.value.trim() || R0.name, size, null, R0.id); } catch (e) { toast(e.message); go.disabled = false; } };
    kids.push(el("div", { class: "field", style: "margin-top:12px" }, [el("span", { class: "label" }, ["> " + t("home.name.label")]), nm]),
      el("div", { class: "field" }, [el("span", { class: "label" }, ["> " + t("home.size.label")]), sz]), el("div", { class: "btnrow" }, [go]));
    // set the room's mission (anyone in the room can)
    const f = el("details", { class: "fold" }, [el("summary", {}, ["✎ " + t(m ? "room.mission.change" : "room.mission.set")])]);
    const draft = Object.assign({ mode: "optimize", faction: "automatons", difficulty: 7, mission_id: "", planet_name: "", planet_hazards: [], operation_modifiers: [] }, m || {});
    const planet = el("select", {}, [el("option", { value: "" }, [t("war.pick.none")])]);
    const fac = el("select", {}, ["automatons", "terminids", "illuminate"].map(x => el("option", { value: x }, [t("faction." + x)]))); fac.value = draft.faction;
    const mis = el("select", {});
    const fillMis = () => { mis.innerHTML = ""; mis.appendChild(el("option", { value: "" }, [t("room.anymission")]));
      (META.missions || []).filter(x => !x.factions || x.factions.indexOf(fac.value) >= 0).forEach(x => mis.appendChild(el("option", { value: x.id }, [x.display_name || x.name || x.id])));
      mis.value = (META.missions || []).some(x => x.id === draft.mission_id) ? draft.mission_id : ""; };
    fillMis(); fac.onchange = () => { draft.faction = fac.value; fillMis(); };
    const diff = el("select", {}, Array.from({ length: 10 }, (_, i) => el("option", { value: i + 1 }, ["D" + (i + 1)]))); diff.value = draft.difficulty;
    const mode = el("select", {}, ["optimize", "fun", "challenge", "improvement", "d100"].map(x => el("option", { value: x }, [t("mode." + x) + (has("mode." + x + ".s") ? " — " + t("mode." + x + ".s") : "")]))); mode.value = draft.mode;
    loadWar().then(w => { (w && w.planets || []).forEach(p => planet.appendChild(el("option", { value: p.name }, [planetLabel(p)]))); planet.value = draft.planet_name || ""; });
    planet.onchange = () => { const p = ((WAR && WAR.planets) || []).find(x => x.name === planet.value);
      draft.planet_name = planet.value; if (p) { draft.faction = p.enemy; fac.value = p.enemy; draft.planet_hazards = p.hazards.slice(); draft.operation_modifiers = (p.effects || []).slice(); fillMis(); } else draft.planet_hazards = []; };
    const save = el("button", { class: "btn primary", type: "button" }, ["✓ " + t("room.mission.save")]);
    save.onclick = async () => { save.disabled = true;
      Object.assign(draft, { faction: fac.value, mission_id: mis.value, difficulty: +diff.value, mode: mode.value, lang: LANG });
      try { setRoom(await rpost("/api/room/" + R0.id + "/mission", { mission: draft })); toast(ROOM.pushed ? t("room.mission.pushed", { n: ROOM.pushed }) : t("room.mission.saved")); paintRoom(body); } catch (e) { toast(e.message); save.disabled = false; } };
    const lab = (k, n) => el("div", { class: "field" }, [el("span", { class: "label" }, [t(k)]), n]);
    f.appendChild(el("div", { class: "body" }, [lab("war.pick", planet), lab("mis.faction", fac), lab("mis.mission", mis), lab("mis.difficulty", diff), lab("mis.mode", mode),
      el("div", { class: "btnrow" }, [save, m ? (() => { const c = el("button", { class: "btn sm", type: "button" }, [t("room.mission.clear")]);
        c.onclick = async () => { try { setRoom(await rpost("/api/room/" + R0.id + "/mission", { clear: true })); paintRoom(body); } catch (e) { toast(e.message); } }; return c; })() : null]),
      el("div", { class: "hint" }, [t("room.mission.hint")])]));
    kids.push(f);
    return panel("RM-02", t("room.tonight"), { tone: "amber" }, kids);
  }
  function roomOrdersPanel(body) {
    const R0 = ROOM;
    const kids = [];
    if (!R0.orders.length) kids.push(el("div", { class: "hint", style: "margin:0" }, [t("room.noorders")]));
    R0.orders.forEach(o => {
      const done = !!o.done_at;
      const acts = [];
      if (R0.founder && o.kind === "custom") { const b = el("button", { class: "btn sm", type: "button" }, [done ? t("ord.undo") : "✓ " + t("ord.done")]);
        b.onclick = async () => { try { setRoom(await fpost("/api/room/" + R0.id + "/orders/" + o.id, { done: !done })); paintRoom(body); } catch (e) { toast(e.message); } }; acts.push(b); }
      if (R0.founder) { const x = el("button", { class: "btn sm", type: "button", title: t("ord.retire"), "aria-label": t("ord.retire") }, ["×"]);
        x.onclick = async () => { if (!confirm(t("ord.retire.q"))) return; try { setRoom(await fpost("/api/room/" + R0.id + "/orders/" + o.id, { retire: true })); paintRoom(body); } catch (e) { toast(e.message); } };
        acts.push(x); }
      kids.push(el("div", { class: "order" + (done ? " done" : "") }, [
        el("div", { class: "ot" }, [el("b", {}, [(done ? "✓ " : "") + orderTitle(o)]), el("small", {}, [[o.set_by ? t("room.setby", { who: o.set_by }) : null, dt(o.at)].filter(Boolean).join(" · ")])]),
        el("div", { class: "op" }, [o.kind === "custom" ? null : nixie(nf(o.progress) + "/" + nf(o.target)), ...acts]),
        o.kind === "custom" ? null : meter(Math.round(100 * o.progress / Math.max(1, o.target)))]));
    });
    // new order
    const f = el("details", { class: "fold" }, [el("summary", {}, ["＋ " + t("ord.new")])]);
    const kind = el("select", {}, ["drops", "medals", "oaths", "kills", "planet", "difficulty", "d100", "custom"].map(k => el("option", { value: k }, [t("ord.kind." + k)])));
    const target = el("input", { type: "number", min: "1", max: "100000", value: "5", inputmode: "numeric" });
    const planet = el("select", {}); const minD = el("select", {}, Array.from({ length: 10 }, (_, i) => el("option", { value: i + 1 }, ["D" + (i + 1)]))); minD.value = "10";
    const title = el("input", { type: "text", maxlength: "80", placeholder: t("ord.title.ph") });
    loadWar().then(w => (w && w.planets || []).forEach(p => planet.appendChild(el("option", { value: p.name }, [p.name]))));
    const fT = el("div", { class: "field" }, [el("span", { class: "label" }, [t("ord.target")]), target]);
    const fP = el("div", { class: "field" }, [el("span", { class: "label" }, [t("war.pick")]), planet]);
    const fD = el("div", { class: "field" }, [el("span", { class: "label" }, [t("ord.min")]), minD]);
    const fTi = el("div", { class: "field" }, [el("span", { class: "label" }, [t("ord.title")]), title]);
    const paint = () => { const k = kind.value; fT.hidden = k === "custom"; fP.hidden = k !== "planet"; fD.hidden = k !== "difficulty"; title.placeholder = k === "custom" ? t("ord.title.ph.custom") : t("ord.title.ph"); };
    kind.onchange = paint; paint();
    const add = el("button", { class: "btn primary", type: "button" }, ["＋ " + t("ord.add")]);
    add.onclick = async () => { add.disabled = true;
      try { setRoom(await fpost("/api/room/" + R0.id + "/orders", { kind: kind.value, target: +target.value || 1, title: title.value.trim(), params: { planet: planet.value, min: +minD.value } }));
        toast(t("ord.added")); paintRoom(body); } catch (e) { toast(e.message); add.disabled = false; } };
    f.appendChild(el("div", { class: "body" }, [el("div", { class: "field" }, [el("span", { class: "label" }, [t("ord.kind")]), kind]), fT, fP, fD, fTi, el("div", { class: "btnrow" }, [add]),
      el("div", { class: "hint" }, [t("ord.hint")])]));
    if (R0.founder) kids.push(f); else kids.push(el("div", { class: "hint" }, [t("room.orders.founder")]));
    return panel("RM-03", t("room.orders"), { status: R0.orders.filter(o => o.done_at).length + "/" + R0.orders.length, statusKind: "info" }, kids);
  }

  function storedLobbies() {
    const map = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i), m = k && k.match(/^wm_(creator|me)_(.+)$/);
        if (m) { const id = m[2]; map[id] = map[id] || { id: id }; map[id][m[1] === "creator" ? "own" : "member"] = true; }
      }
    } catch (e) {}
    return Object.keys(map).map(id => map[id]);
  }
  function forgetLobby(id) { try { localStorage.removeItem("wm_creator_" + id); localStorage.removeItem("wm_me_" + id); } catch (e) {} }

  async function renderMyLobbies(slot) {
    const mine = storedLobbies();
    if (!mine.length) return;
    const list = el("div", {}, [termLoading()]);
    const card = panel("SYS-02", t("home.tables"), {}, [list]);
    (slot || app).appendChild(card);
    let data;
    try { data = await jpost("/api/lobbies/summary", { ids: mine.map(x => x.id) }); } catch (e) { card.remove(); return; }
    const found = new Set((data.lobbies || []).map(l => l.id));
    mine.forEach(x => { if (!found.has(x.id)) forgetLobby(x.id); });  // prune expired
    const rows = (data.lobbies || []).sort((a, b) => (b.updated_at || 0) - (a.updated_at || 0));
    if (!rows.length) { card.remove(); return; }
    list.innerHTML = "";
    const owned = new Set(mine.filter(x => x.own).map(x => x.id));
    rows.forEach(l => {
      const meta = [l.players === 1 ? t("home.meta.diver") : t("home.meta.divers", { n: l.players }) + (l.squad_size ? " / " + l.squad_size : ""),
        l.mission_name || t("home.meta.nomission"), l.mode ? t("mode." + l.mode) : null].filter(Boolean).join(" · ");
      const resume = el("a", { class: "btn sm", href: "/?l=" + encodeURIComponent(l.id) }, [t("home.resume")]);
      const forget = el("button", { class: "btn sm ghost red forget", type: "button", title: t("home.forget"), "aria-label": t("home.forget") }, ["×"]);
      const row = el("div", { class: "lrow" }, [
        el("div", { style: "min-width:0" }, [el("div", { class: "nm" }, [l.name || "Squad"]), el("div", { class: "mt" }, [meta])]),
        statusTag(l.status), tag(owned.has(l.id) ? "amber" : "cyan", owned.has(l.id) ? t("common.creator") : t("common.diver")), resume, forget,
      ]);
      forget.onclick = () => { forgetLobby(l.id); row.remove(); if (!list.children.length) card.remove(); };
      list.appendChild(row);
    });
  }

  function bootSequence(term) {
    const M = META || {};
    const L = [
      [t("home.boot.1"), t("home.boot.ok")], [t("home.boot.2"), t("home.boot.est")],
      [t("home.boot.3"), t("home.boot.ops", { n: (M.missions || []).length || "—" })],
      [t("home.boot.4"), t("home.boot.tags", { n: (M.hazards || []).length || "—" })],
      [t("home.boot.5"), t("home.boot.online")], [t("home.boot.6"), ""],
    ];
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let i = 0;
    (function add() {
      if (!term.isConnected) return;
      const [head, tail] = L[i];
      const ln = el("div", { class: "ln" }, ["> " + head + (tail ? " … " : "")]);
      if (tail) ln.appendChild(el("span", { class: "ok" }, [tail]));
      if (i === L.length - 1) ln.appendChild(el("span", { class: "cur" }));
      term.appendChild(ln);
      if (++i < L.length) reduce ? add() : setTimeout(add, 190);
    })();
  }

  // ======================================================================= polling
  function startPolling() { tick(); pollT = setInterval(tick, 3500); }
  async function tick() {
    if (busy) return;
    // don't yank a dropdown out from under the user mid-choice
    const ae = document.activeElement;
    if (ae && ae.tagName === "SELECT" && ae.id !== "lang" && app.contains(ae)) return;
    let s;
    try { s = await api("/api/lobby/" + LID); }
    catch (e) {
      if (String(e.message).match(/not found/i)) {
        clearInterval(pollT); app.innerHTML = "";
        app.appendChild(panel("ERR-404", t("lobby.notfound"), { tone: "red" }, [el("a", { class: "btn primary", href: "/" }, [t("lobby.new")])]));
      }
      return;
    }
    const sig = JSON.stringify(s);
    if (sig === lastSig && STATE) return;
    const mWas = STATE && STATE.directive && STATE.directive.mind, mNow = s.directive && s.directive.mind;
    if (mWas && mNow && mWas.status === "thinking" && mNow.status !== "thinking") toast(t("mind.toast"));   // nothing changed: leave the page (and any open folds) alone
    if (STATE && s.directive && (JSON.stringify(STATE.mission) !== JSON.stringify(s.mission) || (STATE.reroll || 0) !== (s.reroll || 0))) {
      busy = true;
      try { await regenScreen(null, 1500); } finally { busy = false; }
    }
    if (STATE) announce(STATE, s);
    lastSig = sig; STATE = s;
    try { liveRoot ? renderLive() : render(); } catch (e) { console.error("WARMIND render failed:", e); }
  }
  // what changed since the last poll that someone else did — divers in, mission edits, loadouts landing
  function announce(prev, next) {
    const me = meRec(), had = new Set(prev.players.map(p => p.id));
    const fresh = next.players.filter(p => !had.has(p.id) && !(me && me.id === p.id)).map(p => p.callsign);
    const msgs = [];
    if (fresh.length) msgs.push(t("toast.diver_in", { list: fresh.join(", ") }));
    if (JSON.stringify(prev.mission) !== JSON.stringify(next.mission) && prev.mission)
      msgs.push(next.directive ? t("toast.mission_changed") : t("toast.mission_changed.plain"));
    else if (!prev.directive && next.directive) msgs.push(t("toast.loadouts_ready"));
    else if ((prev.reroll || 0) !== (next.reroll || 0)) msgs.push(t("toast.rerolled"));
    if (next.players.length && next.players.every(p => p.go) && !(prev.players.length && prev.players.every(p => p.go))) msgs.push(t("go.all.toast"));
    if (msgs.length) toast(msgs.join(" · "));
  }
  async function refresh() { STATE = await api("/api/lobby/" + LID); lastSig = JSON.stringify(STATE); renderLive(); }

  // ======================================================================= lobby
  // Full render builds the skeleton + the forms ONCE (join, mission editor); the poll only
  // refreshes the live regions, so it never clobbers a form you're filling in.
  let liveRoot = null, R = {};
  const isCreator = () => !!store.creator(LID);
  const meRec = () => store.me(LID);
  const myPlayer = () => { const m = meRec(); return m && STATE.players.find(p => p.id === m.id); };
  const meta = id => (META.missions || []).find(x => x.id === id);

  function sect(n, key) {
    const s = el("div", { class: "sect", id: "s" + n }, [
      el("div", { class: "num", "aria-hidden": "true" }, ["0" + n]),
      el("div", {}, [el("div", { class: "tt" }, [t("phase." + n)]), el("div", { class: "ss" }, [t("phase." + n + ".s")])]),
      el("div", { class: "bar" }),
    ]);
    return s;
  }

  // Tabbed views instead of one long scroll. The tab bar follows the squad's progress
  // (assemble -> mission -> briefing -> debrief) until the viewer picks a tab; after that
  // a dot marks tabs that changed. The choice is remembered per war table.
  let curTab = null, tabPinned = false, lastTarget = null, curSub = "loadouts";
  let kitView = (() => { try { return localStorage.getItem("wm_kitview") || "screen"; } catch (e) { return "screen"; } })();
  const tabDots = {};
  const TAB_KEY = () => "wm_tab_" + LID;
  try { const v = parseInt(localStorage.getItem(TAB_KEY()), 10); if (v >= 1 && v <= 5) { curTab = v; tabPinned = true; } } catch (e) {}

  function render() {
    app.innerHTML = ""; app.className = "stack boot";
    R = {};
    if (META.vision && META.vision.mock) app.appendChild(el("div", { class: "alert" }, [el("b", {}, [t("alert.mock.t")]), t("alert.mock")]));
    R.cmd = el("div"); app.appendChild(R.cmd);
    R.tabbar = el("nav", { class: "tabbar", role: "tablist", "aria-label": t("tabs.label") }); app.appendChild(R.tabbar);
    R.views = {};
    for (let i = 1; i <= 5; i++) { R.views[i] = el("div", { class: "view stack", role: "tabpanel", id: "v" + i }); app.appendChild(R.views[i]); }

    // 01 ASSEMBLE — join (static form), manifest + my setup (live)
    R.s1 = sect(1); R.views[1].appendChild(R.s1);
    if (!myPlayer() && STATE.status !== "folded") R.views[1].appendChild(joinPanel());
    R.live1 = el("div", { class: "stack" }); R.views[1].appendChild(R.live1);
    // 02 MISSION — readout (live) + editor (static, creator)
    R.s2 = sect(2); R.views[2].appendChild(R.s2); R.views[2].appendChild(missionPanel());
    // 03 BRIEFING (with sub-tabs), 04 DEBRIEF — live
    R.s3 = sect(3); R.views[3].appendChild(R.s3);
    R.live3 = el("div", { class: "stack" }); R.views[3].appendChild(R.live3);
    R.s4 = sect(4); R.views[4].appendChild(R.s4);
    R.live4 = el("div", { class: "stack" }); R.views[4].appendChild(R.live4);
    // FIELD MANUAL — its own tab
    R.views[5].appendChild(el("div", { class: "sect", id: "s5" }, [
      el("div", { class: "num", "aria-hidden": "true" }, ["FM"]),
      el("div", {}, [el("div", { class: "tt" }, [t("gl.title")]), el("div", { class: "ss" }, [t("gl.teaser")])]),
      el("div", { class: "bar" })]));
    R.views[5].appendChild(manualPanel());
    liveRoot = app;
    renderLive();
  }

  function setTab(i, pin) {
    if (pin) { tabPinned = true; try { localStorage.setItem(TAB_KEY(), String(i)); } catch (e) {} }
    const changed = curTab !== i;
    curTab = i; delete tabDots[i];
    for (let k = 1; k <= 5; k++) R.views[k].hidden = k !== i;
    if (R.cta) R.cta.hidden = i === 4;
    paintTabs();
    if (changed && pin) {
      R.views[i].classList.remove("scanin"); void R.views[i].offsetWidth; R.views[i].classList.add("scanin");
      const top = R.tabbar.getBoundingClientRect().top + window.scrollY - 6;
      if (window.scrollY > top) window.scrollTo(0, top);
    }
  }

  function paintTabs() {
    const ph = phases();
    R.tabbar.innerHTML = "";
    [1, 2, 3, 4, 5].forEach(i => {
      const done = i <= 4 && ph.done[i - 1], active = i <= 4 && ph.active === i - 1;
      const b = el("button", { type: "button", role: "tab", "aria-selected": String(curTab === i),
        class: "tab" + (done ? " done" : "") + (active ? " live" : "") + (i === 5 ? " manual" : "") + (tabDots[i] ? " dot" : "") }, [
        el("span", { class: "led", "aria-hidden": "true" }),
        el("span", { class: "tn" }, [i === 5 ? "FM" : "0" + i]),
        el("b", {}, [i === 5 ? t("gl.short") : t("phase." + i)]),
      ]);
      b.onclick = () => (curTab === 1 && i !== 1 ? guardGear(() => setTab(i, true)) : setTab(i, true));
      R.tabbar.appendChild(b);
    });
  }

  function phases() {
    const r = STATE.readiness || {}, d = !!STATE.directive;
    const done = [
      !!(r.briefed || (r.joined > 0 && r.joined >= r.expected && r.read >= r.joined && r.gear >= r.joined)),
      !!r.mission_set,
      !!(d && r.final),
      !!(d && STATE.players.length && STATE.players.every(p => p.aar)),
    ];
    let active = done.indexOf(false);
    // fresh loadouts land on the Briefing; the Debrief takes over once someone has played
    if (active === 3 && !STATE.players.some(p => p.aar || p.result)) active = 2;
    return { done: done, active: active };
  }

  const linkTried = {};
  function maybeLinkLocker() {
    const me = meRec(), p = me && STATE && myPlayer();
    if (!p || p.locker || linkTried[p.id]) return;
    linkTried[p.id] = true;
    ensureLocker(p.id, me.token).then(() => tick()).catch(() => {});
  }
  function renderLive() {
    maybeLinkLocker();
    try { if (LID) localStorage.setItem("wm_last_lobby", JSON.stringify({ id: LID, name: STATE.name || "" })); } catch (e) {}
    const navT = document.querySelector(".appnav .an-table small"); if (navT && STATE && navT.textContent !== (STATE.name || "")) navT.textContent = STATE.name || "";
    if (!liveRoot) return render();
    const y = window.scrollY;
    const ph = phases();
    [R.s1, R.s2, R.s3, R.s4].forEach((s, i) => { s.classList.toggle("done", ph.done[i]); s.classList.toggle("active", ph.active === i); });
    R.cmd.innerHTML = ""; R.cmd.appendChild(commandPanel(ph));
    R.live1.innerHTML = ""; R.live1.appendChild(manifestPanel()); const me = myPlayer(); if (me) R.live1.appendChild(setupPanel(me));
    updateMissionReadout();
    R.live3.innerHTML = ""; briefingView().forEach(n => R.live3.appendChild(n));
    R.live4.innerHTML = ""; R.live4.appendChild(debriefPanel());
    // which tab: follow the squad's phase until the viewer picks one; then flag what changed
    // not joined yet: Assemble, where the join form is (a late joiner must not land on Debrief)
    const target = !myPlayer() ? 1 : ph.active < 0 ? 4 : ph.active + 1;
    if (curTab === null) curTab = target;
    if (!tabPinned && !gearDirty() && curTab !== target && lastTarget !== null) { setTab(target, false); toast(t("tabs.moved", { tab: t("phase." + target) })); }
    else { if (tabPinned && lastTarget !== null && target !== lastTarget && target !== curTab) tabDots[target] = true; setTab(curTab, false); }
    lastTarget = target;
    window.scrollTo(0, y);
  }

  // Briefing sub-tabs: Loadouts / Squad review / Plan — the long briefing in focused pieces
  function briefingView() {
    const nodes = briefing();
    if (!STATE.directive || isBuilding()) return nodes;
    const subs = [["loadouts", t("sub.loadouts")], ["review", t("sub.review")], ["plan", t("sub.plan")]];
    const bar = el("div", { class: "seg subtabs", role: "tablist" });
    const show = () => {
      bar.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.sub === curSub)));
      nodes.forEach(n => { n.hidden = !!n.dataset.sub && n.dataset.sub !== curSub; });
    };
    subs.forEach(([k, label]) => {
      if (!nodes.some(n => n.dataset.sub === k)) return;
      const b = el("button", { type: "button", "data-sub": k }, [label]);
      b.onclick = () => { curSub = k; show(); };
      bar.appendChild(b);
    });
    if (!nodes.some(n => n.dataset.sub === curSub)) curSub = "loadouts";
    show();
    return [bar].concat(nodes);
  }

  // Feedback: name + kind + message, saved with a timestamp and where in the app it came
  // from. Synced daily into public GitHub issues, so the form says it's public.
  function feedbackBtn(cls) {
    const b = el("button", { type: "button", class: "btn sm " + (cls || "") }, ["✎ " + t("fb.button")]);
    b.onclick = openFeedback;
    return b;
  }
  function openFeedback() {
    const me = LID && STATE ? myPlayer() : null;
    let saved = ""; try { saved = localStorage.getItem("wm_fb_name") || ""; } catch (e) {}
    const name = el("input", { type: "text", maxlength: "40", value: (me && me.callsign) || saved, placeholder: t("fb.name.ph"), autocomplete: "off" });
    let kind = "idea";
    const kinds = el("div", { class: "seg", role: "group" });
    ["bug", "idea", "other"].forEach(k => {
      const b = el("button", { type: "button", "aria-pressed": String(k === kind) }, [t("fb.kind." + k)]);
      b.onclick = () => { kind = k; kinds.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b))); };
      kinds.appendChild(b);
    });
    const text = el("textarea", { rows: "5", maxlength: "2000", placeholder: t("fb.text.ph") });
    // up to 3 screenshots (public with the note): shown as thumbnails, tap one to drop it
    let shots = [];
    const thumbs = el("div", { class: "fbthumbs" });
    const pickBtn = fileBtn("sm", "🖼 " + t("fb.shots"), true);
    const paintShots = () => { thumbs.innerHTML = "";
      shots.forEach((f, i) => { const u = URL.createObjectURL(f);
        const th = el("button", { type: "button", class: "fbthumb", "aria-label": t("fb.shot.remove") }, [el("img", { src: u, alt: "" }), el("span", {}, ["×"])]);
        th.onclick = () => { shots.splice(i, 1); paintShots(); }; thumbs.appendChild(th); });
      pickBtn.style.display = shots.length >= 3 ? "none" : ""; };
    pickBtn.querySelector("input").onchange = ev => { shots = shots.concat(Array.from(ev.target.files || []).filter(f => /^image\//.test(f.type))).slice(0, 3); ev.target.value = ""; paintShots(); };
    const send = el("button", { type: "button", class: "btn primary" }, ["➤ " + t("fb.send")]);
    const cancel = el("button", { type: "button", class: "btn" }, [t("fb.cancel")]);
    const dlg = el("dialog", { class: "modal fbmodal", "aria-label": t("fb.title") });
    send.onclick = async () => {
      if (text.value.trim().length < 3) { text.focus(); return; }
      send.disabled = true;
      try {
        try { localStorage.setItem("wm_fb_name", name.value.trim()); } catch (e) {}
        const r = await jpost("/api/feedback", { name: name.value.trim(), kind: kind, text: text.value.trim(), lobby: LID || "",
          page: LID ? "tab" + (curTab || "") : "home", lang: LANG });
        if (shots.length && r && r.id) {
          const fd = new FormData(); shots.forEach(f => fd.append("images", f));
          try { await fdpost("/api/feedback/" + r.id + "/images", fd); } catch (e) { toast(t("fb.shots.fail")); }
        }
        dlg.close(); toast(t("fb.thanks"));
      } catch (e) { toast(e.message); send.disabled = false; }
    };
    cancel.onclick = () => dlg.close();
    dlg.append(
      el("div", { class: "mhead" }, [el("b", {}, [t("fb.title")])]),
      el("div", { class: "mbody" }, [
        el("span", { class: "label" }, [t("fb.name")]), name,
        el("span", { class: "label" }, [t("fb.kind")]), kinds,
        el("span", { class: "label" }, [t("fb.text")]), text,
        el("div", { class: "fbshots" }, [thumbs, pickBtn]),
        el("div", { class: "hint", style: "margin:0" }, [t("fb.public")]),
        el("div", { class: "hint", style: "margin:0" }, [t("fb.shots.public")]),
      ]),
      el("div", { class: "mfoot" }, [el("div", { class: "btnrow", style: "margin:0" }, [send, cancel])]));
    dlg.addEventListener("close", () => dlg.remove());
    document.body.appendChild(dlg);
    dlg.showModal ? dlg.showModal() : dlg.setAttribute("open", "");
    (name.value ? text : name).focus();
  }

  function homeLink() {
    const a = el("a", { class: "btn sm", href: "/" }, [t("cmd.home")]);
    a.onclick = e => { if (!gearDirty()) return; e.preventDefault(); guardGear(() => { location.href = "/"; }); };
    return a;
  }

  // ----------------------------------------------------------------- command header
  function commandPanel(ph) {
    const link = location.origin + "/?l=" + LID;
    const inv = el("button", { class: "btn primary", type: "button" }, ["⧉ " + t("cmd.invite")]);
    inv.onclick = () => copy(link, t("dc.copied"));
    const role = isCreator() ? tag("amber", t("common.creator")) : myPlayer() ? tag("cyan", t("common.diver")) : null;
    const status = ph.active < 0 ? t("phase.4") + " ✓" : t("phase." + (ph.active + 1));
    // everything that isn't tonight's flow lives in one menu: manual, feedback, the other tables, fold, war room
    const st = STATE.status || "open", r = STATE.room, items = [];
    items.push(["▤ " + t("gl.short"), "", () => guardGear(() => setTab(5, true))]);
    items.push(["✎ " + t("fb.button"), "", openFeedback]);
    items.push(["▦ " + t("cmd.home"), "", () => guardGear(() => { location.href = "/?tab=tables"; })]);
    if (isCreator()) {
      items.push([r ? "⇄ " + t("room.move") : "⚓ " + t("room.attach"), "", () => roomPickDialog(r ? r.id : "")]);
      if (r && STATE.mission && STATE.mission.mission_id) items.push(["★ " + t("room.adopt"), "", async () => {
        try { await rpost("/api/room/" + r.id + "/mission", { mission: STATE.mission }); toast(t("room.adopted", { room: r.name })); } catch (e) { toast(e.message); } }]);
      items.push([st === "folded" ? t("tbl.unfold") : t("tbl.fold"), st === "folded" ? "" : "red", () => toggleFold(st)]);
    }
    const bl = backLink();
    const met = STATE.created_at ? (() => { const end = STATE.ended_at;   // folded or done: the clock stops there
      const n = el("span", { class: "met" + (end ? " stopped" : ""), title: end ? t(STATE.status === "folded" ? "cmd.met.folded" : "cmd.met.done") : t("cmd.met") },
        [end ? "MET ■ " : "MET T+", nixie(metText(STATE.created_at, end))]);
      clearInterval(metTimer);
      if (!end) metTimer = setInterval(() => { if (!n.isConnected) return clearInterval(metTimer); n.lastChild.replaceWith(nixie(metText(STATE.created_at))); }, 1000);
      return n; })() : null;
    return panel(t("cmd.pid"), t("cmd.title"), { status: status, statusKind: ph.active < 0 ? "ok" : "warn" }, [
      el("div", { class: "cmd" }, [
        el("div", { class: "cmdhd" }, [el("div", { class: "big" }, [STATE.name || "Squad"]), el("div", { class: "cmdtags" }, [statusTag(st), role, r ? el("a", { class: "roomchip", href: "/?room=" + r.id + fromHere() }, ["⚓ ", el("b", {}, [r.name])]) : null])]),
        el("div", { class: "uplink" }, [
          el("span", {}, [t("cmd.code") + " ", (() => { const b = el("button", { type: "button", class: "codebtn", title: t("common.copy") }, [LID]);
            b.onclick = () => copy(LID, t("cmd.code.copied")); return b; })()]),
          el("span", {}, [STATE.players.length + "/" + ((STATE.readiness || {}).expected || STATE.players.length) + " " + t("cmd.divers")]), met]),
        el("div", { class: "cmdacts" }, [bl, inv, kebab(items)]),
      ]),
      st === "folded" ? el("div", { class: "hint", style: "margin:8px 0 0" }, [t("tbl.folded.hint")]) : st === "done" ? el("div", { class: "hint", style: "margin:8px 0 0" }, [t("tbl.done.hint")]) : null,
      opStrip(), debriefCta(), st === "open" ? goStrip() : null,   // Go / No-Go is for before the drop
      // the Major Order lives on Home; here only one this mission works toward, short (tap for the tasks)
      ...((WAR && WAR.orders) || []).filter(moForTable).slice(0, 1).map(moCard),
    ]);
  }
  async function toggleFold(st) {
    if (st !== "folded" && !confirm(t("tbl.fold.q"))) return;
    try { STATE = await jpost("/api/lobby/" + LID + "/fold", { fold: st !== "folded" }, store.creator(LID)); lastSig = JSON.stringify(STATE); render(); toast(t(st === "folded" ? "tbl.unfolded" : "tbl.folded.toast")); }
    catch (e) { toast(e.message); }
  }
  function moForTable(o) {
    const m = STATE.mission || {}; if (!m.faction && !m.planet_name) return false;
    const pl = ((WAR && WAR.planets) || []).find(p => m.planet_name && p.name === m.planet_name);
    return (o.tasks || []).some(tk => (tk.kind === "kill" && tk.faction === m.faction) || (pl && tk.planet_index === pl.index));
  }

  const statusTag = st => tag(st === "done" ? "green" : st === "folded" ? "" : st === "debriefing" || st === "between" ? "amber" : "cyan", t("tbl." + (st || "open")));
  // the operation: mission n of m on this planet; between missions the creator calls the next one (fresh kits
  // for it) or ends the operation here, and the whole-operation oaths are judged
  function opStrip() {
    const op = STATE.op; if (!op || (op.legacy && STATE.status !== "between")) return null;
    const dots = el("span", { class: "opdots", "aria-hidden": "true" }, Array.from({ length: op.of }, (_, i) =>
      el("i", { class: i + 1 < op.drop || ((op.done || STATE.status === "between") && i + 1 === op.drop) ? "d" : i + 1 === op.drop ? "c" : "" })));
    const kids = [el("span", { class: "label", style: "margin:0" }, [t("op.label")]), dots,
      el("b", {}, [op.done ? t("op.done", { n: op.drop }) : t("op.of", { n: op.drop, m: op.of })])];
    if (isCreator() && !op.done && STATE.status !== "folded") {
      const nx = el("button", { class: "btn sm" + (STATE.status === "between" ? " primary" : ""), type: "button" }, ["▶ " + t("op.next")]);
      nx.onclick = () => nextMissionDialog();
      const end = el("button", { class: "btn sm", type: "button" }, ["■ " + t("op.end")]);
      end.onclick = async () => { if (!confirm(t("op.end.q"))) return; end.disabled = true;
        try { STATE = await jpost("/api/lobby/" + LID + "/endop", {}, store.creator(LID)); lastSig = JSON.stringify(STATE); render(); toast(t("op.ended")); }
        catch (e) { toast(e.message); end.disabled = false; } };
      if (STATE.status === "between" || STATE.status === "debriefing") kids.push(nx);
      if (STATE.status === "between") kids.push(end);
    }
    const hint = STATE.status === "between" && !op.done ? el("div", { class: "hint", style: "margin:4px 0 0" }, [t(isCreator() ? "op.between.c" : "op.between")]) : null;
    return el("div", { class: "opstrip" }, [el("div", { class: "oprow" }, kids), hint]);
  }
  function nextMissionDialog() {
    const m = STATE.mission || {}, played = new Set(((STATE.op || {}).drops || []).map(d => d.mission && d.mission.name).concat([(META.missions || []).find(x => x.id === m.mission_id)].filter(Boolean).map(x => x.name)));
    const dv = m.difficulty || 7;
    const list = (META.missions || []).filter(x => (!x.factions || !x.factions.length || x.factions.indexOf(m.faction) >= 0) && (x.dmin == null || (dv >= x.dmin && dv <= x.dmax)));
    const dlg = el("dialog", { class: "modal", "aria-label": t("op.next") });
    const x = el("button", { type: "button", class: "btn sm", "aria-label": t("gf.done") }, ["×"]); x.onclick = () => dlg.close();
    const sel = el("select", {}, list.map(z => el("option", { value: z.id }, [z.name + (played.has(z.name) ? " ✓" : "")])));
    // the default is the server's pick: WARMIND has been building its kits since the last debrief
    const ahead = (STATE.op || {}).next, fresh = list.find(z => !played.has(z.name));
    if (ahead && list.some(z => z.id === ahead.mission_id)) sel.value = ahead.mission_id; else if (fresh) sel.value = fresh.id;
    const n = ((STATE.op || {}).drop || 1) + 1;
    const send = async (mid, btn) => { dlg.querySelectorAll("button").forEach(b => b.disabled = true);
      try { const req = jpost("/api/lobby/" + LID + "/next", { mission: { mission_id: mid } }, store.creator(LID));
        dlg.close(); STATE = STATE.directive ? await regenScreen(req, 1500) : await req; lastSig = JSON.stringify(STATE); render(); toast(t("op.next.done")); }
      catch (e) { toast(e.message); dlg.querySelectorAll("button").forEach(b => b.disabled = false); } };
    const go = el("button", { type: "button", class: "btn primary" }, ["▶ " + t("op.next.go", { n: n })]);
    go.onclick = () => send(sel.value, go);
    const aheadHint = el("div", { class: "hint", style: "margin:4px 0 0" });
    const paintAhead = () => { aheadHint.textContent = ahead && sel.value === ahead.mission_id ? "⚡ " + t("op.next.ahead") : ""; };
    sel.addEventListener("change", paintAhead); paintAhead();
    // one tap: the same mission type again, or a random one of this front and difficulty (not played yet, if any)
    const same = el("button", { type: "button", class: "btn sm" }, ["↻ " + t("op.next.same", { m: ((META.missions || []).find(z => z.id === m.mission_id) || {}).name || "—" })]);
    same.disabled = !m.mission_id; same.onclick = () => send(m.mission_id, same);
    const rnd = el("button", { type: "button", class: "btn sm" }, ["⚄ " + t("op.next.random")]);
    rnd.onclick = () => { const pool = list.filter(z => !played.has(z.name)); const p = (pool.length ? pool : list)[Math.floor(Math.random() * (pool.length || list.length))];
      if (p) send(p.id, rnd); };
    dlg.append(el("div", { class: "mhead" }, [el("b", {}, [t("op.next")]), x]), el("div", { class: "mbody" }, [
      el("div", { class: "hint", style: "margin:0 0 10px" }, [t("op.next.hint", { planet: m.planet_name || t("op.planet") })]),
      el("div", { class: "btnrow", style: "margin:0 0 10px" }, [same, rnd]),
      el("div", { class: "field" }, [el("span", { class: "label" }, [t("slog.mission")]), searchable(sel, { title: t("slog.mission") }), aheadHint]),
      el("div", { class: "btnrow" }, [go])]));
    dlg.addEventListener("close", () => dlg.remove());
    document.body.appendChild(dlg); dlg.showModal ? dlg.showModal() : dlg.setAttribute("open", "");
  }
  // earlier missions of the operation, and how each diver stands on the whole-operation oaths
  function opPanel() {
    const op = STATE.op; if (!op || op.legacy) return null;
    const kids = [];
    if ((op.op_oaths || []).length) {
      kids.push(el("div", { class: "sub-h first" }, [t("op.oaths")]), el("div", { class: "hint" }, [t(op.done ? "op.oaths.final" : "op.oaths.live")]));
      (op.standing || []).forEach(sd => {
        const tot = sd.totals || {};
        kids.push(el("div", { class: "opstand" }, [el("b", {}, [sd.callsign]),
          el("small", {}, [" · " + t("op.missions", { n: sd.missions }) + (tot.deaths != null ? " · " + t("lk.r.deaths", { n: nf(tot.deaths) }) : "") + (tot.kills != null ? " · " + t("lk.r.kills", { n: nf(tot.kills) }) : "")]),
          el("div", { class: "chips" }, (sd.verdicts.length ? sd.verdicts : op.op_oaths.map(k => ({ oath: k, passed: undefined }))).map(v =>
            tag(v.passed ? "green" : v.passed === false ? "red" : "", (v.passed ? (op.done ? "✓ " : "● ") : v.passed === false ? "✗ " : "? ") + t("oath." + v.oath + ".name"))))]));
      });
    }
    if ((op.drops || []).length) {
      kids.push(el("div", { class: "sub-h" + (kids.length ? "" : " first") }, [t("op.earlier")]));
      op.drops.forEach(d => kids.push(el("details", { class: "fold opdrop" }, [el("summary", {}, [el("span", { class: "rsum" }, [
        el("b", {}, [t("op.mission.n", { n: d.n }) + " · " + ((d.mission && d.mission.name) || "—")]), " · " + d.divers.length + "/" + STATE.players.length])]),
        el("div", { class: "body" }, d.divers.map(dv => el("div", { class: "opdiver" }, [el("b", {}, [dv.callsign]),
          " " + [dv.kills != null ? t("lk.r.kills", { n: nf(dv.kills) }) : null, dv.deaths != null ? t("lk.r.deaths", { n: nf(dv.deaths) }) : null].filter(Boolean).join(" · ") + " ",
          ...(dv.oaths || []).map(o => tag(o.passed ? "green" : o.passed === false ? "red" : "", (o.passed ? "✓ " : o.passed === false ? "✗ " : "? ") + (o.name || o.oath) + (o.medal ? " · 🎖" : "")))])))])));
    }
    return kids.length ? el("div", { class: "oppanel" }, kids) : null;
  }
  async function roomPickDialog(cur) {
    const rs = await loadRooms();
    const dlg = el("dialog", { class: "modal", "aria-label": t("room.pick") });
    const x = el("button", { type: "button", class: "btn sm", "aria-label": t("gf.done") }, ["×"]); x.onclick = () => dlg.close();
    const list = el("div", { class: "stack", style: "gap:8px" });
    const pick = async rid => { try { STATE = await jpost("/api/lobby/" + LID + "/room", { room_id: rid }, store.creator(LID)); if (rid) { store.addRoom(rid); store.setLastRoom(rid); }
      lastSig = JSON.stringify(STATE); dlg.close(); renderLive(); toast(rid ? t("room.attached") : t("room.detached")); } catch (e) { toast(e.message); } };
    rs.forEach(r => { const b = el("button", { type: "button", class: "btn" + (r.id === cur ? " primary" : ""), style: "justify-content:flex-start;text-align:left" }, ["⚓ " + r.name + " · " + r.ship]); b.onclick = () => pick(r.id); list.appendChild(b); });
    if (!rs.length) list.appendChild(el("div", { class: "hint" }, [t("room.noneyet")]));
    if (cur) { const d = el("button", { type: "button", class: "btn sm red" }, [t("room.detach")]); d.onclick = () => pick(""); list.appendChild(d); }
    list.appendChild(el("a", { class: "btn sm", href: "/?tab=rooms" }, ["＋ " + t("room.new")]));
    dlg.append(el("div", { class: "mhead" }, [el("b", {}, [t("room.pick")]), x]), el("div", { class: "mbody" }, [list]));
    dlg.addEventListener("close", () => dlg.remove());
    dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
    document.body.appendChild(dlg); dlg.showModal ? dlg.showModal() : dlg.setAttribute("open", "");
  }
  // Go / No-Go before the drop: every diver calls it, the board lights up
  function goStrip() {
    if (!STATE.players.length) return null;
    const me = myPlayer(), meR = meRec();
    const n = STATE.players.filter(p => p.go).length, all = n === STATE.players.length;
    const lights = el("span", { class: "golights", "aria-label": n + "/" + STATE.players.length }, STATE.players.map(p =>
      el("span", { class: "gol" + (p.go ? " on" : ""), title: p.callsign + ": " + (p.go ? "GO" : "NO-GO") }, [p.callsign.slice(0, 2).toUpperCase()])));
    const kids = [el("span", { class: "label", style: "margin:0" }, [t("go.title")]), lights, el("b", { class: all ? "allgo" : "" }, [all ? t("go.all") : n + "/" + STATE.players.length + " GO"])];
    if (me && meR) {
      const b = el("button", { class: "btn sm" + (me.go ? "" : " primary"), type: "button" }, [me.go ? t("go.hold") : "▲ " + t("go.go")]);
      b.onclick = async () => { b.disabled = true; try { STATE = await jpost("/api/lobby/" + LID + "/player/" + me.id + "/go", { go: !me.go }, meR.token); lastSig = JSON.stringify(STATE); renderLive();
        if (STATE.players.every(p => p.go)) toast(t("go.all.toast")); } catch (e) { toast(e.message); b.disabled = false; } };
      kids.push(b);
    }
    return el("div", { class: "gostrip" + (all ? " all" : "") }, kids);
  }

  // ----------------------------------------------------------------- 01: join
  function joinPanel() {
    const nP = STATE ? STATE.players.length : 0, exp = STATE ? ((STATE.readiness || {}).expected || 4) : 4;
    if (nP >= 4) return panel(t("join.pid"), t("join.title"), { tone: "red", status: "4/4", statusKind: "warn" }, [
      el("div", { class: "hint", style: "margin:0" }, [t("join.full")]), el("a", { class: "btn sm", href: "/" }, ["⌂ " + t("lk.homepage")])]);
    const name = el("input", { type: "text", id: "cs", placeholder: t("join.cs.ph"), maxlength: "32", autocomplete: "off" });
    const status = el("div", { class: "upstatus", role: "status", "aria-live": "polite" });
    // a device with a locker joins with it: gear + latest stats come along, no screenshot needed
    const L = store.locker();
    const upload = fileBtn(L ? "" : "primary", t(L ? "join.upload.new" : "join.upload"), true);
    const skip = el("button", { class: "btn" + (L ? " primary" : ""), type: "button" }, [t(L ? "join.locker" : "join.skip")]);
    const lockerHint = L ? el("div", { class: "hint" }, [t("join.locker.hint")]) : null;
    if (L) lget("/api/locker/" + L.id).then(lk => { if (lk && lk.callsign && !name.value) name.value = lk.callsign; }).catch(() => {});
    const controls = [upload, skip, name];
    // returning diver on a new device: pick your callsign from the roster (your last read and gear come back)
    let picker = null;
    if (!L) {
      const sel = el("select", { id: "cs-pick", "aria-label": t("join.pick") }, [el("option", { value: "" }, [t("join.pick.ph")])]);
      picker = el("div", { class: "field", hidden: true }, [el("label", { class: "label", for: "cs-pick" }, [t("join.pick")]), sel, el("div", { class: "hint", style: "margin:4px 0 0" }, [t("join.pick.hint")])]);
      api("/api/roster").then(r => { const names = [...new Set((r.divers || []).map(d => d.callsign).filter(Boolean))].sort((a, b) => a.localeCompare(b));
        if (!names.length) return; names.forEach(n => sel.appendChild(el("option", { value: n }, [n]))); picker.hidden = false; }).catch(() => {});
      sel.onchange = () => { if (!sel.value) return; name.value = sel.value; skip.textContent = t("join.as", { name: sel.value }); skip.classList.add("primary"); };
      name.addEventListener("input", () => { if (name.value !== sel.value) { sel.value = ""; skip.textContent = t("join.skip"); } });
    }
    upload.querySelector("input").onchange = ev => { if (ev.target.files && ev.target.files.length) doJoin(name.value, ev.target.files, status, controls); };
    skip.onclick = () => { if (!name.value.trim()) { name.focus(); toast(t("prof.need")); return; } doJoin(name.value, null, status, controls); };
    name.addEventListener("keydown", e => { if (e.key === "Enter") skip.click(); });
    return panel(t("join.pid"), t("join.title"), { tone: "amber", status: t("common.diver"), statusKind: "warn" }, [
      nP >= exp ? el("div", { class: "upstatus err", style: "margin:0 0 10px" }, [t("join.extra", { n: exp, m: nP + 1 })]) : null,
      picker,
      el("div", { class: "field" }, [el("label", { class: "label", for: "cs" }, [t("join.cs.label")]), name]),
      el("div", { class: "btnrow" }, L ? [skip, upload] : [upload, skip]),
      status,
      lockerHint,
      el("div", { class: "hint" }, [t("join.hint")]),
      L ? null : el("div", { class: "hint" }, [t("join.hint.return")]),
      STATE && STATE.players.length ? el("div", { class: "hint linked" }, [t("join.linked")]) : null,
    ]);
  }
  async function doJoin(callsign, files, status, controls) {
    if (busy) return;
    busy = true;
    const list = files ? Array.from(files) : [];
    lockControls(controls, true);
    const stop = list.length ? workTicker(status, lines("tick.read.", 10)) : (setStatus(status, "working", t("join.joining")), () => {});
    try {
      const fd = new FormData(); fd.append("callsign", (callsign || "").trim());
      list.forEach(f => fd.append("images", f));
      const L0 = store.locker(); if (L0) { fd.append("locker_id", L0.id); fd.append("locker_key", L0.key); }
      const r = await fdpost("/api/lobby/" + LID + "/join", fd);
      store.setMe(LID, { id: r.player_id, token: r.player_token });
      if (!L0) { try { await ensureLocker(r.player_id, r.player_token); } catch (e) {} }   // first war table: their locker starts here
      stop();
      STATE = await api("/api/lobby/" + LID); lastSig = JSON.stringify(STATE);
      render();
      if (r.gear_restored == null) {   // not remembered by callsign: fall back to this device's last gear
        let dev = null; try { dev = JSON.parse(localStorage.getItem("wm_gear")); } catch (e) {}
        if (dev && ("owned" in dev)) {
          try { await jpost("/api/lobby/" + LID + "/player/" + r.player_id + "/owned", dev, r.player_token); STATE = await api("/api/lobby/" + LID); lastSig = JSON.stringify(STATE); render(); r.gear_restored = "device"; } catch (e) {}
        }
      }
      if (r.gear_restored != null) setTimeout(() => toast(r.gear_restored === "device" ? t("toast.gear_device") : t("toast.gear_restored")), 2800);
      const st = styleLabel(r.play_style);
      toast(r.over_budget ? r.vision_error : r.vision_error ? t("toast.joined.err2") : r.restored ? t("toast.joined.restored", { style: st })
        : list.length ? (list.length > 1 ? t("toast.joined.reads", { style: st, n: list.length }) : t("toast.joined.read", { style: st })) : t("toast.joined.plain"));
    } catch (e) {
      stop(); lockControls(controls, false);
      setStatus(status, "err", t("join.failed", { msg: e.message }));
    } finally { stop(); busy = false; }
  }

  // ----------------------------------------------------------------- 01: manifest
  function manifestPanel() {
    const r = STATE.readiness || {}, me = meRec();
    const rows = el("div", { class: "manifest" });
    STATE.players.forEach(p => {
      const mine = me && me.id === p.id;
      const stats = !p.has_stats ? tag("amber dash", t("man.stats.none")) : p.style_source === "remembered" ? tag("cyan", t("man.stats.rem")) : tag("green", t("man.stats.read"));
      const gear = p.gear_confirmed ? tag("green", t("man.gear.set")) : tag("amber dash", t("man.gear.unset"));
      const medal = p.aar && p.aar.verdict && p.aar.verdict.medal ? tag("amber", "🎖 " + p.aar.verdict.medal.id) : null;
      const sub = [t("card.style", { style: styleLabel(p.play_style) }), p.assignment ? t("card.role", { role: p.assignment.role }) : null].filter(Boolean).join(" · ");
      const row = el("div", { class: "mrow" + (mine ? " me" : "") }, [
        el("div", { class: "stripe" }),
        el("div", { style: "min-width:0" }, [el("div", { class: "nm" }, [p.callsign]), el("div", { class: "sub" }, [sub])]),
        el("div", { class: "pips" }, [mine ? tag("amber", t("common.you")) : null, stats, gear, medal,
          isCreator() && !mine ? (() => {
            const rm = el("button", { class: "btn sm red rm", type: "button", title: t("man.remove"), "aria-label": t("man.remove") }, ["×"]);
            rm.onclick = async () => {
              if (busy || !confirm(t("man.remove.confirm", { callsign: p.callsign }))) return;
              busy = true;
              try { await api("/api/lobby/" + LID + "/player/" + p.id, { method: "DELETE", headers: { "x-token": store.creator(LID) } }); busy = false; await refresh(); }
              catch (e) { toast(e.message); } finally { busy = false; }
            };
            return rm;
          })() : null]),
      ]);
      row.style.setProperty("--acc", p.accent);
      rows.appendChild(row);
    });
    for (let i = STATE.players.length; i < (r.expected || 0); i++) {
      rows.appendChild(el("div", { class: "mrow empty" }, [el("div", { class: "stripe" }), el("div", { class: "nm" }, ["// " + t("man.awaiting")]), el("div")]));
    }
    const item = (ok, txt) => el("div", { class: "it" + (ok ? " ok" : "") }, [el("i", { "aria-hidden": "true" }, [ok ? "✓" : ""]), txt]);
    const rdy = el("div", { class: "rdy" }, [
      item(r.mission_set, t("rdy.mission")),
      item(r.joined >= r.expected && r.joined > 0, t("rdy.divers", { a: r.joined || 0, b: r.expected || 0 })),
      item(r.joined > 0 && r.read >= r.joined, t("rdy.reads", { a: r.read || 0, b: r.joined || 0 })),
      item(r.joined > 0 && r.gear >= r.joined, t("rdy.gear", { a: r.gear || 0, b: r.joined || 0 })),
    ]);
    const kids = [rows, rdy];
    if (STATE.squad_readout_keys && STATE.squad_readout_keys.length)
      kids.push(el("div", { class: "readout-q" }, [t("readout.prefix", { list: STATE.squad_readout_keys.map(k => t("ro." + k)).join("; ") })]));
    else if (STATE.squad_readout) kids.push(el("div", { class: "readout-q" }, [STATE.squad_readout]));
    if (r.final) kids.push(el("div", { class: "hint" }, [r.ready ? t("rdy.final.ready") : t("rdy.final.early")]));
    else {
      kids.push(el("div", { class: "hint" }, [t("rdy.hold")]));
      if (isCreator() && r.joined > 0 && r.mission_set) {
        const b = el("button", { class: "btn", type: "button" }, [t("rdy.generate")]);
        b.onclick = async () => {
          if (busy) return; busy = true; b.disabled = true;
          try { STATE = await jpost("/api/lobby/" + LID + "/brief", {}, store.creator(LID)); lastSig = JSON.stringify(STATE); renderLive(); toast(t("rdy.generated")); }
          catch (e) { toast(e.message); b.disabled = false; } finally { busy = false; }
        };
        kids.push(el("div", { class: "btnrow" }, [b]), el("div", { class: "hint" }, [t("rdy.generate.hint")]));
      }
    }
    return panel(t("man.pid"), t("man.title"), { status: r.final ? t("rdy.briefed") : t("rdy.status.wait"), statusKind: r.final ? "ok" : "warn" }, kids);
  }

  // ----------------------------------------------------------------- 01: my setup
  let gearOpen = {};   // pid -> open state, kept across re-renders
  function setupPanel(p) {
    const status = el("div", { class: "upstatus", role: "status", "aria-live": "polite" });
    const reread = fileBtn("", t("me.upload_new"), true);
    const styleSel = el("select", { id: "my-style", "aria-label": t("me.style") }, (META.archetypes || []).map(k => el("option", { value: k }, [styleLabel(k)])));
    styleSel.value = p.play_style;
    styleSel.onchange = async () => {
      if (busy) return; busy = true;
      try { await jpost("/api/lobby/" + LID + "/player/" + p.id + "/style", { play_style: styleSel.value }, meRec().token); await refresh(); }
      catch (e) { toast(e.message); } finally { busy = false; }
    };
    reread.querySelector("input").onchange = async ev => {
      const list = Array.from(ev.target.files || []); if (!list.length || busy) return;
      busy = true; lockControls([reread, styleSel], true);
      const stop = workTicker(status, lines("tick.read.", 10));
      try {
        const fd = new FormData(); list.forEach(f => fd.append("images", f));
        const r = await fdpost("/api/lobby/" + LID + "/player/" + p.id + "/career", fd, meRec().token);
        stop();
        if (r.ok === false) setStatus(status, "warn", r.over_budget ? r.vision_error : t("me.reread.bad"));
        else { await refresh(); toast(t("toast.joined.read", { style: styleLabel(r.play_style) })); }
      } catch (e) { stop(); setStatus(status, "err", t("join.failed", { msg: e.message })); }
      finally { stop(); lockControls([reread, styleSel], false); busy = false; }
    };

    const gear = gearFold(p);
    const kids = [];
    if (gear && !p.gear_confirmed) kids.push(gear);             // gear-first until it's set
    kids.push(el("div", { class: "hint", style: "margin-top:0" }, [tp(p.style_note_i18n, p.style_note)]));
    if (p.has_stats) kids.push(el("details", { class: "fold" }, [el("summary", {}, [t("me.read.fold")]), el("div", { class: "body" }, [statBlock(p)])]));
    else kids.push(el("div", { class: "hint" }, [t("me.noread")]));
    kids.push(el("div", { class: "grid2", style: "margin-top:14px;align-items:end" }, [
      el("div", { class: "field" }, [el("label", { class: "label", for: "my-style" }, [t("me.style")]), styleSel]),
      el("div", { class: "field" }, [reread]),
    ]));
    if (p.locker && store.locker()) {   // the role you want (HARDPOINT, HAMMER…): kept on your Profile
      const rs = roleSelect(p.want_role, async v => {
        if (STATE.readiness && STATE.readiness.final && !confirm(t("me.role.rebuild"))) { rs.sel.value = p.want_role || "any"; return; }
        try { await lpost("/api/locker/" + store.locker().id + "/prefs", { role: v }); await refresh(); toast(v === "any" ? t("me.role.cleared") : t("me.role.saved", { role: roleName(v) })); }
        catch (e) { toast(e.message); } });
      kids.push(el("div", { class: "field", style: "margin-top:12px" }, [el("span", { class: "label" }, [t("me.role")]), rs.sel, rs.hint]));
    }
    kids.push(status);
    // rename after joining
    const nameIn = el("input", { id: "my-callsign", type: "text", maxlength: "24", value: p.callsign || "", autocomplete: "off" });
    const nameBtn = el("button", { class: "btn sm", type: "button" }, ["✎ " + t("me.rename")]);
    nameBtn.onclick = async () => {
      const v = nameIn.value.trim(); if (!v || v === p.callsign || busy) return;
      busy = true; nameBtn.disabled = true;
      try { await jpost("/api/lobby/" + LID + "/player/" + p.id + "/callsign", { callsign: v }, meRec().token); await refresh(); toast(t("toast.renamed")); }
      catch (e) { toast(e.message); } finally { busy = false; nameBtn.disabled = false; }
    };
    nameIn.onkeydown = e => { if (e.key === "Enter") nameBtn.click(); };
    const more = [el("div", { class: "grid2", style: "align-items:end" }, [
      el("div", { class: "field" }, [el("label", { class: "label", for: "my-callsign" }, [t("me.callsign")]), nameIn]),
      el("div", { class: "field" }, [nameBtn])])];
    const dev = el("button", { class: "btn sm ghost", type: "button" }, ["⇄ " + t("me.device")]);
    dev.onclick = () => copy(location.origin + "/?l=" + LID + "#me=" + p.id + "." + meRec().token, t("me.device.copied"));
    const leaveB = el("button", { class: "btn sm ghost red", type: "button" }, [t("tbl.leave")]);
    leaveB.onclick = async () => { if (!confirm(t("tbl.leave.q"))) return;
      try { await api("/api/lobby/" + LID + "/player/" + p.id, { method: "DELETE", headers: { "x-token": meRec().token } });
        try { localStorage.removeItem("wm_me_" + LID); } catch (e) {}
        toast(t("tbl.left")); setTimeout(() => { location.href = "/?tab=tables"; }, 500); } catch (e) { toast(e.message); } };
    more.push(el("div", { class: "btnrow" }, [dev, leaveB]));
    kids.push(el("details", { class: "fold", style: "margin-top:12px" }, [el("summary", {}, [t("me.more.seat")]), el("div", { class: "body" }, more)]));
    if (gear && p.gear_confirmed) {
      if (p.locker && store.locker()) kids.push(lockerLine());   // the checklist lives in the locker now
      else kids.push(gear);
    }
    const pn = panel(t("me.pid"), t("me.title"), { tone: "amber", status: p.callsign, statusKind: "warn" }, kids);
    return pn;
  }

  function statBlock(p) {
    const wrap = el("div");
    const sc = p.scorecard || [];
    if (sc.length) {
      wrap.appendChild(el("div", { class: "sub-h" }, [t("me.read.cool")]));
      wrap.appendChild(el("div", { class: "statgrid" }, sc.map(row => el("div", { class: "stat", title: row.hint || null }, [
        el("div", { class: "k" }, [has("sc." + row.key) ? t("sc." + row.key) : row.label]), el("div", { class: "v" }, [row.value])]))));
    }
    const s = p.stats || {}, conf = p.confidence || null;
    const ver = new Set((conf && conf.verified) || []), unc = new Set((conf && conf.uncertain) || []);
    const mark = f => unc.has(f) ? el("i", { class: "cm warn", title: t("me.conf.warn") }, ["⚠"]) : ver.has(f) ? el("i", { class: "cm ok", title: t("me.conf.ok") }, ["✓"]) : null;
    const raw = el("div", { class: "rawgrid" });
    const add = (k, f, v) => { if (v == null || v === "") return; raw.appendChild(el("span", { class: "k" }, [t(k)])); raw.appendChild(el("span", { class: "v" }, [v, mark(f)])); };
    add("raw.enemy_kills", "enemy_kills", nf(s.enemy_kills)); add("raw.deaths", "deaths", nf(s.deaths));
    add("raw.shots", "shots_hit", nf(s.shots_hit) + " / " + nf(s.shots_fired)); add("raw.missions", "missions_won", nf(s.missions_won) + " / " + nf(s.missions_played));
    add("raw.extractions", "extractions", nf(s.extractions)); add("raw.samples", "samples", nf(s.samples));
    add("raw.stratagems", "total_stratagems", nf(s.total_stratagems)); add("raw.friendly", "friendly_kills", nf(s.friendly_kills));
    const fold = el("details", { class: "fold" }, [el("summary", {}, [t("me.read.raw")]), el("div", { class: "body" }, [raw, unc.size ? el("div", { class: "hint" }, [t("me.read.unc")]) : null])]);
    wrap.appendChild(fold);
    return wrap;
  }

  // ---- unsaved gear: drafts survive live re-renders; leaving the Assemble tab or the page with
  // one asks first (save and continue / discard / keep editing)
  const gearDraft = {};   // pid -> { owned: Set, total }
  const gearDirty = () => { if (LOCKER_PAGE) return !!gearDraft.__locker; const me = meRec(); return !!(me && gearDraft[me.id]); };
  async function saveGearDraft(pid) {
    const d = gearDraft[pid]; if (!d) return true;
    const payload = d.owned.size >= d.total ? { owned: null, v: 2 } : { owned: Array.from(d.owned), v: 2 };
    if (busy) { toast(t("gf.wait")); return false; }
    busy = true;
    try {
      if (pid === "__locker") await lpost("/api/locker/" + store.locker().id + "/gear", payload);
      else await jpost("/api/lobby/" + LID + "/player/" + pid + "/owned", payload, meRec().token);
      try { localStorage.setItem("wm_gear", JSON.stringify(payload)); } catch (e) {}   // this device remembers too
      delete gearDraft[pid];
      busy = false; if (pid === "__locker") await loadLocker(); else await refresh(); toast(t("gear.saved"));
      return true;
    } catch (e) { toast(e.message); return false; } finally { busy = false; }
  }
  function guardGear(go) {
    if (!gearDirty()) return go();
    const me = LOCKER_PAGE ? { id: "__locker" } : meRec();
    const dlg = el("dialog", { class: "modal confirm", "aria-label": t("unsaved.title") });
    const save = el("button", { type: "button", class: "btn primary" }, ["✓ " + t("unsaved.save")]);
    const drop = el("button", { type: "button", class: "btn red" }, [t("unsaved.discard")]);
    const stay = el("button", { type: "button", class: "btn" }, [t("unsaved.stay")]);
    save.onclick = async () => { save.disabled = true; if (await saveGearDraft(me.id)) { dlg.close(); go(); } else save.disabled = false; };
    drop.onclick = () => { delete gearDraft[me.id]; dlg.close(); if (!LOCKER_PAGE) renderLive(); go(); };   // the locker re-renders the tab it goes to
    stay.onclick = () => dlg.close();
    dlg.append(
      el("div", { class: "mhead" }, [el("b", {}, [t("unsaved.title")])]),
      el("div", { class: "mbody" }, [el("p", { style: "margin:0" }, [t("unsaved.body")])]),
      el("div", { class: "mfoot" }, [el("div", { class: "btnrow", style: "margin:0" }, [save, drop, stay])]));
    dlg.addEventListener("close", () => dlg.remove());
    document.body.appendChild(dlg);
    dlg.showModal ? dlg.showModal() : dlg.setAttribute("open", "");
  }
  window.addEventListener("beforeunload", e => { if (gearDirty()) { e.preventDefault(); e.returnValue = ""; } });   // reload / close / external link

  // Gear checklist: the whole library (base game, warbonds, Superstore, events), laid out like the
  // in-game loadout menu — tabs per slot, stratagems under their permit colour with their icons,
  // weapons with their renders and handling stats. A Filter modal narrows it by source, owned
  // state or name; the list re-renders as the filter changes, and bulk actions act on what's shown.
  let gearTab = {};   // pid -> active tab, kept across re-renders
  const GF_KEY = "wm_gearfilter";
  let gearFilter = (() => { try { return JSON.parse(localStorage.getItem(GF_KEY)) || {}; } catch (e) { return {}; } })();
  const gfNorm = f => ({ sources: Array.isArray(f.sources) ? f.sources : [], show: f.show || "all", q: f.q || "" });
  function statLine(st) {
    if (!st) return "";
    const b = [];
    if (st.damage != null) b.push(t("st.dmg", { n: nf(st.damage) }));
    if (st.rpm != null) b.push(t("st.rpm", { n: nf(st.rpm) }));
    if (st.capacity != null) b.push(t("st.cap", { n: nf(st.capacity) }));
    if (st.recoil != null) b.push(t("st.recoil", { n: nf(st.recoil) }));
    return b.join(" · ");
  }
  function gearFold(p) {
    const tabs = META.armory || [], srcs = META.sources || [];
    if (!tabs.length) return null;
    const allItems = []; tabs.forEach(tb => tb.groups.forEach(g => g.items.forEach(i => allItems.push(i))));
    const allNames = allItems.map(i => i.name);
    const saved = new Set(p.owned == null ? allNames : p.owned);   // null = owns everything
    // edits build a draft (kept across live re-renders) until Save; leaving with one asks first
    const owned = gearDraft[p.id] ? gearDraft[p.id].owned : new Set(saved);
    const unset = !p.gear_confirmed;
    const d = el("details", { class: "fold" + (unset ? " attn" : "") });
    d.open = gearOpen[p.id] !== undefined ? gearOpen[p.id] : false;   // closed: the highlighted 'Step 1' header says it's waiting
    d.addEventListener("toggle", () => { gearOpen[p.id] = d.open; });
    d.appendChild(el("summary", {}, [unset ? t("gear2.step") : t("gear2.title")]));
    const body = el("div", { class: "body" }, [el("div", { class: "hint", style: "margin:0 0 8px" }, [t("gear2.hint")])]);
    d.appendChild(body);

    const changes = () => { let n = 0; owned.forEach(x => { if (!saved.has(x)) n++; }); saved.forEach(x => { if (!owned.has(x)) n++; }); return n; };
    function save() {   // any edit: record the draft and update the sticky footer
      if (changes()) gearDraft[p.id] = { owned: owned, total: allNames.length };
      else delete gearDraft[p.id];
      paintFoot();
    }

    // ---- filter
    let F = gfNorm(gearFilter[p.id] || {});
    const keep = () => { gearFilter[p.id] = F; try { localStorage.setItem(GF_KEY, JSON.stringify(gearFilter)); } catch (e) {} };
    const srcLabel = n => n === "Base game" ? t("src.base") : n === "Events & special unlocks" ? t("gear.special") : n;
    const match = i => (!F.sources.length || F.sources.indexOf(i.source) >= 0)
      && (F.show === "all" || (F.show === "owned") === owned.has(i.name))
      && (!F.q || i.name.toLowerCase().indexOf(F.q.toLowerCase()) >= 0);
    const fbtn = el("button", { type: "button", class: "btn sm filterbtn", "aria-haspopup": "dialog" });
    const fsum = el("div", { class: "fsum" });
    const clear = el("button", { type: "button", class: "btn sm" }, ["× " + t("gf.clear")]);
    clear.onclick = () => { F = gfNorm({}); keep(); paintAll(); };
    const active = () => F.sources.length + (F.show !== "all" ? 1 : 0) + (F.q ? 1 : 0);
    function paintFilterBar() {
      const n = active();
      fbtn.textContent = "⚲ " + t("gf.button") + (n ? " · " + n : "");
      fbtn.classList.toggle("on", n > 0);
      const bits = [];
      if (F.sources.length) bits.push(F.sources.length <= 2 ? F.sources.map(srcLabel).join(", ") : t("gf.nsources", { n: F.sources.length }));
      if (F.show !== "all") bits.push(t("gf.show." + F.show));
      if (F.q) bits.push("“" + F.q + "”");
      fsum.textContent = bits.length ? bits.join(" · ") + " — " + t("gf.matching", { n: allItems.filter(match).length }) : t("gf.everything", { n: allItems.length });
      clear.hidden = !n;
    }
    fbtn.onclick = () => openFilter();
    // type to find: always on top of the list, so ticking what you own is search, tap, search, tap
    const qq = el("input", { type: "search", class: "gearq", placeholder: t("gf.search.ph"), value: F.q, autocomplete: "off", "aria-label": t("gf.search.ph") });
    let qT = null;
    qq.oninput = () => { clearTimeout(qT); qT = setTimeout(() => { F.q = qq.value.trim(); keep(); paintAll(); }, 120); };
    clear.addEventListener("click", () => { qq.value = ""; });
    // quick start: tap each warbond you own (all of its gear at once), then search to fine-tune
    let wbRefresh = () => {};
    const wbs = srcs.filter(x => x.kind === "warbond");
    if (wbs.length) {
      const wbChips = el("div", { class: "chips wbpresets" });
      const ofSrc = name => allItems.filter(i => i.source === name).map(i => i.name);
      // a new diver "owns everything" until they say otherwise: the first tap here starts them from the base game
      const kindOf = {}; srcs.forEach(x => { kindOf[x.name] = x.kind; });
      const extras = allItems.filter(i => kindOf[i.source] && kindOf[i.source] !== "base").map(i => i.name);
      const pristine = () => extras.every(z => owned.has(z));
      wbs.forEach(x => {
        const names = ofSrc(x.name);
        const c = el("button", { type: "button", class: "chip", "data-src": x.name }, [srcLabel(x.name), el("small", {})]);
        c._paint = () => { const fresh = pristine(), n = fresh ? 0 : names.filter(z => owned.has(z)).length;
          c.setAttribute("aria-pressed", String(!fresh && n === names.length && n > 0)); c.querySelector("small").textContent = " " + n + "/" + names.length; };
        c.onclick = () => { if (pristine()) extras.forEach(z => owned.delete(z));
          const all = names.every(z => owned.has(z)); names.forEach(z => all ? owned.delete(z) : owned.add(z)); after(); paintAll(); };
        c._paint(); wbChips.appendChild(c);
      });
      const qs = el("details", { class: "fold wbquick" }, [el("summary", {}, ["⚡ " + t("gear.wb.quick")]),
        el("div", { class: "body" }, [el("div", { class: "hint", style: "margin:0 0 8px" }, [t("gear.wb.quick.hint")]), wbChips,
          (() => { const sk = el("button", { type: "button", class: "btn sm", style: "margin-top:10px" }, ["◇ " + t("gear.wb.skip")]);
            sk.onclick = () => allBtn.click(); return sk; })()])]);
      qs.open = unset;
      body.appendChild(qs);
      wbRefresh = () => wbChips.querySelectorAll(".chip").forEach(c => c._paint());
    }
    body.appendChild(qq);
    body.appendChild(el("div", { class: "filterbar" }, [fbtn, fsum, clear]));

    function openFilter() {
      const dlg = el("dialog", { class: "modal", "aria-label": t("gf.title") });
      const showSeg = el("div", { class: "seg", role: "group" });
      ["all", "owned", "missing"].forEach(k => {
        const b = el("button", { type: "button", "aria-pressed": String(F.show === k) }, [t("gf.show." + k)]);
        b.onclick = () => { F.show = k; showSeg.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b))); changed(); };
        showSeg.appendChild(b);
      });
      const q = el("input", { type: "search", placeholder: t("gf.search.ph"), value: F.q, autocomplete: "off" });
      q.oninput = () => { F.q = q.value.trim(); qq.value = F.q; changed(); };
      const chips = el("div", { class: "chips srcchips" });
      const kinds = [["base", t("gf.k.base")], ["warbond", t("gf.k.warbond")], ["superstore", "Superstore"], ["special", t("gear.special")]];
      const chipEls = [];
      kinds.forEach(([k, label]) => {
        const list = srcs.filter(x => x.kind === k);
        if (!list.length) return;
        if (k !== "superstore" && k !== "special") chips.appendChild(el("div", { class: "sublabel" }, [label]));
        list.forEach(x => {
          const ownedN = () => allItems.filter(i => i.source === x.name && owned.has(i.name)).length;
          const c = el("button", { type: "button", class: "chip", "aria-pressed": String(F.sources.indexOf(x.name) >= 0) },
            [srcLabel(x.name), el("small", {}, [" " + ownedN() + "/" + x.n])]);
          c.onclick = () => {
            const i = F.sources.indexOf(x.name); i >= 0 ? F.sources.splice(i, 1) : F.sources.push(x.name);
            c.setAttribute("aria-pressed", String(i < 0)); changed();
          };
          c._paint = () => { c.querySelector("small").textContent = " " + ownedN() + "/" + x.n; };
          chipEls.push(c); chips.appendChild(c);
        });
      });
      const allSrc = el("button", { type: "button", class: "btn sm" }, [t("gf.allsources")]);
      allSrc.onclick = () => { F.sources = []; chipEls.forEach(c => c.setAttribute("aria-pressed", "false")); changed(); };
      const count = el("div", { class: "gfcount", role: "status", "aria-live": "polite" });
      const own = el("button", { type: "button", class: "btn sm" }, ["✓ " + t("gf.markown")]);
      const lose = el("button", { type: "button", class: "btn sm" }, ["✗ " + t("gf.marknot")]);
      own.onclick = () => { allItems.filter(match).forEach(i => owned.add(i.name)); changed(true); };
      lose.onclick = () => { allItems.filter(match).forEach(i => owned.delete(i.name)); changed(true); };
      const done = el("button", { type: "button", class: "btn primary" }, [t("gf.done")]);
      done.onclick = () => dlg.close();
      function changed(gear) {
        keep(); paintAll(); chipEls.forEach(c => c._paint());
        count.textContent = t("gf.matching", { n: allItems.filter(match).length });
        if (gear) save();
      }
      dlg.append(
        el("div", { class: "mhead" }, [el("b", {}, [t("gf.title")]), el("button", { type: "button", class: "btn sm", "aria-label": t("gf.done") }, ["×"])]),
        el("div", { class: "mbody" }, [
          el("span", { class: "label" }, [t("gf.search")]), q,
          el("span", { class: "label" }, [t("gf.show")]), showSeg,
          el("div", { class: "srchead" }, [el("span", { class: "label", style: "margin:0" }, [t("gf.sources")]), allSrc]),
          el("div", { class: "hint", style: "margin:0 0 6px" }, [t("gf.sources.hint")]),
          chips,
        ]),
        el("div", { class: "mfoot" }, [count, el("div", { class: "btnrow", style: "margin:0" }, [own, lose, done])]),
      );
      dlg.querySelector(".mhead .btn").onclick = () => dlg.close();
      dlg.addEventListener("close", () => dlg.remove());
      dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });   // tap the backdrop to close
      document.body.appendChild(dlg);
      count.textContent = t("gf.matching", { n: allItems.filter(match).length });
      dlg.showModal ? dlg.showModal() : dlg.setAttribute("open", "");
    }

    // ---- in-game tabs (counts follow the filter)
    const order = ["Stratagem", "Primary", "Secondary", "Grenade", "Armor", "Booster"];
    const sorted = order.map(k => tabs.find(tb => tb.slot === k)).filter(Boolean);
    let cur = gearTab[p.id] && sorted.some(tb => tb.slot === gearTab[p.id]) ? gearTab[p.id] : sorted[0].slot;
    const tabbar = el("div", { class: "seg geartabs", role: "tablist" });
    const pane = el("div", { class: "gearpane" });
    const gkey = g => "grp." + String(g).replace(/[^A-Za-z0-9]+/g, "_");
    const refreshers = [];
    const sync = () => { refreshers.forEach(f => f()); wbRefresh(); };
    function showTab(slot) {
      cur = gearTab[p.id] = slot;
      tabbar.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.slot === slot)));
      pane.innerHTML = ""; refreshers.length = 0;
      const tb = sorted.find(x => x.slot === slot);
      let lastPermit = null, shown = 0;
      tb.groups.forEach(g => {
        const items = g.items.filter(match);
        if (!items.length) return;
        shown += items.length;
        if (g.permit && g.permit !== lastPermit) {
          pane.appendChild(el("div", { class: "permit " + g.permit.toLowerCase() }, [has("perm." + g.permit) ? t("perm." + g.permit) : g.permit]));
          lastPermit = g.permit;
        }
        const names = items.map(i => i.name);
        const cnt = el("span", { class: "gs" });
        const paintCnt = () => { cnt.textContent = names.filter(n => owned.has(n)).length + "/" + names.length; };
        const allB = el("button", { type: "button", class: "btn sm" }, [t("gear.all")]);
        const noneB = el("button", { type: "button", class: "btn sm" }, [t("gear.none")]);
        allB.onclick = () => { names.forEach(n => owned.add(n)); after(); };
        noneB.onclick = () => { names.forEach(n => owned.delete(n)); after(); };
        const grid = el("div", { class: "tiles" });
        items.forEach(i => {
          const cb = el("input", { type: "checkbox" });
          const paint = () => { cb.checked = owned.has(i.name); };
          cb.onchange = () => { cb.checked ? owned.add(i.name) : owned.delete(i.name); after(); };
          const src = i.icon || i.img;
          const icon = src ? el("img", { src: src, class: i.icon ? null : "pic", alt: "", loading: "lazy" }) : el("span", { class: "noicon", "aria-hidden": "true" }, ["◇"]);
          if (src) icon.onerror = () => icon.replaceWith(el("span", { class: "noicon", "aria-hidden": "true" }, ["◇"]));
          const sl = statLine(i.stats);
          // tapping the name ticks the box; the wiki is a separate small ↗ so nobody leaves the app by accident
          const wu = META && META.wiki && META.wiki[i.name];
          grid.appendChild(el("label", { class: "tile" }, [cb, el("span", { class: "ti" }, [icon]), el("span", { class: "tn" }, [
            el("span", { class: "nm" }, [i.name]), el("small", {}, [srcLabel(i.source)]), sl ? el("small", { class: "ts" }, [sl]) : null]),
            wu ? el("a", { class: "wkx", href: wu, target: "_blank", rel: "noopener", title: t("gear.wiki"), "aria-label": t("gear.wiki") + ": " + i.name }, ["↗"]) : null]));
          paint(); refreshers.push(paint);
        });
        paintCnt(); refreshers.push(paintCnt);
        pane.appendChild(el("div", { class: "ggroup" }, [
          el("div", { class: "gearhead" }, [el("span", { class: "wbname" }, [has(gkey(g.group)) ? t(gkey(g.group)) : g.group, " ", cnt]), el("span", { class: "btnrow", style: "margin:0" }, [allB, noneB])]),
          grid]));
      });
      if (!shown) pane.appendChild(el("div", { class: "hint" }, [t("gf.empty")]));
    }
    // an owned-state filter means a tick can move an item out of view: re-filter after a short pause
    let refT = null;
    function after() { sync(); save(); if (F.show !== "all") { clearTimeout(refT); refT = setTimeout(paintAll, 900); } }
    sorted.forEach(tb => {
      const b = el("button", { type: "button", role: "tab", "data-slot": tb.slot }, [has("slot." + tb.slot) ? t("slot." + tb.slot) : tb.slot, el("small", {})]);
      b.onclick = () => showTab(tb.slot);
      tabbar.appendChild(b);
    });
    function paintAll() {
      paintFilterBar();
      const counts = {};
      tabbar.querySelectorAll("button").forEach(b => {
        const tb = sorted.find(x => x.slot === b.dataset.slot);
        const n = counts[tb.slot] = tb.groups.reduce((a, g) => a + g.items.filter(match).length, 0);
        b.querySelector("small").textContent = active() ? " " + n : "";
        b.classList.toggle("empty", active() > 0 && !n);
      });
      if (!counts[cur]) {   // the filter emptied this tab: show the first tab that has matches
        const first = sorted.find(tb => counts[tb.slot]);
        if (first) cur = first.slot;
      }
      showTab(cur);
    }
    body.appendChild(el("div", { class: "sub-h" }, [t("gear.items")]));
    body.appendChild(tabbar);
    body.appendChild(pane);
    paintAll();

    // sticky footer: always in reach while scrolling the checklist
    const saveBtn = el("button", { class: "btn primary", type: "button" }, ["✓ " + t("gear.save")]);
    saveBtn.onclick = async () => {
      gearDraft[p.id] = { owned: owned, total: allNames.length };   // save even with no edits: confirms the gear
      if (await saveGearDraft(p.id)) delete gearOpen[p.id];
    };
    const allBtn = el("button", { class: "btn sm", type: "button" }, [t("gear.everything")]);
    allBtn.onclick = async () => {
      if (!window.confirm(t("gear.everything.confirm"))) return;
      allNames.forEach(n => owned.add(n)); sync(); gearDraft[p.id] = { owned: owned, total: allNames.length }; await saveGearDraft(p.id);
    };
    const fstat = el("span", { class: "fstat", role: "status", "aria-live": "polite" });
    function paintFoot() {
      const n = changes();
      fstat.className = "fstat " + (n ? "dirty" : unset ? "unset" : "ok");
      fstat.textContent = n ? (n === 1 ? t("gf.unsaved1") : t("gf.unsaved", { n: n })) : unset ? t("gf.notyet") : "✓ " + t("gf.saved");
    }
    paintFoot();
    body.appendChild(el("div", { class: "btnrow" }, [allBtn]));
    body.appendChild(el("div", { class: "hint" }, [t("gear.remembered")]));
    body.appendChild(el("div", { class: "gearfoot" }, [fstat, saveBtn]));
    return d;
  }

  // ----------------------------------------------------------------- 02: mission
  function missionPanel() {
    R.misStatus = el("span", { class: "ps warn" });
    R.misReadout = el("div");
    const pn = el("section", { class: "panel" }, [
      el("div", { class: "ph" }, [el("span", { class: "pid" }, [t("mis.pid")]), el("span", { class: "pt" }, [t("mis.title")]), R.misStatus]),
      R.misReadout,
    ]);
    if (isCreator()) pn.appendChild(missionEditor());
    return pn;
  }

  function updateMissionReadout() {
    const m = STATE.mission, set = !!(m && m.mission_id);
    R.misStatus.className = "ps " + (set ? "ok" : "warn"); R.misStatus.textContent = set ? t("mis.status.set") : t("mis.status.unset");
    R.misReadout.innerHTML = "";
    if (!set) { if (!isCreator()) R.misReadout.appendChild(el("div", { class: "hint", style: "margin:0" }, [t("mis.waiting")])); return; }
    const mm = meta(m.mission_id);
    const ro = (k, v, cls) => el("div", { class: "ro " + (cls || "") }, [el("div", { class: "k" }, [k]), el("div", { class: "v" }, [v])]);
    const oath = oathsOf(m).length ? oathsOf(m).map(k => t("oath." + k + ".name")).join(" · ") : t("common.none");
    const mods = (m.operation_modifiers || []).map(x => has("mod." + x) ? t("mod." + x) : ((META.op_modifiers || []).find(o => o.id === x) || { name: x }).name).concat(m.is_city_map ? [t("mod.__city")] : [])
      .concat(m.stealth ? [t("mod.__stealth")] : []);
    R.misReadout.appendChild(el("div", { class: "readout" }, [
      ro(t("mis.mission"), mm ? mm.name : m.mission_id, "wide"),
      m.planet_name ? ro(t("mis.planet"), m.planet_name, "wide") : null,
      ro(t("mis.faction"), t("faction." + m.faction)),
      ro(t("mis.difficulty"), "D" + m.difficulty + (Number(m.difficulty) === 10 ? " · " + t("mis.super") : "")),
      ro(t("mis.mode"), t("mode." + m.mode), m.mode === "d100" ? "d100" : ""),
      ro(t("mis.oath"), oath),
      mods.length ? ro(t("mis.mods"), mods.join(" · "), "wide") : null,
      (m.planet_hazards || []).length ? ro(t("mis.hazards"), m.planet_hazards.map(id => ((META.hazards || []).find(h => h.id === id) || { name: id }).name).join(" · "), "wide") : null,
      (m.tactical_objectives || []).length ? ro(t("mis.tacticals"), m.tactical_objectives.map(id => ((META.tacticals || []).find(x => x.id === id) || { name: id }).name).join(" · "), "wide") : null,
    ]));
    const strip = el("div", { class: "foestrip" }); R.misReadout.appendChild(strip);
    foesFor(m).then(list => { if (!list.length) return;
      strip.append(el("div", { class: "sub-h" }, ["☠ " + t("mis.foes")]), el("div", { class: "foes" }, list.map(e => {
        const b = el("button", { type: "button", class: "foe" }, [intelPic(e.img), el("b", {}, [e.name]), (e.weak_points || []).length ? el("small", {}, ["⌖ " + e.weak_points[0]]) : null]);
        b.onclick = () => enemyDialog(e); return b; })));
      iconize(strip); }).catch(() => {});
  }
  // the enemies a mission brings: the chosen forces' signature units first, then the front's biggest threats
  async function foesFor(m) {
    const D = await loadIntel(), front = (D.fronts || {})[m.faction] || [];
    const byName = n => front.find(e => e.name === n);
    const out = [], seen = new Set();
    const add = e => { if (e && !seen.has(e.name)) { seen.add(e.name); out.push(e); } };
    (m.operation_modifiers || []).forEach(id => { const f = (META.op_modifiers || []).find(x => x.id === id); if (!f || f.group !== "forces") return;
      const S = (D.subfactions || {})[f.name]; if (S) (S.signature || []).forEach(n => add(byName(n)));
      else add(byName(f.name) || byName(f.name.slice(0, -1)) || byName(f.name.slice(0, -2))); });
    front.filter(e => (e.min_difficulty || 1) <= (m.difficulty || 7) && !e.special)
      .slice(0, Math.max(0, 8 - out.length)).forEach(add);
    return out.slice(0, 10);
  }
  // a force's picture: its subfaction's emblem, or the enemy it names (Hive Lords -> Hive Lord)
  async function forcePic(f) {
    try { const D = await loadIntel(); const S = (D.subfactions || {})[f.name]; if (S && S.img) return S.img;
      const all = [].concat(...Object.values(D.fronts || {}));
      const e = all.find(x => x.name === f.name || x.name === f.name.slice(0, -1) || x.name === f.name.slice(0, -2)) || all.find(x => S && (S.signature || [])[0] === x.name);
      return e && e.img; } catch (e) { return null; }
  }

  function missionEditor() {
    const base = { mode: "optimize", faction: "automatons", difficulty: 7, mission_id: "", operation_modifiers: [], planet_hazards: [], tactical_objectives: [], is_city_map: false, oath: null, oaths: [] };
    const draft = JSON.parse(JSON.stringify(Object.assign(base, (STATE && STATE.mission) || {})));
    ["operation_modifiers", "planet_hazards", "tactical_objectives"].forEach(k => { if (!Array.isArray(draft[k])) draft[k] = []; });
    const set = !!(STATE.mission && STATE.mission.mission_id);
    const d = el("details", { class: "fold" + (set ? "" : " attn"), open: set ? null : true });
    d.appendChild(el("summary", {}, [set ? t("mis.edit") : t("mis.setup")]));
    const body = el("div", { class: "body editor" }); d.appendChild(body);

    // mode
    const modes = el("div", { class: "seg modes", role: "group", "aria-label": t("mis.mode") });
    ["optimize", "fun", "challenge", "improvement", "d100"].forEach(k => {
      const b = el("button", { type: "button", class: k === "d100" ? "d100" : null, "aria-pressed": String(draft.mode === k) }, [t("mode." + k), el("span", { class: "sub" }, [t("mode." + k + ".s")])]);
      b.onclick = () => { draft.mode = k; modes.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b))); };
      modes.appendChild(b);
    });
    body.appendChild(el("div", { class: "blk", style: "margin-top:4px" }, [el("span", { class: "label" }, [t("mis.mode")]), modes, el("div", { class: "hint" }, [t("mis.d100.hint")]), el("div", { class: "hint", style: "margin-top:4px" }, ["☠ " + t("mis.d100.kit")])]));

    // planet from the live war: fills faction + hazards (optional)
    const planetSel = el("select", { id: "m-planet" }, [el("option", { value: "" }, [t("war.pick.none")])]);
    const planetInfo = el("div", { class: "hint" }, [t("war.pick.hint")]);
    const planetBlk = el("div", { class: "blk field", style: "display:none" }, [el("label", { class: "label", for: "m-planet" }, ["★ " + t("war.pick")]), planetSel, planetInfo]);
    body.appendChild(planetBlk);
    let paintHaz = () => {};
    loadWar().then(w => {
      if (!w || !w.planets.length) return;
      w.planets.forEach(p => planetSel.appendChild(el("option", { value: String(p.index) }, [planetLabel(p)])));
      const cur = w.planets.find(p => p.name === draft.planet_name);
      if (cur) planetSel.value = String(cur.index);
      planetBlk.style.display = "";
      fillOps();   // mark the forces live on this planet
      let pre = null; try { pre = localStorage.getItem("wm_preplanet_" + LID); } catch (e) {}
      const pp = pre && !draft.planet_name && w.planets.find(p => p.name === pre);
      if (pp) { planetSel.value = String(pp.index); planetSel.onchange(); try { localStorage.removeItem("wm_preplanet_" + LID); } catch (e) {} }
    });
    planetSel.onchange = () => {
      const p = ((WAR && WAR.planets) || []).find(x => String(x.index) === planetSel.value);
      if (!p) { draft.planet_name = ""; planetInfo.textContent = t("war.pick.hint"); return; }
      draft.planet_name = p.name; draft.faction = p.enemy; facSel.value = p.enemy;
      draft.planet_hazards = p.hazards.slice();
      (p.effects || []).forEach(id => { if (draft.operation_modifiers.indexOf(id) < 0) draft.operation_modifiers.push(id); });   // Hive World -> Gloom Source
      draft.dss_actions = (p.dss && p.dss.details) || [];   // the Democracy Space Station's active actions, for the briefing
      paintHaz(); fillMissions(); fillTacticals(); fillOps();
      toast(t("war.filled", { faction: t("faction." + p.enemy), n: p.hazards.length + (p.effects || []).length }));
      planetInfo.textContent = [p.biome, p.sector, p.hazard_names.length ? p.hazard_names.join(", ") : t("war.nohaz"), p.progress != null ? t("war.liberation", { n: p.progress }) : null,
        (p.forces || []).length ? "☠ " + p.forces.map(opName).join(", ") : null, (p.effect_names || []).length ? p.effect_names.join(", ") : null,
        p.dss ? "🛰 " + t("war.dss") + (p.dss.actions && p.dss.actions.length ? ": " + p.dss.actions.join(", ") : "") : null].filter(Boolean).join(" · ");
    };

    // faction / difficulty / mission
    const facSel = el("select", { id: "m-fac" }, ["automatons", "terminids", "illuminate"].map(f => el("option", { value: f }, [t("faction." + f)])));
    facSel.value = draft.faction;
    const diffSel = el("select", { id: "m-diff" }, Array.from({ length: 10 }, (_, i) => el("option", { value: i + 1 }, ["D" + (i + 1) + (i === 9 ? " · " + t("mis.super") : "")])));
    diffSel.value = draft.difficulty;
    const misSel = el("select", { id: "m-mis" });
    function fillMissions() {
      misSel.innerHTML = "";
      const dv = parseInt(diffSel.value, 10);
      const list = (META.missions || []).filter(x => x.factions.indexOf(facSel.value) >= 0 && dv >= x.dmin && dv <= x.dmax);
      if (!list.length) { misSel.appendChild(el("option", { value: "" }, [t("mis.none_at")])); draft.mission_id = ""; }
      else { if (!list.some(x => x.id === draft.mission_id)) draft.mission_id = list[0].id; list.forEach(x => misSel.appendChild(el("option", { value: x.id }, [x.name]))); misSel.value = draft.mission_id; }
    }
    fillMissions();
    let fillTacticals = () => {};
    facSel.onchange = () => {
      draft.faction = facSel.value; fillMissions(); fillTacticals(); fillOps();
      const p = ((WAR && WAR.planets) || []).find(x => String(x.index) === planetSel.value);
      if (p && p.enemy !== facSel.value) { planetSel.value = ""; draft.planet_name = ""; planetInfo.textContent = t("war.pick.hint"); }   // that planet isn't this enemy's
    };
    diffSel.onchange = () => { draft.difficulty = parseInt(diffSel.value, 10); fillMissions(); fillTacticals(); fillOps(); };
    misSel.onchange = () => { draft.mission_id = misSel.value; };
    body.appendChild(el("div", { class: "blk grid2" }, [
      el("div", { class: "field" }, [el("label", { class: "label", for: "m-fac" }, [t("mis.faction")]), facSel]),
      el("div", { class: "field" }, [el("label", { class: "label", for: "m-diff" }, [t("mis.difficulty")]), diffSel]),
      el("div", { class: "field", style: "grid-column:1/-1" }, [el("label", { class: "label", for: "m-mis" }, [t("mis.mission")]), misSel]),
    ]));

    // operation modifiers (from the data, filtered to this faction + difficulty) + our toggles
    const ops = el("div", { class: "chips" }), opsDesc = el("div", { class: "hint opdesc" });
    const opName = id => (has("mod." + id) ? t("mod." + id) : ((META.op_modifiers || []).find(x => x.id === id) || { name: id }).name);
    const paintOpsDesc = () => {
      opsDesc.innerHTML = "";
      draft.operation_modifiers.forEach(id => {
        const m = (META.op_modifiers || []).find(x => x.id === id);
        if (m && m.desc) opsDesc.appendChild(el("div", {}, [el("b", {}, [opName(id) + ": "]), has("opmod." + id + ".desc") ? t("opmod." + id + ".desc") : m.desc]));
      });
    };
    let fillOps = () => {};
    fillOps = () => {
      ops.innerHTML = "";
      const dv = parseInt(diffSel.value, 10);
      const list = (META.op_modifiers || []).filter(x => (x.faction === "any" || x.faction === facSel.value) && dv >= x.dmin);
      draft.operation_modifiers = draft.operation_modifiers.filter(id => list.some(x => x.id === id));   // this front can't have it
      const GROUPS = ["operation", "planet", "effect"];   // forces: their own block below (with pictures)
      paintForces(list.filter(x => x.group === "forces"));
      const ordered = [];
      GROUPS.forEach(g => {
        const ids = list.filter(x => (x.group || "operation") === g).map(x => x.id).concat(g === "operation" ? ["__city", "__stealth"] : []);
        if (ids.length) ordered.push("@" + g), ids.forEach(id => ordered.push(id));
      });
      ordered.forEach(id => {
        if (id[0] === "@") { ops.appendChild(el("div", { class: "chiphead" }, [t("mis.grp." + id.slice(1))])); return; }
        const on = id === "__city" ? draft.is_city_map : id === "__stealth" ? !!draft.stealth : draft.operation_modifiers.indexOf(id) >= 0;
        const m = (META.op_modifiers || []).find(x => x.id === id);
        const c = el("button", { type: "button", class: "chip", "aria-pressed": String(on), title: m ? m.desc : null }, [opName(id)]);
        c.onclick = () => {
          if (id === "__city") draft.is_city_map = !draft.is_city_map;
          else if (id === "__stealth") draft.stealth = !draft.stealth;
          else { const i = draft.operation_modifiers.indexOf(id); i >= 0 ? draft.operation_modifiers.splice(i, 1) : draft.operation_modifiers.push(id); }
          c.setAttribute("aria-pressed", String(c.getAttribute("aria-pressed") !== "true"));
          paintOpsDesc();
        };
        ops.appendChild(c);
      });
      paintOpsDesc();
    };
    // specialized enemies (subfactions and threats like Hive Lords): picked from the planet's live effects, or by hand
    const forces = el("div", { class: "forcechips" }), forcesNote = el("div", { class: "hint" });
    function paintForces(list) {
      forces.innerHTML = "";
      const planet = ((WAR && WAR.planets) || []).find(p => p.name === draft.planet_name);
      const live = new Set((planet && planet.forces) || []);
      list = list.slice().sort((x, y) => (live.has(y.id) - live.has(x.id)) || ((draft.operation_modifiers.indexOf(y.id) >= 0) - (draft.operation_modifiers.indexOf(x.id) >= 0)));
      list.forEach(f => {
        const on = draft.operation_modifiers.indexOf(f.id) >= 0;
        const img = el("span", { class: "fpv" });
        const c = el("button", { type: "button", class: "fchip" + (live.has(f.id) ? " live" : ""), "aria-pressed": String(on), title: f.desc }, [img,
          el("span", { class: "ft" }, [el("b", { lang: "en" }, [opName(f.id)]), live.has(f.id) ? el("small", { class: "lv" }, ["● " + t("mis.forces.live")]) : el("small", {}, [f.desc || ""])])]);
        forcePic(f).then(src => { if (src) img.appendChild(el("img", { src: src, alt: "", loading: "lazy" })); });
        c.onclick = () => { const i = draft.operation_modifiers.indexOf(f.id); i >= 0 ? draft.operation_modifiers.splice(i, 1) : draft.operation_modifiers.push(f.id);
          c.setAttribute("aria-pressed", String(i < 0)); paintOpsDesc(); };
        forces.appendChild(c);
      });
      forcesNote.textContent = planet ? (live.size ? t("mis.forces.fromplanet", { planet: planet.name }) : t("mis.forces.none", { planet: planet.name })) : t("mis.forces.hint");
    }
    fillOps();
    body.appendChild(el("div", { class: "blk" }, [el("span", { class: "label" }, ["☠ " + t("mis.forces.label")]), forcesNote, forces,
      el("a", { class: "btn sm", href: "/?intel&front=" + draft.faction, style: "margin-top:8px" }, ["☠ " + t("mis.forces.intel")])]));
    body.appendChild(el("div", { class: "blk" }, [el("span", { class: "label" }, [t("mis.mods.label")]), ops, opsDesc,
      el("div", { class: "hint" }, [t("mis.stealth.hint")])]));

    // Weapons Experimentation: a stratagem handed to everyone, outside the four slots
    draft.free_stratagems = draft.free_stratagems || [];
    const stratNames = []; (META.armory || []).forEach(tb => { if (tb.slot === "Stratagem") tb.groups.forEach(g => g.items.forEach(i => stratNames.push(i.name))); });
    const freeSel = el("select", { id: "m-free" }, [el("option", { value: "" }, ["— " + t("mis.free.none")])].concat(stratNames.sort().map(n => el("option", { value: n }, [n]))));
    freeSel.value = draft.free_stratagems[0] || "";
    freeSel.onchange = () => { draft.free_stratagems = freeSel.value ? [freeSel.value] : []; };
    body.appendChild(el("div", { class: "blk field" }, [el("label", { class: "label", for: "m-free" }, [t("mis.free.label")]), freeSel,
      el("div", { class: "hint" }, [t("mis.free.hint")])]));

    // WARMIND thinks: the AI planner on top of the engine (on unless turned off)
    if (draft.think === undefined) draft.think = true;
    const thinkSeg = el("div", { class: "seg", role: "group", "aria-label": t("mis.think.label") });
    [[true, t("mis.think.on")], [false, t("mis.think.off")]].forEach(([v, label]) => {
      const b = el("button", { type: "button", "aria-pressed": String(draft.think === v) }, [label]);
      b.onclick = () => { draft.think = v; thinkSeg.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b))); };
      thinkSeg.appendChild(b);
    });
    body.appendChild(el("div", { class: "blk" }, [el("span", { class: "label" }, ["◈ " + t("mis.think.label")]), thinkSeg,
      el("div", { class: "hint" }, [t("mis.think.hint")])]));

    // planet hazards + tactical objectives: both feed the mission pressure
    const toggle = (arr, id, chip) => { const i = arr.indexOf(id); i >= 0 ? arr.splice(i, 1) : arr.push(id); chip.setAttribute("aria-pressed", String(i < 0)); };
    const haz = el("div", { class: "chips" });
    (META.hazards || []).forEach(h => {
      const c = el("button", { type: "button", class: "chip", "data-id": h.id, "aria-pressed": String(draft.planet_hazards.indexOf(h.id) >= 0) }, [h.name]);
      c.onclick = () => toggle(draft.planet_hazards, h.id, c);
      haz.appendChild(c);
    });
    paintHaz = () => haz.querySelectorAll(".chip").forEach(c => c.setAttribute("aria-pressed", String(draft.planet_hazards.indexOf(c.dataset.id) >= 0)));
    body.appendChild(el("div", { class: "blk" }, [el("span", { class: "label" }, [t("mis.hazards.label")]), haz]));
    const tac = el("div", { class: "chips" });
    fillTacticals = () => {
      tac.innerHTML = "";
      const dv = parseInt(diffSel.value, 10);
      const list = (META.tacticals || []).filter(x => (x.faction === "any" || x.faction === facSel.value) && dv >= x.dmin && dv <= x.dmax);
      draft.tactical_objectives = draft.tactical_objectives.filter(id => list.some(x => x.id === id));   // drop ones this map can't have
      if (!list.length) tac.appendChild(el("div", { class: "hint", style: "margin:0" }, [t("mis.tacticals.none")]));
      list.forEach(x => {
        const c = el("button", { type: "button", class: "chip", "aria-pressed": String(draft.tactical_objectives.indexOf(x.id) >= 0) }, [x.name]);
        c.onclick = () => toggle(draft.tactical_objectives, x.id, c);
        tac.appendChild(c);
      });
    };
    fillTacticals();
    body.appendChild(el("div", { class: "blk" }, [el("span", { class: "label" }, [t("mis.tacticals.label")]), tac, el("div", { class: "hint" }, [t("mis.vars.hint")])]));

    // oath
    const oathRow = el("div", { class: "chips" }), oathHint = el("div", { class: "hint" });
    draft.oaths = oathsOf(draft);
    const setHint = () => {
      draft.oath = draft.oaths[0] || null;   // older clients read the first
      oathHint.innerHTML = "";
      oathHint.appendChild(draft.oaths.length ? medalPreview(draft.oaths, draft.mode === "d100") : document.createTextNode(t("mis.oath.hint.none")));
      if (draft.oaths.length) oathHint.appendChild(el("div", { class: "hint", style: "margin-top:6px" }, [t("mis.oaths.hint")]));
      oathRow.querySelectorAll(".chip").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.k ? draft.oaths.indexOf(x.dataset.k) >= 0 : !draft.oaths.length)));
    };
    [null].concat((META.oaths || []).map(o => o.key)).forEach(k => {
      const c = el("button", { type: "button", class: "chip", "data-k": k || "" }, [k ? t("oath." + k + ".name") : t("mis.oath.none")]);
      c.onclick = () => {
        if (!k) draft.oaths = [];
        else if (draft.oaths.indexOf(k) >= 0) draft.oaths = draft.oaths.filter(x => x !== k);
        else if (draft.oaths.length < 3) draft.oaths = draft.oaths.concat([k]);
        else { toast(t("mis.oaths.max")); return; }
        setHint();
      };
      oathRow.appendChild(c);
    });
    setHint();
    body.appendChild(el("div", { class: "blk" }, [el("span", { class: "label" }, [t("mis.oath.label")]), oathRow, oathHint]));
    // whole-operation oaths: judged on the operation's missions added up (e.g. Unbroken across all three)
    draft.op_oaths = Array.isArray(draft.op_oaths) ? draft.op_oaths.slice() : [];
    const opRow = el("div", { class: "chips" });
    const paintOp = () => opRow.querySelectorAll(".chip").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.k ? draft.op_oaths.indexOf(x.dataset.k) >= 0 : !draft.op_oaths.length)));
    [null].concat((META.oaths || []).map(o => o.key)).forEach(k => {
      const c = el("button", { type: "button", class: "chip", "data-k": k || "" }, [k ? t("oath." + k + ".name") : t("mis.oath.none")]);
      c.onclick = () => { if (!k) draft.op_oaths = []; else if (draft.op_oaths.indexOf(k) >= 0) draft.op_oaths = draft.op_oaths.filter(z => z !== k);
        else if (draft.op_oaths.length < 3) draft.op_oaths = draft.op_oaths.concat([k]); else { toast(t("mis.oaths.max")); return; } paintOp(); };
      opRow.appendChild(c); });
    paintOp();
    body.appendChild(el("div", { class: "blk" }, [el("span", { class: "label" }, [t("op.oaths.label")]), opRow, el("div", { class: "hint" }, [t("op.oaths.hint")])]));

    // actions
    const save = el("button", { class: "btn primary", type: "button" }, [t("mis.save")]);
    save.onclick = async () => {
      if (busy) return; busy = true; save.disabled = true;
      try {
        draft.lang = LANG;   // the planner writes its reasons in the creator's language
        const req = jpost("/api/lobby/" + LID + "/mission", { mission: draft }, store.creator(LID));
        STATE = STATE && STATE.directive ? await regenScreen(req, 1500) : await req;
        lastSig = JSON.stringify(STATE); renderLive(); d.open = false;
        d.querySelector("summary").textContent = t("mis.edit"); d.classList.remove("attn");
        toast(STATE.directive ? t("toast.mission_changed") : t("mis.saved.wait"));
      } catch (e) { toast(e.message); } finally { busy = false; save.disabled = false; }
    };
    const prefill = fileBtn("", t("mis.prefill"), false);
    prefill.querySelector("input").onchange = async ev => {
      const f = ev.target.files[0]; if (!f || busy) return;
      busy = true; lockControls([prefill, save], true);
      try {
        const fd = new FormData(); fd.append("image", f);
        const r = await fdpost("/api/lobby/" + LID + "/mission/prefill", fd, store.creator(LID));
        const s = r.suggestion || {};
        if (s.faction) { facSel.value = s.faction; draft.faction = s.faction; }
        if (s.difficulty) { diffSel.value = s.difficulty; draft.difficulty = s.difficulty; }
        fillMissions(); fillTacticals();
        toast(s.note ? s.note : t("mis.prefilled"));
      } catch (e) { toast(e.message); } finally { lockControls([prefill, save], false); busy = false; }
    };
    body.appendChild(el("div", { class: "btnrow" }, [save, prefill]));
    body.appendChild(el("div", { class: "hint" }, [t("mis.prefill.hint")]));
    return d;
  }

  // ----------------------------------------------------------------- 03: briefing
  const sub = (k, node) => { node.dataset.sub = k; return node; };
  // suggested swaps: a callout on the loadouts, a confirm dialog to apply, a way back
  function lockedRoles() {
    const r = (STATE.mission && STATE.mission.roles) || {};
    const rows = Object.keys(r).map(pid => { const p = STATE.players.find(x => x.id === pid); return p ? p.callsign + " → " + r[pid].replace(/_/g, " ") : null; }).filter(Boolean);
    return rows.length ? rows : null;
  }
  function lockedLine(rows) {
    const kids = [el("span", {}, [t("swap.locked", { list: rows.join(", ") })])];
    if (isCreator()) {
      const b = el("button", { class: "btn sm", type: "button" }, ["↺ " + t("swap.reset")]);
      b.onclick = () => applyRoles({ reset: true });
      kids.push(" ", b);
    }
    return el("div", { class: "hint swaplock" }, kids);
  }
  function swapCallout(d) {
    if (!isCreator() || !d.swaps || !d.swaps.length) return null;
    const b = el("button", { class: "btn sm primary", type: "button" }, ["⇄ " + t("swap.review")]);
    b.onclick = () => openSwaps(d.swaps);
    return el("div", { class: "mind swapcall" }, [el("span", {}, [t("swap.callout", { n: d.swaps.length })]), " ", b]);
  }
  async function applyRoles(body) {
    if (busy) return; busy = true;
    try { STATE = await regenScreen(jpost("/api/lobby/" + LID + "/roles", body, store.creator(LID)), 1200); lastSig = JSON.stringify(STATE); renderLive(); toast(t("toast.swapped")); }
    catch (e) { toast(e.message); } finally { busy = false; }
  }
  function openSwaps(list) {
    const dlg = el("dialog", { class: "modal swapmodal", "aria-label": t("swap.modal.t") });
    const boxes = list.map(s => {
      const cb = el("input", { type: "checkbox", checked: "" }); cb.checked = true;
      return [s, cb, el("label", { class: "swaprow" }, [cb, el("span", {}, [el("b", {}, [s.callsign]), ": " + s.from_role + " → ", el("b", {}, [s.to_role]),
        el("small", {}, [t("swap.why", { to: s.to_role, callsign: s.callsign, from: s.from_role })])])])];
    });
    const go = el("button", { type: "button", class: "btn primary" }, ["⇄ " + t("swap.modal.go")]);
    const keep = el("button", { type: "button", class: "btn" }, [t("swap.modal.keep")]);
    go.onclick = () => {
      const roles = {}; boxes.forEach(([s, cb]) => { if (cb.checked) roles[s.player_id] = s.to_role.replace(/ /g, "_"); });
      dlg.close(); if (Object.keys(roles).length) applyRoles({ roles: roles });
    };
    keep.onclick = () => dlg.close();
    dlg.append(el("div", { class: "mhead" }, [el("b", {}, [t("swap.modal.t")])]),
      el("div", { class: "mbody" }, [el("div", { class: "hint", style: "margin:0 0 10px" }, [t("swap.modal.d")])].concat(boxes.map(x => x[2]))),
      el("div", { class: "mfoot" }, [el("div", { class: "btnrow", style: "margin:0" }, [go, keep])]));
    dlg.addEventListener("close", () => dlg.remove());
    document.body.appendChild(dlg);
    dlg.showModal ? dlg.showModal() : dlg.setAttribute("open", "");
  }

  // WARMIND's planner: thinking → its plan (checked by the engine) → or why it didn't land
  // Challenge / D100: WARMIND's challenge for the drop, and whose final kit holds it
  function challengeCard(ch) {
    if (!ch || !ch.name) return null;
    const names = {}; ((STATE && STATE.players) || []).forEach(p => { names[p.id] = p.callsign; });
    const held = ch.held || {}, ids = Object.keys(held), off = ids.filter(k => !held[k]).map(k => names[k] || "?");
    return el("div", { class: "challenge" }, [el("div", { class: "ck" }, ["⚔ " + t("chal.label")]), el("div", { class: "cn" }, [ch.name]),
      ch.brief ? el("div", { class: "cb" }, [ch.brief]) : null,
      ids.length ? el("div", { class: "hint", style: "margin:6px 0 0" }, [off.length ? t("chal.loosened", { names: off.join(", ") }) : t("chal.holds")]) : null]);
  }
  function mindBanner(m) {
    if (!m || m.status === "off") return null;
    if (m.status === "ready" && m.challenge && m.challenge.name) { const card = challengeCard(m.challenge), rest = mindBanner(Object.assign({}, m, { challenge: null }));
      return el("div", { class: "mindwrap" }, [card, rest]); }
    if (m.status === "ready") return el("details", { class: "mind ready fold" }, [
      el("summary", {}, ["◈ " + t("mind.ready.short")]),
      el("div", { class: "body" }, [m.summary ? el("div", {}, [m.summary]) : null,
        el("div", { class: "hint", style: "margin:4px 0 0" }, [t("mind.ready.checked", { a: m.kept || 0, b: m.total || 0 })])])]);
    if (m.status === "engine") return el("div", { class: "mind off" }, [el("b", {}, ["◈ "]), t("mind.engine")]);
    if (m.status === "thinking") {
      const clock = el("span", { class: "met" }, ["T+", nixie(metText(m.since || Date.now() / 1000).slice(3))]);
      const tm = setInterval(() => { if (!clock.isConnected) return clearInterval(tm); clock.lastChild.replaceWith(nixie(metText(m.since || Date.now() / 1000).slice(3))); }, 1000);
      return el("div", { class: "mind thinking", role: "status" }, [
        el("span", { class: "spin", "aria-hidden": "true" }), el("b", {}, ["◈ " + t("mind.thinking.t")]), " ", clock, el("div", {}, [t("mind.thinking")]),
        el("div", { class: "hint", style: "margin:4px 0 0" }, [t("mind.thinking.eta")])]);
    }
    if (m.status === "ready") return el("div", { class: "mind ready" }, [
      el("div", {}, [el("b", {}, ["◈ " + t("mind.ready.t")]), " ", m.summary || ""]),
      el("div", { class: "hint", style: "margin:4px 0 0" }, [t("mind.ready.checked", { a: m.kept || 0, b: m.total || 0 })])]);
    return el("div", { class: "mind off" }, [el("b", {}, ["◈ "]), t(m.status === "budget" ? "mind.budget" : "mind.failed")]);
  }

  const isBuilding = () => !!(STATE && STATE.directive && STATE.directive.mind && STATE.directive.mind.status === "thinking");
  function buildingPanel(m) {
    const clock = el("span", { class: "met" }, ["T+", nixie(metText(m.since || Date.now() / 1000).slice(3))]);
    const line = el("div", { class: "upstatus working", style: "display:flex" });
    const stop = workTicker(line, lines("tick.gen.", 6));
    const tm = setInterval(() => { if (!clock.isConnected) { clearInterval(tm); stop(); return; } clock.lastChild.replaceWith(nixie(metText(m.since || Date.now() / 1000).slice(3))); }, 1000);
    return panel(t("roster.pid"), t("mind.build.t"), { status: "◈", statusKind: "warn", tone: "amber" }, [
      el("div", { class: "building" }, [lidar(120), clock]),
      el("div", { class: "hint", style: "margin:10px 0" }, [t("mind.build")]), line,
      el("div", { class: "hint" }, [t("mind.build.eta")])]);
  }
  function briefing() {
    const d = STATE.directive, r = STATE.readiness || {};
    if (d && isBuilding()) return [buildingPanel(d.mind)];   // one good set per diver, shown once it's ready
    if (!d) return [r.mission_set
      ? el("div", { class: "alert" }, [el("b", {}, [t("brief.hold.t")]), t("brief.hold")])
      : el("div", { class: "alert" }, [el("b", {}, ["//"]), t("brief.waiting")])];
    const out = [];

    // the read
    const pr = el("div", { class: "pressure" }, ((d.pressure && d.pressure.top) || []).map(([k, v]) =>
      el("span", { class: "k" + (v < 0 ? " neg" : "") }, [k.replace(/_/g, " "), el("b", {}, [(v >= 0 ? "+" : "") + Number(v).toFixed(2)])])));
    const readKids = [pr];
    if (d.pressure && d.pressure.driver) {
      const line = el("div", { class: "driver" }); const [a, b] = t("read.driver", { d: "\u0000" }).split("\u0000");
      line.appendChild(document.createTextNode(a)); line.appendChild(el("b", {}, [d.pressure.driver])); line.appendChild(document.createTextNode(b || ""));
      readKids.push(line);
    }
    out.push(sub("plan", panel(t("read.pid"), t("read.title"), {}, readKids)));

    // the front: how this faction's spawners die, and who in the squad kills them / the heavies / the chaff
    if (d.front) {
      const f = d.front, who = list => list.length ? list.join(", ") : t("front.nobody");
      const row = (ic, label, val, bad) => el("div", { class: "frow" + (bad ? " gap" : "") }, [el("span", { class: "ic" }, [ic]), el("b", {}, [label]), el("span", {}, [val])]);
      out.push(sub("plan", panel(t("front.pid"), t("front.title", { name: t("front.name." + f.structure) }), {}, [
        el("div", { class: "hint", style: "margin:0 0 8px" }, [t("front.how." + f.faction)]),
        el("div", { class: "hint", style: "margin:0 0 12px" }, [t("front.ranged." + f.faction)]),
        row("✹", t("front.closers"), f.closers.length ? f.closers.map(c => c.callsign + " (" + c.item + ")").join(", ") : t("front.nobody"), f.closers.length < Math.min(2, STATE.players.length)),
        row("⛨", t("front.at") + " · " + f.heavies, who(f.at), !f.at.length),
        row("≋", t("front.chaff") + " · " + f.chaff_names, who(f.chaff), !f.chaff.length),
      ])));
    }

    // doctrine (e.g. Commando)
    if (d.doctrine) {
      const k = d.doctrine.kind, orders = d.doctrine.orders || [];
      const ol = el("ol", { class: "orders" }, orders.map((o, i) => el("li", {}, [has("doctrine." + k + "." + (i + 1)) ? t("doctrine." + k + "." + (i + 1)) : o])));
      out.push(sub("plan", panel(t("doc.pid"), has("doctrine." + k + ".title") ? t("doctrine." + k + ".title") : d.doctrine.title, { status: k, statusKind: "info" }, [ol])));
    }

    // mission-coverage swaps: the creator can apply them (one, or several through a confirm dialog)
    const locked = lockedRoles();
    if ((d.swaps && d.swaps.length) || locked) {
      const kids = [el("div", { class: "hint", style: "margin:0 0 10px" }, [t("swap.hint")])].concat(
        (d.swaps || []).map(s => el("div", { class: "swap" }, [
          el("div", { class: "mv" }, [s.callsign + ": ", el("b", {}, [s.from_role]), " → ", el("b", {}, [s.to_role])]),
          el("div", { class: "why" }, [t("swap.why", { to: s.to_role, callsign: s.callsign, from: s.from_role })]),
          isCreator() ? el("div", { class: "btnrow", style: "margin:6px 0 0" }, [(() => {
            const b = el("button", { class: "btn sm", type: "button" }, ["⇄ " + t("swap.apply")]); b.onclick = () => openSwaps([s]); return b; })()]) : null,
        ])));
      if (isCreator() && d.swaps && d.swaps.length > 1) {
        const all = el("button", { class: "btn primary sm", type: "button" }, ["⇄ " + t("swap.apply_all")]); all.onclick = () => openSwaps(d.swaps);
        kids.push(el("div", { class: "btnrow" }, [all]));
      }
      if (locked) kids.push(lockedLine(locked));
      out.push(sub("review", panel(t("swap.pid"), t("swap.title"), { tone: "amber" }, kids)));
    }

    // loadouts
    const roster = el("div", { class: "roster" }); const me = meRec();
    const fillRoster = () => { roster.innerHTML = ""; STATE.players.slice().sort((a, b) => (me && b.id === me.id) - (me && a.id === me.id)).forEach(p => roster.appendChild(diverCard(p, me && me.id === p.id, false))); };   // your own kit first
    fillRoster();
    const viewSeg = el("div", { class: "seg kitview", role: "group", "aria-label": t("kv.label") });
    [["screen", "▦ " + t("kv.screen")], ["list", "☰ " + t("kv.list")]].forEach(([k, label]) => {
      const b = el("button", { type: "button", "aria-pressed": String(kitView === k) }, [label]);
      b.onclick = () => {
        kitView = k; try { localStorage.setItem("wm_kitview", k); } catch (e) {}
        viewSeg.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b))); fillRoster();
      };
      viewSeg.appendChild(b);
    });
    // reroll sits up top beside the view switch (no scrolling past four cards to find it)
    let rb = null;
    if (isCreator()) {
      rb = el("button", { class: "btn sm", type: "button", title: t("roster.reroll.hint") }, ["⟳ " + t("roster.reroll")]);
      rb.onclick = async () => {
        if (busy) return; busy = true; rb.disabled = true;
        try { STATE = await regenScreen(jpost("/api/lobby/" + LID + "/reroll", {}, store.creator(LID)), 1200); lastSig = JSON.stringify(STATE); renderLive(); toast(t("toast.rerolled"));
          const r0 = document.querySelector(".roster"); if (r0) r0.scrollIntoView({ block: "start" }); }
        catch (e) { toast(e.message); } finally { busy = false; rb.disabled = false; }
      };
    }
    const n = STATE.reroll || 0;
    const rkids = [swapCallout(d), mindBanner(d.mind), el("div", { class: "kvrow" }, [viewSeg, rb]),
      n ? el("div", { class: "hint rerolln" }, ["⟳ " + t("why.reroll", { n: n })]) : (rb ? el("div", { class: "hint" }, [t("roster.reroll.hint")]) : null),
      roster].filter(Boolean);
    out.push(sub("loadouts", panel(t("roster.pid"), t("roster.title"), { status: t("rdy.briefed"), statusKind: "ok" }, rkids)));

    // squad review: redundancy + impact, each line with its research sources
    if (d.review && d.review.length) {
      const host = u => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch (e) { return u; } };
      const lines = el("ul", { class: "review" }, d.review.map(r => el("li", { class: r.status }, [
        el("span", { class: "st" }, [r.status === "ok" ? "✓" : r.status === "fixed" ? "⟳" : "!"]),
        el("span", { class: "tx" }, [
          has(r.k) ? t(r.k, r.k === "rev.chk.closers" ? Object.assign({}, r.p, { s: t("front.name." + r.p.s) }) : r.p) : r.k,
          r.status === "fixed" ? tag("amber", t("rev.fixed")) : r.status === "gap" ? tag("red", t("rev.gap")) : null,
          (r.sources || []).length ? el("span", { class: "src" }, [t("rev.sources") + ": "].concat(
            r.sources.filter((u, i, a) => a.findIndex(x => host(x) === host(u)) === i)   // one link per site
              .map((u, i) => el("a", { href: u, target: "_blank", rel: "noopener" }, [(i ? ", " : "") + host(u)])))) : null,
        ]),
      ])));
      const fixed = d.review.some(r => r.status === "fixed"), gap = d.review.some(r => r.status === "gap");
      out.push(sub("review", panel(t("rev.pid"), t("rev.title"), { status: gap ? t("rev.gap") : fixed ? t("rev.fixed") : "OK", statusKind: gap ? "bad" : fixed ? "warn" : "ok" },
        [el("div", { class: "hint", style: "margin:0 0 10px" }, [t("rev.hint")]), lines, el("div", { class: "hint" }, [t("rev.rules")])])));
    }

    // coordination
    const mtx = el("div", { class: "matrix" });
    ["at", "st", "ch", "bc"].forEach(ax => {
      const h = (d.matrix && d.matrix[ax]) || [];
      mtx.appendChild(el("div", { class: "ax" }, [t("axis." + ax)]));
      mtx.appendChild(el("div", { class: h.length ? "" : "none" }, [h.length ? h.join(", ") : t("coord.nobody")]));
    });
    const blocks = [el("div", {}, [el("div", { class: "sub-h", style: "margin-top:0" }, [t("coord.matrix")]), mtx])];
    if (d.compass) {
      const pts = STATE.players.filter(p => p.assignment && p.assignment.compass).map(p => Object.assign({ label: p.callsign, color: p.accent }, p.assignment.compass));
      pts.push(Object.assign({ squad: true }, d.compass));
      blocks.push(el("div", {}, [el("div", { class: "sub-h" }, [t("cmp.title")]), el("div", { class: "cbig" }, [compassSvg(pts, 220, true)]),
        el("div", { class: "hint" }, [t("cmp.squad", { w: compassWord(d.compass) }) + " " + t("cmp.hint")])]));
    }
    if (d.loop && d.loop.length) {
      const order = d.loop.map(x => x[0]); const loop = el("div", { class: "loop" });
      order.forEach(x => { loop.appendChild(el("span", {}, [x])); loop.appendChild(el("span", { class: "arw" }, ["→"])); });
      loop.appendChild(el("span", {}, [order[0]]));
      blocks.push(el("div", {}, [el("div", { class: "sub-h", style: "margin-top:0" }, [t("coord.loop")]), loop]));
    }
    if (d.cadence && d.cadence.length) {
      const cad = el("div", { class: "cadence" });
      d.cadence.forEach(([bt, ro]) => { cad.appendChild(el("div", { class: "b" }, [has("beat." + bt) ? t("beat." + bt) : bt])); cad.appendChild(el("div", {}, [ro])); });
      blocks.push(el("div", {}, [el("div", { class: "sub-h", style: "margin-top:0" }, [t("coord.cadence")]), cad,
        d.reactive ? el("div", { class: "hint" }, [t("coord.reactive", { role: d.reactive })]) : null]));
    }
    out.push(sub("plan", panel(t("coord.pid"), t("coord.title"), {}, [el("div", { class: "coord" }, blocks)])));

    // field notes
    const notes = el("ul", { class: "notes" }, (d.notes || []).map((n, i) => {
      const ph = (d.notes_i18n || [])[i];
      return el("li", { class: ph && ph.k.indexOf("d100.") === 0 ? "d100" : null }, [tp(ph, n)]);
    }));
    out.push(sub("plan", panel(t("notes.pid"), t("notes.title"), { tone: STATE.mission && STATE.mission.mode === "d100" ? "red" : null }, [notes])));
    return out;
  }

  // The kit as the in-game loadout screen shows it: four stratagem slots in their permit
  // colours, then the armour on the diver beside the weapon racks. Pictures come from the
  // wiki (verify_wiki.py --armory); anything without one falls back to its name.
  const pic = (name, kind) => {
    const m = (META.pics || {})[name] || {}, src = kind === "icon" ? m.icon || m.img : m.img || m.icon;
    if (!src) return el("span", { class: "nopic", "aria-hidden": "true" }, ["◇"]);
    const im = el("img", { src: src, alt: "", loading: "lazy", decoding: "async" });
    im.onerror = () => im.replaceWith(el("span", { class: "nopic", "aria-hidden": "true" }, ["◇"]));
    return im;
  };
  // type to search: a long <select> becomes a button that opens a searchable sheet (pictures for gear).
  // The select stays underneath (hidden), so code reading or setting .value and "change" keep working.
  function searchable(sel, o) {
    o = o || {};
    if (sel._searchable) return sel._searchable;
    const btn = el("button", { type: "button", class: "pickbtn", "aria-haspopup": "dialog" });
    if (sel.getAttribute("aria-label")) btn.setAttribute("aria-label", sel.getAttribute("aria-label"));
    const label = () => { const op = sel.options[sel.selectedIndex]; btn.innerHTML = "";
      if (o.pic && sel.value) btn.appendChild(el("span", { class: "pv" }, [pic(sel.value, o.pic)]));
      btn.appendChild(el("span", { class: "t" }, [op ? op.textContent : "—"])); btn.appendChild(el("span", { class: "chev", "aria-hidden": "true" }, ["⌕"])); };
    sel.classList.add("srsel"); sel.tabIndex = -1; sel.setAttribute("aria-hidden", "true");
    const wrap = el("div", { class: "pickwrap" }, [btn, sel]);
    new MutationObserver(label).observe(sel, { childList: true, subtree: true });
    sel.addEventListener("change", label);
    // programmatic value changes don't fire "change": keep the label honest anyway
    const desc = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value");
    Object.defineProperty(sel, "value", { configurable: true, get() { return desc.get.call(this); }, set(v) { desc.set.call(this, v); label(); } });
    btn.onclick = () => {
      const dlg = el("dialog", { class: "modal swapdlg pickdlg", "aria-label": o.title || btn.getAttribute("aria-label") || t("pick.title") });
      const x = el("button", { type: "button", class: "btn sm", "aria-label": t("gf.done") }, ["×"]); x.onclick = () => dlg.close();
      const q = el("input", { type: "search", placeholder: t("pick.search"), autocomplete: "off", "aria-label": t("pick.search") });
      const list = el("div", { class: "swaplist" });
      const opts = Array.from(sel.options).filter(op => !op.disabled).map(op => ({ v: op.value, t: op.textContent,
        g: op.parentNode && op.parentNode.tagName === "OPTGROUP" ? op.parentNode.label : "" }));
      const paint = () => { list.innerHTML = ""; const f = q.value.trim().toLowerCase(); let lastG = null, n = 0;
        opts.filter(z => !f || z.t.toLowerCase().includes(f) || z.g.toLowerCase().includes(f)).forEach(z => {
          if (n++ > 150) return;
          if (z.g && z.g !== lastG) { lastG = z.g; list.appendChild(el("div", { class: "sub-h first", style: "margin:6px 0 0" }, [z.g])); }
          const b = el("button", { type: "button", class: "swapitem" + (z.v === sel.value ? " on" : "") }, [
            o.pic ? el("span", { class: "pv" }, [z.v ? pic(z.v, o.pic) : el("span", { class: "nopic" }, ["—"])]) : null,
            el("span", { class: "t" }, [el("b", {}, [z.t])])]);
          b.onclick = () => { sel.value = z.v; sel.dispatchEvent(new Event("change", { bubbles: true })); dlg.close(); };
          list.appendChild(b); });
        if (!n) list.appendChild(el("div", { class: "hint", style: "margin:0" }, [t("pick.none")])); };
      q.oninput = paint; paint();
      q.addEventListener("keydown", e => { if (e.key === "Enter") { const first = list.querySelector(".swapitem"); if (first) { e.preventDefault(); first.click(); } } });
      dlg.append(el("div", { class: "mhead" }, [el("b", {}, [o.title || t("pick.title")]), x]), el("div", { class: "mbody" }, [q, list]));
      dlg.addEventListener("close", () => { dlg.remove(); btn.focus(); });
      dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
      document.body.appendChild(dlg); dlg.showModal ? dlg.showModal() : dlg.setAttribute("open", "");
      q.focus(); setTimeout(() => { if (document.activeElement !== q) q.focus(); }, 30);
    };
    label(); sel._searchable = wrap; return wrap;
  }
  function itemStats(n) { for (const tb of META.armory || []) for (const g of tb.groups) for (const i of g.items) if (i.name === n) return i.stats; return null; }
  // grenades carried: the grenade's base count plus the armour passive's extra throwables
  // (Engineering Kit, Grenadier, Integrated Explosives); ship upgrades are left out
  function nadeLine(a) {
    const base = (itemStats(a.grenade) || {}).capacity;
    if (base == null) return "";
    const plus = (META.passive_throwables || {})[a.armor_passive] || 0;
    return plus ? t("st.nades.plus", { n: nf(base + plus), plus: plus }) : t("st.nades", { n: nf(base) });
  }
  function locker(a, onSwap, swaps) {
    // onSwap(slot, name): your own card: tap a piece of kit to swap it (the name stays a wiki link).
    // swaps: the items swapped in at this table, which glow (on everyone's card, so the squad sees it)
    const swapped = new Set(swaps || []);
    const tap = (node, slot, name) => { if (name && swapped.has(name)) { node.classList.add("swapped"); node.setAttribute("title", t("sw.mark", { item: name })); }
      if (!onSwap || !name) return node;
      node.classList.add("swappable"); node.setAttribute("role", "button"); node.setAttribute("tabindex", "0");
      node.setAttribute("aria-label", t("sw.title", { item: name }));
      node.addEventListener("click", e => { if (e.target.closest("a")) return; onSwap(slot, name); });
      node.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSwap(slot, name); } });
      node.appendChild(el("span", { class: "swapmark", "aria-hidden": "true" }, ["⇄"])); return node; };
    const strats = el("div", { class: "strats" }, (a.stratagems || []).map(s => {
      const pm = String(((META.pics || {})[s] || {}).permit || "supply").toLowerCase();
      return tap(el("div", { class: "sslot " + pm, title: s }, [
        el("div", { class: "sq" }, [pic(s, "icon"), s === a.growth_slot ? el("span", { class: "grow" }, [t("card.growth")]) : null]),
        el("div", { class: "sn", lang: "en" }, [wk(s)]),   // English item names: hyphenate properly, never chop mid-word
      ]), "stratagem", s);
    }));
    const wt = (cls, label, name, stats, slot) => { const line = typeof stats === "string" ? stats : stats ? statLine(itemStats(name)) : "";
      return tap(el("div", { class: "wtile " + cls }, [
      el("span", { class: "lab" }, [label]), el("div", { class: "pv" }, [pic(name, "img")]), el("div", { class: "nm" }, [name ? wk(name) : "—"]),
      line ? el("div", { class: "st" }, [line]) : null]), slot, name); };
    const pkey = "pe." + String(a.armor_passive).toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
    const eff = !a.armor_passive ? null : has(pkey) ? t(pkey) : META.passives && META.passives[a.armor_passive];
    const armor = tap(el("div", { class: "armorfig" }, [
      el("span", { class: "lab" }, [t("card.armor")]), el("div", { class: "pv" }, [pic(a.armor, "img")]),
      el("div", { class: "nm" }, [wk(a.armor)]),
      a.armor_weight || a.armor_passive ? el("div", { class: "ps", title: eff || "" }, [[has("w." + a.armor_weight) ? t("w." + a.armor_weight) : a.armor_weight, a.armor_passive].filter(Boolean).join(" · ")]) : null,
    ]), "armor", a.armor);
    return el("div", { class: "locker" }, [
      strats,
      el("div", { class: "equip" }, [armor, el("div", { class: "weps" }, [
        wt("primary", t("card.primary"), a.primary, true, "primary"), wt("", t("card.secondary"), a.secondary, true, "secondary"),
        wt("", t("card.grenade"), a.grenade, nadeLine(a), "grenade"), wt("booster", t("card.booster"), a.booster, false, "booster")])]),
      eff ? el("div", { class: "eff" }, [el("b", {}, [a.armor_passive + ": "]), eff]) : null,
    ]);
  }

  // "Why this kit": one line per decision — the stat read behind the play style, the role,
  // what the mission asks for, why the weapons (mission tags, the support weapon they cover
  // for, accuracy), what the stratagems bring, why the armour.
  const WHY_ICON = { stats: "◉", role: "◆", mission: "◎", handling: "⌖", weapon: "▸", strats: "✦", armor: "⛨",
                     growth: "↗", thin: "⚠", nostats: "ⓘ", reroll: "⟳", mind: "◈", ask: "⚑", drill: "⚔" };
  function whyLine(w) {
    const p = Object.assign({}, w.p || {});
    if (w.k === "why.mind") return p.t || "";   // WARMIND's planner, already in the squad's language
    if (w.k === "why.saved") return t("why.saved", { name: p.name || "" });
    if (w.k === "why.swap" || w.k === "why.swap.no" || w.k === "why.swap.out") return t(w.k, { to: p.to || "", from: p.from || "" });
    if (w.k === "why.worn") return t(p.why && has(p.why) ? "why.worn.pays" : "why.worn", { armor: p.armor, passive: p.passive, why: p.why && has(p.why) ? t(p.why) : "" });
    if (w.k.indexOf("why.") !== 0) return tp(w, "");
    if (p.style) p.style = styleLabel(p.style);
    if (p.mode) p.mode = t("mode." + p.mode);
    if (Array.isArray(p.tags)) p.tags = p.tags.map(x => x.tag.replace(/_/g, " ") + (x.src ? " (" + x.src + ")" : "")).join(", ");
    if (Array.isArray(p.axes)) p.axes = p.axes.map(x => t("axis." + x)).join(", ");
    return t(w.k, p);
  }
  function whyKit(p, a) {
    const rows = [];
    const read = p.style_read;
    if (read && read.style === p.play_style && has(read.k)) rows.push(["stats", t("why.stats", { style: styleLabel(p.play_style), read: tp(read, "") })]);
    else if (p.style_source === "manual") rows.push(["stats", t("why.stats.chosen", { style: styleLabel(p.play_style) })]);
    a.why.forEach(w => { if (w.kind === "reroll") return;   // said once above the cards
      const line = whyLine(w); if (line) rows.push([w.kind, line]); });
    return el("div", { class: "whykit" }, [
      el("div", { class: "wk-h" }, [t("why.title")]),
      el("ul", {}, rows.map(([k, line]) => el("li", { class: "w-" + k }, [el("span", { class: "ic", "aria-hidden": "true" }, [WHY_ICON[k] || "•"]), el("span", {}, [line])]))),
    ]);
  }

  // #41: fight with one of your saved loadouts at this table, or let WARMIND build the kit
  // your own card: one ⋮ menu for what you can do with this kit (fight with a saved loadout,
  // always wear this armour, save it to the locker), and small chips saying what's on
  const isWorn = a => (a.why || []).some(w => w.k === "why.worn");
  function myKitChips(p, a) {
    const chips = [];
    if (p.kit_choice) chips.push(el("span", { class: "tag amber" }, ["🗄 " + (p.kit_choice_name ? t("kc.chip", { name: p.kit_choice_name }) : t("kc.on"))]));
    if (isWorn(a)) chips.push(el("span", { class: "tag" }, ["📌 " + t("arm.wearing", { armor: a.armor })]));
    return chips.length ? el("div", { class: "mychips" }, chips) : null;
  }
  function myKitMenu(p, a) {
    const items = [];
    if (p.locker) {
      items.push([p.kit_choice ? "kc.change" : "kc.use", "", () => kitChoiceDialog(p)]);
      if (p.kit_choice) items.push(["kc.clear", "", () => setKitChoice(p, null)]);
    }
    const worn = isWorn(a);
    items.push([worn ? t("arm.release.menu") : t("arm.keep", { armor: a.armor }), "", async () => {
      try { await setWorn(worn ? "" : a.armor); STATE = await api("/api/lobby/" + LID); lastSig = JSON.stringify(STATE); renderLive();
        toast(worn ? t("arm.cleared") : t("arm.saved", { armor: a.armor })); } catch (e) { toast(e.message); } }]);
    if (p.swapped) items.push(["sw.reset", "", () => swapPost(p, { reset: true }, t("sw.undone"))]);
    items.push(["lk.save", "", () => saveKitDialog(a)]);
    return kebab(items);
  }
  // quick swap: the profile's gear was off (an item you don't have, or one you do that WARMIND
  // didn't know about). Fixes this kit now and your profile's gear for the next one.
  const SLOT_TAB = { primary: "Primary", secondary: "Secondary", grenade: "Grenade", armor: "Armor", booster: "Booster", stratagem: "Stratagem" };
  async function swapPost(p, body, msg) {
    try { STATE = await jpost("/api/lobby/" + LID + "/player/" + p.id + "/swap", body, meRec().token); lastSig = JSON.stringify(STATE); renderLive(); if (msg) toast(msg); }
    catch (e) { toast(e.message); }
  }
  function swapDialog(p, slot, name) {
    const tab = (META.armory || []).find(tb => tb.slot === SLOT_TAB[slot]); if (!tab) return;
    const owned = p.owned == null ? null : new Set(p.owned);
    const inKit = new Set(slot === "stratagem" ? ((p.assignment || {}).stratagems || []) : []);
    const items = []; tab.groups.forEach(g => g.items.forEach(i => { if (i.name !== name) items.push(Object.assign({ group: g.group }, i)); }));
    items.sort((x, y) => ((owned && !owned.has(x.name)) - (owned && !owned.has(y.name))) || (inKit.has(x.name) - inKit.has(y.name)) || x.name.localeCompare(y.name));
    const kind = slot === "stratagem" ? "icon" : "img";
    const dlg = el("dialog", { class: "modal swapdlg", "aria-label": t("sw.title", { item: name }) });
    const x = el("button", { type: "button", class: "btn sm", "aria-label": t("gf.done") }, ["×"]); x.onclick = () => dlg.close();
    // what you have now, then type to find what you'd rather bring (pictures, your gear first)
    const now = el("div", { class: "swapnow" }, [el("span", { class: "pv" }, [pic(name, kind)]), el("span", { class: "t" }, [el("small", {}, [t("sw.now")]), el("b", {}, [name])])]);
    const q = el("input", { type: "search", placeholder: t("sw.search"), autocomplete: "off", "aria-label": t("sw.search") });
    let mineOnly = !!(owned && owned.size);
    const seg = el("div", { class: "seg", role: "group" });
    [["mine", t("sw.f.mine")], ["all", t("sw.f.all")]].forEach(([k, lab]) => { const b = el("button", { type: "button", "aria-pressed": String((k === "mine") === mineOnly) }, [lab]);
      b.onclick = () => { mineOnly = k === "mine"; seg.querySelectorAll("button").forEach(z => z.setAttribute("aria-pressed", String(z === b))); paint(); }; seg.appendChild(b); });
    const list = el("div", { class: "swaplist", role: "listbox" });
    const count = el("div", { class: "hint", style: "margin:6px 0 0" });
    const paint = () => { list.innerHTML = ""; const f = q.value.trim().toLowerCase();
      const hits = items.filter(i => (!f || i.name.toLowerCase().includes(f) || String(i.group || "").toLowerCase().includes(f)) && (!mineOnly || !owned || owned.has(i.name)));
      hits.slice(0, 120).forEach(i => {
        const taken = inKit.has(i.name);
        const b = el("button", { type: "button", class: "swapitem", role: "option", disabled: taken ? "" : null }, [el("span", { class: "pv" }, [pic(i.name, kind)]),
          el("span", { class: "t" }, [el("b", {}, [i.name]), el("small", { class: "grp" }, [i.group || ""]),
            taken ? el("small", {}, [t("sw.inkit")]) : owned && !owned.has(i.name) ? el("small", {}, [t("sw.notlisted")]) : null])]);
        b.onclick = () => { dlg.close(); swapPost(p, { slot, from: name, to: i.name }, t("sw.done", { from: name, to: i.name })); };
        list.appendChild(b); });
      if (!hits.length) list.appendChild(el("div", { class: "hint" }, [mineOnly ? t("sw.none.mine") : t("gf.empty")]));
      count.textContent = hits.length > 120 ? t("sw.more", { n: hits.length - 120 }) : ""; };
    q.oninput = paint; paint();
    const no = el("button", { type: "button", class: "btn sm red" }, ["✗ " + t("sw.notowned", { item: name })]);
    no.onclick = () => { dlg.close(); swapPost(p, { slot, from: name, not_owned: true }, t("sw.removed", { item: name })); };
    dlg.append(el("div", { class: "mhead" }, [el("b", {}, [t("sw.title", { item: name })]), x]),
      el("div", { class: "mbody" }, [now, q, owned && owned.size ? seg : null, list, count,
        el("div", { class: "swapno" }, [el("div", { class: "hint", style: "margin:0 0 6px" }, [t("sw.explain")]), no])].filter(Boolean)));
    dlg.addEventListener("close", () => dlg.remove());
    dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
    document.body.appendChild(dlg); dlg.showModal ? dlg.showModal() : dlg.setAttribute("open", "");
    setTimeout(() => q.focus(), 40);
  }
  async function setKitChoice(p, oid) {
    if (STATE.readiness && STATE.readiness.final && !confirm(t("kc.q"))) return;
    try { STATE = await jpost("/api/lobby/" + LID + "/player/" + p.id + "/kit", { loadout_id: oid }, meRec().token); lastSig = JSON.stringify(STATE); renderLive();
      toast(oid ? t("kc.set") : t("kc.cleared")); } catch (e) { toast(e.message); }
  }
  async function kitChoiceDialog(p) {
    const L = store.locker(); let lk; try { lk = await lget("/api/locker/" + L.id); } catch (e) { toast(e.message); return; }
    const dlg = el("dialog", { class: "modal", "aria-label": t("kc.use") });
    const x = el("button", { type: "button", class: "btn sm", "aria-label": t("gf.done") }, ["×"]); x.onclick = () => dlg.close();
    const list = el("div", { class: "stack", style: "gap:8px" });
    if (!lk.loadouts.length) list.appendChild(el("div", { class: "hint" }, [t("kc.none")]));
    lk.loadouts.forEach(o => { const k = o.kit || {}, rec = o.record;
      const b = el("button", { type: "button", class: "btn kcpick" + (o.id === p.kit_choice ? " primary" : "") }, [
        el("b", {}, [o.name]), el("small", {}, [[k.primary, k.secondary, k.grenade].filter(Boolean).join(" · ")]),
        el("small", {}, [(k.stratagems || []).join(" · ")]), rec ? el("small", { class: "rec" }, [loadoutRecordLine(rec)]) : null]);
      b.onclick = () => { dlg.close(); setKitChoice(p, o.id); }; list.appendChild(b); });
    dlg.append(el("div", { class: "mhead" }, [el("b", {}, [t("kc.use")]), x]), el("div", { class: "mbody" }, [el("div", { class: "hint", style: "margin:0 0 10px" }, [t("kc.hint")]), list]));
    dlg.addEventListener("close", () => dlg.remove());
    dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
    document.body.appendChild(dlg); dlg.showModal ? dlg.showModal() : dlg.setAttribute("open", "");
  }
  const loadoutRecordLine = r => t("kc.rec", { n: r.drops, k: r.kills != null ? nf(r.kills) : "—", d: r.deaths != null ? nf(r.deaths) : "—" }) + (r.medals ? " · 🎖 " + r.medals : "");

  function diverCard(p, mine, provisional) {
    const a = p.assignment;
    const card = el("article", { class: "dcard" + (mine ? " me" : "") }); card.style.setProperty("--acc", p.accent);
    const medal = p.aar && p.aar.verdict && p.aar.verdict.medal;
    card.appendChild(el("div", { class: "hd" }, [
      el("div", { class: "role" }, [a ? a.role : t("card.awaiting"), a && provisional ? tag("amber dash", t("brief.prov")) : null]),
      el("div", { class: "meta" }, [el("span", { class: "cs" }, [p.callsign]), "·", t("card.style", { style: styleLabel(p.play_style) }),
        mine ? tag("amber", t("common.you")) : null, medal ? tag("amber", "🎖 " + medal.id) : null]),
      a && a.compass ? el("div", { class: "cmini", title: t("cmp.title") }, [compassSvg([Object.assign({ color: p.accent }, a.compass)], 44, false), el("small", {}, [compassWord(a.compass)])]) : null,
      a && mine && store.locker() ? myKitChips(p, a) : null,
    ]));
    if (a && mine && store.locker()) { card.querySelector(".hd").classList.add("hasmenu"); card.querySelector(".hd").appendChild(myKitMenu(p, a)); }
    if (!a) return card;
    if (mine && p.want_role && p.want_role !== "any") {   // the role you asked for: got it, or who has it
      const wn = roleName(p.want_role);
      if (a.role === wn) card.appendChild(el("div", { class: "wantrole ok" }, ["✓ " + t("me.role.got", { role: wn })]));
      else { const h = (STATE.players || []).find(x => x.id !== p.id && x.assignment && x.assignment.role === wn);
        card.appendChild(el("div", { class: "wantrole" }, [h ? t("me.role.taken", { role: wn, who: h.callsign }) : t("me.role.not", { role: wn })])); }
    }
    const canSwap = mine && !!meRec();   // your own seat on this device: tap a piece to swap it
    const onSwap = canSwap ? (slot, name) => swapDialog(p, slot, name) : null;
    const swapSet = new Set(p.swaps || []);
    // a details row: tappable on your own card, glowing when it's a swap
    const tapRow = (li, slot, name) => { if (name && swapSet.has(name)) { li.classList.add("swapped"); li.setAttribute("title", t("sw.mark", { item: name })); }
      if (!onSwap || !name) return li;
      li.classList.add("swappable"); li.setAttribute("role", "button"); li.setAttribute("tabindex", "0"); li.setAttribute("aria-label", t("sw.title", { item: name }));
      li.addEventListener("click", e => { if (e.target.closest("a")) return; onSwap(slot, name); });
      li.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSwap(slot, name); } });
      li.appendChild(el("span", { class: "swapmark", "aria-hidden": "true" }, ["⇄"])); return li; };
    const swapFoot = () => { if (!canSwap) return null;
      const kids = [el("span", {}, [p.swapped ? t("sw.hint.on") : t("sw.hint")])];
      if (p.swapped) { const u = el("button", { type: "button", class: "btn sm" }, ["↺ " + t("sw.reset")]); u.onclick = () => swapPost(p, { reset: true }, t("sw.undone")); kids.push(u); }
      return el("div", { class: "swaphint" }, kids); };
    if (kitView === "screen") {
      card.appendChild(locker(a, onSwap, p.swaps));
      const sf = swapFoot(); if (sf) card.appendChild(sf);
    } else {
    const kit = el("ul", { class: "kit" });
    const row = (k, v, small, slot, name) => tapRow(el("li", {}, [el("span", { class: "sl" }, [t(k)]), el("span", { class: "vv" }, [v, small ? el("small", {}, [small]) : null])]), slot, name);
    kit.appendChild(row("card.primary", wk(a.primary), null, "primary", a.primary));
    kit.appendChild(row("card.secondary", wk(a.secondary), null, "secondary", a.secondary));
    kit.appendChild(row("card.grenade", wk(a.grenade), nadeLine(a), "grenade", a.grenade));
    const armorRow = row("card.armor", wk(a.armor), (has("w." + a.armor_weight) ? t("w." + a.armor_weight) : a.armor_weight) + " · " + a.armor_passive, "armor", a.armor);
    const pkey = "pe." + String(a.armor_passive).toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
    const eff = has(pkey) ? t(pkey) : META.passives && META.passives[a.armor_passive];
    if (eff) armorRow.querySelector(".vv").appendChild(el("small", { class: "eff" }, [eff]));   // the passive's wiki effect
    kit.appendChild(armorRow);
    kit.appendChild(row("card.booster", wk(a.booster), null, "booster", a.booster));
    (a.stratagems || []).forEach((s, i) => kit.appendChild(tapRow(el("li", {}, [
      el("span", { class: "sl" }, [i === 0 ? t("card.strats") : ""]),
      el("span", { class: "vv" }, [wk(s), s === a.growth_slot ? el("span", { class: "grow" }, [t("card.growth")]) : null]),
    ]), "stratagem", s)));
    card.appendChild(kit);
    const sf = swapFoot(); if (sf) card.appendChild(sf);
    }
    // a thin axis is fine only if a teammate holds it: say which, and flag the ones nobody does
    const mtx = (STATE.directive && STATE.directive.matrix) || {};
    if (a.thin_axes && a.thin_axes.length) {
      const held = a.thin_axes.filter(x => (mtx[x] || []).some(r => r !== a.role)), open = a.thin_axes.filter(x => !held.includes(x));
      if (held.length) card.appendChild(el("div", { class: "thin" }, [t("card.thin", { list: held.map(x => t("axis." + x)).join(", ") })]));
      if (open.length) card.appendChild(el("div", { class: "thin open" }, [t("card.thin.open", { list: open.map(x => t("axis." + x)).join(", ") })]));
    } else if (a.thin && a.thin.length) card.appendChild(el("div", { class: "thin" }, [t("card.thin", { list: a.thin.join(", ") })]));
    card.appendChild(a.why && a.why.length ? whyKit(p, a) : el("div", { class: "why" }, [
      (a.rationale_parts || []).map(x => tp(x, "")).filter(Boolean).join(" ") || a.rationale]));

    return card;
  }

  // ======================================================================= locker
  // A diver's own page across war tables: stat history, record + medals, saved loadouts, gear.
  function missionLabel() {
    const m = STATE && STATE.mission, md = m && (META.missions || []).find(x => x.id === m.mission_id);
    return md ? (md.name || md.display_name || "") : "";
  }
  function saveKitDialog(a) {
    const def = [missionLabel(), a.role].filter(Boolean).join(" · ") || t("lk.loadout");
    const name = el("input", { type: "text", maxlength: "40", value: def });
    const note = el("textarea", { rows: "3", maxlength: "400", placeholder: t("lk.note.ph") });
    const go = el("button", { type: "button", class: "btn primary" }, ["🗄 " + t("lk.save")]);
    const no = el("button", { type: "button", class: "btn" }, [t("fb.cancel")]);
    const dlg = el("dialog", { class: "modal", "aria-label": t("lk.save") });
    go.onclick = async () => {
      go.disabled = true;
      const m = (STATE && STATE.mission) || {};
      try {
        await lpost("/api/locker/" + store.locker().id + "/loadouts", { name: name.value, note: note.value,
          kit: { role: a.role, primary: a.primary, secondary: a.secondary, grenade: a.grenade, armor: a.armor, booster: a.booster, stratagems: a.stratagems },
          source: { lobby_id: LID || "", mission: missionLabel(), mode: m.mode || "", faction: m.faction || "", difficulty: String(m.difficulty || "") } });
        dlg.close(); toast(t("lk.saved"));
      } catch (e) { toast(e.message); go.disabled = false; }
    };
    no.onclick = () => dlg.close();
    dlg.append(el("div", { class: "mhead" }, [el("b", {}, [t("lk.save")])]),
      el("div", { class: "mbody" }, [el("span", { class: "label" }, [t("lk.name")]), name, el("span", { class: "label" }, [t("lk.note")]), note]),
      el("div", { class: "mfoot" }, [el("div", { class: "btnrow", style: "margin:0" }, [go, no])]));
    dlg.addEventListener("close", () => dlg.remove());
    document.body.appendChild(dlg); dlg.showModal ? dlg.showModal() : dlg.setAttribute("open", ""); name.select();
  }
  function lockerLine() {
    const href = "/?locker&from=" + encodeURIComponent(LID || "");
    const a = el("a", { class: "btn sm primary", href: href }, ["🗄 " + t("lk.open")]);
    a.onclick = e => { if (!gearDirty()) return; e.preventDefault(); guardGear(() => { location.href = href; }); };
    return el("div", { class: "lkline" }, [el("span", {}, [t("lk.line")]), a]);
  }
  // Home, first thing: set your profile (callsign → locker), or a welcome back with it
  function profilePanel() {
    const L = store.locker();
    if (L) {
      const box = el("div", { class: "welcome" }, [el("span", { class: "hint", style: "margin:0" }, [t("home.loading")])]);
      lget("/api/locker/" + L.id).then(lk => {
        box.innerHTML = "";
        box.append(el("div", {}, [el("div", { class: "label", style: "margin:0" }, [t("prof.welcome")]), el("div", { class: "big" }, [lk.callsign || "—"]),
          lk.play_style ? el("div", { class: "hint", style: "margin:2px 0 0" }, [styleLabel(lk.play_style)]) : null]),
          el("div", { class: "btnrow", style: "margin:0" }, [el("a", { class: "btn sm primary", href: "/?locker" }, ["🗄 " + t("lk.open")]),
            el("a", { class: "btn sm", href: "/?tab=roster" }, ["☰ " + t("ros.open")]),
            (() => { const b = el("button", { class: "btn sm", type: "button" }, [t("prof.signout")]); b.onclick = signOut; return b; })()]));
        if (!lk.has_pin) box.appendChild(pinSetter(L));
        try { const nw = sessionStorage.getItem("wm_chat_new"); if (nw) { sessionStorage.removeItem("wm_chat_new"); profileChat(nw, {}, null); } } catch (e) {}
      }).catch(() => { box.innerHTML = ""; box.appendChild(el("a", { class: "btn sm", href: "/?locker" }, ["🗄 " + t("lk.open")])); });
      return panel("SYS-P", t("prof.title"), {}, [box]);
    }
    const cs = el("input", { type: "text", maxlength: "24", placeholder: t("lk.callsign.ph"), autocomplete: "off", id: "prof-cs" });
    const up = fileBtn("", t("prof.upload"), true);
    let files = [];
    const picked = el("span", { class: "hint", style: "margin:0" });
    up.querySelector("input").onchange = ev => { files = Array.from(ev.target.files || []); picked.textContent = files.length ? "✓ " + t("prof.picked", { n: files.length }) : ""; };
    const go = el("button", { class: "btn primary", type: "button" }, ["➤ " + t("prof.go")]);
    const status = el("div", { class: "upstatus", role: "status", "aria-live": "polite" });
    go.onclick = async () => {
      const v = cs.value.trim(); if (!v) { cs.focus(); toast(t("prof.need")); return; }
      go.disabled = true;
      try {
        const r = await jpost("/api/locker", { callsign: v }); store.setLocker({ id: r.locker_id, key: r.locker_key });
        if (files.length) { const stop = workTicker(status, lines("tick.read.", 10)); try { const fd = new FormData(); files.forEach(f => fd.append("images", f)); await lfd("/api/locker/" + r.locker_id + "/career", fd); } finally { stop(); } }
        toast(t("prof.done", { name: v })); renderHome(); profileChat(v, {}, null);
      } catch (e) { toast(e.message); go.disabled = false; }
    };
    cs.addEventListener("keydown", e => { if (e.key === "Enter") go.click(); });
    return panel("SYS-P", t("prof.title"), { tone: "amber" }, [
      el("div", { class: "hint", style: "margin:0 0 10px" }, [t("prof.hint")]),
      el("div", { class: "field" }, [el("label", { class: "label", for: "prof-cs" }, [t("me.callsign")]), cs]),
      el("div", { class: "btnrow" }, [go, up]), picked, status,
      el("div", { class: "hint" }, [t("prof.later")]),
    ]);
  }

  // ---- the Profile tab: whoever is signed in on this device
  async function profilePane(pane) {
    const L = store.locker(); if (!L) return;
    const body = el("div", { class: "stack" }, [termLoading()]);
    pane.appendChild(body);
    try { LK = await lget("/api/locker/" + L.id); } catch (e) { body.innerHTML = ""; body.appendChild(el("div", { class: "alert" }, [e.message])); return; }
    body.innerHTML = "";
    const out = el("button", { class: "btn sm ghost", type: "button" }, [t("prof.signout")]); out.onclick = signOut;
    const link = el("button", { class: "btn sm ghost", type: "button" }, ["🔗 " + t("lk.copylink")]); link.onclick = () => copy(location.origin + "/?locker#locker=" + L.id + "." + L.key, t("lk.device.copied"));
    const tune = el("button", { class: "btn sm", type: "button" }, ["◈ " + t("pq.tune")]); tune.onclick = () => profileChat(LK.callsign, LK.prefs, () => renderHome());
    const arm = armorSelect((LK.prefs || {}).armor_set, null, null);
    arm.onchange = async () => { try { await setWorn(arm.value); toast(arm.value ? t("arm.saved", { armor: arm.value }) : t("arm.cleared")); } catch (e) { toast(e.message); } };
    body.appendChild(panel("ME-01", t("prof.title"), { status: LK.medals.length ? "🎖 " + LK.medals.length : "", statusKind: "warn", tone: "amber" }, [
      el("div", { class: "lkhead" }, [el("div", {}, [el("div", { class: "big" }, [LK.callsign || "—"]),
        el("div", { class: "hint", style: "margin:4px 0 0" }, [LK.play_style ? t("lk.style", { style: styleLabel(LK.play_style) }) : t("me.noread")])])]),
      LK.has_pin || setupPanelShown() ? null : pinSetter(L),
      el("div", { class: "prefline" }, [el("span", { class: "label", style: "margin:0" }, ["◈ " + t("pq.told")]), el("span", {}, [prefSummary(LK.prefs) || t("pq.nothing")]), tune]),
      (() => { const ss = styleSelect(LK.play_style, async v => { try { await lpost("/api/locker/" + L.id + "/prefs", { play_style: v }); LK.play_style = v; toast(t("me.style.saved", { style: styleLabel(v) })); } catch (e) { toast(e.message); } });
        const rs = roleSelect((LK.prefs || {}).role, async v => { try { await lpost("/api/locker/" + L.id + "/prefs", { role: v }); toast(v === "any" ? t("me.role.cleared") : t("me.role.saved", { role: roleName(v) })); } catch (e) { toast(e.message); } });
        return el("div", { class: "grid2 prefpick", style: "margin-top:10px" }, [
          el("div", { class: "field" }, [el("span", { class: "label" }, [t("me.style")]), ss.sel, ss.hint]),
          el("div", { class: "field" }, [el("span", { class: "label" }, [t("me.role")]), rs.sel, rs.hint])]); })(),
      el("div", { class: "field", style: "margin-top:10px" }, [el("span", { class: "label" }, ["📌 " + t("arm.pick")]), searchable(arm, { pic: "img", title: t("arm.pick") })]),
      el("div", { class: "btnrow" }, [el("a", { class: "btn sm", href: "/?locker" }, ["🗄 " + t("lk.open")]), link, out]),
    ]));
    const su = profileSetup(L); if (su) body.insertBefore(su, body.firstChild);
    const tun = lkTuning(); if (tun) body.appendChild(tun);
    const car = lkCarousel(LK.loadouts, { editable: true, after: async () => { const y = window.scrollY; await renderHome(); window.scrollTo(0, y); } }); if (car) body.appendChild(car);
    body.appendChild(lkStats());
    body.appendChild(lkRecord());
    body.appendChild(discordPanel(L));
    try { const nw = sessionStorage.getItem("wm_chat_new"); if (nw) { sessionStorage.removeItem("wm_chat_new"); profileChat(nw, {}, null); } } catch (e) {}
  }

  // first run: the three things that make kits fit you, each one tap from here, until they're done
  const setupPanelShown = () => !((LK.history || []).length > 0 && LK.gear_set && LK.has_pin);
  function profileSetup(L) {
    const career = (LK.history || []).length > 0, gear = !!LK.gear_set, pin = !!LK.has_pin;
    if (career && gear && pin) return null;
    const again = async () => { const y = window.scrollY; await renderHome(); window.scrollTo(0, y); };
    const step = (done, n, title, desc, acts) => el("div", { class: "sustep" + (done ? " done" : "") }, [
      el("span", { class: "sudot", "aria-hidden": "true" }, [done ? "✓" : String(n)]),
      el("div", {}, [el("b", {}, [title]), done || !desc ? null : el("div", { class: "hint", style: "margin:2px 0 6px" }, [desc]), done ? null : el("div", { class: "btnrow", style: "margin:0" }, acts)])]);
    const up = fileBtn("sm primary", "🖼 " + t("su.career.btn"), true), st = el("div", { class: "upstatus", role: "status", "aria-live": "polite" });
    up.querySelector("input").onchange = async ev => {
      const list = Array.from(ev.target.files || []); if (!list.length || busy) return;
      busy = true; const stop = workTicker(st, lines("tick.read.", 10));
      try { const fd = new FormData(); list.forEach(f => fd.append("images", f)); const r = await lfd("/api/locker/" + L.id + "/career", fd); stop();
        if (r.ok === false) setStatus(st, "warn", r.over_budget ? r.vision_error : t("me.reread.bad")); else { toast(t("lk.stats.saved")); busy = false; await again(); } }
      catch (e) { stop(); setStatus(st, "err", e.message); } finally { stop(); busy = false; }
    };
    const wb = el("a", { class: "btn sm primary", href: "/?locker" }, ["⚡ " + t("su.gear.btn")]);
    wb.onclick = () => { try { localStorage.setItem("wm_lktab", "gear"); } catch (e) {} };
    const all = el("button", { class: "btn sm", type: "button" }, ["◇ " + t("gear.everything")]);
    all.onclick = async () => { all.disabled = true; try { await lpost("/api/locker/" + L.id + "/gear", { owned: null }); toast(t("su.gear.all")); await again(); } catch (e) { toast(e.message); all.disabled = false; } };
    return panel("ME-00", t("su.title"), { tone: "amber", status: [career, gear, pin].filter(Boolean).length + "/3", statusKind: "warn" }, [
      el("div", { class: "hint", style: "margin:0 0 10px" }, [t("su.hint")]),
      step(career, 1, t("su.career"), t("su.career.d"), [up]), career ? null : st,
      step(gear, 2, t("su.gear"), t("su.gear.d"), [wb, all]),
      step(pin, 3, t("su.pin"), null, pin ? [] : [pinSetter(L)])]);
  }

  // WARMIND on Discord: links unfurl into live cards anywhere; the app adds /warmind to your own
  // Discord account (no server admin needed)
  function discordPanel(L) {
    const inst = (META.discord || {}).install;
    const card = el("button", { class: "btn sm", type: "button" }, ["🔗 " + t("dc.mycard")]);
    card.onclick = () => LK && LK.public === false ? toast(t("dc.private")) : copy(location.origin + "/?roster=" + L.id, t("dc.copied"));
    return panel("DC-01", t("dc.title"), {}, [
      el("div", { class: "hint", style: "margin:0 0 10px" }, [t("dc.hint")]),
      inst ? el("div", { class: "hint", style: "margin:0 0 10px" }, [t("dc.add.hint")]) : null,
      el("div", { class: "btnrow", style: "margin:0" }, [inst ? el("a", { class: "btn sm primary", href: inst, target: "_blank", rel: "noopener" }, [t("dc.add")]) : null, card]),
    ]);
  }

  function pinSetter(L) {
    const pin = el("input", { type: "password", maxlength: "8", inputmode: "numeric", placeholder: "••••", "aria-label": t("gate.pin") });
    const b = el("button", { class: "btn sm primary", type: "button" }, ["🔒 " + t("prof.setpin")]);
    b.onclick = async () => { if (!/^[0-9]{4,8}$/.test(pin.value)) { pin.focus(); toast(t("gate.pin.need")); return; }
      try { await lpost("/api/locker/" + L.id + "/pin", { pin: pin.value }); toast(t("prof.pin.saved")); wrap.remove(); } catch (e) { toast(e.message); } };
    const wrap = el("div", { class: "pinset" }, [el("div", { class: "hint", style: "margin:0 0 6px" }, [t("prof.nopin")]), el("div", { class: "joincode pinrow" }, [pin, b])]);
    return wrap;
  }

  function lockerHomePanel() {
    const L = store.locker();
    const b = el("a", { class: "btn primary", href: "/?locker" }, ["🗄 " + t(L ? "lk.open" : "lk.create")]);
    if (!L) b.onclick = async e => { e.preventDefault(); try { const r = await jpost("/api/locker", {}); store.setLocker({ id: r.locker_id, key: r.locker_key }); location.href = "/?locker"; } catch (er) { toast(er.message); } };
    return panel("SYS-L", t("lk.title"), {}, [el("div", { class: "hint", style: "margin:0 0 10px" }, [t("lk.home.hint")]), el("div", { class: "btnrow", style: "margin:0" }, [b])]);
  }

  let lkEdit = false;
  let LK = null, lkTab = (() => { try { return localStorage.getItem("wm_lktab") || "stats"; } catch (e) { return "stats"; } })();
  async function loadLocker() {
    const L = store.locker();
    LK = await lget("/api/locker/" + L.id);
    paintLocker();
  }
  async function renderLocker() {
    app.innerHTML = ""; app.className = "stack";
    const L = store.locker();
    if (!L) {
      app.appendChild(lockerHomePanel());
      app.appendChild(el("div", { class: "btnrow", style: "justify-content:center" }, [el("a", { class: "btn sm", href: "/" }, [t("cmd.home")])]));
      return;
    }
    app.appendChild(termLoading());
    try { await loadLocker(); }
    catch (e) {
      app.innerHTML = "";
      app.appendChild(panel("ERR", t("lk.title"), { tone: "red" }, [el("div", { class: "hint" }, [t("lk.missing")]),
        el("div", { class: "btnrow" }, [(() => { const b = el("button", { class: "btn", type: "button" }, [t("lk.create")]);
          b.onclick = async () => { const r = await jpost("/api/locker", {}); store.setLocker({ id: r.locker_id, key: r.locker_key }); renderLocker(); }; return b; })()])]));
    }
  }
  const dt = ts => new Date(ts * 1000).toLocaleDateString(LANG, { month: "short", day: "numeric", year: "numeric" });
  function paintLocker() {
    if (!LK) return;
    const y = window.scrollY;
    app.innerHTML = ""; app.className = "stack";
    const L = store.locker();
    // header: the callsign as the title; the name field only in edit mode (or while there's no name yet)
    const editing = lkEdit || !LK.callsign;
    const nameIn = el("input", { type: "text", maxlength: "24", value: LK.callsign || "", placeholder: t("lk.callsign.ph"), autocomplete: "off" });
    const nameBtn = el("button", { class: "btn sm primary", type: "button" }, ["✓ " + t("lk.savename")]);
    nameBtn.onclick = async () => { const v = nameIn.value.trim(); if (!v) { nameIn.focus(); return; } try { await lpost("/api/locker/" + L.id + "/callsign", { callsign: v }); lkEdit = false; toast(t("toast.renamed")); await loadLocker(); } catch (e) { toast(e.message); } };
    nameIn.onkeydown = e => { if (e.key === "Enter") nameBtn.click(); if (e.key === "Escape" && LK.callsign) { lkEdit = false; paintLocker(); } };
    const cancel = el("button", { class: "btn sm", type: "button" }, [t("fb.cancel")]);
    cancel.onclick = () => { lkEdit = false; paintLocker(); };
    const editBtn = el("button", { class: "btn sm", type: "button" }, ["✎ " + t("lk.edit")]);
    editBtn.onclick = () => { lkEdit = true; paintLocker(); };
    const up = fileBtn("", t("me.upload_new"), true);
    const status = el("div", { class: "upstatus", role: "status", "aria-live": "polite" });
    up.querySelector("input").onchange = async ev => {
      const list = Array.from(ev.target.files || []); if (!list.length || busy) return;
      busy = true; const stop = workTicker(status, lines("tick.read.", 10));
      try { const fd = new FormData(); list.forEach(f => fd.append("images", f)); const r = await lfd("/api/locker/" + L.id + "/career", fd); stop();
        if (r.ok === false) setStatus(status, "warn", r.over_budget ? r.vision_error : t("me.reread.bad")); else { toast(t("lk.stats.saved")); busy = false; await loadLocker(); } }
      catch (e) { stop(); setStatus(status, "err", e.message); } finally { stop(); busy = false; }
    };
    const dev = el("button", { class: "btn sm", type: "button" }, ["🔗 " + t("lk.copylink")]);
    dev.onclick = () => copy(location.origin + "/?locker#locker=" + L.id + "." + L.key, t("lk.device.copied"));
    // way out: back to the war table you came from, or the home page
    const go = href => e => { if (!gearDirty()) return; e.preventDefault(); guardGear(() => { location.href = href; }); };
    let last = null; try { last = JSON.parse(localStorage.getItem("wm_last_lobby")); } catch (e) {}
    const from = new URLSearchParams(location.search).get("from") || (last && last.id);
    if (from) { const a = el("a", { class: "btn primary sm", href: "/?l=" + from }, ["← " + t("lk.back", { name: (last && last.id === from && last.name) || from })]); a.onclick = go("/?l=" + from);
      app.appendChild(el("div", { class: "lknav" }, [a])); }
    app.appendChild(sectionTabs("me", "locker"));
    const home = el("a", { class: "btn sm", href: "/" }, [t("cmd.home")]);
    home.onclick = go("/");
    const head = editing
      ? el("div", { class: "grid2", style: "align-items:end" }, [el("div", { class: "field" }, [el("span", { class: "label" }, [t("me.callsign")]), nameIn]),
          el("div", { class: "field" }, [el("div", { class: "btnrow", style: "margin:0" }, LK.callsign ? [nameBtn, cancel] : [nameBtn])])])
      : el("div", { class: "lkhead" }, [el("div", {}, [el("div", { class: "big" }, [LK.callsign]),
          el("div", { class: "hint", style: "margin:4px 0 0" }, [LK.play_style ? t("lk.style", { style: styleLabel(LK.play_style) }) : t("me.noread")])]), editBtn]);
    app.appendChild(panel("LKR-01", t("lk.title"), { status: LK.medals.length ? "🎖 " + LK.medals.length : "", statusKind: "warn", tone: "amber" }, [
      head,
      el("div", { class: "btnrow" }, [up, dev]), status,
      el("div", { class: "prefline" }, [el("span", { class: "label", style: "margin:0" }, ["◈ " + t("pq.told")]),
        el("span", {}, [prefSummary(LK.prefs) || t("pq.nothing")]),
        (() => { const sel = armorSelect((LK.prefs || {}).armor_set, null, null);
          sel.onchange = async () => { try { await setWorn(sel.value); LK.prefs = Object.assign({}, LK.prefs, { armor_set: sel.value || undefined }); toast(sel.value ? t("arm.saved", { armor: sel.value }) : t("arm.cleared")); } catch (e) { toast(e.message); } };
          return el("div", { class: "field", style: "flex:1 1 100%;margin:6px 0 0" }, [el("span", { class: "label" }, ["📌 " + t("arm.pick")]), sel, el("div", { class: "hint", style: "margin:4px 0 0" }, [t("arm.hint")])]); })(),
        (() => { const b = el("button", { class: "btn sm", type: "button" }, ["◈ " + t("pq.tune")]); b.onclick = () => profileChat(LK.callsign, LK.prefs, p => { LK.prefs = p; paintLocker(); }); return b; })()]),
      el("div", { class: "hint" }, [t("lk.private")]),
      (() => {   // the open roster: listed unless you opt out
        const seg = el("div", { class: "seg", role: "group", "aria-label": t("ros.show") });
        [[true, t("mis.think.on")], [false, t("mis.think.off")]].forEach(([v, label]) => {
          const b = el("button", { type: "button", "aria-pressed": String(LK.public === v) }, [label]);
          b.onclick = async () => { try { await lpost("/api/locker/" + L.id + "/visibility", { public: v }); LK.public = v; seg.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b))); toast(t(v ? "ros.shown" : "ros.hidden")); } catch (e) { toast(e.message); } };
          seg.appendChild(b);
        });
        return el("div", { class: "field", style: "margin-top:12px" }, [el("span", { class: "label" }, ["☰ " + t("ros.show")]), seg,
          el("div", { class: "hint" }, [t("ros.show.hint")]), el("a", { class: "btn sm", href: "/?tab=roster", style: "margin-top:8px" }, ["☰ " + t("ros.open")])]);
      })(),
    ]));
    if (editing && !LK.callsign) setTimeout(() => nameIn.focus(), 0);
    // up top: a carousel of saved loadouts, then the stats
    app.appendChild(lkCarousel(null, { editable: true }));
    { const tun = lkTuning(); if (tun) app.appendChild(tun); }
    app.appendChild(lkStats());
    // sub-tabs
    const tabs = [["record", t("lk.tab.record") + (LK.medals.length ? " 🎖" + LK.medals.length : "")],
      ["loadouts", t("lk.tab.loadouts") + " " + LK.loadouts.length], ["gear", t("lk.tab.gear")]];
    const bar = el("div", { class: "seg subtabs", role: "tablist" });
    const body = el("div");
    const show = k => {
      lkTab = k; try { localStorage.setItem("wm_lktab", k); } catch (e) {}
      bar.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.k === k)));
      body.innerHTML = ""; body.appendChild(({ record: lkRecord, loadouts: lkLoadouts, gear: lkGear })[k]());
    };
    tabs.forEach(([k, label]) => { const b = el("button", { type: "button", "data-k": k }, [label]); b.onclick = () => guardGear(() => show(k)); bar.appendChild(b); });
    app.appendChild(bar); app.appendChild(body);
    show(tabs.some(x => x[0] === lkTab) ? lkTab : "record");
    window.scrollTo(0, y);
  }
  // a ⋮ button with a small menu; closes on pick, outside tap or Escape
  function kebab(items) {
    const menu = el("div", { class: "kmenu", role: "menu" });
    const btn = el("button", { class: "kebab", type: "button", "aria-label": t("common.more"), "aria-haspopup": "menu", "aria-expanded": "false" }, ["⋮"]);
    const wrap = el("div", { class: "kwrap" }, [btn, menu]);
    // open, the menu moves to the top of the page (under its button), so no panel, tab bar or blur layer covers it
    const close = () => { wrap.classList.remove("open"); menu.classList.remove("float"); btn.setAttribute("aria-expanded", "false");
      if (menu.parentNode !== wrap) wrap.appendChild(menu);
      document.removeEventListener("click", outside, true); document.removeEventListener("keydown", esc); window.removeEventListener("scroll", close, true); };
    const outside = e => { if (!wrap.contains(e.target) && !menu.contains(e.target)) close(); };
    const esc = e => { if (e.key === "Escape") { close(); btn.focus(); } };
    btn.onclick = e => { e.stopPropagation(); if (wrap.classList.contains("open")) return close();
      wrap.classList.add("open"); btn.setAttribute("aria-expanded", "true");
      const r = btn.getBoundingClientRect(); document.body.appendChild(menu); menu.classList.add("float");
      menu.style.top = Math.round(r.bottom + 4) + "px"; menu.style.right = Math.max(8, Math.round(innerWidth - r.right)) + "px";
      const mh = menu.getBoundingClientRect().height; if (r.bottom + 4 + mh > innerHeight - 70 && r.top - 4 - mh > 0) menu.style.top = Math.round(r.top - 4 - mh) + "px";   // no room below: open upward
      document.addEventListener("click", outside, true); document.addEventListener("keydown", esc); window.addEventListener("scroll", close, true);
      const f = menu.querySelector("button"); if (f) f.focus(); };
    items.forEach(([k, cls, fn]) => { const b = el("button", { class: "kitem " + cls, type: "button", role: "menuitem" }, [has(k) ? t(k) : k]);
      b.onclick = () => { close(); fn(); }; menu.appendChild(b); });
    return wrap;
  }

  // a saved loadout as a 1200x675 picture (armour, weapons, grenades carried, booster, stratagems),
  // shared through the phone's share sheet (Discord, Messages…) or downloaded
  const imgOf = src => new Promise(res => { if (!src) return res(null); const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
  async function shareLoadoutPng(o, callsign) {
    const k = o.kit || {}, P = META.pics || {};
    try { await document.fonts.ready; } catch (e) {}
    const W = 1200, H = 675, c = document.createElement("canvas"); c.width = W; c.height = H;
    const g = c.getContext("2d");
    const C = { bg: "#040604", panel: "#0a110b", line: "rgba(120,255,170,.22)", line2: "rgba(120,255,170,.45)", ink: "#dff5df", ink2: "#a5c3a6", muted: "#6e8c70", green: "#78ffaa", amber: "#ff9a3c" };
    const font = (w, px, fam) => (g.font = `${w} ${px}px ${fam === "h" ? "'Chakra Petch', sans-serif" : "'JetBrains Mono', monospace"}`);
    const fitText = (txt, x, y, max) => { txt = String(txt || ""); if (g.measureText(txt).width <= max) return g.fillText(txt, x, y);
      while (txt && g.measureText(txt + "…").width > max) txt = txt.slice(0, -1); g.fillText(txt + "…", x, y); };
    const box = (x, y, w, h) => { g.fillStyle = C.panel; g.fillRect(x, y, w, h); g.strokeStyle = C.line; g.lineWidth = 1.5; g.strokeRect(x + .5, y + .5, w - 1, h - 1); };
    const contain = (im, x, y, w, h) => { if (!im) return; const r = Math.min(w / (im.naturalWidth || w), h / (im.naturalHeight || h)); const iw = (im.naturalWidth || w) * r, ih = (im.naturalHeight || h) * r;
      g.drawImage(im, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih); };
    g.fillStyle = C.bg; g.fillRect(0, 0, W, H);
    g.strokeStyle = "rgba(120,255,170,.035)"; for (let y = 0; y < H; y += 4) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.strokeStyle = C.line2; g.lineWidth = 2; g.beginPath(); g.moveTo(46, 24); g.lineTo(W - 24, 24); g.lineTo(W - 24, H - 46); g.lineTo(W - 46, H - 24); g.lineTo(24, H - 24); g.lineTo(24, 46); g.closePath(); g.stroke();
    g.fillStyle = C.green; font(800, 22, "m"); g.fillText("WARMIND", 56, 66);
    g.textAlign = "right"; font(700, 20, "m"); g.fillText(t("lk.png.kicker").toUpperCase(), W - 56, 66); g.textAlign = "left";
    g.fillStyle = C.ink; font(700, 48, "h"); fitText(o.name || k.role || "Loadout", 56, 124, W - 112);
    const src = o.source || {};
    g.fillStyle = C.amber; font(700, 22, "m"); const nm = String(o.name || "").toLowerCase();
    fitText([k.role, callsign, src.mission, src.mode ? t("mode." + src.mode) : ""].filter(x => x && !nm.includes(String(x).toLowerCase())).join(" · "), 56, 160, W - 112);
    const pics = await Promise.all([k.armor, k.primary, k.secondary, k.grenade, k.booster].map(n => imgOf((P[n] || {}).img || (P[n] || {}).icon)));
    const sicons = await Promise.all((k.stratagems || []).map(n => imgOf((P[n] || {}).icon || (P[n] || {}).img)));
    // armour
    box(56, 186, 300, 404); contain(pics[0], 76, 206, 260, 300);
    g.fillStyle = C.ink; font(700, 20, "m"); fitText(k.armor || "—", 72, 540, 270);
    g.fillStyle = C.amber; font(500, 16, "m"); fitText([has("w." + k.armor_weight) ? t("w." + k.armor_weight) : k.armor_weight, k.armor_passive].filter(Boolean).join(" · "), 72, 566, 270);
    // weapons, grenade, booster
    const tiles = [["card.primary", k.primary, statLine(itemStats(k.primary)), pics[1]], ["card.secondary", k.secondary, statLine(itemStats(k.secondary)), pics[2]],
                   ["card.grenade", k.grenade, nadeLine(k), pics[3]], ["card.booster", k.booster, "", pics[4]]];
    tiles.forEach(([lab, name, st, im], i) => {
      const x = 376 + (i % 2) * 390, y = 186 + Math.floor(i / 2) * 148, w = 378, h = 136;
      box(x, y, w, h); contain(im, x + 12, y + 12, 140, h - 24);
      g.fillStyle = C.muted; font(700, 14, "m"); g.fillText(t(lab).toUpperCase(), x + 166, y + 30);
      g.fillStyle = C.ink; font(700, 20, "m"); fitText(name || "—", x + 166, y + 64, w - 180);
      if (st) { g.fillStyle = C.ink2; font(400, 14, "m"); fitText(st, x + 166, y + 92, w - 180); }
    });
    // stratagems
    (k.stratagems || []).slice(0, 4).forEach((n, i) => {
      const x = 376 + i * 195, y = 482, w = 183, h = 108;
      box(x, y, w, h); contain(sicons[i], x + 10, y + 14, 64, 64);
      g.fillStyle = C.ink; font(600, 15, "m");
      const words = String(n).split(" "), lines = [""]; words.forEach(wd => { const cur = lines[lines.length - 1]; if (g.measureText((cur + " " + wd).trim()).width > w - 92 && cur) lines.push(wd); else lines[lines.length - 1] = (cur + " " + wd).trim(); });
      lines.slice(0, 3).forEach((ln, j) => fitText(ln, x + 84, y + 36 + j * 20, w - 92));
    });
    g.fillStyle = C.muted; font(400, 16, "m"); g.fillText(location.host, 56, H - 48);
    const blob = await new Promise(r => c.toBlob(r, "image/png"));
    if (!blob) { toast(t("lk.png.fail")); return; }
    const file = new File([blob], "warmind-loadout-" + String(o.name || "kit").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40) + ".png", { type: "image/png" });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: o.name || "WARMIND" }); return; }
    } catch (e) { if (e && e.name === "AbortError") return; }
    const a = el("a", { href: URL.createObjectURL(blob), download: file.name }); document.body.appendChild(a); a.click(); a.remove();
    toast(t("lk.png.saved"));
  }

  function lkCarousel(list, opts) {
    opts = opts || {};
    const L = list || LK.loadouts || [];
    if (!L.length && opts.readonly) return null;
    if (!L.length) {
      const b = el("button", { class: "btn primary sm", type: "button" }, ["＋ " + t("lk.new")]); b.onclick = () => buildKitDialog(null, opts.after);
      return panel("LKR-00", t("lk.tab.loadouts"), {}, [el("div", { class: "hint", style: "margin:0 0 10px" }, [t("lk.loadouts.none")]), el("div", { class: "btnrow", style: "margin:0" }, [b])]);
    }
    const track = el("div", { class: "lkcar", tabindex: "0", "aria-label": t("lk.tab.loadouts") });
    L.forEach(o => {
      const src = o.source || {};
      const card = el("article", { class: "dcard lkslide" }); card.style.setProperty("--acc", "#ff9a3c");
      card.appendChild(el("div", { class: "hd" }, [el("div", { class: "role" }, [o.kit.role || o.name]),
        el("div", { class: "meta" }, [o.kit.role && o.name !== o.kit.role ? el("span", { class: "cs" }, [o.name]) : null,
          [src.mission, src.mode ? t("mode." + src.mode) : ""].filter(Boolean).map(x => " · " + x).join("")])]));
      card.appendChild(locker(o.kit));
      if (o.note) card.appendChild(el("div", { class: "why" }, [o.note]));
      card.appendChild(el("div", { class: "lkrecline" }, [o.record ? "⚔ " + loadoutRecordLine(o.record) : t("kc.norec")]));
      // ⋮ menu: Edit / Share as PNG / Delete (share only on someone else's profile)
      const items = [];
      const after = opts.after || loadLocker;
      if (opts.editable) items.push(["lk.edit", "", () => buildKitDialog(o, after)]);
      items.push(["lk.sharepng", "", () => shareLoadoutPng(o, opts.callsign || (LK && LK.callsign) || "")]);
      if (opts.editable) items.push(["lk.delete", "red", async () => { if (!confirm(t("lk.delete.confirm", { name: o.name }))) return;
        try { await lpost("/api/locker/" + store.locker().id + "/loadouts/" + o.id + "/delete", {}); toast(t("lk.deleted")); await after(); } catch (e) { toast(e.message); } }]);
      card.querySelector(".hd").appendChild(kebab(items));
      track.appendChild(card);
    });
    const count = el("span", { class: "lkcount" }, ["1 / " + L.length]);
    const step = d => { const w = (track.firstElementChild || {}).offsetWidth || 300; track.scrollBy({ left: d * (w + 12), behavior: "smooth" }); };
    const prev = el("button", { class: "btn sm", type: "button", "aria-label": "‹" }, ["‹"]); prev.onclick = () => step(-1);
    const next = el("button", { class: "btn sm", type: "button", "aria-label": "›" }, ["›"]); next.onclick = () => step(1);
    track.addEventListener("scroll", () => { const w = ((track.firstElementChild || {}).offsetWidth || 300) + 12; count.textContent = (Math.round(track.scrollLeft / w) + 1) + " / " + L.length; }, { passive: true });
    track.addEventListener("keydown", e => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); });
    const neu = opts.readonly ? null : el("button", { class: "btn sm", type: "button" }, ["＋ " + t("lk.new")]); if (neu) neu.onclick = () => buildKitDialog(null, opts.after);
    return panel("LKR-00", t("lk.tab.loadouts"), { status: String(L.length), statusKind: "info" }, [track,
      el("div", { class: "lkcarnav" }, [prev, count, next, el("span", { style: "flex:1" }), neu])]);
  }
  // ======================================================================= profile chat
  // WARMIND asks a few questions; the answers lean the kits in Optimize / Fun / Improvement
  const PREF_Q = [
    ["vibe", ["boom", "precision", "stealth", "hold", "any"]],
    ["focus", ["at", "ch", "st", "support", "scout", "any"]],
    ["armor", ["Light", "Medium", "Heavy", "any"]],
    ["front", ["terminids", "automatons", "illuminate", "any"]],
  ];
  const prefLabel = (k, v) => t("pq." + k + "." + v);
  // every armour set, by weight, with its passive ("the armour I wear")
  function armorSets(owned) {
    const tb = (META.armory || []).find(x => x.slot === "Armor"); if (!tb) return [];
    const own = owned ? new Set(owned) : null;
    return tb.groups.map(g => ({ weight: g.group, items: g.items.filter(i => !own || own.has(i.name) || i.source === "Helldivers Mobilize") }));
  }
  function armorSelect(cur, owned, weight) {
    const sel = el("select", { "aria-label": t("arm.pick") }, [el("option", { value: "" }, [t("arm.auto")])]);
    armorSets(owned).forEach(g => { if (weight && weight !== "any" && g.weight !== weight) return;
      const og = el("optgroup", { label: has("w." + g.weight) ? t("w." + g.weight) : g.weight });
      g.items.forEach(i => og.appendChild(el("option", { value: i.name }, [i.name + (i.passive ? " · " + i.passive : "")]))); sel.appendChild(og); });
    sel.value = cur || ""; return sel;
  }
  async function setWorn(name) {
    const L = store.locker(); if (!L) return false;
    await lpost("/api/locker/" + L.id + "/prefs", { armor_set: name || "" }); return true;
  }
  const prefSummary = p => PREF_Q.map(([k]) => p && p[k] && p[k] !== "any" ? prefLabel(k, p[k]) : null).concat(p && p.armor_set ? ["📌 " + p.armor_set] : []).filter(Boolean).join(" · ");
  function profileChat(callsign, prefs, done) {
    const L = store.locker(); if (!L) return;
    const ans = Object.assign({}, prefs || {});
    const dlg = el("dialog", { class: "modal chat", "aria-label": t("pq.title") });
    const x = el("button", { type: "button", class: "btn sm", "aria-label": t("gf.done") }, ["×"]); x.onclick = () => dlg.close();
    const log = el("div", { class: "chatlog", role: "log", "aria-live": "polite" });
    const choices = el("div", { class: "chatpick" });
    const say = (who, text) => { log.appendChild(el("div", { class: "bub " + who }, [text])); log.scrollTop = log.scrollHeight; };
    let i = 0;
    const ask = () => {
      choices.innerHTML = "";
      if (i >= PREF_Q.length) {
        say("wm", t("pq.done", { name: callsign || "" }));
        const out = Object.assign({}, ans); delete out.__setAsked;
        lpost("/api/locker/" + L.id + "/prefs", out).then(r => { if (done) done(r.prefs || out); }).catch(e => toast(e.message));
        const ok = el("button", { class: "btn primary", type: "button" }, ["✓ " + t("pq.close")]); ok.onclick = () => dlg.close(); choices.appendChild(ok);
        return;
      }
      const [k, opts] = PREF_Q[i];
      if (k === "front" && !ans.__setAsked) {   // between armour and front: the exact set they wear
        ans.__setAsked = true;
        say("wm", t("arm.q"));
        const sel = armorSelect(ans.armor_set, null, ans.armor); sel.style.flex = "1 1 100%";
        const yes = el("button", { type: "button", class: "btn sm primary" }, ["📌 " + t("arm.wear")]);
        const no = el("button", { type: "button", class: "btn sm" }, [t("arm.auto")]);
        yes.onclick = () => { if (!sel.value) { sel.focus(); return; } ans.armor_set = sel.value; say("me", "📌 " + sel.value); setTimeout(ask, 280); };
        no.onclick = () => { ans.armor_set = ""; say("me", t("arm.auto")); setTimeout(ask, 280); };
        choices.append(sel, yes, no);
        return;
      }
      say("wm", t("pq." + k + ".q", { name: callsign || "" }));
      opts.forEach(v => { const b = el("button", { type: "button", class: "btn sm" + (ans[k] === v ? " primary" : "") }, [prefLabel(k, v)]);
        b.onclick = () => { ans[k] = v; say("me", prefLabel(k, v)); i++; setTimeout(ask, 280); }; choices.appendChild(b); });
    };
    dlg.append(el("div", { class: "mhead" }, [el("b", {}, ["◈ " + t("pq.title")]), x]), el("div", { class: "mbody" }, [log, choices]));
    dlg.addEventListener("close", () => dlg.remove());
    document.body.appendChild(dlg); dlg.showModal ? dlg.showModal() : dlg.setAttribute("open", "");
    say("wm", t("pq.hello", { name: callsign || "" })); setTimeout(ask, 350);
  }

  // ======================================================================= compass (#30)
  // quiet <-> loud across, hold <-> push up; one dot per diver, a ring for the squad
  function compassSvg(points, size, labels) {
    const S = size, c = S / 2, r = S / 2 - (labels ? 18 : 4);
    const ns = "http://www.w3.org/2000/svg";
    const mk = (tag, a) => { const n = document.createElementNS(ns, tag); for (const k in a) if (a[k] != null) n.setAttribute(k, a[k]); return n; };
    const svg = mk("svg", { viewBox: labels ? "-64 -18 " + (S + 128) + " " + (S + 36) : "0 0 " + S + " " + S, width: labels ? "100%" : S, height: labels ? null : S, class: "compass", role: "img",
      "aria-label": t("cmp.title") + ": " + points.map(p => (p.label || "") + " " + t("cmp.say", { loud: Math.round(p.loud * 100), push: Math.round(p.push * 100) })).join("; ") });
    svg.appendChild(mk("circle", { cx: c, cy: c, r: r, class: "cring" }));
    svg.appendChild(mk("circle", { cx: c, cy: c, r: r / 2, class: "cring2" }));
    svg.appendChild(mk("line", { x1: c - r, y1: c, x2: c + r, y2: c, class: "caxis" }));
    svg.appendChild(mk("line", { x1: c, y1: c - r, x2: c, y2: c + r, class: "caxis" }));
    if (labels) [["cmp.loud", c + r + 2, c + 4, "start"], ["cmp.quiet", c - r - 2, c + 4, "end"], ["cmp.push", c, c - r - 6, "middle"], ["cmp.hold", c, c + r + 14, "middle"]].forEach(([k, x, y, a]) => {
      const tx = mk("text", { x: x, y: y, "text-anchor": a, class: "clab" }); tx.textContent = t(k); svg.appendChild(tx); });
    points.forEach(p => {
      const x = c + p.loud * r * 0.92, y = c - p.push * r * 0.92;
      if (p.squad) { svg.appendChild(mk("circle", { cx: x, cy: y, r: labels ? 9 : 5, class: "csq" })); return; }
      const d = mk("circle", { cx: x, cy: y, r: labels ? 6 : 4, class: "cdot", fill: p.color || "#ffb469" }); svg.appendChild(d);
      if (labels && p.label) { const tx = mk("text", { x: x + 9, y: y + 4, class: "cname" }); tx.textContent = p.label; svg.appendChild(tx); }
    });
    return svg;
  }
  const compassWord = p => t("cmp.w." + (p.loud > 0.2 ? "loud" : p.loud < -0.2 ? "quiet" : "mid") + "." + (p.push > 0.2 ? "push" : p.push < -0.2 ? "hold" : "mid"));

  // ======================================================================= costs (what Claude costs to run WARMIND)
  let costTimer = null;
  const usd = v => v == null ? "—" : "$" + (v < 1 ? v.toFixed(v < 0.1 ? 3 : 2) : v.toFixed(2));
  // ======================================================================= Logic: how WARMIND decides
  // warmind/data/logic.yaml (+ live numbers from /api/logic): the system map, the decision pipelines
  // (what's LLM, memory, hard-coded rules, outside feeds), the hard-coded concepts, the user journeys
  // and an architect's read. The same journeys drive tests/journeys.js.
  const LG_KIND = { user: "amber", llm: "violet", rules: "cyan", db: "green", external: "ink2" };
  // ======================================================================= the galactic map
  // Every planet where the game draws it: territory by owner (a nearest-planet field, so sectors read like the
  // in-game map), sector borders, supply lines, the live fronts with liberation rings, Major Order targets,
  // defences, and WARMIND's top planets to fight on, each with its reasons. Drag to pan, pinch / wheel to zoom,
  // tap a planet for its intel and a war table there.
  const GAL_COL = { h: [79, 186, 255], t: [255, 194, 58], a: [255, 84, 84], i: [199, 125, 255] };
  const rgba = (c, al) => "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + al + ")";
  const SVGNS = "http://www.w3.org/2000/svg";
  const S = (tag, attrs, kids) => { const n = document.createElementNS(SVGNS, tag); Object.entries(attrs || {}).forEach(([k, v]) => { if (v != null) n.setAttribute(k, v); }); (kids || []).forEach(k => k && n.appendChild(k)); return n; };
  let GAL = null, GALP = null;
  const loadGalaxy = () => GALP || (GALP = api("/api/galaxy").catch(() => null));
  function galaxyPanel() {
    const box = el("div", { class: "galaxy" }, [el("div", { class: "hint", style: "margin:0;padding:40% 0;text-align:center" }, [t("home.loading")])]);
    const focus = el("div", { class: "gfocus" });
    const card = panel("MAP-01", t("map.title"), { status: t("war.live"), statusKind: "ok", tone: "amber" }, [
      el("div", { class: "hint", style: "margin:0 0 8px" }, [t("map.hint")]), box, focus]);
    loadGalaxy().then(G => { if (!G || !G.ok || !G.planets.length) { card.remove(); return; } GAL = G; drawGalaxy(box, G); paintFocus(focus, G); });
    return card;
  }
  const FOCUS_WHY = (w, by) => w[0] === "mo" ? t("map.why.mo") : w[0] === "defense" ? t("map.why.defense", { h: w[1], p: w[2] != null ? w[2] : "?" })
    : w[0] === "close" ? t("map.why.close", { n: w[1] }) : w[0] === "progress" ? t("map.why.progress", { n: w[1] })
    : w[0] === "route" ? t("map.why.route", { p: w[1] }) : w[0] === "crowd" ? t("map.why.crowd", { n: w[1] }) : "";
  function paintFocus(box, G) {
    const by = {}; G.planets.forEach(p => { by[p.i] = p; });
    if (!G.focus.length) return;
    box.append(el("div", { class: "sub-h" }, ["⚑ " + t("map.focus")]),
      ...G.focus.map((f, k) => { const p = by[f.i]; if (!p) return null;
        const b = el("button", { type: "button", class: "gfcard g-" + p.o }, [el("span", { class: "gnum" }, [String(k + 1)]),
          el("span", { class: "gt" }, [el("b", {}, [p.n, el("small", {}, [" · " + (p.enemy ? t("faction." + p.enemy) : p.s)])]),
            el("small", {}, [f.why.map(w => FOCUS_WHY(w, by)).filter(Boolean).join(" · ")])])]);
        b.onclick = () => planetSheet(p, G); return b; }));
  }
  function territory(G, N) {
    // a nearest-planet field over the galaxy disc: owner tint per cell, brighter where the sector changes
    const cv = document.createElement("canvas"); cv.width = cv.height = N; const cx = cv.getContext("2d"), im = cx.createImageData(N, N);
    const P = G.planets, sec = new Int32Array(N * N).fill(-1), own = new Array(N * N), names = {}; let ns = 0;
    P.forEach(p => { if (!(p.s in names)) names[p.s] = ns++; });
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = -1.05 + 2.1 * (i + .5) / N, y = 1.05 - 2.1 * (j + .5) / N;
      if (x * x + y * y > 1.04) continue;
      let best = 9, bp = null; for (const p of P) { const dx = p.x - x, dy = p.y - y, d = dx * dx + dy * dy; if (d < best) { best = d; bp = p; } }
      sec[j * N + i] = names[bp.s]; own[j * N + i] = bp.o;
    }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const k = j * N + i; if (sec[k] < 0) continue;
      const c = GAL_COL[own[k]] || GAL_COL.h, edge = (i + 1 < N && sec[k + 1] >= 0 && sec[k + 1] !== sec[k]) || (j + 1 < N && sec[k + N] >= 0 && sec[k + N] !== sec[k]) || sec[k + 1] < 0 || sec[k + N] < 0;
      const al = edge ? (own[k] === "h" ? .34 : .6) : (own[k] === "h" ? .08 : .2);
      im.data[k * 4] = c[0]; im.data[k * 4 + 1] = c[1]; im.data[k * 4 + 2] = c[2]; im.data[k * 4 + 3] = Math.round(al * 255);
    }
    cx.putImageData(im, 0, 0); return cv.toDataURL();
  }
  function drawGalaxy(box, G) {
    box.innerHTML = "";
    const by = {}; G.planets.forEach(p => { by[p.i] = p; });
    const focus = {}; G.focus.forEach((f, k) => { focus[f.i] = k + 1; });
    const FULL = { x: -1.08, y: -1.08, w: 2.16, h: 2.16 }; let vb = Object.assign({}, FULL);
    const svg = S("svg", { class: "galsvg", viewBox: [vb.x, vb.y, vb.w, vb.h].join(" "), role: "img", "aria-label": t("map.title") });
    const defs = S("defs", {}, [S("radialGradient", { id: "galbg" }, [S("stop", { offset: "0", "stop-color": "#0b2a33" }), S("stop", { offset: ".7", "stop-color": "#061418" }), S("stop", { offset: "1", "stop-color": "#020708" })])]);
    svg.appendChild(defs);
    svg.appendChild(S("circle", { cx: 0, cy: 0, r: 1.06, fill: "url(#galbg)", stroke: "rgba(120,255,170,.25)", "stroke-width": 1, "vector-effect": "non-scaling-stroke" }));
    svg.appendChild(S("image", { href: territory(G, 240), x: -1.05, y: -1.05, width: 2.1, height: 2.1, preserveAspectRatio: "none", class: "galterr" }));
    [.25, .5, .75].forEach(r => svg.appendChild(S("circle", { cx: 0, cy: 0, r: r, fill: "none", stroke: "rgba(120,255,170,.07)", "stroke-width": 1, "vector-effect": "non-scaling-stroke" })));
    // supply lines
    const lines = S("g", { class: "galsup" }), seen = new Set();
    G.planets.forEach(p => (p.w || []).forEach(j => { const q = by[j]; if (!q) return; const key = Math.min(p.i, j) + "-" + Math.max(p.i, j); if (seen.has(key)) return; seen.add(key);
      const hot = p.act || q.act;
      lines.appendChild(S("line", { x1: p.x, y1: -p.y, x2: q.x, y2: -q.y, stroke: hot ? "rgba(255,230,120,.42)" : "rgba(160,220,255,.16)", "stroke-width": hot ? 1.4 : 1, "vector-effect": "non-scaling-stroke" })); }));
    svg.appendChild(lines);
    const dots = S("g"), marks = S("g"), labels = S("g", { class: "gallab" });
    svg.append(dots, marks, labels);
    const wrap = el("div", { class: "galwrap" }, [svg]);
    const ctrl = el("div", { class: "galctrl" });
    [["+", () => zoom(.7)], ["−", () => zoom(1 / .7)], ["⟲", () => { vb = Object.assign({}, FULL); apply(); }]].forEach(([lab, fn]) => { const b = el("button", { type: "button", class: "btn sm" }, [lab]); b.onclick = fn; ctrl.appendChild(b); });
    const legend = el("div", { class: "gallegend" }, [["h", "map.o.h"], ["t", "faction.terminids"], ["a", "faction.automatons"], ["i", "faction.illuminate"]].map(([o, k]) =>
      el("span", {}, [el("i", { style: "background:" + rgba(GAL_COL[o], 1) }), t(k)])).concat([el("span", {}, [el("i", { class: "fr" }), t("map.focus.short")])]));
    box.append(wrap, ctrl, legend);
    function paint() {
      dots.innerHTML = ""; marks.innerHTML = ""; labels.innerHTML = "";
      const px = vb.w / Math.max(200, svg.getBoundingClientRect().width || 340);   // user units per screen pixel
      const zoomed = vb.w < 1.3;
      G.planets.forEach(p => {
        const c = GAL_COL[p.o] || GAL_COL.h, x = p.x, y = -p.y;
        const r = (p.act ? 5 : 2.6) * px;
        if (p.act) {   // live front: liberation ring, defence dashed
          const R = 9 * px, lib = p.ev ? p.ev.pct : p.lib, circ = 2 * Math.PI * R;
          marks.appendChild(S("circle", { cx: x, cy: y, r: R, fill: "none", stroke: rgba(c, .25), "stroke-width": 2.5 * px }));
          if (lib != null) marks.appendChild(S("circle", { cx: x, cy: y, r: R, fill: "none", stroke: p.ev ? "#4fbaff" : rgba(GAL_COL.h, 1), "stroke-width": 2.5 * px,
            "stroke-dasharray": (circ * lib / 100) + " " + circ, transform: "rotate(-90 " + x + " " + y + ")" }));
          if (p.ev) marks.appendChild(S("circle", { cx: x, cy: y, r: R + 3.5 * px, fill: "none", stroke: "rgba(255,90,90,.8)", "stroke-width": 1.2 * px, "stroke-dasharray": (3 * px) + " " + (2 * px) }));
        }
        dots.appendChild(S("circle", { cx: x, cy: y, r: r, fill: rgba(c, p.act ? 1 : .75), stroke: p.act ? "#fff" : "none", "stroke-width": .8 * px }));
        if (p.mo) marks.appendChild(S("text", { x: x + 8 * px, y: y - 8 * px, "font-size": 12 * px, fill: "#ffd84a", class: "galmo" }, [document.createTextNode("★")]));
        if (focus[p.i]) { marks.appendChild(S("circle", { cx: x, cy: y, r: 14 * px, fill: "none", stroke: "#ffe14d", "stroke-width": 2 * px, class: "galpulse" }));
          marks.appendChild(S("text", { x: x - 14 * px, y: y - 12 * px, "font-size": 11 * px, fill: "#ffe14d", "font-weight": 700 }, [document.createTextNode(String(focus[p.i]))])); }
        if (focus[p.i] || p.mo || (zoomed && p.act) || (vb.w < .6 && p.pl > 0)) labels.appendChild(S("text", { x: x + 11 * px, y: y + 4 * px, "font-size": 10.5 * px, fill: p.act ? "#e8fbe8" : "rgba(220,240,220,.7)" }, [document.createTextNode(p.n)]));
      });
    }
    function apply() { vb.w = Math.min(FULL.w, Math.max(.18, vb.w)); vb.h = vb.w; vb.x = Math.min(1.1 - vb.w * .25, Math.max(-1.1 - vb.w * .75, vb.x)); vb.y = Math.min(1.1 - vb.h * .25, Math.max(-1.1 - vb.h * .75, vb.y));
      svg.setAttribute("viewBox", [vb.x, vb.y, vb.w, vb.h].join(" ")); paint(); }
    function zoom(f, cx, cy) { const mx = cx != null ? cx : vb.x + vb.w / 2, my = cy != null ? cy : vb.y + vb.h / 2; const nw = Math.min(FULL.w, Math.max(.18, vb.w * f));
      vb.x = mx - (mx - vb.x) * nw / vb.w; vb.y = my - (my - vb.y) * nw / vb.h; vb.w = vb.h = nw; apply(); }
    const toUser = (ev) => { const r = svg.getBoundingClientRect(); return { x: vb.x + (ev.clientX - r.left) / r.width * vb.w, y: vb.y + (ev.clientY - r.top) / r.height * vb.h }; };
    // pointers: drag to pan, two fingers to pinch, a tap picks the nearest planet
    const pts = new Map(); let moved = 0, pinch0 = null;
    svg.addEventListener("pointerdown", ev => { svg.setPointerCapture(ev.pointerId); pts.set(ev.pointerId, { x: ev.clientX, y: ev.clientY }); moved = 0;
      if (pts.size === 2) { const [a1, a2] = [...pts.values()]; pinch0 = { d: Math.hypot(a1.x - a2.x, a1.y - a2.y), w: vb.w }; } });
    svg.addEventListener("pointermove", ev => { const last = pts.get(ev.pointerId); if (!last) return;
      const r = svg.getBoundingClientRect();
      if (pts.size === 2 && pinch0) { pts.set(ev.pointerId, { x: ev.clientX, y: ev.clientY }); const [a1, a2] = [...pts.values()];
        const d = Math.hypot(a1.x - a2.x, a1.y - a2.y); if (d > 0) { const c = toUser({ clientX: (a1.x + a2.x) / 2, clientY: (a1.y + a2.y) / 2 }); zoom(pinch0.w / vb.w * pinch0.d / d, c.x, c.y); } moved += 10; return; }
      const dx = ev.clientX - last.x, dy = ev.clientY - last.y; moved += Math.abs(dx) + Math.abs(dy);
      if (moved > 6) { vb.x -= dx / r.width * vb.w; vb.y -= dy / r.height * vb.h; apply(); }
      pts.set(ev.pointerId, { x: ev.clientX, y: ev.clientY }); });
    const up = ev => { const wasTap = pts.size === 1 && moved <= 6; pts.delete(ev.pointerId); if (pts.size < 2) pinch0 = null;
      if (wasTap) { const u = toUser(ev), px = vb.w / svg.getBoundingClientRect().width; let best = (18 * px) ** 2, hit = null;
        G.planets.forEach(p => { const d = (p.x - u.x) ** 2 + (-p.y - u.y) ** 2; if (d < best * (p.act ? 1.6 : 1)) { best = d; hit = p; } }); if (hit) planetSheet(hit, G); } };
    svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", ev => { pts.delete(ev.pointerId); pinch0 = null; });
    svg.addEventListener("wheel", ev => { ev.preventDefault(); const u = toUser(ev); zoom(ev.deltaY > 0 ? 1.15 : 1 / 1.15, u.x, u.y); }, { passive: false });
    requestAnimationFrame(paint);
    window.wmGalaxyFront = o => {   // a front tile: zoom to where that enemy's planets are
      const ps = G.planets.filter(p => p.o === o || (p.act && ({ t: "terminids", a: "automatons", i: "illuminate" })[o] === p.enemy)); if (!ps.length) return;
      const xs = ps.map(p => p.x), ys = ps.map(p => -p.y), pad = .12;
      const w = Math.max(.5, Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) + pad * 2;
      vb = { x: (Math.min(...xs) + Math.max(...xs)) / 2 - w / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 - w / 2, w: w, h: w }; apply(); };
    let rT = null; window.addEventListener("resize", () => { clearTimeout(rT); rT = setTimeout(() => { if (svg.isConnected) paint(); }, 150); });
  }
  // one planet: who holds it, the fight there, the forces on it, why WARMIND would send you, a war table there
  function planetSheet(p, G) {
    const dlg = el("dialog", { class: "modal planetdlg", "aria-label": p.n });
    const x = el("button", { type: "button", class: "btn sm", "aria-label": t("gf.done") }, ["×"]); x.onclick = () => dlg.close();
    const f = (G.focus || []).findIndex(z => z.i === p.i), fo = f >= 0 ? G.focus[f] : null;
    const owner = p.o === "h" ? t("map.o.h") : t("faction." + ({ t: "terminids", a: "automatons", i: "illuminate" })[p.o]);
    const left = p.ev && p.ev.end ? Math.max(0, Math.round((p.ev.end * 1000 - Date.now()) / 3600000)) : null;
    const kids = [el("div", { class: "hint", style: "margin:0 0 8px" }, [[p.s ? t("map.sector", { s: p.s }) : null, owner, p.biome || null].filter(Boolean).join(" · ")])];
    if (fo) kids.push(el("div", { class: "gfwhy" }, [el("b", {}, ["⚑ " + t("map.focus.n", { n: f + 1 })]), " " + fo.why.map(w => FOCUS_WHY(w)).filter(Boolean).join(" · ")]));
    if (p.mo) kids.push(el("div", { class: "hint" }, ["★ " + t("map.why.mo")]));
    if (p.ev) kids.push(el("div", {}, [el("small", { class: "label" }, [t("map.defense", { h: left != null ? left : "?" })]), meter(p.ev.pct || 0)]));
    else if (p.lib != null) kids.push(el("div", {}, [el("small", { class: "label" }, [t("war.liberation", { n: p.lib })]), meter(p.lib)]));
    kids.push(el("div", { class: "hint" }, [t("war.divers", { n: nf(p.pl || 0) })]));
    if ((p.forces || []).length) kids.push(el("div", { class: "sub-h" }, ["☠ " + t("mis.forces.label")]), el("div", { class: "chips" }, p.forces.map(id => {
      const m = (META.op_modifiers || []).find(o => o.id === id) || { name: id };
      return el("a", { class: "chip", href: "/?intel&front=" + (p.enemy || "") + "&sub=" + encodeURIComponent(m.name) }, [m.name]); })));
    if ((p.hz || []).length) kids.push(el("div", { class: "hint", style: "margin-top:6px" }, [t("map.hazards") + ": " + p.hz.join(", ")]));
    if ((p.fx || []).length) kids.push(el("div", { class: "hint" }, [p.fx.join(" · ")]));
    const acts = [];
    if (p.act) { const b = el("button", { class: "btn primary", type: "button" }, ["⚑ " + t("war.here")]);
      b.onclick = async () => { b.disabled = true; try { await startTable(p.n, 4, p.n); } catch (e) { toast(e.message); b.disabled = false; } }; acts.push(b); }
    if (p.enemy) acts.push(el("a", { class: "btn sm", href: "/?intel&front=" + p.enemy }, ["☠ " + t("map.intel")]));
    kids.push(el("div", { class: "btnrow" }, acts));
    dlg.append(el("div", { class: "mhead" }, [el("b", {}, [p.n]), x]), el("div", { class: "mbody" }, kids));
    dlg.addEventListener("close", () => dlg.remove());
    dlg.addEventListener("click", ev => { if (ev.target === dlg) dlg.close(); });
    document.body.appendChild(dlg); iconize(dlg); dlg.showModal ? dlg.showModal() : dlg.setAttribute("open", "");
  }

  // ======================================================================= enemy intel
  // Every enemy on each front with its picture, stats and weak points (from the wiki), and the specialized
  // enemies (subfactions). Tap an enemy for its body parts: armour, the penetration each takes, what kills it.
  let INTEL = null;
  async function loadIntel() { if (!INTEL) INTEL = await api("/api/enemies"); return INTEL; }
  const FRONTS = ["terminids", "automatons", "illuminate"];
  const intelPic = (src, cls) => src ? el("img", { src: src, alt: "", loading: "lazy", class: cls || "" }) : el("span", { class: "noicon " + (cls || ""), "aria-hidden": "true" }, ["☠"]);
  async function renderIntel() {
    app.innerHTML = ""; app.className = "stack intel";
    const body = el("div", { class: "stack" }, [termLoading()]);
    app.appendChild(body);
    let D; try { D = await loadIntel(); } catch (e) { body.innerHTML = ""; body.appendChild(el("div", { class: "alert" }, [e.message])); return; }
    body.innerHTML = "";
    const qs = new URLSearchParams(location.search);
    let front = FRONTS.includes(qs.get("front")) ? qs.get("front") : (() => { try { return localStorage.getItem("wm_intel_front") || "terminids"; } catch (e) { return "terminids"; } })();
    let sub = qs.get("sub") || "", q = "";
    const seg = el("div", { class: "seg intelseg", role: "tablist" });
    FRONTS.forEach(f => { const b = el("button", { type: "button", role: "tab", "data-k": f, class: "fr-" + f }, [t("faction." + f), el("small", {}, [" " + D.fronts[f].length])]);
      b.onclick = () => { front = f; sub = ""; paint(); }; seg.appendChild(b); });
    const search = el("input", { type: "search", placeholder: t("in.search"), autocomplete: "off", "aria-label": t("in.search") });
    let qT = null; search.oninput = () => { clearTimeout(qT); qT = setTimeout(() => { q = search.value.trim().toLowerCase(); paint(); }, 120); };
    const chips = el("div", { class: "chips intelsubs" }), about = el("div"), grid = el("div", { class: "intelgrid" });
    body.appendChild(panel("INT-01", t("in.title"), { tone: "amber", status: D.fetched ? t("in.synced", { d: D.fetched }) : "", statusKind: "info" }, [
      el("div", { class: "hint", style: "margin:0 0 10px" }, [t("in.intro")]), seg, search, chips, about, grid]));
    function paint() {
      try { localStorage.setItem("wm_intel_front", front); history.replaceState(null, "", "/?intel&front=" + front + (sub ? "&sub=" + encodeURIComponent(sub) : "")); } catch (e) {}
      seg.querySelectorAll("button").forEach(b => b.setAttribute("aria-selected", String(b.dataset.k === front)));
      const subs = Object.values(D.subfactions || {}).filter(s => s.faction === front && (s.units || []).length);
      chips.innerHTML = "";
      [["", t("in.all")], ...subs.map(s => [s.name, s.name])].forEach(([k, lab]) => {
        const c = el("button", { type: "button", class: "chip", "aria-pressed": String(k === sub) }, [lab]); c.onclick = () => { sub = k; paint(); }; chips.appendChild(c); });
      const S = sub && D.subfactions[sub];
      about.innerHTML = "";
      if (S) about.appendChild(el("div", { class: "intelsub" }, [intelPic(S.img, "sp"), el("div", {}, [el("b", {}, [S.name]),
        S.about ? el("div", { class: "hint", style: "margin:2px 0 0" }, [S.about]) : null,
        (S.signature || []).length ? el("div", { class: "hint", style: "margin:4px 0 0" }, [t("in.signature", { list: S.signature.join(", ") })]) : null,
        el("a", { class: "wkx", href: S.wiki, target: "_blank", rel: "noopener" }, ["↗ " + t("in.wiki")])])]));
      let list = D.fronts[front];
      if (S) { const sig = new Set(S.signature || []), units = new Set(S.units || []); list = list.filter(e => units.has(e.name)).sort((x, y) => sig.has(y.name) - sig.has(x.name)); }
      if (q) list = list.filter(e => e.name.toLowerCase().includes(q) || (e.weak_points || []).join(" ").toLowerCase().includes(q));
      grid.innerHTML = "";
      list.forEach(e => {
        const card = el("button", { type: "button", class: "ecard" + (S && (S.signature || []).includes(e.name) ? " sig" : "") }, [
          el("span", { class: "pv" }, [intelPic(e.img)]),
          el("span", { class: "en" }, [el("b", {}, [e.name]),
            el("small", {}, [[e.health != null ? t("in.hp", { n: nf(e.health) }) : null, e.min_difficulty ? "D" + e.min_difficulty + "+" : null, e.armor_label].filter(Boolean).join(" · ")]),
            (e.weak_points || []).length ? el("small", { class: "wk" }, ["⌖ " + e.weak_points.slice(0, 3).join(" · ")]) : null])]);
        card.onclick = () => enemyDialog(e); grid.appendChild(card); });
      if (!list.length) grid.appendChild(el("div", { class: "hint" }, [t("gf.empty")]));
      iconize(body);
    }
    paint();
    if (qs.get("enemy")) { const e = D.fronts[front].concat(...FRONTS.map(f => D.fronts[f])).find(x => x.name === qs.get("enemy")); if (e) enemyDialog(e); }
  }
  // one enemy: picture, stats, weak points first (with the part's picture, armour and the AP it takes), tactics
  function enemyDialog(e) {
    const dlg = el("dialog", { class: "modal enemydlg", "aria-label": e.name });
    const x = el("button", { type: "button", class: "btn sm", "aria-label": t("gf.done") }, ["×"]); x.onclick = () => dlg.close();
    const stat = (k, v) => v == null || v === "" ? null : el("div", {}, [el("small", {}, [t(k)]), el("b", {}, [String(v)])]);
    const part = p => el("div", { class: "epart" + (p.weak ? " weak" : p.armored ? " armored" : "") }, [
      el("span", { class: "pv" }, [p.img ? el("img", { src: p.img, alt: "", loading: "lazy" }) : el("span", { class: "noicon" }, ["◇"])]),
      el("div", { class: "pt" }, [el("b", {}, [p.part, p.weak ? el("span", { class: "tag green" }, [t("in.weak")]) : null, p.fatal ? el("span", { class: "tag red" }, [t("in.fatal")]) : null]),
        el("small", {}, [[p.armor != null ? t("in.av", { n: p.armor, l: p.armor_label || "" }) : null, p.ap_full ? t("in.ap", { n: p.ap_full }) : null,
          p.health != null ? t("in.hp", { n: nf(p.health) }) : null, p.to_main != null ? t("in.tomain", { n: p.to_main }) : null,
          p.durable != null ? t("in.durable", { n: p.durable }) : null].filter(Boolean).join(" · ")])])]);
    const weak = e.parts.filter(p => p.weak), rest = e.parts.filter(p => !p.weak);
    dlg.append(el("div", { class: "mhead" }, [el("b", {}, [e.name]), x]), el("div", { class: "mbody" }, [
      el("div", { class: "ehero" }, [intelPic(e.img), el("div", {}, [
        el("div", { class: "hint", style: "margin:0" }, [e.description || ""]),
        (e.subfactions || []).length ? el("div", { class: "chips", style: "margin-top:6px" }, e.subfactions.map(s => tag("", s))) : null])]),
      el("div", { class: "estats" }, [stat("in.s.health", e.health != null ? nf(e.health) : null), stat("in.s.armor", e.armor != null ? e.armor + " · " + e.armor_label : null),
        stat("in.s.diff", e.min_difficulty ? "D" + e.min_difficulty + "+" : null), stat("in.s.fire", e.fire_mult != null ? "×" + e.fire_mult : null)].filter(Boolean)),
      e.damage ? el("div", { class: "hint", style: "margin:8px 0 0" }, [t("in.damage") + ": " + e.damage]) : null,
      el("div", { class: "sub-h" }, [weak.length ? t("in.weakpoints") : t("in.noweak")]), ...weak.map(part),
      rest.length ? el("details", { class: "fold" }, [el("summary", {}, [t("in.allparts", { n: rest.length })]), el("div", { class: "body" }, rest.map(part))]) : null,
      el("div", { class: "hint", style: "margin:8px 0 0" }, [t("in.ap.explain")]),
      e.tactics ? el("div", { class: "sub-h" }, [t("in.tactics")]) : null,
      e.tactics ? el("div", { class: "etac" }, e.tactics.split("\n").filter(Boolean).map(l => el("p", {}, [l]))) : null,
      el("div", { class: "btnrow" }, [el("a", { class: "btn sm", href: e.wiki, target: "_blank", rel: "noopener" }, ["↗ " + t("in.wiki")])]),
    ].filter(Boolean)));
    dlg.addEventListener("close", () => dlg.remove());
    dlg.addEventListener("click", ev => { if (ev.target === dlg) dlg.close(); });
    document.body.appendChild(dlg); iconize(dlg); dlg.showModal ? dlg.showModal() : dlg.setAttribute("open", "");
  }

  async function renderLogic() {
    app.innerHTML = ""; app.className = "stack logic";
    app.appendChild(sectionTabs("me", "logic"));
    const body = el("div", { class: "stack" }, [termLoading()]);
    app.appendChild(body);
    let L; try { L = await api("/api/logic"); } catch (e) { body.innerHTML = ""; body.appendChild(el("div", { class: "alert" }, [e.message])); return; }
    body.innerHTML = "";
    const live = L.live || {}, cnt = live.counts || {}, calls = live.calls_30d || {};
    const kindTag = k => el("span", { class: "lg-k lg-" + (LG_KIND[k] || "ink2") }, [(L.kinds[k] || {}).label || k]);
    const usd = v => v == null ? "—" : "$" + (v < 0.01 ? v.toFixed(4) : v.toFixed(3));
    const nodeById = {}; (L.layers || []).forEach(ly => ly.nodes.forEach(n => { nodeById[n.id] = n; }));
    // header: what this is, the legend, live numbers
    body.appendChild(panel("LGC-00", t("logic.title"), { tone: "amber", status: live.mock ? "MOCK" : "LIVE", statusKind: live.mock ? "warn" : "ok" }, [
      el("div", { class: "hint", style: "margin:0 0 10px" }, [t("logic.intro")]),
      el("div", { class: "lg-legend" }, Object.keys(L.kinds).map(k => el("div", {}, [kindTag(k), el("small", {}, [L.kinds[k].desc])]))),
      el("div", { class: "lg-live" }, [["items", cnt.items], ["missions", cnt.missions], ["kit_rules", cnt.kit_rules], ["modes", cnt.modes], ["roles", cnt.roles], ["oaths", cnt.oaths]]
        .map(([k, v]) => el("div", { class: "lg-num" }, [el("b", {}, [nf(v)]), el("small", {}, [t("logic.n." + k)])]))),
    ]));
    const SECS = [["map", "logic.s.map"], ["decide", "logic.s.decide"], ["rules", "logic.s.rules"], ["journeys", "logic.s.journeys"], ["arch", "logic.s.arch"]];
    let sec = new URLSearchParams(location.search).get("sec") || "map";
    const seg = el("div", { class: "seg lg-seg", role: "tablist" }), pane = el("div", { class: "stack" });
    const show = k => { sec = k; try { history.replaceState(null, "", "/?logic&sec=" + k); } catch (e) {}
      seg.querySelectorAll("button").forEach(b => b.setAttribute("aria-selected", String(b.dataset.k === k)));
      pane.innerHTML = ""; ({ map: lgMap, decide: lgDecide, rules: lgRules, journeys: lgJourneys, arch: lgArch })[k](); iconize(pane); };
    SECS.forEach(([k, lab]) => { const b = el("button", { type: "button", role: "tab", "data-k": k }, [t(lab)]); b.onclick = () => show(k); seg.appendChild(b); });
    body.append(seg, pane);

    // --- the system map: inputs → decide → remember → show
    function lgMap() {
      const kids = [el("div", { class: "hint", style: "margin:0 0 10px" }, [t("logic.map.hint")])];
      L.layers.forEach((ly, i) => {
        if (i) kids.push(el("div", { class: "lg-down", "aria-hidden": "true" }, ["▼"]));
        kids.push(el("div", { class: "lg-band" }, [el("div", { class: "lg-bandh" }, [ly.name]),
          el("div", { class: "lg-nodes" }, ly.nodes.map(n => { const d = el("details", { class: "lg-node lg-b-" + (LG_KIND[n.kind] || "ink2") }, [
            el("summary", {}, [kindTag(n.kind), " ", el("b", {}, [n.name])]), el("div", { class: "lg-nd" }, [n.desc])]); return d; }))]));
      });
      pane.appendChild(panel("LGC-01", t("logic.s.map"), {}, kids));
    }
    // --- the decision pipelines, step by step
    function lgDecide() {
      let cur = (L.pipelines[0] || {}).id;
      const chips = el("div", { class: "chips lg-pick" }), flow = el("div");
      const paint = () => { chips.querySelectorAll(".chip").forEach(c => c.setAttribute("aria-pressed", String(c.dataset.k === cur)));
        flow.innerHTML = ""; const p = L.pipelines.find(x => x.id === cur); if (!p) return;
        flow.appendChild(el("div", { class: "lg-q" }, ["“" + p.question + "”"]));
        flow.appendChild(lgFlow(p.steps.map(st => ({ kind: st.kind, head: st.title, body: st.detail, code: st.code,
          extra: st.cost ? el("span", { class: "tag" }, [t("logic.cost", { kind: st.cost, n: nf((calls[st.cost] || {}).calls || 0), avg: usd((calls[st.cost] || {}).avg_usd) })]) : null }))));
        if ((p.fallbacks || []).length) flow.appendChild(el("div", { class: "lg-fall" }, [el("b", {}, ["⚠ " + t("logic.fallbacks")]),
          el("ul", {}, p.fallbacks.map(f => el("li", {}, [f])))]));
        iconize(flow); };
      L.pipelines.forEach(p => { const c = el("button", { type: "button", class: "chip", "data-k": p.id }, [p.name]); c.onclick = () => { cur = p.id; paint(); }; chips.appendChild(c); });
      paint();
      pane.appendChild(panel("LGC-02", t("logic.s.decide"), {}, [el("div", { class: "hint", style: "margin:0 0 10px" }, [t("logic.decide.hint")]), chips, flow]));
    }
    // a vertical flow: rail + cards, coloured by kind
    function lgFlow(steps) {
      return el("ol", { class: "lg-flow" }, steps.map((st, i) => el("li", { class: "lg-step lg-b-" + (LG_KIND[st.kind] || "ink2") }, [
        el("div", { class: "lg-rail", "aria-hidden": "true" }, [el("span", { class: "lg-dot" }, [String(i + 1)])]),
        el("div", { class: "lg-card" }, [el("div", { class: "lg-sh" }, [kindTag(st.kind), " ", el("b", {}, [st.head])]),
          st.body ? el("div", { class: "lg-sb" }, [st.body]) : null, st.sub || null,
          st.code ? el("code", { class: "lg-code" }, [st.code]) : null, st.extra || null])])));
    }
    // --- the hard-coded concepts, with live counts
    function lgRules() {
      pane.appendChild(panel("LGC-03", t("logic.s.rules"), {}, [el("div", { class: "hint", style: "margin:0 0 10px" }, [t("logic.rules.hint")]),
        el("div", { class: "lg-grid" }, L.concepts.map(c => el("div", { class: "lg-concept" }, [
          el("div", { class: "lg-cn" }, [c.count_key && cnt[c.count_key] != null ? el("b", {}, [nf(cnt[c.count_key])]) : null, el("span", {}, [c.name])]),
          el("div", { class: "lg-sb" }, [c.desc]), el("code", { class: "lg-code" }, [c.file])])))]));
      const caps = live.caps || {}, pl = live.planner || {};
      pane.appendChild(panel("LGC-04", t("logic.models"), {}, [el("ul", { class: "lg-list" }, [
        el("li", {}, [kindTag("llm"), " " + t("logic.m.plan", { m: pl.model || "—", e: pl.effort || "—", s: pl.slow_s || "—" }) + (pl.enabled ? "" : " · " + t("logic.off"))]),
        el("li", {}, [kindTag("llm"), " " + t("logic.m.vision", { m: live.vision_model || "—" })]),
        el("li", {}, [kindTag("llm"), " " + t("logic.m.ask", { m: live.ask_model || "—" })]),
        el("li", {}, [kindTag("rules"), " " + t("logic.m.caps", { a: caps.per_lobby_hour_cap, b: caps.per_day_cap, c: caps.plans_per_day_cap, d: caps.asks_per_day_cap })]),
        pl.last && pl.last.status ? el("li", {}, [kindTag("db"), " " + t("logic.m.last", { s: pl.last.status, t: pl.last.seconds != null ? pl.last.seconds + " s" : "—" })]) : null])]));
    }
    // --- the user journeys: who, why it matters, the steps (what the diver does, what WARMIND does), friction, ideas
    function lgJourneys() {
      let cur = (L.journeys[0] || {}).id;
      const chips = el("div", { class: "chips lg-pick" }), box = el("div");
      const paint = () => { chips.querySelectorAll(".chip").forEach(c => c.setAttribute("aria-pressed", String(c.dataset.k === cur)));
        box.innerHTML = ""; const j = L.journeys.find(x => x.id === cur); if (!j) return;
        box.appendChild(el("div", { class: "lg-jhead" }, [el("div", {}, [el("small", {}, [t("logic.j.who")]), j.persona]), el("div", {}, [el("small", {}, [t("logic.j.goal")]), j.goal]),
          el("div", {}, [el("small", {}, [t("logic.j.value")]), j.value]), j.metric && j.metric !== "—" ? el("div", {}, [el("small", {}, [t("logic.j.metric")]), j.metric]) : null]));
        box.appendChild(lgFlow(j.steps.map(st => ({ kind: st.actor, head: st.do, body: st.sees ? "→ " + st.sees : "",
          sub: (st.nodes || []).length ? el("div", { class: "chips lg-touch" }, st.nodes.map(id => nodeById[id] ? el("span", { class: "lg-k lg-" + (LG_KIND[nodeById[id].kind] || "ink2") }, [nodeById[id].name]) : null)) : null,
          extra: st.probe ? el("span", { class: "tag green", title: st.probe.expect }, ["✓ " + t("logic.j.probe", { url: st.probe.url })]) : null }))));
        if (j.friction) box.appendChild(el("div", { class: "lg-fall" }, [el("b", {}, ["⚠ " + t("logic.j.friction")]), el("div", {}, [j.friction])]));
        if ((j.ux || []).length) box.appendChild(el("div", { class: "lg-ux" }, [el("b", {}, ["✦ " + t("logic.j.ux")]), el("ul", {}, j.ux.map(u => el("li", {}, [u])))]));
        if ((j.shipped || []).length) box.appendChild(el("div", { class: "lg-ux lg-shipped" }, [el("b", {}, ["✓ " + t("logic.j.shipped")]), el("ul", {}, j.shipped.map(u => el("li", {}, [u])))]));
        iconize(box); };
      L.journeys.forEach(j => { const c = el("button", { type: "button", class: "chip", "data-k": j.id }, [j.name]); c.onclick = () => { cur = j.id; paint(); }; chips.appendChild(c); });
      paint();
      pane.appendChild(panel("LGC-05", t("logic.s.journeys"), {}, [el("div", { class: "hint", style: "margin:0 0 10px" }, [t("logic.journeys.hint")]), chips, box]));
    }
    // --- the architect's read: principles, the flywheel, failure modes, unit cost
    function lgArch() {
      pane.appendChild(panel("LGC-06", t("logic.principles"), {}, (L.principles || []).map(p => el("div", { class: "lg-pr" }, [el("b", {}, [p.title]), el("div", { class: "lg-sb" }, [p.body])]))));
      // the flywheel: a loop of what feeds what
      const fw = L.flywheel || [], n = fw.length, R = 92, cx = 160, cy = 130;
      const svg = ['<svg viewBox="-70 -6 460 272" class="lg-fw" role="img" aria-label="' + t("logic.flywheel") + '">',
        '<defs><marker id="lgar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs>',
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="none" stroke="currentColor" stroke-opacity=".25" stroke-dasharray="3 5"/>'];
      fw.forEach((lab, i) => {
        const a = -Math.PI / 2 + i * 2 * Math.PI / n, a2 = -Math.PI / 2 + (i + 1) * 2 * Math.PI / n;
        const x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
        const mid = (a + a2) / 2, x1 = cx + R * Math.cos(a + .32), y1 = cy + R * Math.sin(a + .32), x2 = cx + R * Math.cos(a2 - .32), y2 = cy + R * Math.sin(a2 - .32);
        svg.push('<path d="M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' A' + R + ' ' + R + ' 0 0 1 ' + x2.toFixed(1) + ' ' + y2.toFixed(1) + '" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#lgar)" class="lg-fwarc"/>');
        svg.push('<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="7" class="lg-fwdot"/>');
        const lx = cx + (R + 0) * Math.cos(a), ly = cy + (R + 0) * Math.sin(a);
        const anchor = Math.abs(Math.cos(a)) < .3 ? "middle" : Math.cos(a) > 0 ? "start" : "end";
        const dx = anchor === "start" ? 12 : anchor === "end" ? -12 : 0, dy = Math.abs(Math.cos(a)) < .3 ? (Math.sin(a) < 0 ? -14 : 22) : 4;
        const words = lab.split(" "), lines = []; let ln = "";
        words.forEach(w => { if ((ln + " " + w).trim().length > 16) { lines.push(ln.trim()); ln = w; } else ln += " " + w; }); if (ln.trim()) lines.push(ln.trim());
        svg.push('<text x="' + (lx + dx).toFixed(1) + '" y="' + (ly + dy - (lines.length - 1) * 6).toFixed(1) + '" text-anchor="' + anchor + '" class="lg-fwt">' +
          lines.map((l, k) => '<tspan x="' + (lx + dx).toFixed(1) + '" dy="' + (k ? 12 : 0) + '">' + l.replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</tspan>").join("") + "</text>");
      });
      svg.push('<text x="' + cx + '" y="' + (cy + 4) + '" text-anchor="middle" class="lg-fwc">WARMIND</text></svg>');
      const fwBox = el("div", { class: "lg-fwbox" }); fwBox.innerHTML = svg.join("");
      pane.appendChild(panel("LGC-07", t("logic.flywheel"), {}, [el("div", { class: "hint", style: "margin:0 0 6px" }, [t("logic.flywheel.hint")]), fwBox]));
      pane.appendChild(panel("LGC-08", t("logic.failures"), {}, [el("div", { class: "lg-grid" }, (L.failure_modes || []).map(f => el("div", { class: "lg-concept" }, [
        el("div", { class: "lg-cn" }, [el("span", {}, [f.risk])]), el("div", { class: "lg-sb" }, [el("small", {}, [t("logic.f.effect") + " "]), f.effect]),
        el("div", { class: "lg-sb" }, [el("small", {}, [t("logic.f.guard") + " "]), f.guard])])))]));
      // unit economics: what a 4-diver mission costs in Claude calls, from the last 30 days' averages
      const avg = k => (calls[k] || {}).avg_usd;
      const parts = [["plan", 1], ["result", 4], ["review", 4], ["tune", 2]].map(([k, n]) => ({ k, n, a: avg(k) }));
      const known = parts.filter(p => p.a != null && p.a > 0), est = known.reduce((s2, p) => s2 + p.a * p.n, 0);
      pane.appendChild(panel("LGC-09", t("logic.unit"), {}, [el("div", { class: "hint", style: "margin:0 0 8px" }, [t("logic.unit.hint")]),
        el("ul", { class: "lg-list" }, parts.map(p => el("li", {}, [el("b", {}, [p.n + " × " + p.k]), " · " + (p.a ? usd(p.a) + " " + t("logic.each") : t("logic.nodata"))]))),
        el("div", { class: "lg-total" }, [known.length ? t("logic.unit.total", { usd: usd(est) }) : t("logic.unit.none")]),
        live.spend ? el("div", { class: "hint", style: "margin:6px 0 0" }, [t("logic.spend", { d: usd(live.spend.today), w: usd(live.spend["7d"]), m: usd(live.spend["30d"]) })]) : null]));
    }
    show(SECS.some(x => x[0] === sec) ? sec : "map");
  }

  async function renderCosts() {
    app.innerHTML = ""; app.className = "stack";
    app.appendChild(sectionTabs("me", ""));
    const body = el("div", { class: "stack" }, [termLoading()]);
    app.appendChild(body);
    const load = async () => { try { paintCosts(body, await api("/api/costs")); } catch (e) { body.innerHTML = ""; body.appendChild(el("div", { class: "alert" }, [e.message])); } };
    await load();
    clearInterval(costTimer);   // poll while the page is open
    costTimer = setInterval(() => { if (!document.body.contains(body)) return clearInterval(costTimer); if (!document.hidden) load(); }, 60000);
  }
  function paintCosts(body, c) {
    body.innerHTML = "";
    const tile = (k, v, sub) => el("div", { class: "rstat" }, [nixie(usd(v)), el("small", {}, [t(k)]), sub ? el("small", { class: "sub" }, [sub]) : null]);
    const bill = c.bill;
    body.appendChild(panel("OPS-01", t("cost.title"), { status: c.mock ? t("cost.mock") : t("war.live"), statusKind: c.mock ? "warn" : "ok", tone: "amber" }, [
      el("div", { class: "hint", style: "margin:0 0 10px" }, [t("cost.what")]),
      el("div", { class: "rstats ctiles" }, [tile("cost.today", c.app.today), tile("cost.7d", c.app["7d"]), tile("cost.30d", c.app["30d"]),
        tile("cost.mtd", c.app.mtd), tile("cost.proj", c.projected_month, c.hosting_month != null ? t("cost.inclhost", { h: usd(c.hosting_month) }) : null)]),
      el("div", { class: "hint" }, [t("cost.tracked")]),
    ]));
    // Anthropic's own bill
    const bk = [];
    if (bill) {
      bk.push(el("div", { class: "rstats ctiles" }, [tile("cost.bill.today", bill.today), tile("cost.bill.mtd", bill.mtd), tile("cost.bill.30d", bill["30d"])]));
      const by = Object.entries(bill.by || {}).sort((a, b) => b[1] - a[1]);
      if (by.length) bk.push(el("div", { class: "chips" }, by.map(([k, v]) => el("span", { class: "chip" }, [k + " · " + usd(v)]))));
      bk.push(el("div", { class: "hint" }, [t("cost.bill.note", { at: c.admin.at ? new Date(c.admin.at * 1000).toLocaleString(LANG) : "—" })]));
    } else bk.push(el("div", { class: "hint", style: "margin:0" }, [c.admin.enabled ? (c.admin.status === "failed" ? t("cost.bill.err", { e: c.admin.error || "" }) : t("cost.bill.wait")) : t("cost.bill.off")]));
    if (c.admin.var) bk.push(el("div", { class: "hint" }, [t("cost.bill.var", { v: c.admin.var }) + (c.admin.looks_admin === false ? " " + t("cost.bill.notadmin") : "")]));
    if (c.admin.enabled) { const b = el("button", { class: "btn sm", type: "button" }, ["⟳ " + t("cost.refresh")]);
      b.onclick = async () => { b.disabled = true; try { paintCosts(body, await api("/api/costs/poll", { method: "POST" })); toast(t("cost.refreshed")); } catch (e) { toast(e.message); b.disabled = false; } }; bk.push(el("div", { class: "btnrow" }, [b])); }
    body.appendChild(panel("OPS-02", t("cost.bill"), {}, bk));
    // last 30 days: one bar per day (the bill when we have it, else what the app tracked)
    const series = bill ? bill.daily : c.daily, max = Math.max(0.0001, ...series);
    const W = 300, H = 120, n = series.length, gap = 2, bw = (W - gap * (n - 1)) / n;
    const ns = "http://www.w3.org/2000/svg", mk = (tg, a) => { const e = document.createElementNS(ns, tg); for (const k in a) e.setAttribute(k, a[k]); return e; };
    const readout = el("div", { class: "hint costread", "aria-live": "polite", style: "margin:0 0 6px" }, [t("cost.tap") + " · " + t("cost.peak", { v: usd(series.length ? Math.max(...series) : 0) })]);
    const svg = mk("svg", { viewBox: "0 0 " + W + " " + (H + 16), width: "100%", class: "costbars", role: "img", "aria-label": t(bill ? "cost.chart.bill" : "cost.chart.app") });
    svg.appendChild(mk("line", { x1: 0, y1: H, x2: W, y2: H, class: "base" }));
    series.forEach((v, i) => {
      const h = v > 0 ? Math.max(2, v / max * (H - 6)) : 0, x = i * (bw + gap), y = H - h;
      const g = mk("g", { class: "bar", tabindex: "0" });
      g.appendChild(mk("rect", { x: x, y: 0, width: bw, height: H, class: "hit" }));   // hover target bigger than the bar
      if (h) g.appendChild(mk("path", { d: `M${x},${H} V${y + Math.min(4, h)} Q${x},${y} ${x + Math.min(4, bw / 2)},${y} H${x + bw - Math.min(4, bw / 2)} Q${x + bw},${y} ${x + bw},${y + Math.min(4, h)} V${H} Z`, class: "fill" }));
      const tt = mk("title", {}); tt.textContent = c.days[i] + ": " + usd(v); g.appendChild(tt);
      const show = () => { readout.textContent = c.days[i] + " · " + usd(v); };   // phones: tap a bar to read it
      g.addEventListener("pointerenter", show); g.addEventListener("focus", show); g.addEventListener("click", show);
      svg.appendChild(g);
    });
    [[0, c.days[0]], [n - 1, c.days[n - 1]]].forEach(([i, d], j) => { const tx = mk("text", { x: j ? W : 0, y: H + 13, "text-anchor": j ? "end" : "start", class: "ax" }); tx.textContent = d.slice(5); svg.appendChild(tx); });
    const tbl = el("details", { class: "fold" }, [el("summary", {}, [t("cost.table")]), el("div", { class: "body" }, [el("div", { class: "tblwrap" }, [el("table", { class: "lktable" }, [
      el("thead", {}, [el("tr", {}, [el("th", {}, [t("lk.h.date")]), el("th", {}, [t("cost.col.usd")])])]),
      el("tbody", {}, c.days.map((d, i) => el("tr", {}, [el("td", {}, [d]), el("td", {}, [usd(series[i])])])).reverse())])])])]);
    body.appendChild(panel("OPS-03", t(bill ? "cost.chart.bill" : "cost.chart.app"), {}, [readout, svg, tbl]));
    // by kind of call
    const kinds = Object.entries(c.by_kind || {}).sort((a, b) => b[1].usd - a[1].usd);
    const ktable = kinds.length ? el("div", { class: "tblwrap" }, [el("table", { class: "lktable" }, [
      el("thead", {}, [el("tr", {}, ["cost.col.kind", "cost.col.calls", "cost.col.avg", "cost.col.usd", "cost.col.tok"].map(k => el("th", {}, [t(k)])))]),
      el("tbody", {}, kinds.map(([k, v]) => el("tr", {}, [el("td", {}, [has("cost.k." + k) ? t("cost.k." + k) : k]), el("td", {}, [nf(v.calls)]), el("td", {}, [usd(v.avg)]),
        el("td", {}, [usd(v.usd)]), el("td", {}, [nf(v.in) + " / " + nf(v.out) + (v.cache_read ? " · ↺" + nf(v.cache_read) : "")])])))])])
      : el("div", { class: "hint", style: "margin:0" }, [t("cost.none")]);
    body.appendChild(panel("OPS-04", t("cost.bykind"), {}, [ktable, c.unpriced_calls ? el("div", { class: "hint" }, [t("cost.unpriced", { n: c.unpriced_calls })]) : null]));
    // guard rails
    const cp = c.caps || {};
    body.appendChild(panel("OPS-05", t("cost.caps"), {}, [
      el("div", { class: "rstats ctiles" }, [
        el("div", { class: "rstat" }, [nixie((cp.calls_today || 0) + "/" + (cp.per_day_cap || 0)), el("small", {}, [t("cost.cap.reads")])]),
        el("div", { class: "rstat" }, [nixie((cp.plans_today || 0) + "/" + (cp.plans_per_day_cap || 0)), el("small", {}, [t("cost.cap.plans")])])]),
      el("div", { class: "hint" }, [t("cost.models", { v: c.vision_model, p: c.planner.model, e: c.planner.effort })]),
      el("div", { class: "hint" }, [Object.entries(c.prices || {}).map(([m, r]) => m + ": $" + r.in + " in / $" + r.out + " out / $" + (r.cache_read != null ? r.cache_read : "—") + " cached per M").join(" · ")])]));
  }

  // ======================================================================= roster + leaderboard
  const ROS_SORT = [["accuracy", "sc.accuracy"], ["kd", "sc.kd"], ["kills_pm", "sc.kills_pm"], ["win_rate", "sc.success"], ["medals", "lk.medals"], ["active", "ros.recent"]];
  let rosSort = (() => { try { return localStorage.getItem("wm_rossort") || "accuracy"; } catch (e) { return "accuracy"; } })();
  const rosVal = (d, k) => k === "medals" ? d.medals : k === "active" ? d.active : (d.rates || {})[k];
  const rosFmt = (d, k) => { const v = rosVal(d, k); if (v == null) return "—";
    return k === "accuracy" || k === "win_rate" ? (v * 100).toFixed(1) + "%" : k === "active" ? dt(v) : k === "medals" ? "🎖 " + v : String(v); };
  // routes remember where you came from, so Back goes there (a war room, a war table, the roster)
  const fromHere = () => "&from=" + encodeURIComponent(location.pathname + location.search.replace(/[?&]from=[^&]*/g, ""));
  function backLink() {
    const f = new URLSearchParams(location.search).get("from");
    if (!f || !/^\/\?(room|l|roster|locker|tab)=?/.test(f)) return null;
    const k = /\?room=/.test(f) ? "nav.back.room" : /\?l=/.test(f) ? "nav.back.table" : /\?locker/.test(f) ? "nav.back.locker" : /\?(roster|tab=roster)/.test(f) ? "nav.back.roster" : "nav.back";
    return el("a", { class: "btn primary sm", href: f }, ["← " + t(k)]);
  }
  function rosNav(back) {
    const nav = el("div", { class: "stack", style: "gap:8px" });
    const bl = back ? backLink() : null;
    if (bl) nav.appendChild(el("div", { class: "lknav" }, [bl]));
    nav.appendChild(sectionTabs("squad", "roster"));
    return nav;
  }
  async function renderRoster() {
    app.innerHTML = ""; app.className = "stack";
    const id = new URLSearchParams(location.search).get("roster");
    if (id) return renderProfile(id);
    app.appendChild(rosNav(false));
    await rosterPane(app);
  }
  // the roster leaderboard: on its own page (?roster) and as a home tab
  async function rosterPane(host) {
    const body = el("div", {}, [termLoading()]);
    host.appendChild(panel("ROS-01", t("ros.title"), {}, [el("div", { class: "hint", style: "margin:0 0 10px" }, [t("ros.hint")]), body]));
    let data; try { data = await api("/api/roster"); } catch (e) { body.innerHTML = ""; body.appendChild(el("div", { class: "hint" }, [e.message])); return; }
    const me = store.locker();
    const paint = () => {
      body.innerHTML = "";
      const seg = el("div", { class: "seg rossort", role: "group", "aria-label": t("ros.sort") });
      ROS_SORT.forEach(([k, lab]) => { const b = el("button", { type: "button", "aria-pressed": String(rosSort === k) }, [t(lab)]);
        b.onclick = () => { rosSort = k; try { localStorage.setItem("wm_rossort", k); } catch (e) {} paint(); }; seg.appendChild(b); });
      body.appendChild(seg);
      const rows = data.divers.slice().sort((a, b) => { const x = rosVal(a, rosSort), y = rosVal(b, rosSort);
        if (x == null && y == null) return 0; if (x == null) return 1; if (y == null) return -1; return y - x; });
      if (!rows.length) body.appendChild(el("div", { class: "hint" }, [t("ros.none")]));
      body.appendChild(el("ol", { class: "roslist" }, rows.map((d, i) => el("li", { class: me && me.id === d.id ? "me" : null }, [
        el("a", { href: "/?roster=" + d.id + fromHere() }, [
          el("span", { class: "rk" }, [rosVal(d, rosSort) == null ? "·" : String(i + 1)]),
          el("span", { class: "who" }, [el("b", {}, [d.callsign]), el("small", {}, [[d.play_style ? styleLabel(d.play_style) : null,
            d.rates && d.rates.missions ? t("ros.missions", { n: nf(d.rates.missions) }) : null, d.medals ? "🎖 " + d.medals : null].filter(Boolean).join(" · ")])]),
          el("span", { class: "val" }, [rosFmt(d, rosSort)]),
        ])]))));
    };
    paint();
  }
  async function renderProfile(id) {
    app.appendChild(rosNav(true));
    let d; try { d = await api("/api/roster/" + encodeURIComponent(id)); }
    catch (e) { app.appendChild(panel("ERR", t("ros.title"), { tone: "red" }, [el("div", { class: "hint" }, [t("ros.gone")])])); return; }
    app.appendChild(panel("ROS-02", t("ros.profile"), { status: d.medals.length ? "🎖 " + d.medals.length : "", statusKind: "warn", tone: "amber" }, [
      el("div", { class: "lkhead" }, [el("div", {}, [el("div", { class: "big" }, [d.callsign]),
        el("div", { class: "hint", style: "margin:4px 0 0" }, [d.play_style ? t("lk.style", { style: styleLabel(d.play_style) }) : t("me.noread")])])])]));
    const car = lkCarousel(d.loadouts, { readonly: true, callsign: d.callsign }); if (car) app.appendChild(car);
    const kids = [];
    if (d.scorecard && d.scorecard.length) kids.push(el("div", { class: "statgrid rosstats" }, d.scorecard.map(row => el("div", { class: "stat" }, [
      el("div", { class: "k" }, [has("sc." + row.key) ? t("sc." + row.key) : row.label]), el("div", { class: "v" }, [row.value])]))));
    else kids.push(el("div", { class: "hint" }, [t("lk.stats.none")]));
    const cl = careerLine(d.career, false); if (cl) kids.push(cl);
    const en = enrichedPanel(d.career); if (en) kids.push(en);
    kids.push(...awardList(d.awards));
    if (d.medals.length) kids.push(el("div", { class: "sub-h" }, [t("lk.medals")]), el("div", { class: "lkmedals" }, d.medals.map(m =>
      el("div", { class: "lkmedal" }, [el("b", {}, ["🎖 " + m.medal.name]), el("small", {}, [(m.mission || "") + " · " + dt(m.at)])]))));
    if (d.recent.length) kids.push(el("div", { class: "sub-h" }, [t("ros.recentdrops")]), el("ul", { class: "rosrecent" }, d.recent.map(r => el("li", {}, [
      el("b", {}, [(r.mission && r.mission.name) || "—"]), " · " + dt(r.at),
      r.kills != null ? " · " + t("lk.r.kills", { n: nf(r.kills) }) : "", r.deaths != null ? " · " + t("lk.r.deaths", { n: nf(r.deaths) }) : "",
      " ", ...(r.oaths || []).map(o => tag(o.passed ? "green" : o.passed === false ? "red" : "", (o.passed ? "✓ " : o.passed === false ? "✗ " : "? ") + o.name)),
      " ", countedTag(r, d.career)]))));
    app.appendChild(panel("ROS-03", t("lk.tab.stats"), {}, kids));
  }

  // where the career numbers come from: the latest career read (dated) plus the debriefs since,
  // and what only WARMIND tracks (mission types, factions, difficulty, roles, oaths)
  function careerLine(c, own) {
    if (!c || !c.career_at) return null;
    const kids = [el("div", {}, [c.added ? t("car.since", { d: dt(c.career_at), n: nf(c.added) }) : t("car.read", { d: dt(c.career_at) })])];
    const s = c.since;
    if (s) kids.push(el("div", { class: "carplus" }, [[s.missions_played ? t("car.p.missions", { n: nf(s.missions_played) }) : null,
      s.enemy_kills != null ? t("car.p.kills", { n: nf(s.enemy_kills) }) : null, s.deaths != null ? t("car.p.deaths", { n: nf(s.deaths) }) : null]
      .filter(Boolean).join(" · ")]));
    if (c.added) kids.push(el("div", { class: "hint" }, [t(own ? "car.est" : "car.est.pub")]));
    return el("div", { class: "carline" }, kids);
  }
  function enrichedPanel(c) {
    const e = c && c.enriched;
    if (!e || !e.drops) return null;
    const top = (o, lab, n) => Object.entries(o || {}).slice(0, n || 6).map(([k, v]) => el("span", { class: "tag" }, [lab(k) + " · " + nf(v)]));
    const row = (key, chips) => chips.length ? el("div", { class: "enrrow" }, [el("div", { class: "k" }, [t(key)]), el("div", { class: "chips" }, chips)]) : null;
    const fac = k => has("faction." + k) ? t("faction." + k) : k, mode = k => has("mode." + k) ? t("mode." + k) : k;
    const o = e.oaths || {};
    return el("div", { class: "enriched" }, [
      el("div", { class: "sub-h" }, [t("car.enr")]),
      el("div", { class: "hint" }, [t("car.enr.hint", { n: nf(e.drops) })]),
      row("car.missions", top(e.missions, x => x, 8)), row("car.factions", top(e.factions, fac)),
      row("car.diff", Object.entries(e.difficulty || {}).sort((a, b) => parseInt(a[0].slice(1)) - parseInt(b[0].slice(1))).map(([k, v]) => el("span", { class: "tag" }, [k + " · " + nf(v)]))), row("car.modes", top(e.modes, mode)), row("car.roles", top(e.roles, roleName)),
      (o.kept || o.broken) ? row("car.oaths", [el("span", { class: "tag green" }, ["✓ " + t("car.kept", { n: nf(o.kept) })]),
        el("span", { class: "tag red" }, ["✗ " + t("car.broken", { n: nf(o.broken) })]), e.medals ? el("span", { class: "tag" }, ["🎖 " + nf(e.medals)]) : null].filter(Boolean)) : null,
    ]);
  }
  const countedTag = (r, c) => r.counted === "career" && c && c.career_at ? tag("", t("car.dated", { d: dt(c.career_at) }), t("car.dated.tip"))
    : r.counted === "added" && c && c.career_at ? tag("green", "+ " + t("car.added"), t("car.added.tip")) : null;

  function lkStats() {
    const kids = [];
    if (LK.stats) kids.push(statBlock({ scorecard: LK.scorecard, stats: LK.stats, confidence: null }));
    else kids.push(el("div", { class: "hint" }, [t("lk.stats.none")]));
    const cl = careerLine(LK.career, true); if (cl) kids.push(cl);
    const en = enrichedPanel(LK.career); if (en) kids.push(en);
    const h = (LK.history || []).slice();
    if (h.length) {
      const pct = v => v == null ? "—" : (v * 100).toFixed(1) + "%", num = (v, d) => v == null ? "—" : Number(v).toFixed(d);
      const arrow = (a, b, better) => { if (a == null || b == null || a === b) return ""; return (a > b) === better ? " ▲" : " ▼"; };
      const rows = h.map((r, i) => { const prev = h[i + 1] && h[i + 1].rates, x = r.rates || {};
        return el("tr", {}, [el("td", {}, [dt(r.at)]), el("td", {}, [nf(r.missions)]),
          el("td", {}, [pct(x.accuracy) + arrow(x.accuracy, prev && prev.accuracy, true)]),
          el("td", {}, [num(x.kills_per_min, 2) + arrow(x.kills_per_min, prev && prev.kills_per_min, true)]),
          el("td", {}, [num(x.deaths_per_mission, 2) + arrow(x.deaths_per_mission, prev && prev.deaths_per_mission, false)]),
          el("td", {}, [pct(x.win_rate) + arrow(x.win_rate, prev && prev.win_rate, true)])]); });
      kids.push(el("details", { class: "fold" }, [el("summary", {}, [t("lk.history") + " · " + h.length]), el("div", { class: "body" }, [
        el("div", { class: "tblwrap" }, [el("table", { class: "lktable" }, [el("thead", {}, [el("tr", {}, [t("lk.h.date"), t("lk.h.missions"), t("sc.accuracy"), t("lk.h.kpm"), t("sc.deaths_pm"), t("sc.success")].map(x => el("th", {}, [x])))]), el("tbody", {}, rows)])]),
        el("div", { class: "hint" }, [t("lk.history.hint")])])]));
    }
    return panel("LKR-02", t("lk.tab.stats"), {}, kids);
  }
  // log a drop from the Profile: a scoreboard from any mission, no war table needed; it counts
  // toward oaths and medals, the saved kit's record, the career totals and the enriched stats
  const LOG_MODES = ["optimize", "fun", "challenge", "improvement", "d100"];
  function logDialog(after) {
    const dlg = el("dialog", { class: "modal logdlg", "aria-label": t("slog.title") });
    const x = el("button", { type: "button", class: "btn sm", "aria-label": t("gf.done") }, ["×"]); x.onclick = () => dlg.close();
    const body = el("div", { class: "mbody" });
    const opt = (v, label) => el("option", { value: v }, [label]);
    const fac = el("select", {}, [opt("", t("slog.any")), ...["terminids", "automatons", "illuminate"].map(f => opt(f, t("faction." + f)))]);
    const mis = el("select", {});
    const fillMis = () => { const cur = mis.value; mis.innerHTML = ""; mis.appendChild(opt("", t("slog.fromshot")));
      (META.missions || []).filter(m => !fac.value || !m.factions || !m.factions.length || m.factions.indexOf(fac.value) >= 0)
        .forEach(m => mis.appendChild(opt(m.id, m.name))); mis.value = cur; if (mis.value !== cur) mis.value = ""; };
    fac.onchange = fillMis; fillMis();
    const dif = el("select", {}, [opt("", "—"), ...Array.from({ length: 10 }, (_, i) => opt(String(i + 1), "D" + (i + 1)))]);
    const mode = el("select", {}, [opt("", "—"), ...LOG_MODES.map(m => opt(m, t("mode." + m)))]);
    const kit = el("select", {}, [opt("", t("slog.nokit")), ...((LK && LK.loadouts) || []).map(o => opt(o.id, o.name))]);
    const myRooms = (LK && LK.rooms) || [];
    let lastRoom = ""; try { lastRoom = localStorage.getItem("wm_logroom") || store.lastRoom() || ""; } catch (e) {}
    const room = el("select", {}, [opt("", t("slog.noroom")), ...myRooms.map(r => opt(r.id, r.name))]);
    if (myRooms.some(r => r.id === lastRoom)) room.value = lastRoom;
    let sworn = [];
    const oathRow = el("div", { class: "chips" }), oathHint = el("div", { class: "hint" });
    const paintOaths = () => { oathRow.querySelectorAll(".chip").forEach(c => c.setAttribute("aria-pressed", String(c.dataset.k ? sworn.indexOf(c.dataset.k) >= 0 : !sworn.length)));
      oathHint.innerHTML = ""; if (sworn.length) oathHint.appendChild(medalPreview(sworn, mode.value === "d100")); };
    [null].concat((META.oaths || []).map(o => o.key)).forEach(k => {
      const c = el("button", { type: "button", class: "chip", "data-k": k || "" }, [k ? t("oath." + k + ".name") : t("mis.oath.none")]);
      c.onclick = () => { if (!k) sworn = []; else if (sworn.indexOf(k) >= 0) sworn = sworn.filter(z => z !== k);
        else if (sworn.length < 3) sworn = sworn.concat([k]); else { toast(t("mis.oaths.max")); return; } paintOaths(); };
      oathRow.appendChild(c); });
    mode.onchange = paintOaths; paintOaths();
    let files = [];
    const pick = fileBtn("", "🖼 " + t("slog.shots"), true);
    const shotsN = el("span", { class: "hint", style: "margin:0" });
    pick.querySelector("input").onchange = ev => { files = Array.from(ev.target.files || []).slice(0, 4); shotsN.textContent = files.length ? t("slog.nshots", { n: files.length }) : ""; go.disabled = !files.length; };
    const status = el("div", { class: "upstatus", role: "status", "aria-live": "polite" });
    const go = el("button", { type: "button", class: "btn primary", disabled: "" }, ["✓ " + t("slog.go")]);
    const field = (key, node) => el("div", { class: "field" }, [el("span", { class: "label" }, [t(key)]), node]);
    const L = store.locker();
    const done = r => {
      body.innerHTML = "";
      const vs = (r.verdicts || []).filter(Boolean);
      const res = r.result || {};
      body.append(...[el("div", { class: "sub-h first" }, [t("slog.saved")]),
        el("div", {}, [[res.mission_name, res.kills != null ? t("lk.r.kills", { n: nf(res.kills) }) : null, res.deaths != null ? t("lk.r.deaths", { n: nf(res.deaths) }) : null,
          res.accuracy_pct != null ? t("lk.r.acc", { n: res.accuracy_pct }) : null].filter(Boolean).join(" · ")]),
        vs.length ? el("div", { class: "chips", style: "margin-top:8px" }, vs.map(v => tag(v.passed ? "green" : v.passed === false ? "red" : "",
          (v.passed ? "✓ " : v.passed === false ? "✗ " : "? ") + (v.name || v.oath) + (v.medal ? " · 🎖 " + v.medal.name : "")))) : null,
        vs.some(v => v.passed == null) ? el("div", { class: "hint" }, [t("slog.unver")]) : null,
        r.replaced ? el("div", { class: "hint" }, [t("slog.replaced")]) : null,
        r.aar ? el("div", { class: "hint", style: "margin-top:10px" }, [r.aar]) : null,
        r.lesson ? el("div", { class: "lesson" }, [el("b", {}, [t("deb.lesson")]), " " + r.lesson]) : null].filter(Boolean));
      const ok = el("button", { type: "button", class: "btn primary" }, [t("gf.done")]); ok.onclick = () => dlg.close();
      body.appendChild(el("div", { class: "btnrow" }, [ok]));
      dlg.addEventListener("close", () => { if (after) after(); });
    };
    go.onclick = async () => {
      if (!files.length) return; go.disabled = true; const stop = workTicker(status, lines("tick.read.", 10));
      try {
        const fd = new FormData(); files.forEach(f => fd.append("images", f));
        [["mission_id", mis.value], ["faction", fac.value], ["difficulty", dif.value], ["mode", mode.value], ["oaths", sworn.join(",")],
          ["loadout_id", kit.value], ["room_id", room.value], ["lang", LANG]].forEach(([k, v]) => fd.append(k, v || ""));
        try { localStorage.setItem("wm_logroom", room.value); } catch (e) {}
        const r = await lfd("/api/locker/" + L.id + "/log", fd); stop();
        if (!r.pick) { done(r); return; }
        // the callsign isn't on the scoreboard: which column is you?
        body.innerHTML = "";
        body.append(el("div", { class: "sub-h first" }, [t("slog.which")]), el("div", { class: "hint" }, [t("slog.which.hint")]));
        const list = el("div", { class: "logcols" });
        r.rows.forEach(c => { const b = el("button", { type: "button", class: "btn" }, [el("b", {}, [c.name || "?"]),
          " · " + [c.kills != null ? t("lk.r.kills", { n: nf(c.kills) }) : null, c.deaths != null ? t("lk.r.deaths", { n: nf(c.deaths) }) : null].filter(Boolean).join(" · ")]);
          b.onclick = async () => { list.querySelectorAll("button").forEach(z => z.disabled = true);
            try { done(await lpost("/api/locker/" + L.id + "/log/" + r.read_id, { i: c.i })); } catch (e) { toast(e.message); list.querySelectorAll("button").forEach(z => z.disabled = false); } };
          list.appendChild(b); });
        body.appendChild(list);
      } catch (e) { stop(); setStatus(status, "err", e.message); go.disabled = false; } finally { stop(); }
    };
    body.append(el("div", { class: "hint", style: "margin:0 0 10px" }, [t("slog.explain")]),
      el("div", { class: "btnrow", style: "margin:0 0 6px;align-items:center" }, [pick, shotsN]),
      // the mission, front and planet come off the scoreboard: the details are only for what it doesn't show
      el("details", { class: "fold slogdet" }, [el("summary", {}, [t("slog.details")]), el("div", { class: "body" }, [
        el("div", { class: "hint", style: "margin:0 0 8px" }, [t("slog.details.hint")]),
        el("div", { class: "grid2" }, [field("slog.front", fac), field("slog.mission", searchable(mis, { title: t("slog.mission") })), field("slog.diff", dif), field("slog.mode", mode)])])]),
      el("div", { class: "grid2" }, [field("slog.kit", kit), myRooms.length ? field("slog.room", room) : null].filter(Boolean)),
      ...(myRooms.length ? [el("div", { class: "hint", style: "margin:4px 0 0" }, [t("slog.room.hint")])] : []),
      el("div", { class: "blk" }, [el("span", { class: "label" }, [t("slog.oaths")]), oathRow, oathHint]),
      status, el("div", { class: "btnrow" }, [go]));
    dlg.append(el("div", { class: "mhead" }, [el("b", {}, [t("slog.title")]), x]), body);
    dlg.addEventListener("close", () => dlg.remove());
    document.body.appendChild(dlg); dlg.showModal ? dlg.showModal() : dlg.setAttribute("open", "");
  }

  function lkRecord() {
    const kids = [];
    if (store.locker()) { const lg = el("button", { type: "button", class: "btn primary sm slogbtn" }, ["＋ " + t("slog.btn")]);
      lg.onclick = () => logDialog(LOCKER_PAGE ? loadLocker : async () => { const y = window.scrollY; await renderHome(); window.scrollTo(0, y); });
      kids.push(el("div", { class: "hint", style: "margin:0 0 8px" }, [t("slog.hint")]), el("div", { class: "btnrow", style: "margin:0 0 12px" }, [lg])); }
    kids.push(...awardList(LK.awards));
    if (LK.medals.length) kids.push(el("div", { class: "sub-h" }, [t("lk.medals")]), el("div", { class: "lkmedals" }, LK.medals.map(m =>
      el("div", { class: "lkmedal", title: m.medal.id }, [el("b", {}, ["🎖 " + m.medal.name]), el("small", {}, [(m.mission || "") + " · " + dt(m.at)])]))));
    if (!LK.record.length) kids.push(el("div", { class: "hint" }, [t("lk.record.none")]));
    LK.record.forEach(r => {
      const res = r.result || {}, mi = r.mission || {};
      const bits = [res.kills != null ? t("lk.r.kills", { n: nf(res.kills) }) : null, res.deaths != null ? t("lk.r.deaths", { n: nf(res.deaths) }) : null,
        res.accuracy_pct != null ? t("lk.r.acc", { n: res.accuracy_pct }) : null].filter(Boolean).join(" · ");
      const vs = (r.verdicts || []).filter(Boolean).map(v => el("span", { class: "tag " + (v.passed ? "green" : v.passed === false ? "red" : "") }, [(v.passed ? "✓ " : v.passed === false ? "✗ " : "? ") + (v.name || v.oath)]));
      kids.push(el("details", { class: "fold lkrec" }, [el("summary", {}, [el("span", { class: "rsum" }, [el("b", {}, [mi.name || (r.log ? t("slog.drop") : r.lobby) || "—"]), " · " + dt(r.at) + (r.log ? " · " + t("slog.tag") : "") + (mi.mode ? " · " + t("mode." + mi.mode) : "") + (mi.difficulty ? " · D" + mi.difficulty : "")]), countedTag(r, LK.career)]),
        el("div", { class: "body" }, [bits ? el("div", {}, [bits]) : null, vs.length ? el("div", { class: "chips" }, vs) : null,
          r.aar ? el("div", { class: "hint" }, [r.aar]) : null,
          r.lesson ? el("div", { class: "lesson" }, [el("b", {}, [t("deb.lesson")]), " " + r.lesson]) : null,
          r.lobby_id ? el("a", { class: "btn sm", href: "/?l=" + r.lobby_id }, [t("lk.r.open")]) : null])]));
    });
    return panel("LKR-03", t("lk.tab.record"), {}, kids);
  }
  function kitLines(k) {
    const row = (lab, v) => v ? el("li", {}, [el("span", { class: "sl" }, [t(lab)]), el("span", { class: "vv" }, [wk(v)])]) : null;
    return el("ul", { class: "kit" }, [row("card.primary", k.primary), row("card.secondary", k.secondary), row("card.grenade", k.grenade),
      row("card.armor", k.armor), row("card.booster", k.booster),
      (k.stratagems || []).length ? el("li", {}, [el("span", { class: "sl" }, [t("card.strats")]), el("span", { class: "vv" }, k.stratagems.map((n, i) => el("span", {}, [i ? ", " : "", wk(n)])))]) : null]);
  }
  function lkLoadouts() {
    const L = store.locker();
    const neu = el("button", { class: "btn primary sm", type: "button" }, ["＋ " + t("lk.new")]);
    neu.onclick = () => buildKitDialog();
    const viewSeg = el("div", { class: "seg kitview", role: "group", "aria-label": t("kv.label") });
    [["screen", "▦ " + t("kv.screen")], ["list", "☰ " + t("kv.list")]].forEach(([k, label]) => {
      const b = el("button", { type: "button", "aria-pressed": String(kitView === k) }, [label]);
      b.onclick = () => { kitView = k; try { localStorage.setItem("wm_kitview", k); } catch (e) {} paintLocker(); };
      viewSeg.appendChild(b);
    });
    const kids = [el("div", { class: "hint", style: "margin:0 0 10px" }, [t("lk.loadouts.hint")]), el("div", { class: "btnrow" }, [neu]), viewSeg];
    if (!LK.loadouts.length) kids.push(el("div", { class: "hint" }, [t("lk.loadouts.none")]));
    const grid = el("div", { class: "roster" }); kids.push(grid);
    LK.loadouts.forEach(o => {
      const del = el("button", { class: "btn sm red", type: "button" }, ["✕ " + t("lk.delete")]);
      del.onclick = async () => { if (!window.confirm(t("lk.delete.confirm", { name: o.name }))) return; await lpost("/api/locker/" + L.id + "/loadouts/" + o.id + "/delete"); await loadLocker(); };
      const src = o.source || {};
      const card = el("article", { class: "dcard lkcard" }); card.style.setProperty("--acc", "#ff9a3c");
      card.appendChild(el("div", { class: "hd" }, [
        el("div", { class: "role" }, [o.kit.role || o.name]),
        el("div", { class: "meta" }, [o.kit.role && o.name !== o.kit.role ? el("span", { class: "cs" }, [o.name]) : null,
          [src.mission, src.mode ? t("mode." + src.mode) : "", src.difficulty ? "D" + src.difficulty : "", dt(o.created_at)].filter(Boolean).map(x => " · " + x).join("")]),
      ]));
      card.appendChild(kitView === "list" ? kitLines(o.kit) : locker(o.kit));
      if (o.note) card.appendChild(el("div", { class: "why" }, [o.note]));
      card.appendChild(el("div", { class: "btnrow" }, [del]));
      grid.appendChild(card);
    });
    return panel("LKR-04", t("lk.tab.loadouts"), {}, kids);
  }
  function buildKitDialog(existing, after) {   // existing: a saved loadout to edit; after: what to refresh when saved
    after = after || loadLocker;
    const tabs = META.armory || [], by = {};
    tabs.forEach(tb => { by[tb.slot] = []; tb.groups.forEach(g => g.items.forEach(i => by[tb.slot].push(i.name))); });
    const ownedSet = LK.owned ? new Set(LK.owned) : null;
    let onlyMine = !!ownedSet;
    const sel = slot => { const s = el("select", {}); return s; };
    const fill = (s, slot) => { const cur = s.value; s.innerHTML = ""; s.appendChild(el("option", { value: "" }, ["—"]));
      (by[slot] || []).filter(n => !onlyMine || !ownedSet || ownedSet.has(n)).forEach(n => s.appendChild(el("option", { value: n }, [n]))); s.value = cur; };
    const slots = [["primary", "Primary", "card.primary"], ["secondary", "Secondary", "card.secondary"], ["grenade", "Grenade", "card.grenade"],
      ["armor", "Armor", "card.armor"], ["booster", "Booster", "card.booster"]];
    const S = {}; slots.forEach(([k, slot]) => { S[k] = sel(); fill(S[k], slot); });
    const strat = [0, 1, 2, 3].map(() => { const s = sel(); fill(s, "Stratagem"); return s; });
    const mine = el("input", { type: "checkbox" }); mine.checked = onlyMine; mine.disabled = !ownedSet;
    mine.onchange = () => { onlyMine = mine.checked; slots.forEach(([k, slot]) => fill(S[k], slot)); strat.forEach(s => fill(s, "Stratagem")); };
    const name = el("input", { type: "text", maxlength: "40", placeholder: t("lk.name") });
    const note = el("textarea", { rows: "2", maxlength: "400", placeholder: t("lk.note.ph") });
    if (existing) {   // editing: start from the saved kit (whether or not it's in the owned list)
      onlyMine = false; mine.checked = false; slots.forEach(([k, slot]) => fill(S[k], slot)); strat.forEach(s => fill(s, "Stratagem"));
      name.value = existing.name || ""; note.value = existing.note || "";
      slots.forEach(([k]) => { if (existing.kit[k]) S[k].value = existing.kit[k]; });
      (existing.kit.stratagems || []).forEach((n, i) => { if (strat[i]) strat[i].value = n; });
    }
    const go = el("button", { type: "button", class: "btn primary" }, [t("lk.save")]);
    const no = el("button", { type: "button", class: "btn" }, [t("fb.cancel")]);
    const dlg = el("dialog", { class: "modal", "aria-label": t(existing ? "lk.edit.kit" : "lk.new") });
    go.onclick = async () => {
      const kit = existing && existing.kit.role ? { role: existing.kit.role } : {};
      slots.forEach(([k]) => { if (S[k].value) kit[k] = S[k].value; }); kit.stratagems = strat.map(s => s.value).filter(Boolean);
      go.disabled = true;
      const L = store.locker(), body = { name: name.value || t("lk.loadout"), note: note.value, kit: kit };
      try { await lpost("/api/locker/" + L.id + "/loadouts" + (existing ? "/" + existing.id : ""), body); dlg.close(); toast(t(existing ? "lk.edited" : "lk.saved")); await after(); }
      catch (e) { toast(e.message); go.disabled = false; }
    };
    no.onclick = () => dlg.close();
    const field = (lab, ctl) => el("div", { class: "field" }, [el("span", { class: "label" }, [lab]), ctl]);
    const srch = (s, lab, kind) => searchable(s, { pic: kind, title: lab });
    dlg.append(el("div", { class: "mhead" }, [el("b", {}, [t(existing ? "lk.edit.kit" : "lk.new")])]),
      el("div", { class: "mbody" }, [field(t("lk.name"), name),
        el("label", { class: "lkmine" }, [mine, " " + t("lk.onlymine")])]
        .concat(slots.map(([k, , lab]) => field(t(lab), srch(S[k], t(lab), "img"))))
        .concat([field(t("card.strats"), el("div", { class: "lkstrats" }, strat.map((s2, i) => srch(s2, t("card.strats") + " " + (i + 1), "icon")))), field(t("lk.note"), note)])),
      el("div", { class: "mfoot" }, [el("div", { class: "btnrow", style: "margin:0" }, [go, no])]));
    dlg.addEventListener("close", () => dlg.remove());
    document.body.appendChild(dlg); dlg.showModal ? dlg.showModal() : dlg.setAttribute("open", "");
  }
  function lkGear() {
    const g = gearFold({ id: "__locker", owned: LK.owned, gear_confirmed: LK.gear_set });
    if (g) g.open = true;
    return panel("LKR-05", t("lk.tab.gear"), {}, [el("div", { class: "hint", style: "margin:0 0 10px" }, [t("lk.gear.hint")]), g]);
  }

  // ----------------------------------------------------------------- 04: debrief
  // Medal card: a 1200x630 image (previews well in Discord) drawn on a canvas, then the
  // system share sheet (phones: Discord, Messages…). Falls back to text+link sharing, then
  // to downloading the card and copying the text.
  async function shareMedal(v, mname, callsign) {
    const mission = STATE.mission || {}, mm = meta(mission.mission_id);
    const text = t("share.text", { medal: mname, callsign: callsign, oath: t("oath." + v.oath + ".name"), id: v.medal.id,
                                   mission: mm ? mm.name : "" });
    const url = location.origin + "/?l=" + LID;
    try { await document.fonts.ready; } catch (e) {}
    const W = 1200, H = 630, c = document.createElement("canvas"); c.width = W; c.height = H;
    const g = c.getContext("2d");
    g.fillStyle = "#04070b"; g.fillRect(0, 0, W, H);
    g.strokeStyle = "rgba(62,230,255,.07)"; g.lineWidth = 1;                       // bunker grid
    for (let x = 0; x < W; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    for (let y = 0; y < H; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    const rg = g.createRadialGradient(300, 315, 10, 300, 315, 330); rg.addColorStop(0, "rgba(255,194,58,.28)"); rg.addColorStop(1, "rgba(255,194,58,0)");
    g.fillStyle = rg; g.fillRect(0, 0, W, H);
    g.strokeStyle = "#ff9a3c"; g.lineWidth = 6; g.shadowColor = "#ff9a3c"; g.shadowBlur = 24;   // medal hex
    g.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i - Math.PI / 2; g.lineTo(300 + 150 * Math.cos(a), 315 + 150 * Math.sin(a)); } g.closePath(); g.stroke();
    g.fillStyle = "#ff9a3c"; g.textAlign = "center"; g.textBaseline = "middle";
    g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 26 : 62, a2 = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(300 + r * Math.cos(a2), 322 + r * Math.sin(a2)); } g.closePath(); g.fill();   // the medal star, drawn
    g.shadowBlur = 0; g.textAlign = "left"; g.textBaseline = "alphabetic";
    const fit = (txt, font, max) => { let sz = font; g.font = `700 ${sz}px 'Chakra Petch', sans-serif`; while (g.measureText(txt).width > max && sz > 22) { sz -= 2; g.font = `700 ${sz}px 'Chakra Petch', sans-serif`; } };
    g.fillStyle = "#78ffaa"; g.font = "500 22px 'JetBrains Mono', monospace"; g.fillText(t("share.eyebrow").toUpperCase(), 500, 150);
    g.fillStyle = "#ffffff"; fit(mname.toUpperCase(), 58, 650); g.fillText(mname.toUpperCase(), 500, 222);
    g.fillStyle = "#ff9a3c"; fit(callsign, 44, 650); g.fillText(callsign, 500, 290);
    g.fillStyle = "#9fb3c2"; g.font = "400 26px 'JetBrains Mono', monospace";
    g.fillText(t("oath." + v.oath + ".name") + " · " + (mm ? mm.name : ""), 500, 345);
    g.fillText((STATE.name || "Squad") + (mission.difficulty ? " · D" + mission.difficulty : ""), 500, 385);
    g.fillStyle = "#4dffa1"; g.font = "500 24px 'JetBrains Mono', monospace"; g.fillText("ID " + v.medal.id, 500, 450);
    g.fillStyle = "#78ffaa"; g.font = "700 34px 'Chakra Petch', sans-serif"; g.fillText("WARMIND", 500, 560);
    g.fillStyle = "#5d7383"; g.font = "400 18px 'JetBrains Mono', monospace"; g.fillText(location.host, 680, 558);
    const blob = await new Promise(r => c.toBlob(r, "image/png"));
    const file = blob && new File([blob], "warmind-medal-" + v.medal.id + ".png", { type: "image/png" });
    try {
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: mname, text: text + " " + url }); return; }
      if (navigator.share) { await navigator.share({ title: mname, text: text, url: url }); return; }
    } catch (e) { if (e && e.name === "AbortError") return; }   // the diver closed the share sheet
    if (blob) { const a = el("a", { href: URL.createObjectURL(blob), download: file.name }); document.body.appendChild(a); a.click(); a.remove(); }
    copy(text + " " + url, t("share.copied"));
  }

  const oathsOf = m => (m && Array.isArray(m.oaths) ? m.oaths : m && m.oath ? [m.oath] : []);
  // what's at stake: the medal each sworn oath earns, before anyone uploads a result
  function medalPreview(keys, d100) {
    return el("div", { class: "stakes" }, keys.map(k => {
      const base = t("oath." + k + ".medal");
      return el("div", { class: "medal preview" }, [el("div", { class: "hex", "aria-hidden": "true" }, ["★"]), el("div", {}, [
        el("div", { class: "mn" }, [d100 ? t("medal.d100", { name: base }) : base]),
        el("div", { class: "mw" }, [t("oath." + k + ".name") + ": " + t("oath." + k + ".rule")]),
        has("oath." + k + ".proof") ? el("div", { class: "mw proof" }, [t("oath." + k + ".proof")]) : null])]);
    }));
  }

  // an oath no scoreboard shows: the other divers at the table vouch for it
  // the screenshot read a number wrong: fix it, and the oaths are judged again
  const FIX_LAB = { kills: "sb.kills", deaths: "sb.deaths", accuracy_pct: "sb.accuracy", accidentals: "sb.accidentals",
    friendly_fire_dmg: "fix.ff", samples_extracted: "sb.samples", times_reinforcing: "sb.reinforces", stims_used: "fix.stims",
    objectives_completed: "fix.objc", objectives_total: "fix.objt" };
  function fixDialog(p, r) {
    const dlg = el("dialog", { class: "modal fbmodal", "aria-label": t("fix.title") });
    const x = el("button", { type: "button", class: "btn sm", "aria-label": t("gf.done") }, ["×"]); x.onclick = () => dlg.close();
    const ins = {};
    const rows = Object.keys(FIX_LAB).map(k => { const i = el("input", { type: "number", inputmode: "decimal", min: "0", step: k === "accuracy_pct" ? "0.1" : "1" });
      if (r[k] != null) i.value = r[k]; ins[k] = i;
      return el("div", { class: "field fixf" }, [el("span", { class: "label" }, [has(FIX_LAB[k]) ? t(FIX_LAB[k]) : k]), i]); });
    const sv = el("button", { type: "button", class: "btn primary" }, ["✓ " + t("fix.save")]);
    sv.onclick = async () => { const fields = {};
      Object.entries(ins).forEach(([k, i]) => { const v = i.value.trim(), was = r[k] != null ? String(r[k]) : ""; if (v !== was) fields[k] = v === "" ? null : v; });
      if (!Object.keys(fields).length) { dlg.close(); return; }
      sv.disabled = true;
      try { const token = (myPlayer() || {}).id === p.id ? meRec().token : store.creator(LID);
        STATE = await jpost("/api/lobby/" + LID + "/player/" + p.id + "/result/fix", { fields }, token); lastSig = JSON.stringify(STATE); dlg.close(); renderLive(); toast(t("fix.saved")); }
      catch (e) { toast(e.message); sv.disabled = false; } };
    dlg.append(el("div", { class: "mhead" }, [el("b", {}, [t("fix.title") + " · " + p.callsign]), x]),
      el("div", { class: "mbody" }, [el("div", { class: "hint", style: "margin:0 0 10px" }, [t("fix.hint")]), el("div", { class: "fixgrid" }, rows), el("div", { class: "btnrow" }, [sv])]));
    dlg.addEventListener("close", () => dlg.remove());
    dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
    document.body.appendChild(dlg); dlg.showModal ? dlg.showModal() : dlg.setAttribute("open", "");
  }
  function endorseRow(v, subject) {
    const me = myPlayer(), meR = meRec(), got = v.endorsers || [], need = v.needed || 1;
    const kids = [el("span", {}, [got.length ? t("end.by", { names: got.join(", "), n: got.length, m: need }) : t("end.none", { m: need })])];
    if (me && meR && subject && me.id !== subject.id && !(v.endorser_ids || []).includes(me.id)) {
      const b = el("button", { class: "btn sm primary", type: "button" }, [t("end.vouch.oath", { oath: t("oath." + v.oath + ".name"), name: subject.callsign })]);
      b.onclick = async () => { b.disabled = true;
        try { STATE = await jpost("/api/lobby/" + LID + "/player/" + subject.id + "/endorse", { oath: v.oath, scope: v.scope || null, by: me.id }, meR.token); lastSig = JSON.stringify(STATE); renderLive(); toast(t("end.done")); }
        catch (e) { toast(e.message); b.disabled = false; } };
      kids.push(b);
    } else if (me && subject && me.id === subject.id) kids.push(el("span", { class: "hint", style: "margin:0" }, [t("end.ask")]));
    return el("div", { class: "endorse" }, kids);
  }
  function verdictBlock(v, callsign, subject) {
    if (!v) return null;
    const name = t("oath." + v.oath + ".name") + (v.scope === "operation" ? " · " + t("op.whole") : ""), reason = tp({ k: v.reason_key, p: v.reason_params }, v.reason);
    if (v.passed === true && v.medal) {
      const base = t("oath." + v.oath + ".medal"), mname = v.medal.d100 ? t("medal.d100", { name: base }) : base;
      const shareBtn = el("button", { class: "btn sm share", type: "button" }, ["⇪ " + t("share.btn")]);
      shareBtn.onclick = () => shareMedal(v, mname, callsign || "");
      return el("div", { class: "medal" }, [el("div", { class: "hex", "aria-hidden": "true" }, ["★"]), el("div", {}, [
        el("div", { class: "mn" }, [mname]), el("div", { class: "mid" }, [t("deb.medal", { id: v.medal.id })]),
        el("div", { class: "mw" }, [t("deb.kept", { name: name, reason: reason })]),
        v.endorsed_by ? el("div", { class: "mid" }, [t("end.medal", { names: v.endorsed_by.join(", ") })]) : null,
        el("div", { class: "btnrow", style: "margin:8px 0 0" }, [shareBtn])])]);
    }
    if (v.passed === false) return el("div", { class: "broken" }, [el("div", { class: "bt" }, [t("deb.broken", { name: name })]), el("div", { class: "bw" }, [reason])]);
    return el("div", { class: "unver" }, [el("div", { class: "oathname" }, [name, el("small", {}, [" · " + t("oath." + v.oath + ".rule")])]),
      el("div", {}, [t("deb.unver", { reason: reason })]), subject ? endorseRow(v, subject) : null]);
  }

  // Squad scoreboard: confirm which column is which diver (prefilled from the names), then
  // every matched diver's result, oath verdicts, medals and review are recorded at once.
  function squadConfirm(r, token) {
    const dlg = el("dialog", { class: "modal squadmatch", "aria-label": t("deb.squad.title") });
    const sels = [];
    const rows = r.rows.map(row => {
      const sel = el("select", {}, [el("option", { value: "" }, [t("deb.squad.skip")])].concat(
        STATE.players.map(p => el("option", { value: p.id }, [p.callsign]))));
      sel.value = r.match[String(row.i)] || "";
      sels.push([row.i, sel]);
      const nums = [row.kills != null ? t("sb.kills") + " " + row.kills : null, row.deaths != null ? t("sb.deaths") + " " + row.deaths : null,
        row.accuracy_pct != null ? t("sb.accuracy") + " " + row.accuracy_pct + "%" : null].filter(Boolean).join(" · ");
      return el("div", { class: "sqrow" }, [el("div", {}, [el("b", {}, [row.name]), el("div", { class: "hint", style: "margin:0" }, [nums])]), sel]);
    });
    const err = el("div", { class: "hint", style: "margin:0;color:var(--red)" });
    const ok = el("button", { type: "button", class: "btn primary" }, ["✓ " + t("deb.squad.record")]);
    const cancel = el("button", { type: "button", class: "btn" }, [t("fb.cancel")]);
    ok.onclick = async () => {
      const assign = {}, seen = new Set();
      for (const [i, sel] of sels) {
        if (!sel.value) continue;
        if (seen.has(sel.value)) { err.textContent = t("deb.squad.dupe"); return; }
        seen.add(sel.value); assign[i] = sel.value;
      }
      if (!seen.size) { err.textContent = t("deb.squad.none"); return; }
      ok.disabled = true; busy = true; ok.textContent = t("deb.squad.writing");
      try {
        const res = await jpost("/api/lobby/" + LID + "/results/squad/" + r.read_id, { assign: assign, lang: LANG }, token);
        dlg.close(); busy = false; await refresh();
        const won = res.recorded.reduce((n, x) => n + x.verdicts.filter(v => v.passed === true && v.medal).length, 0);
        toast(t("deb.squad.done", { n: res.recorded.length }) + (won ? " · 🎖 " + won : ""));
      } catch (e) { err.textContent = e.message; ok.disabled = false; ok.textContent = "✓ " + t("deb.squad.record"); }
      finally { busy = false; }
    };
    cancel.onclick = () => dlg.close();
    dlg.append(
      el("div", { class: "mhead" }, [el("b", {}, [t("deb.squad.title")])]),
      el("div", { class: "mbody" }, [el("div", { class: "hint", style: "margin:0" }, [t("deb.squad.confirm")])].concat(rows, [err])),
      el("div", { class: "mfoot" }, [el("div", { class: "btnrow", style: "margin:0" }, [ok, cancel])]));
    dlg.addEventListener("close", () => dlg.remove());
    document.body.appendChild(dlg);
    dlg.showModal ? dlg.showModal() : dlg.setAttribute("open", "");
  }

  // tell WARMIND what worked and what didn't: one small call keeps the note that helps your next kits (your Tuning)
  function tellBox(p) {
    const wrap = el("div", { class: "tellbox" });
    const ta = el("textarea", { rows: "2", maxlength: "800", placeholder: t("tune.ph") });
    const send = el("button", { type: "button", class: "btn sm primary" }, ["◈ " + t("tune.send")]);
    const out = el("div", { class: "tellout" });
    if (!p.locker) { send.disabled = true; out.appendChild(el("div", { class: "hint", style: "margin:0" }, [t("tune.needprofile")])); }
    send.onclick = async () => {
      const v = ta.value.trim(); if (v.length < 3) { ta.focus(); return; }
      send.disabled = true; out.innerHTML = ""; out.appendChild(el("div", { class: "hint", style: "margin:0" }, [t("tune.thinking")]));
      try {
        const r = await jpost("/api/lobby/" + LID + "/player/" + p.id + "/tune", { text: v, lang: LANG }, meRec().token);
        out.innerHTML = "";
        if (!r.tune) { out.appendChild(el("div", { class: "hint", style: "margin:0" }, [t("tune.nothing")])); send.disabled = false; return; }
        ta.value = "";
        const undo = el("button", { type: "button", class: "btn sm" }, ["↶ " + t("tune.undo")]);
        undo.onclick = async () => { undo.disabled = true; try { await lpost("/api/locker/" + store.locker().id + "/tune/" + r.tune.id, { delete: true }); out.innerHTML = ""; toast(t("tune.removed")); } catch (e) { toast(e.message); undo.disabled = false; } };
        out.appendChild(el("div", { class: "tunesaved" }, [el("b", {}, [t("tune.saved")]), " " + r.tune.note,
          r.tune.applies && r.tune.applies !== "all" ? tag("", t("faction." + r.tune.applies)) : null, el("div", { class: "btnrow", style: "margin:6px 0 0" }, [undo])]));
        send.disabled = false;
      } catch (e) { out.innerHTML = ""; out.appendChild(el("div", { class: "hint", style: "margin:0" }, [e.message])); send.disabled = false; }
    };
    wrap.append(el("div", { class: "label", style: "margin:10px 0 4px" }, ["◈ " + t("tune.title")]), ta,
      el("div", { class: "btnrow", style: "margin:6px 0 0" }, [send]), el("div", { class: "hint", style: "margin:4px 0 0" }, [t("tune.hint")]), out);
    return wrap;
  }
  // the profile's Tuning: every note WARMIND keeps for this diver's kits; edit or remove any
  function lkTuning(after) {
    const L = store.locker(); if (!L) return null;
    const list = el("div", { class: "tunelist" });
    const paint = items => { list.innerHTML = "";
      if (!items.length) list.appendChild(el("div", { class: "hint", style: "margin:0" }, [t("tune.none")]));
      items.forEach(x => {
        const ed = el("button", { type: "button", class: "btn sm", "aria-label": t("lk.edit") }, ["✎"]);
        const del = el("button", { type: "button", class: "btn sm red", "aria-label": t("lk.delete") }, ["✕"]);
        del.onclick = async () => { if (!confirm(t("tune.del.q"))) return; try { const r = await lpost("/api/locker/" + L.id + "/tune/" + x.id, { delete: true }); LK.tuning = r.tuning; paint(r.tuning); } catch (e) { toast(e.message); } };
        ed.onclick = async () => { const v = prompt(t("tune.edit"), x.note); if (v == null || !v.trim()) return;
          try { const r = await lpost("/api/locker/" + L.id + "/tune/" + x.id, { note: v.trim() }); LK.tuning = r.tuning; paint(r.tuning); } catch (e) { toast(e.message); } };
        list.appendChild(el("div", { class: "tunerow" }, [el("div", { class: "tn" }, [x.note,
          el("small", {}, [[x.applies && x.applies !== "all" ? t("faction." + x.applies) : t("tune.allfronts"), x.mission ? x.mission + (x.drop > 1 ? " · " + t("op.mission.n", { n: x.drop }) : "") : null, dt(x.at)].filter(Boolean).join(" · ")]),
          x.said ? el("small", { class: "said" }, ["“" + x.said + "”"]) : null]), el("div", { class: "ta" }, [ed, del])]));
      }); };
    paint(LK.tuning || []);
    const ta = el("textarea", { rows: "2", maxlength: "800", placeholder: t("tune.ph.profile") });
    const add = el("button", { type: "button", class: "btn sm primary" }, ["◈ " + t("tune.send")]);
    add.onclick = async () => { const v = ta.value.trim(); if (v.length < 3) { ta.focus(); return; } add.disabled = true;
      try { const r = await lpost("/api/locker/" + L.id + "/tune", { text: v, lang: LANG });
        if (!r.tune) toast(t("tune.nothing")); else { ta.value = ""; LK.tuning = [r.tune].concat(LK.tuning || []); paint(LK.tuning); toast(t("tune.saved")); } }
      catch (e) { toast(e.message); } finally { add.disabled = false; } };
    return panel("ME-02", t("tune.panel"), { status: (LK.tuning || []).length ? String(LK.tuning.length) : "" }, [
      el("div", { class: "hint", style: "margin:0 0 8px" }, [t("tune.panel.hint")]), list,
      el("div", { class: "field", style: "margin-top:10px" }, [ta]), el("div", { class: "btnrow", style: "margin:6px 0 0" }, [add])]);
  }

  // the whole squad's debrief from one scoreboard (any member or the creator): [file button, status line]
  function squadUpload(cls, label) {
    const me = myPlayer(), token = () => me ? meRec().token : store.creator(LID);
    const sq = fileBtn(cls, "▦ " + (label || t("deb.squad")), true), sqStatus = el("div", { class: "upstatus", role: "status", "aria-live": "polite" });
    sq.querySelector("input").onchange = async ev => {
      const fs = Array.from(ev.target.files || []).slice(0, 4); ev.target.value = ""; if (!fs.length || busy) return;
      busy = true; lockControls([sq], true);
      const stop = workTicker(sqStatus, lines("tick.review.", 5));
      try {
        const fd = new FormData(); fs.forEach(f => fd.append("images", f));
        const r = await fdpost("/api/lobby/" + LID + "/results/squad", fd, token());
        stop(); sqStatus.style.display = "none"; busy = false;
        squadConfirm(r, token());
      } catch (e) { stop(); setStatus(sqStatus, "err", t("deb.failed", { msg: e.message })); }
      finally { stop(); lockControls([sq], false); busy = false; }
    };
    return [sq, sqStatus];
  }
  // back from the drop: the one big button, on top of the table, for a diver whose debrief is missing
  // (a squadmate already uploaded, or the whole squad said Go and went in)
  function debriefCta() {
    R.cta = null;
    const me = myPlayer(); if (!STATE.directive || !(me || isCreator())) return null;
    const ps = STATE.players || [], st = STATE.status;
    const mine = me ? !me.aar : ps.some(p => !p.aar);
    const inMission = st === "open" && ps.length && ps.every(p => p.go);
    if (!mine || !(st === "debriefing" || inMission)) return null;
    const left = ps.filter(p => !p.aar).length;
    const [sq, sqStatus] = squadUpload("primary wide", t("deb.cta"));
    R.cta = el("div", { class: "debcta", hidden: curTab === 4 ? "" : null }, [el("div", { class: "hint", style: "margin:0 0 6px" }, [st === "debriefing" ? t("deb.cta.some", { n: left }) : t("deb.cta.back")]), sq, sqStatus]);
    return R.cta;   // hidden on the Debrief tab, which has the same button
  }
  function debriefPanel() {
    if (!STATE.directive) return el("div", { class: "alert" }, [el("b", {}, ["//"]), t("deb.waiting")]);
    const m = STATE.mission || {}, me = myPlayer();
    const kids = [];
    const opb = opPanel(); if (opb) kids.push(opb);
    if (oathsOf(m).length) kids.push(el("div", { class: "sub-h", style: opb ? null : "margin-top:0" }, [t("deb.stakes")]), medalPreview(oathsOf(m), m.mode === "d100"));
    if ((m.op_oaths || []).length && !(STATE.op || {}).done) kids.push(el("div", { class: "sub-h" }, [t("op.stakes")]), medalPreview(m.op_oaths, m.mode === "d100"));
    // result upload: the diver for themself, or the creator for any diver (a diver on another device)
    function uploader(target, label, primary) {
      const status = el("div", { class: "upstatus", role: "status", "aria-live": "polite" });
      const up = fileBtn(primary ? "primary" : "sm", label, true);   // 1-4 screenshots of the same mission
      up.querySelector("input").onchange = async ev => {
        const fs = Array.from(ev.target.files || []).slice(0, 4); ev.target.value = ""; if (!fs.length || busy) return;
        busy = true; lockControls([up], true);
        const stop = workTicker(status, lines("tick.review.", 5));
        try {
          const fd = new FormData(); fs.forEach(f => fd.append("images", f)); fd.append("lang", LANG);
          const token = me && me.id === target.id ? meRec().token : store.creator(LID);
          const rr = await fdpost("/api/lobby/" + LID + "/player/" + target.id + "/result", fd, token);
          stop(); busy = false; await refresh();
          const vs = rr.verdicts || (rr.verdict ? [rr.verdict] : []), won = vs.filter(v => v.passed === true && v.medal);
          toast((rr.replaced ? t("deb.replaced") + " " : "") + (won.length ? t("toast.medal", { name: won.map(v => v.medal.d100 ? t("medal.d100", { name: t("oath." + v.oath + ".medal") }) : t("oath." + v.oath + ".medal")).join(" + ") })
            : vs.some(v => v.passed === false) ? t("toast.broken") : t("toast.aar")));
        } catch (e) { stop(); setStatus(status, "err", t("deb.failed", { msg: e.message })); }
        finally { stop(); lockControls([up], false); busy = false; }
      };
      return [up, status];
    }
    // whole squad from one scoreboard (any member), or just yourself
    if (me || isCreator()) {
      const [sq, sqStatus] = squadUpload("primary");
      kids.push(el("div", { class: "btnrow", style: "margin-top:0" }, [sq]), sqStatus, el("div", { class: "hint" }, [t("deb.squad.hint")]));
    }
    if (me) {
      const [up, status] = uploader(me, t("deb.submit.solo"), false);
      kids.push(el("div", { class: "btnrow" }, [up]), status, el("div", { class: "hint" }, [t("deb.submit.hint")]));
    } else if (!isCreator()) {
      kids.push(el("div", { class: "alert" }, [el("b", {}, ["!"]), t("deb.nodevice")]));
    }
    kids.push(el("div", { class: "sub-h" }, [t("deb.honors")]));
    const honors = el("div", { class: "honors" });
    STATE.players.forEach(p => {
      const aar = p.aar, inner = [el("div", { class: "nm" }, [p.callsign + (p.assignment ? "  ·  " + p.assignment.role : "")])];
      if (!aar) {
        inner.push(el("div", { class: "st" }, [t("deb.pending")]));
        if (isCreator() && !(me && me.id === p.id)) {
          const [up, status] = uploader(p, t("deb.upload_for", { callsign: p.callsign }), false);
          inner.push(el("div", { class: "btnrow", style: "margin:6px 0 0" }, [up]), status);
        }
      }
      else {
        (aar.verdicts || (aar.verdict ? [aar.verdict] : [])).forEach(v => { const vb = verdictBlock(v, p.callsign, p); if (vb) inner.push(vb); });
        const r = aar.result || {};
        const chips = [["sb.kills", r.kills], ["sb.accuracy", r.accuracy_pct != null ? r.accuracy_pct + "%" : null], ["sb.deaths", r.deaths],
          ["sb.accidentals", r.accidentals], ["sb.reinforces", r.times_reinforcing], ["sb.samples", r.samples_extracted]].filter(x => x[1] != null);
        if (chips.length) inner.push(el("div", { class: "scoreline", title: t("deb.score") }, chips.map(([k, v]) => el("span", {}, [t(k), el("b", {}, [String(v)])]))));
        if ((r.corrected || []).length) inner.push(el("div", { class: "hint", style: "margin:4px 0 0" }, ["✎ " + t("fix.marked", { list: r.corrected.map(k => has(FIX_LAB[k] || "") ? t(FIX_LAB[k]) : k).join(", ") })]));
        if ((me && me.id === p.id) || isCreator()) { const fb = el("button", { class: "btn sm", type: "button" }, ["✎ " + t("fix.btn")]);
          fb.onclick = () => fixDialog(p, r); inner.push(el("div", { class: "btnrow", style: "margin:6px 0 0" }, [fb])); }
        if (r.mission_name) inner.push(el("div", { class: "hint", style: "margin:4px 0 0" }, [t("deb.read.mission", { m: r.mission_name + (r.planet ? " · " + r.planet : "") })]));
        if (aar.text) inner.push(el("div", { class: "aartext" }, [aar.text]));
        if (aar.lesson) inner.push(el("div", { class: "lesson" }, [el("b", {}, [t("deb.lesson")]), " " + aar.lesson]));
        if (r.loadout) inner.push(el("div", { class: "hint", style: "margin:4px 0 0" }, [t("deb.withkit", { name: r.loadout })]));
        if (me && me.id === p.id) inner.push(tellBox(p));
      }
      const row = el("div", { class: "hrow" }, [el("div", { class: "stripe" }), el("div", { class: "in" }, inner)]);
      row.style.setProperty("--acc", p.accent);
      honors.appendChild(row);
    });
    kids.push(honors);
    const anyMedal = STATE.players.some(p => p.aar && (p.aar.verdicts || [p.aar.verdict]).some(v => v && v.medal));
    return panel(t("deb.pid"), t("deb.title"), { tone: anyMedal ? "amber" : null }, kids);
  }

  // ----------------------------------------------------------------- reference
  function manualPanel() {
    return panel(t("gl.pid"), t("gl.title"), { tone: "amber", status: t("gl.status"), statusKind: "info" }, [manualBody()]);
  }
  function manualBody() {
    const g = el("div", { class: "gloss" });
    const add = (k, v) => { g.appendChild(el("div", { class: "gk" }, [k])); g.appendChild(el("div", { class: "gv" }, [v])); };
    const body = el("div", { class: "body" });
    body.appendChild(el("div", { class: "sub-h", style: "margin-top:4px" }, [t("gl.roles")]));
    (META.roles || []).forEach(r => {
      const key = "role." + r.name.replace(/ /g, "_") + ".blurb";
      add(r.name, (has(key) ? t(key) : r.blurb) + (r.reactive ? " " + t("gl.reactive") : ""));
    });
    body.appendChild(g);
    const g2 = el("div", { class: "gloss" });
    (META.play_styles || []).forEach(p => { g2.appendChild(el("div", { class: "gk" }, [styleLabel(p.key)])); g2.appendChild(el("div", { class: "gv" }, [has("ps." + p.key + ".desc") ? t("ps." + p.key + ".desc") : p.desc])); });
    body.appendChild(el("div", { class: "sub-h" }, [t("gl.styles")])); body.appendChild(g2);
    const g3 = el("div", { class: "gloss" });
    g3.appendChild(el("div", { class: "gk" }, [t("gl.growth")])); g3.appendChild(el("div", { class: "gv" }, [t("gl.growth.d")]));
    g3.appendChild(el("div", { class: "gk" }, [t("gl.thin")])); g3.appendChild(el("div", { class: "gv" }, [t("gl.thin.d")]));
    g3.appendChild(el("div", { class: "gk" }, [t("gl.handling")])); g3.appendChild(el("div", { class: "gv" }, [t("gl.handling.d")]));
    body.appendChild(el("div", { class: "sub-h" }, [t("gl.card")])); body.appendChild(g3);
    // research sources behind the kit rules
    const src = el("div", { class: "gloss" });
    (META.kit_rules || []).forEach(r => {
      src.appendChild(el("div", { class: "gk" }, [r.id.replace(/_/g, " ")]));
      src.appendChild(el("div", { class: "gv" }, [r.rule, " ", el("span", { class: "src" }, (r.sources || []).map((u, i) =>
        el("a", { href: u, target: "_blank", rel: "noopener" }, [(i ? " · " : "") + "[" + (i + 1) + "]"])))]));
    });
    body.appendChild(el("div", { class: "sub-h" }, [t("gl.sources")]));
    body.appendChild(el("div", { class: "hint", style: "margin:0 0 8px" }, [t("gl.sources.d"), " ", t("gl.icons")]));
    body.appendChild(src);
    return body;
  }
})();
