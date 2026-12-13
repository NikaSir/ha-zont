// GENERATED FILE. DO NOT EDIT DIRECTLY.
// ZONT autonomous UI 0.12.0-beta021 production bundle.
// One active shell: zont-local-panel / NikaS shell kit v2.1.

// BEGIN custom_components/zont_local/frontend/nikas-specialized-shell.js
/* NikaS specialized panel shell source kit v2.1.
 * Copy this file into a panel repository at build time and concatenate it into
 * that panel's single autonomous production bundle. Runtime imports are forbidden.
 */

const NIKAS_SHELL_V2_VERSION = "2.1";
const NIKAS_SOURCE_ROUTE_KEY = "nikas.specialized.source_route.v1";
const NIKAS_SOURCE_ROUTE_AT_KEY = "nikas.specialized.source_route_at.v1";
const NIKAS_SOURCE_ROUTE_MAX_AGE_MS = 30_000;
const NIKAS_SHELL_BOUNDARY_THRESHOLD_PX = 4;

const NIKAS_BASE_ROUTES = Object.freeze([
  Object.freeze({ root: "/home", entry: "/home/overview" }),
  Object.freeze({ root: "/dashboard-house-v13", entry: "/dashboard-house-v13/home" }),
  Object.freeze({ root: "/dashboard-rooms-v11", entry: "/dashboard-rooms-v11/rooms" }),
  Object.freeze({ root: "/dashboard-actions", entry: "/dashboard-actions/home" }),
  Object.freeze({ root: "/dashboard-infrastructure", entry: "/dashboard-infrastructure/overview" }),
]);
const NIKAS_SPECIALIZED_ROOTS = Object.freeze([
  "/dashboard-access-v1",
  "/dashboard-zont",
  "/starline",
  "/dashboard-s8-omni",
  "/dashboard-irrigation",
  "/dashboard-ups",
  "/dashboard-keenetic",
  "/dashboard-lider",
  "/dashboard-water-accounting",
]);

function nikasShellV2Styles() {
  return `
    :host{
      display:block;position:relative;inline-size:100%;block-size:100%;min-inline-size:0;min-block-size:0;
      overflow:hidden;overscroll-behavior:none;color:var(--primary-text-color,#15191d);
      background:var(--primary-background-color,#f4f6f8);
      font-family:var(--paper-font-body1_-_font-family,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif)
    }
    *{box-sizing:border-box}
    [hidden]{display:none!important}
    button{appearance:none;-webkit-appearance:none;font:inherit;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
    .nikas-shell{
      position:absolute;inset:0;inline-size:100%;block-size:100%;display:grid;min-inline-size:0;min-block-size:0;
      container:nikas-panel / inline-size;
      grid-template-areas:"header" "viewport" "tabs";
      grid-template-rows:calc(60px + env(safe-area-inset-top,0px)) minmax(0,1fr)
        calc(64px + env(safe-area-inset-bottom,0px));
      overflow:hidden;overscroll-behavior:none;background:var(--primary-background-color,#f4f6f8)
    }
    .nikas-shell--with-peer{
      grid-template-areas:"header" "peer" "viewport" "tabs";
      grid-template-rows:calc(60px + env(safe-area-inset-top,0px)) 52px minmax(0,1fr)
        calc(64px + env(safe-area-inset-bottom,0px))
    }
    .nikas-shell__header{
      grid-area:header;position:relative;z-index:20;min-inline-size:0;
      padding:env(safe-area-inset-top,0px) calc(12px + env(safe-area-inset-right,0px)) 0
        calc(12px + env(safe-area-inset-left,0px));
      display:grid;grid-template-columns:52px minmax(0,1fr) 52px;align-items:center;
      background:color-mix(in srgb,var(--primary-background-color,#f4f6f8) 97%,transparent);
      border-bottom:1px solid color-mix(in srgb,var(--divider-color,#dfe3e8) 70%,transparent);
      backdrop-filter:blur(18px) saturate(130%);-webkit-backdrop-filter:blur(18px) saturate(130%)
    }
    .nikas-shell__side-action{
      inline-size:44px;block-size:44px;padding:0;
      border:1px solid color-mix(in srgb,var(--divider-color,#dfe3e8) 72%,transparent);
      border-radius:16px;background:var(--card-background-color,#fff);box-shadow:0 7px 20px rgba(23,45,76,.08);
      display:grid;place-items:center;color:var(--primary-text-color,#17191c);cursor:pointer
    }
    .nikas-shell__side-action--right{justify-self:end;color:var(--primary-color,#03a9d9)}
    .nikas-shell__side-action--refresh{color:#fff;background:#1c1c1c;background:color-mix(in srgb,var(--card-background-color,#fff) 8%,#1c1c1c)}
    .nikas-shell__side-action--refresh[data-nikas-color-mode="light"]{color:#000;background:#fff}
    .nikas-shell__side-action:disabled{opacity:.55;cursor:wait}
    .nikas-shell__side-action ha-icon{--mdc-icon-size:25px}
    .nikas-shell__title{
      justify-self:center;inline-size:min(360px,100%);block-size:52px;padding:5px 14px;
      border:1px solid color-mix(in srgb,var(--primary-color,#03a9d9) 12%,var(--divider-color,#dfe3e8));
      border-radius:16px;background:color-mix(in srgb,var(--primary-color,#03a9d9) 3%,var(--card-background-color,#fff));
      box-shadow:0 5px 16px rgba(23,45,76,.06);color:inherit;display:grid;grid-template-columns:minmax(0,1fr);align-content:center;justify-items:center;
      text-align:center;cursor:pointer;line-height:1.08
    }
    .nikas-shell__title strong{display:block;max-inline-size:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:22px;font-weight:700}
    .nikas-shell__title small{display:block;max-inline-size:100%;white-space:nowrap;font-size:clamp(11px,calc((100cqi - 150px) * .057),14px);font-weight:500;font-variant-numeric:tabular-nums;color:var(--secondary-text-color,#68737d)}
    .nikas-shell__title:active{
      transform:scale(.985);border-color:color-mix(in srgb,var(--primary-color,#03a9d9) 42%,var(--divider-color,#dfe3e8));
      background:color-mix(in srgb,var(--primary-color,#03a9d9) 13%,var(--card-background-color,#fff));
      box-shadow:0 2px 7px rgba(23,45,76,.05)
    }
    .nikas-shell__title:focus-visible,.nikas-shell__side-action:focus-visible{
      outline:2px solid var(--primary-color,#03a9d9);outline-offset:2px
    }
    .nikas-shell__side-action:active:not(:disabled){transform:scale(.985)}
    .nikas-shell__peer{grid-area:peer;min-inline-size:0;min-block-size:0}
    .nikas-shell__viewport{
      grid-area:viewport;position:relative;z-index:1;min-inline-size:0;min-block-size:0;
      overflow-y:auto;overflow-x:hidden;overscroll-behavior-x:none;overscroll-behavior-y:none;touch-action:pan-y;
      background:var(--primary-background-color,#f4f6f8);-webkit-overflow-scrolling:touch;overflow-anchor:none
    }
    .nikas-shell__viewport.zoomed{overflow:hidden;touch-action:none}
    .nikas-shell__canvas{inline-size:100%;min-block-size:100%;transform-origin:0 0}
    .nikas-shell__content{
      inline-size:100%;max-inline-size:1280px;min-block-size:100%;margin:0 auto;padding:12px 12px 20px
    }
    .nikas-shell__tabs{
      grid-area:tabs;position:relative;z-index:20;min-inline-size:0;min-block-size:0;
      padding:6px calc(6px + env(safe-area-inset-right,0px))
        calc(6px + env(safe-area-inset-bottom,0px)) calc(6px + env(safe-area-inset-left,0px));
      display:grid;grid-template-columns:repeat(var(--nikas-shell-tab-count,4),minmax(0,1fr));gap:2px;
      background:var(--card-background-color,#fff);border-top:1px solid var(--divider-color,#dfe3e8);
      box-shadow:0 -5px 22px rgba(23,45,76,.08)
    }
    .nikas-shell__tab{
      min-inline-size:0;block-size:52px;padding:2px 3px 6px;border:0;border-radius:16px;background:transparent;
      color:var(--secondary-text-color,#68737d);display:flex;flex-direction:column;align-items:center;
      justify-content:center;gap:1px;overflow:hidden;font-family:inherit;font-weight:700;line-height:1;cursor:pointer
    }
    .nikas-shell__tab ha-icon{--mdc-icon-size:26px;display:block;flex:0 0 26px}
    .nikas-shell__tab small{display:block;flex:0 0 14px;max-inline-size:100%;font-family:inherit;font-size:12px;font-weight:700;line-height:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .nikas-shell__tab.active{
      color:var(--primary-color,#2186d7);background:color-mix(in srgb,var(--primary-color,#2186d7) 11%,transparent)
    }
    @container nikas-panel (min-width:600px){.nikas-shell__content{padding-inline:16px}}
    @container nikas-panel (min-width:1024px){.nikas-shell__content{padding-inline:24px}}
    @container nikas-panel (max-width:359px){
      .nikas-shell__header{grid-template-columns:48px minmax(0,1fr) 48px}
      .nikas-shell__title{inline-size:100%;padding-inline:8px}
      .nikas-shell__title strong{font-size:20px}.nikas-shell__title small{font-size:clamp(11px,calc((100cqi - 135px) * .055),12px)}
    }
  `;
}

function shouldBlockNikasShellBoundaryMove({
  deltaX,
  deltaY,
  inViewport,
  scrollTop,
  scrollHeight,
  clientHeight,
}) {
  if (!Number.isFinite(deltaY) || Math.abs(deltaY) <= Math.abs(Number(deltaX) || 0)) return false;
  if (!inViewport) return true;
  const maximumScroll = Math.max(0, (Number(scrollHeight) || 0) - (Number(clientHeight) || 0));
  if (maximumScroll <= 1) return true;
  const currentScroll = Math.max(0, Number(scrollTop) || 0);
  if (deltaY > 0 && currentScroll <= 1) return true;
  return deltaY < 0 && currentScroll >= maximumScroll - 1;
}

function createNikasShellScrollBoundaryGuard({ host, viewport }) {
  if (!host?.addEventListener || !viewport) return () => {};
  let touch = null;

  const eventStartedInViewport = (event) => {
    const path = typeof event.composedPath === "function" ? event.composedPath() : [];
    return path.includes(viewport) || Boolean(viewport.contains?.(event.target));
  };
  const rememberTouch = (event) => {
    if (event.touches.length !== 1) {
      touch = null;
      return;
    }
    const current = event.touches[0];
    touch = {
      x: current.clientX,
      y: current.clientY,
      startX: current.clientX,
      startY: current.clientY,
      inViewport: eventStartedInViewport(event),
      blocked: false,
    };
  };
  const moveTouch = (event) => {
    if (event.touches.length !== 1) {
      touch = null;
      return;
    }
    const current = event.touches[0];
    if (!touch) {
      rememberTouch(event);
      return;
    }
    const deltaX = current.clientX - touch.x;
    const deltaY = current.clientY - touch.y;
    const travelX = current.clientX - touch.startX;
    const travelY = current.clientY - touch.startY;
    touch.x = current.clientX;
    touch.y = current.clientY;
    const verticalIntent = Math.abs(travelY) > NIKAS_SHELL_BOUNDARY_THRESHOLD_PX
      && Math.abs(travelY) > Math.abs(travelX);
    if (!touch.blocked && verticalIntent) {
      touch.blocked = shouldBlockNikasShellBoundaryMove({
        deltaX,
        deltaY,
        inViewport: touch.inViewport,
        scrollTop: viewport.scrollTop,
        scrollHeight: viewport.scrollHeight,
        clientHeight: viewport.clientHeight,
      });
    }
    if (touch.blocked && event.cancelable) {
      event.preventDefault();
    }
  };
  const endTouch = (event) => {
    if (event.touches.length === 1) rememberTouch(event);
    else touch = null;
  };
  const cancelTouch = () => {
    touch = null;
  };

  host.addEventListener("touchstart", rememberTouch, { passive: false, capture: true });
  host.addEventListener("touchmove", moveTouch, { passive: false, capture: true });
  host.addEventListener("touchend", endTouch, { passive: true, capture: true });
  host.addEventListener("touchcancel", cancelTouch, { passive: true, capture: true });

  return () => {
    host.removeEventListener("touchstart", rememberTouch, true);
    host.removeEventListener("touchmove", moveTouch, true);
    host.removeEventListener("touchend", endTouch, true);
    host.removeEventListener("touchcancel", cancelTouch, true);
    touch = null;
  };
}

function normalizeNikasBaseRoute(value) {
  if (typeof value !== "string" || !value || value.startsWith("//")) return null;
  try {
    const url = new URL(value, window.location.origin);
    if (url.origin !== window.location.origin) return null;
    const match = NIKAS_BASE_ROUTES.find(
      ({ root }) => url.pathname === root || url.pathname.startsWith(`${root}/`),
    );
    return match?.entry || null;
  } catch (_error) {
    return null;
  }
}

function consumeNikasSourceHandoff(now = Date.now()) {
  let route = null;
  let timestamp = null;
  try {
    route = window.sessionStorage.getItem(NIKAS_SOURCE_ROUTE_KEY);
    timestamp = window.sessionStorage.getItem(NIKAS_SOURCE_ROUTE_AT_KEY);
  } catch (_error) {
    return null;
  } finally {
    try {
      window.sessionStorage.removeItem(NIKAS_SOURCE_ROUTE_KEY);
      window.sessionStorage.removeItem(NIKAS_SOURCE_ROUTE_AT_KEY);
    } catch (_error) {
      // Storage is optional; both values were still consumed for this mount.
    }
  }
  if (!route || !timestamp) return null;
  const createdAt = Number(timestamp);
  const age = now - createdAt;
  if (!Number.isFinite(createdAt) || age < 0 || age > NIKAS_SOURCE_ROUTE_MAX_AGE_MS) return null;
  return normalizeNikasBaseRoute(route);
}

// Navigation contract v1.3: the declared hierarchy is the only authority.
function captureNikasShellReturnRoute({ parentRoute } = {}) {
  const overview = "/home/overview";
  if (typeof parentRoute !== "string" || !parentRoute.startsWith("/")
      || parentRoute.startsWith("//")) return overview;
  try {
    const parent = new URL(parentRoute, window.location.origin);
    if (parent.origin !== window.location.origin || parent.search || parent.hash
        || parent.pathname === window.location.pathname) return overview;
    return parent.pathname;
  } catch (_error) {
    return overview;
  }
}

function rememberNikasSpecializedSourceRoute(destination) {
  if (typeof destination !== "string" || !destination.startsWith("/")) return false;
  const target = new URL(destination, window.location.origin);
  const isSpecialized = target.origin === window.location.origin && NIKAS_SPECIALIZED_ROOTS.some(
    (root) => target.pathname === root || target.pathname.startsWith(`${root}/`),
  );
  if (!isSpecialized) return false;
  const sourceRoute = normalizeNikasBaseRoute(window.location.pathname);
  if (!sourceRoute) return false;
  try {
    window.sessionStorage.setItem(NIKAS_SOURCE_ROUTE_KEY, sourceRoute);
    window.sessionStorage.setItem(NIKAS_SOURCE_ROUTE_AT_KEY, String(Date.now()));
    return true;
  } catch (_error) {
    try {
      window.sessionStorage.removeItem(NIKAS_SOURCE_ROUTE_KEY);
      window.sessionStorage.removeItem(NIKAS_SOURCE_ROUTE_AT_KEY);
    } catch (_storageError) {
      // Destination navigation remains available without storage.
    }
    return false;
  }
}

function navigateNikasShell(path, { captureSource = false } = {}) {
  if (typeof path !== "string" || !path.startsWith("/") || path.startsWith("//")) return false;
  const target = new URL(path, window.location.origin);
  if (target.origin !== window.location.origin) return false;
  const destination = `${target.pathname}${target.search}${target.hash}`;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (current === destination) return true;
  if (captureSource) rememberNikasSpecializedSourceRoute(destination);
  window.history.pushState(null, "", destination);
  window.dispatchEvent(new Event("location-changed"));
  return true;
}
// END custom_components/zont_local/frontend/nikas-specialized-shell.js

// BEGIN custom_components/zont_local/frontend/zont-app.js
// Standalone semantic ZONT panel owned by the zont_local integration.
// Read-mostly: physical actuators are monitored; only ZONT heating-mode buttons are actionable.
(() => {
  const ELEMENT_NAME = "zont-local-panel";
  if (customElements.get(ELEMENT_NAME)) return;

  const esc = (value) => String(value ?? "")
    .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;").replaceAll("'", "&#039;");
  const low = (...values) => values.filter((v) => v != null).map((v) => String(v).toLocaleLowerCase()).join(" ");
  const has = (text, words) => words.some((word) => text.includes(String(word).toLocaleLowerCase()));
  const domainOf = (entityId) => String(entityId || "").split(".", 1)[0];
  const stateLow = (item) => String(item?.state?.state ?? "").toLocaleLowerCase();
  const activeStates = new Set(["on", "open", "opening", "active", "running", "heat", "heating", "true", "1"]);
  const inactiveStates = new Set(["off", "closed", "idle", "false", "0", "standby"]);

  class NikasGeneratedZont extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: "open" });
      this._hass = null;
      this._panel = null;
      this._active = null;
      this._registry = null;
      this._devices = new Map();
      this._areas = null;
      this._loading = null;
      this._error = null;
      this._queued = false;
      this._busyMode = null;
      this._commandError = null;
      this._onHash = () => { this._active = this._tabFromLocation(); this._queue(); };
    }

    set hass(value) { this._hass = value; this._load(); this._queue(); }
    get hass() { return this._hass; }
    set panel(value) { this._panel = value; this._active = this._tabFromLocation(); this._load(true); this._queue(); }
    get panel() { return this._panel; }

    connectedCallback() {
      window.addEventListener("hashchange", this._onHash);
      this._active = this._tabFromLocation();
      this._load();
      this._queue();
    }
    disconnectedCallback() { window.removeEventListener("hashchange", this._onHash); }

    _config() { return this._panel?.config || this._panel || {}; }
    _tabs() { return Array.isArray(this._config().tabs) ? this._config().tabs : []; }
    _activeTab() {
      if (this._active === "history") return {id: "history", navId: "statistics"};
      return this._tabs().find((tab) => tab.id === this._active) || this._tabs()[0];
    }
    _tabFromLocation() {
      const hash = window.location.hash.replace(/^#/, "");
      return hash === "history" || this._tabs().some((tab) => tab.id === hash) ? hash : this._tabs()[0]?.id;
    }
    _selectTab(id) {
      if (!id || id === this._active) return;
      this._active = id;
      window.history.replaceState(null, "", `${window.location.pathname}#${encodeURIComponent(id)}`);
      this._queue();
    }
    _queue() {
      if (this._queued) return;
      this._queued = true;
      requestAnimationFrame(() => { this._queued = false; this._render(); });
    }

    _load(force = false) {
      if (this._loading) return this._loading;
      if (!this._hass?.callWS || (this._registry && !force)) return;
      this._error = null;
      this._loading = Promise.all([
        this._hass.callWS({ type: "config/entity_registry/list" }),
        this._hass.callWS({ type: "config/device_registry/list" }),
        this._hass.callWS({ type: "config/area_registry/list" }).catch(() => null),
      ]).then(([entries, devices, areas]) => {
        this._areas = Array.isArray(areas) ? new Map(areas.map(area => [area.area_id, area])) : null;
        this._registry = Array.isArray(entries) ? entries : [];
        this._devices = new Map((Array.isArray(devices) ? devices : []).filter((d) => d?.id).map((d) => [d.id, d]));
      }).catch((error) => {
        if (!Array.isArray(this._registry)) {
          this._registry = [];
          this._devices = new Map();
        }
        this._error = error instanceof Error ? error.message : String(error);
      }).finally(() => { this._loading = null; this._queue(); });
      return this._loading;
    }

    _entries() {
      if (!Array.isArray(this._registry)) return [];
      const platforms = new Set(this._config().source?.platforms || ["zont", "zont_ha"]);
      return this._registry
        .filter((entry) => platforms.has(entry.platform) && !entry.disabled_by)
        .filter((entry) => this._hass?.states?.[entry.entity_id])
        .map((entry) => ({ entry, state: this._hass.states[entry.entity_id] }));
    }

    _device(item) { return this._devices.get(item?.entry?.device_id) || {}; }
    _rawName(item) { return item.state?.attributes?.friendly_name || item.entry.name || item.entry.original_name || item.entry.entity_id; }
    _text(item) {
      const device = this._device(item);
      return low(item.entry.entity_id, this._rawName(item), item.entry.original_name, item.entry.name,
        item.state?.attributes?.device_class, device.name_by_user, device.name, device.model);
    }
    _number(item) {
      const value = Number(String(item?.state?.state ?? "").replace(",", "."));
      return Number.isFinite(value) ? value : null;
    }
    _unit(item) { return item?.state?.attributes?.unit_of_measurement || ""; }
    _formatted(item) {
      if (!item) return "—";
      if (typeof this._hass?.formatEntityState === "function") {
        try { return this._hass.formatEntityState(item.state); } catch (_error) { /* fallback */ }
      }
      return `${item.state?.state ?? "—"}${this._unit(item) ? ` ${this._unit(item)}` : ""}`;
    }
    _isProblem(item) { return item && ["unknown", "unavailable"].includes(stateLow(item)); }
    _isActive(item) { return item && activeStates.has(stateLow(item)); }
    _isInactive(item) { return item && inactiveStates.has(stateLow(item)); }

    _semanticName(item) {
      let name = String(this._rawName(item)).trim();
      name = name
        .replace(/^NikaS[_\s-]*H[-_ ]?2000\+?Pro[_\s:·—–-]*/i, "")
        .replace(/^NikaS[_\s-]*H[-_ ]?2000\+?[_\s:·—–-]*/i, "")
        .replace(/^ZONT[_\s:·—–-]*/i, "")
        .replace(/^H[-_ ]?2000\+?Pro[_\s:·—–-]*/i, "")
        .replace(/^eBUS[_\s:·—–-]*/i, "")
        .replace(/^TH[_\s:·—–-]*/i, "")
        .replace(/^ГВ[_\s:·—–-]*/i, "")
        .replace(/^Основной\s*№?\s*2[_\s:·—–-]*/i, "")
        .replace(/^Основной[_\s:·—–-]*/i, "")
        .replace(/[_]+/g, " ")
        .replace(/\s{2,}/g, " ")
        .trim();
      return name || "Параметр";
    }

    _find(items, include, exclude = []) {
      return items.find((item) => has(this._text(item), include) && (!exclude.length || !has(this._text(item), exclude)));
    }
    _unique(items) {
      const seen = new Set();
      return items.filter((item) => item && !seen.has(item.entry.entity_id) && seen.add(item.entry.entity_id));
    }

    _role(item) {
      const t = this._text(item);
      if (has(t, ["ошиб", "error", "fault", "авар"])) return "error";
      if (has(t, ["модуляц", "modulation"])) return "modulation";
      if (has(t, ["давлен", "pressure"])) {
        if (has(t, ["питьев", "хвс"])) return "pressure_dhw";
        if (has(t, ["полив"])) return "pressure_irrigation";
        if (has(t, ["теплонос", "систем"])) return "pressure_system";
        return "pressure_boiler";
      }
      if (has(t, ["гидрострел", "hydraulic"])) return "hydraulic";
      if (has(t, ["обратн", "return", "<<<", "←"])) return "return";
      if (has(t, ["подач", "supply", ">>>", "→"])) return "supply";
      if (has(t, ["гвс", "горяч", "dhw"])) return "dhw";
      if (has(t, ["циркуляц", "circulation"])) return "circulation";
      if (has(t, ["rssi", "signal"])) return "rssi";
      if (has(t, ["батар", "battery"])) return "battery";
      if (has(t, ["влаж", "humidity"])) return "humidity";
      if (has(t, ["online", "подключ", "controller online"])) return "online";
      if (has(t, ["питан", "power"])) return "power";
      if (has(t, ["напряж", "voltage"])) return "voltage";
      if (has(t, ["состояни", "status", "state"])) return "state";
      if (has(t, ["целев", "target", "расчёт", "расчет", "уставк"])) return "target";
      if (has(t, ["температур", "temperature", "t°", "градус"])) return "temperature";
      return "other";
    }

    _shortLabel(item) {
      const role = this._role(item);
      const map = {
        error: "Ошибка", modulation: "Модуляция", pressure_boiler: "Давление котла",
        pressure_system: "Давление системы", pressure_dhw: "Питьевая вода",
        pressure_irrigation: "Вода на полив", hydraulic: "Гидрострелка", return: "Обратка",
        supply: "Подача", dhw: "ГВС", circulation: "Циркуляция", rssi: "RSSI",
        battery: "Батарея", humidity: "Влажность", online: "Контроллер",
        power: "Питание", voltage: "Напряжение", state: "Состояние",
        target: "Расчётная", temperature: "Температура",
      };
      return map[role] || this._semanticName(item).replace(/\s*(?:>>>|<<<|->|<-)+\s*$/g, "").slice(0, 28);
    }

    _icon(item, context = "") {
      const t = `${this._text(item)} ${context}`;
      if (has(t, ["насос", "pump"])) return "mdi:pump";
      if (has(t, ["смесител", "mixer", "кран", "valve"])) return "mdi:valve";
      if (has(t, ["радиатор"])) return "mdi:radiator";
      if (has(t, ["тёпл", "тепл", "floor"])) return "mdi:heating-coil";
      if (has(t, ["гвс", "горяч", "dhw"])) return "mdi:water-boiler";
      if (has(t, ["циркуляц"])) return "mdi:pump";
      if (has(t, ["котел", "котёл", "boiler"])) return "mdi:water-boiler";
      if (has(t, ["давлен", "pressure"])) return "mdi:gauge";
      if (has(t, ["влаж", "humidity"])) return "mdi:water-percent";
      if (has(t, ["батар", "battery"])) return "mdi:battery";
      if (has(t, ["rssi", "signal"])) return "mdi:wifi";
      if (has(t, ["ошиб", "error", "fault"])) return "mdi:wrench-outline";
      return item?.state?.attributes?.icon || item?.entry?.icon || "mdi:thermometer";
    }

    _value(item, fallback = "—") { return item ? this._formatted(item) : fallback; }

    _meterScale(item) {
      const role = this._role(item);
      const t = this._text(item);
      if (role.startsWith("pressure_")) return [0, 4];
      if (role === "humidity" || role === "modulation" || role === "battery") return [0, 100];
      if (has(t, ["улиц", "вне дома", "weather", "погод"])) return [-40, 50];
      if (has(t, ["комнат", "гостиная", "детская"])) return [15, 40];
      return [5, 75];
    }

    _meterCard(item, label = null, icon = null) {
      if (!item) return "";
      const value = this._number(item);
      if (value == null) return this._compactCard(item, label);
      const [min, max] = this._meterScale(item);
      const pct = Math.max(0, Math.min(1, (value - min) / (max - min)));
      return `<div class="meter-card ${this._isProblem(item) ? "problem" : ""}" data-entity="${esc(item.entry.entity_id)}">
        <div class="meter"><span class="meter-max">${esc(max)}</span><i></i><b style="bottom:${(pct * 100).toFixed(1)}%"></b><span class="meter-min">${esc(min)}</span></div>
        <div class="meter-body"><div class="meter-value">${esc(this._formatted(item))}</div><ha-icon icon="${esc(icon || this._icon(item))}"></ha-icon><div class="meter-label">${esc(label || this._shortLabel(item))}</div></div>
      </div>`;
    }

    _compactCard(item, label = null, value = null, icon = null) {
      if (!item && !label) return "";
      return `<div class="compact-card ${item && this._isProblem(item) ? "problem" : ""}"${item ? ` data-entity="${esc(item.entry.entity_id)}"` : ""}><ha-icon icon="${esc(icon || (item ? this._icon(item) : "mdi:information-outline"))}"></ha-icon><div><strong>${esc(label || this._shortLabel(item))}</strong><span>${esc(value ?? this._value(item))}</span></div></div>`;
    }

    _factCard(label, value, icon) {
      return `<div class="compact-card fact-card"><ha-icon icon="${esc(icon)}"></ha-icon><div><strong>${esc(label)}</strong><span>${esc(value)}</span></div></div>`;
    }

    _boilerSet(items, reserve = false) {
      const key = reserve ? ["резерв", "reserve"] : ["основн", "main", "ebus"];
      const reject = reserve ? [] : ["резерв", "reserve"];
      const scoped = items.filter((item) => has(this._text(item), key) && (!reject.length || !has(this._text(item), reject)));
      const source = scoped.length ? scoped : items;
      return {
        state: this._find(source, ["состояни", "status", "state"], ["контур"]),
        current: this._find(source, ["текущ", "сейчас", "current", "t°", "температур"], ["гвс", "обрат", "подач", "вне дома", "улиц"]),
        target: this._find(source, ["целев", "target", "расчёт", "расчет", "уставк"]),
        modulation: this._find(source, ["модуляц", "modulation"]),
        pressure: this._find(source, ["давлен", "pressure"], ["полив", "питьев", "хвс"]),
        error: this._find(source, ["ошиб", "error", "fault"]),
        supply: this._find(source, ["подач", "supply", ">>>"]),
        ret: this._find(source, ["обрат", "return", "<<<"]),
      };
    }

    _boilerCard(title, set, reserve = false) {
      const rows = [
        ["Состояние", this._value(set.state, reserve ? "Резерв" : "—")],
        ["Сейчас", this._value(set.current)], ["Расчётная", this._value(set.target)],
        ["Модуляция", this._value(set.modulation)], ["Давление", this._value(set.pressure)],
        ["Ошибка", this._value(set.error, "Ошибок нет")],
      ].filter(([, value]) => value !== "—");
      return `<div class="system-card"><div class="system-title"><ha-icon icon="${reserve ? "mdi:water-boiler-off" : "mdi:water-boiler"}"></ha-icon><strong>${esc(title)}</strong></div><div class="system-rows">${rows.map(([k,v]) => `<div><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join("")}</div>${set.supply || set.ret ? `<div class="flow-line"><span>→ ${esc(this._value(set.supply))}</span><span>← ${esc(this._value(set.ret))}</span></div>` : ""}</div>`;
    }

    _circuitCard(items, title, words, icon) {
      const scoped = items.filter((item) => has(this._text(item), words));
      if (!scoped.length) return "";
      const current = this._find(scoped, ["текущ", "current", "температур", "t°"], ["целев", "target", ">>>", "<<<"]) || scoped.find((i) => this._number(i) != null);
      const target = this._find(scoped, ["целев", "target", "расчёт", "расчет", "уставк"]);
      const supply = this._find(scoped, ["подач", "supply", ">>>"]);
      const ret = this._find(scoped, ["обрат", "return", "<<<"]);
      const state = this._find(scoped, ["включ", "active", "состояни", "status"]);
      return `<div class="system-card"><div class="system-title"><ha-icon icon="${esc(icon)}"></ha-icon><strong>${esc(title)}</strong></div><div class="current-line"><span>Сейчас</span><b>${esc(this._value(current))}</b></div>${target ? `<div class="target-line"><span>Расчётная</span><b>${esc(this._value(target))}</b></div>` : ""}${supply || ret ? `<div class="flow-line"><span>→ ${esc(this._value(supply))}</span><span>← ${esc(this._value(ret))}</span></div>` : ""}${state ? `<div class="card-foot">${esc(this._formatted(state))}</div>` : ""}</div>`;
    }

    _roomName(item) {
      const t = this._text(item);
      const known = ["Гостиная", "Детская 1", "Детская 2", "Спальня", "Кухня", "Холл", "Котельная"];
      for (const name of known) if (t.includes(name.toLocaleLowerCase())) return name;
      if (has(t, ["улиц", "вне дома", "outdoor"])) return "Улица";
      if (has(t, ["погод", "weather", "internet"])) return "Погода";
      return null;
    }

    _roomGroups(items) {
      const groups = new Map();
      for (const item of items) {
        const name = this._roomName(item);
        if (!name) continue;
        if (!groups.has(name)) groups.set(name, []);
        groups.get(name).push(item);
      }
      return groups;
    }

    _roomCard(name, items) {
      const temp = this._find(items, ["температур", "temperature", "t°"]) || items.find((i) => this._unit(i).includes("°"));
      const hum = this._find(items, ["влаж", "humidity"]);
      const bat = this._find(items, ["батар", "battery"]);
      const rssi = this._find(items, ["rssi", "signal"]);
      const main = temp || hum || items[0];
      const [min,max] = this._meterScale(main);
      const n = this._number(main);
      const pct = n == null ? 0 : Math.max(0, Math.min(1, (n-min)/(max-min)));
      return `<div class="room-card" data-entity="${esc(main.entry.entity_id)}"><div class="room-meter"><span>${esc(max)}</span><i></i><b style="bottom:${(pct*100).toFixed(1)}%"></b><small>${esc(min)}</small></div><div class="room-body"><div class="room-value">${esc(this._value(main))}</div><ha-icon icon="${name === "Улица" ? "mdi:weather-partly-cloudy" : "mdi:home-thermometer-outline"}"></ha-icon><strong>${esc(name)}</strong><div class="room-meta">${hum ? `<span>💧 ${esc(this._formatted(hum))}</span>` : ""}${bat ? `<span>🔋 ${esc(this._formatted(bat))}</span>` : ""}${rssi ? `<span>📶 ${esc(this._formatted(rssi))}</span>` : ""}</div></div></div>`;
    }

    _section(title, content) { return content ? `<section><h2>${esc(title)}</h2>${content}</section>` : ""; }
    _grid(content) { return content ? `<div class="card-grid">${content}</div>` : ""; }

    _isStateLike(item) {
      const domain = domainOf(item.entry.entity_id);
      if (["switch", "binary_sensor", "input_boolean"].includes(domain)) return true;
      if (activeStates.has(stateLow(item)) || inactiveStates.has(stateLow(item))) return true;
      return has(this._text(item), ["включено", "выключено", "работает", "работа"]);
    }
    _findState(items, include, exclude = []) {
      return items.find((item) => this._isStateLike(item) && has(this._text(item), include) && (!exclude.length || !has(this._text(item), exclude)));
    }
    _stateText(item) {
      if (!item) return "Нет данных";
      if (this._isProblem(item)) return "Нет данных";
      const state = stateLow(item);
      if (activeStates.has(state)) return "Включено";
      if (inactiveStates.has(state)) return "Выключено";
      if (state === "opening") return "Открывается";
      if (state === "closing") return "Закрывается";
      return this._formatted(item);
    }
    _statusTile(label, item, icon, tone = "") {
      const active = this._isActive(item);
      return `<div class="status-tile ${active ? "active" : ""} ${esc(tone)} ${this._isProblem(item) ? "problem" : ""}"><div class="status-title"><span>${esc(label)}</span><ha-icon icon="${esc(icon)}"></ha-icon></div><div class="status-value">${esc(this._stateText(item))}</div></div>`;
    }

    _mixerState(opening, closing) {
      if (this._isActive(opening) && !this._isActive(closing)) return "Открывается";
      if (this._isActive(closing) && !this._isActive(opening)) return "Закрывается";
      if (this._isProblem(opening) || this._isProblem(closing)) return "Нет данных";
      if (opening || closing) return "Стоит";
      return "Сущности не найдены";
    }

    _modeButtons(items) {
      const words = ["режим", "mode", "полная автоматика", "резервное питание", "отпуск", "комфорт", "все отключено", "дома", "ноч", "эконом"];
      return this._unique(items.filter((item) => domainOf(item.entry.entity_id) === "button" && has(this._text(item), words)));
    }
    _modeLabel(item) {
      const t = this._text(item);
      if (has(t, ["полная автоматика"])) return "Полная автоматика";
      if (has(t, ["резервное питание"])) return "Резервное питание";
      if (has(t, ["отпуск все дома", "отпуск все", "отпуск_все"])) return "Отпуск · все дома";
      if (has(t, ["отпуск не дома", "отпуск не", "отпуск_не"])) return "Отпуск · не дома";
      if (has(t, ["комфорт"])) return "Комфорт";
      if (has(t, ["все отключено", "всё отключено"])) return "Всё отключено";
      return this._semanticName(item).replace(/^режим\s*/i, "").slice(0, 32);
    }
    _currentMode(items) {
      const climate = items.find((item) => domainOf(item.entry.entity_id) === "climate" && item.state?.attributes?.preset_mode);
      if (climate?.state?.attributes?.preset_mode) return String(climate.state.attributes.preset_mode);
      const mode = this._find(items, ["режим отоп", "heating mode", "thermostat mode"]);
      return mode ? this._formatted(mode) : "Определяется ZONT";
    }
    _modeActive(item, current) {
      const a = String(this._modeLabel(item)).toLocaleLowerCase();
      const b = String(current || "").toLocaleLowerCase();
      return b !== "определяется zont" && b !== "—" && (a.includes(b) || b.includes(a));
    }

    _states(items) {
      const opening = this._findState(items, ["открытие", "opening"], ["двер", "окно"]);
      const closing = this._findState(items, ["закрытие", "closing"], ["двер", "окно"]);
      const radiators = this._findState(items, ["радиатор"], ["температур", "t°", ">>>", "<<<", "датчик"]);
      const floor = this._findState(items, ["тёпл", "тепл", "floor"], ["температур", "t°", ">>>", "<<<", "датчик"]);
      const circulation = this._findState(items, ["циркуляц"], ["температур", "t°", "гвс"]);
      const reserve = this._findState(items, ["резерв", "reserve"], ["температур", "t°", "котел", "котёл", "ошиб"]);
      const pumpTiles = [
        this._statusTile("Радиаторы", radiators, "mdi:radiator", "heat"),
        this._statusTile("Тёплый пол", floor, "mdi:heating-coil", "heat"),
        this._statusTile("Циркуляция", circulation, "mdi:pump", "circulation"),
        this._statusTile("Резерв", reserve, "mdi:water-boiler", "reserve"),
      ].join("");
      const mixer = `<div class="mixer-card"><div class="system-title"><ha-icon icon="mdi:valve"></ha-icon><strong>Смесительный привод</strong></div><div class="mixer-state">${esc(this._mixerState(opening, closing))}</div><div class="mixer-flags"><span class="${this._isActive(opening) ? "on" : ""}">Открытие · ${esc(this._stateText(opening))}</span><span class="${this._isActive(closing) ? "on" : ""}">Закрытие · ${esc(this._stateText(closing))}</span></div></div>`;
      const modes = this._modeButtons(items);
      const current = this._currentMode(items);
      const modeHtml = modes.length ? `<div class="mode-card"><div class="mode-current"><span>Текущий режим</span><b>${esc(current)}</b></div><div class="mode-buttons">${modes.map((item) => `<button class="${this._modeActive(item, current) ? "selected" : ""}" data-mode-entity="${esc(item.entry.entity_id)}" data-mode-label="${esc(this._modeLabel(item))}" ${this._busyMode || this._isProblem(item) ? "disabled" : ""}><ha-icon icon="mdi:radiator"></ha-icon><span>${esc(this._modeLabel(item))}</span></button>`).join("")}</div></div>` : `<div class="empty">Кнопки режимов ZONT в Home Assistant не найдены.</div>`;
      const commandError = this._commandError
        ? `<div class="empty problem">Команда не выполнена: ${esc(this._commandError)}</div>`
        : "";
      return `${this._section("Насосы и исполнительные устройства", this._grid(pumpTiles))}${this._section("Смесительный контур", mixer)}${this._section("Режим отопления", commandError + modeHtml)}`;
    }

    _boilers(items) {
      const main = this._boilerSet(items, false);
      const reserve = this._boilerSet(items, true);
      const meters = this._unique([main.current, main.target, main.modulation, main.pressure, main.supply, main.ret, reserve.current, reserve.target]).map((item) => this._meterCard(item)).join("");
      return `${this._section("Котловые контуры", this._grid(this._boilerCard("Основной", main) + this._boilerCard("Резервный", reserve)))}${this._section("Параметры", this._grid(meters))}`;
    }

    _heating(items) {
      const cards = [
        this._circuitCard(items, "Радиаторы", ["радиатор"], "mdi:radiator"),
        this._circuitCard(items, "Тёплый пол", ["тёпл", "тепл", "floor"], "mdi:heating-coil"),
        this._circuitCard(items, "ГВС", ["гвс", "горяч", "dhw"], "mdi:water-boiler"),
        this._circuitCard(items, "Циркуляция", ["циркуляц", "circulation"], "mdi:pump"),
        this._circuitCard(items, "Резервный контур", ["резерв", "reserve"], "mdi:water-boiler-off"),
      ].join("");
      const metricWords = ["радиатор", "тёпл", "тепл", "гвс", "циркуляц", "резерв", "гидрострел"];
      const metrics = this._unique(items.filter((item) => has(this._text(item), metricWords) && this._number(item) != null)).slice(0, 12).map((item) => this._meterCard(item)).join("");
      return `${this._section("Отопительные контуры", this._grid(cards))}${this._section("Температуры", this._grid(metrics))}`;
    }

    _sensors(items) {
      const rooms = [...this._roomGroups(items).entries()].map(([name,entries]) => this._roomCard(name, entries)).join("");
      const pressures = this._unique(items.filter((item) => this._role(item).startsWith("pressure_") && !has(this._text(item), ["котел", "котёл", "ebus"]))).slice(0, 6).map((item) => this._meterCard(item)).join("");
      return `${this._section("Помещения и улица", this._grid(rooms))}${this._section("Давление", this._grid(pressures))}`;
    }

    _diagnostics(items) {
      const deviceIds = [...new Set(items.map((item) => item.entry?.device_id).filter(Boolean))];
      const facts = deviceIds.flatMap((deviceId) => {
        const device = this._devices.get(deviceId) || {};
        return [
          ["Устройство", device.name_by_user || device.name, "mdi:router-wireless"],
          ["Модель", device.model, "mdi:chip"],
          ["Производитель", device.manufacturer, "mdi:factory"],
          ["Версия ПО", device.sw_version, "mdi:memory"],
        ];
      }).filter(([, value]) => value != null && String(value).trim()).slice(0, 8)
        .map(([label, value, icon]) => this._factCard(label, value, icon)).join("");
      const controller = this._unique(items.filter((item) => ["online","power","voltage"].includes(this._role(item)))).slice(0, 8).map((item) => this._compactCard(item)).join("");
      const errors = this._unique(items.filter((item) => this._role(item) === "error"));
      const actualProblems = this._unique(items.filter((item) => this._isProblem(item) && !["rssi","battery"].includes(this._role(item)))).slice(0, 8);
      const eBus = this._unique(items.filter((item) => has(this._text(item), ["ebus"]) && ["modulation","pressure_boiler","temperature","dhw","return","supply"].includes(this._role(item)))).slice(0, 8).map((item) => this._compactCard(item)).join("");
      const errorHtml = errors.length ? errors.slice(0, 6).map((item) => this._compactCard(item)).join("") : `<div class="ok-card"><ha-icon icon="mdi:check-circle-outline"></ha-icon><span>Ошибок нет</span></div>`;
      const problemsHtml = actualProblems.length ? actualProblems.map((item) => this._compactCard(item)).join("") : "";
      return `${this._section("Контроллер H2000+ Pro", this._grid(facts + controller))}${this._section("Ошибки", this._grid(errorHtml))}${problemsHtml ? this._section("Проблемы доступности", this._grid(problemsHtml)) : ""}${this._section("eBUS", this._grid(eBus))}`;
    }

    _content(active, items) {
      if (!Array.isArray(this._registry)) return `<div class="empty">Читаю данные ZONT…</div>`;
      if (!items.length) return this._error
        ? `<div class="empty problem">Ошибка чтения реестра: ${esc(this._error)}</div>`
        : `<div class="empty">Сущности ZONT не найдены.</div>`;
      let content = this._states(items);
      if (active.id === "boilers") content = this._boilers(items);
      else if (active.id === "heating") content = this._heating(items);
      else if (active.id === "sensors") content = this._sensors(items);
      else if (active.id === "diagnostics") content = this._diagnostics(items);
      const refreshError = this._error
        ? `<div class="empty problem">Не удалось обновить реестр. Показаны последние принятые данные: ${esc(this._error)}</div>`
        : "";
      return `${refreshError}${content}`;
    }

    async _pressMode() { /* Read-only panel. */ }

    _render() {
      const active = this._activeTab();
      if (!active || !this._tabs().length) return;
      const items = this._entries();
      this.shadowRoot.innerHTML = `
        <style data-zont-domain-base>
          :host{display:block;color:var(--primary-text-color,#202124);font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}*{box-sizing:border-box}
          [data-zont-domain-frame]{display:block}.zont-domain-view{width:min(100%,980px);margin:0 auto}
          .zont-domain-view{width:min(100%,980px);margin:0 auto}section{margin-bottom:24px}section h2{margin:0 0 11px 3px;font-size:18px;font-weight:500}.card-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.system-card,.meter-card,.room-card,.compact-card,.ok-card,.mixer-card,.mode-card,.status-tile,.empty{background:var(--card-background-color,#fff);border:1px solid var(--divider-color,#ddd);border-radius:16px}
          .system-card{padding:14px}.system-title{display:flex;align-items:center;gap:9px;font-size:18px}.system-title ha-icon{color:var(--primary-color,#0097a7);--mdc-icon-size:28px}.system-title strong{font-weight:600}.system-rows{margin-top:12px;display:grid;gap:7px}.system-rows>div,.flow-line,.current-line,.target-line{display:flex;justify-content:space-between;gap:8px;align-items:baseline}.system-rows span,.target-line span{color:var(--secondary-text-color,#777);font-size:12px}.system-rows b,.current-line b,.target-line b{font-size:15px;font-weight:650}.current-line{margin-top:12px}.current-line span{color:#ef8b00;font-size:13px}.current-line b{font-size:20px}.target-line{margin-top:5px}.flow-line{margin-top:9px;padding-top:8px;border-top:1px solid var(--divider-color,#eee);font-size:12px;color:var(--secondary-text-color,#666)}.card-foot{margin-top:8px;font-size:12px;color:var(--secondary-text-color,#777)}
          .meter-card{min-height:170px;padding:12px;display:grid;grid-template-columns:42px 1fr;gap:7px}.meter{position:relative;height:140px}.meter i{position:absolute;left:20px;top:8px;bottom:8px;width:5px;border-radius:6px;background:color-mix(in srgb,var(--primary-color,#00aeb7) 22%,transparent)}.meter b{position:absolute;left:16px;width:13px;height:4px;border-radius:4px;background:var(--primary-color,#00aeb7);transform:translateY(50%)}.meter-max,.meter-min{position:absolute;left:0;font-size:10px;color:var(--secondary-text-color,#777)}.meter-max{top:0}.meter-min{bottom:0}.meter-body{min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:space-between}.meter-value{align-self:flex-start;font-size:25px;white-space:nowrap}.meter-body ha-icon{--mdc-icon-size:46px;color:var(--primary-color,#0097a7)}.meter-label{width:100%;font-size:14px;line-height:1.2;overflow:hidden;text-overflow:ellipsis}
          .room-card{min-height:185px;padding:12px;display:grid;grid-template-columns:42px 1fr;gap:8px}.room-meter{position:relative;height:160px}.room-meter i{position:absolute;left:20px;top:7px;bottom:7px;width:5px;border-radius:6px;background:color-mix(in srgb,var(--primary-color,#00aeb7) 22%,transparent)}.room-meter b{position:absolute;left:16px;width:13px;height:4px;border-radius:4px;background:var(--primary-color,#00aeb7);transform:translateY(50%)}.room-meter span,.room-meter small{position:absolute;left:0;font-size:10px;color:var(--secondary-text-color,#777)}.room-meter span{top:0}.room-meter small{bottom:0}.room-body{min-width:0;display:flex;flex-direction:column;align-items:center}.room-value{align-self:flex-start;font-size:25px}.room-body>ha-icon{margin:9px 0 7px;--mdc-icon-size:48px;color:var(--primary-color,#0097a7)}.room-body>strong{font-size:15px}.room-meta{margin-top:auto;display:flex;flex-wrap:wrap;justify-content:center;gap:4px 8px;font-size:10px;color:var(--secondary-text-color,#777)}
          .compact-card{min-height:72px;padding:11px 13px;display:grid;grid-template-columns:38px minmax(0,1fr);gap:9px;align-items:center}.compact-card ha-icon{--mdc-icon-size:25px;color:var(--primary-color,#0097a7)}.compact-card strong,.compact-card span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.compact-card strong{font-size:14px}.compact-card span{margin-top:3px;font-size:12px;color:var(--secondary-text-color,#777)}.fact-card{min-height:68px}
          .status-tile{min-height:118px;padding:13px;border-width:2px}.status-title{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:17px}.status-title ha-icon{--mdc-icon-size:34px;color:var(--secondary-text-color,#777)}.status-value{margin-top:24px;font-size:16px;font-weight:650;color:var(--secondary-text-color,#777)}.status-tile.active{border-color:var(--success-color,#43a047)}.status-tile.active .status-value,.status-tile.active ha-icon{color:var(--success-color,#43a047)}.status-tile.circulation.active{border-color:#f3b51b}.status-tile.reserve.active{border-color:#00a9b7}
          .mixer-card{padding:14px}.mixer-state{margin:18px 0 12px;font-size:25px;font-weight:600}.mixer-flags{display:grid;grid-template-columns:1fr 1fr;gap:8px}.mixer-flags span{padding:9px;border-radius:12px;background:var(--secondary-background-color,#f5f5f5);font-size:12px;color:var(--secondary-text-color,#777)}.mixer-flags span.on{color:var(--primary-color,#0097a7);font-weight:700}
          .mode-card{padding:14px}.mode-current{display:flex;justify-content:space-between;gap:12px;align-items:baseline;margin-bottom:12px}.mode-current span{font-size:12px;color:var(--secondary-text-color,#777)}.mode-current b{font-size:17px}.mode-buttons{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.mode-buttons button{min-height:66px;border:1.5px solid var(--divider-color,#ddd);border-radius:14px;background:var(--card-background-color,#fff);color:inherit;display:flex;align-items:center;justify-content:flex-start;gap:8px;padding:10px 12px;text-align:left}.mode-buttons button ha-icon{color:var(--primary-color,#0097a7)}.mode-buttons button span{font-size:13px;font-weight:600}.mode-buttons button.selected{background:var(--primary-color,#0097a7);border-color:var(--primary-color,#0097a7);color:#fff}.mode-buttons button.selected ha-icon{color:#fff}.mode-buttons button:disabled{opacity:.55}
          .ok-card{min-height:72px;padding:14px;display:flex;align-items:center;gap:9px;color:var(--success-color,#43a047)}.ok-card ha-icon{--mdc-icon-size:25px}.problem{border-color:var(--warning-color,#ff9800)!important}.empty{padding:18px}
          @container nikas-panel (max-width:420px){.system-card{padding:12px}.system-title{font-size:16px}.meter-card{min-height:160px}.meter-value,.room-value{font-size:23px}.room-card{min-height:175px}.room-meta{font-size:9.5px}.status-tile{min-height:110px}.mode-buttons button{min-height:62px;padding:8px}}
        </style>
        <div data-zont-domain-frame>
          <div class="zont-domain-view" data-zont-domain-content>${this._content(active, items)}</div>
        </div>`;
      const diagnostics = this.shadowRoot.querySelector("[data-open-diagnostics]");
      if (diagnostics) diagnostics.onclick = () => this._selectTab("diagnostics");
      for (const button of this.shadowRoot.querySelectorAll("button[data-mode-entity]")) {
        button.onclick = () => this._pressMode(button.dataset.modeEntity, button.dataset.modeLabel);
      }
    }
  }

  customElements.define(ELEMENT_NAME, NikasGeneratedZont);
})();

// ZONT UI v0.9.6 — standalone NikaS UI v2.2 application.
// The generic renderer is embedded above; no runtime import chain is required.

const ELEMENT_NAME = "zont-local-panel";
const UI_VERSION = "0.12.0-beta021";
const ASSET_VERSION = "0.12.0-beta021";
const ASSET_ROOT = "/zont_local_panel/assets";
const BOILER_CASING_IMAGE = `${ASSET_ROOT}/zont-boiler-casing-v0812.webp?v=${ASSET_VERSION}`;
const MAIN_BOILER_THUMBNAIL = `${ASSET_ROOT}/vaillant-ecocompact-vsc-266-4-5-150.webp?v=${ASSET_VERSION}`;
const DHW_SHELL_IMAGE = `${ASSET_ROOT}/zont-dhw-shell-v0812.webp?v=${ASSET_VERSION}`;
const STALE_AFTER_MS = 15 * 60 * 1000;
const clearErrorStates = new Set([
  "", "0", "0.0", "off", "false", "ok", "normal", "none", "clear", "idle", "no error", "no errors",
  "нет", "нет ошибки", "нет ошибок", "ошибок нет", "отсутствует", "отсутствуют", "—", "-",
]);
const onlineStates = new Set(["on", "online", "connected", "подключен", "подключено", "в сети", "true", "1"]);
const offlineStates = new Set(["off", "offline", "disconnected", "отключен", "отключено", "нет связи", "false", "0"]);
const transportStates = new Map([
  ["local", { text: "Локально", tone: "online" }],
  ["cloud", { text: "Облако", tone: "online" }],
  ["reserve", { text: "Резерв", tone: "reserve" }],
]);
const esc = (value) => String(value ?? "—")
  .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;").replaceAll("'", "&#039;");
const includesAny = (text, words) => {
  const source = String(text || "").toLocaleLowerCase();
  return words.some((word) => source.includes(String(word).toLocaleLowerCase()));
};

const rawState = (item) => String(item?.state?.state ?? "").trim().toLocaleLowerCase();
const updateTimestamp = (item) => {
  const raw = item?.state?.last_reported || item?.state?.last_updated || item?.state?.last_changed;
  const timestamp = raw ? Date.parse(raw) : NaN;
  return Number.isFinite(timestamp) ? timestamp : null;
};
const ageLabel = (ageMs) => {
  if (!Number.isFinite(ageMs) || ageMs < 0) return "Свежесть неизвестна";
  const minutes = Math.floor(ageMs / 60000);
  if (minutes < 1) return "Обновлено сейчас";
  if (minutes < 60) return `Обновлено ${minutes} мин назад`;
  const hours = Math.floor(minutes / 60);
  return `Обновлено ${hours} ч назад`;
};

function installV0812() {
  const ElementClass = customElements.get(ELEMENT_NAME);
  if (!ElementClass || ElementClass.prototype.__zontV0812) return false;

  const originalRender = ElementClass.prototype._render;
  if (typeof originalRender !== "function") return false;

  const originalRole = ElementClass.prototype._role;
  const originalMeterScale = ElementClass.prototype._meterScale;
  const originalBoilerSet = ElementClass.prototype._boilerSet;
  ElementClass.prototype._boundV089 = function boundV089(_items, _key, fallback = null) {
    // Registry-backed semantic discovery is the only mapping source. Missing
    // roles stay missing instead of being rebound to installation-specific IDs.
    return typeof fallback === "function" ? fallback() : fallback;
  };

  ElementClass.prototype._isMissingV096 = function isMissingV096(item) {
    return !item || this._isProblem(item) || rawState(item) === "";
  };

  ElementClass.prototype._number = function numberV096(item) {
    if (this._isMissingV096(item)) return null;
    const raw = String(item.state.state).trim().replace(",", ".");
    const numeric = Number(raw);
    return Number.isFinite(numeric) ? numeric : null;
  };

  ElementClass.prototype._dhwSignalV096 = function dhwSignalV096(item) {
    const domain = String(item?.entry?.entity_id || "").split(".")[0];
    if (!["sensor", "binary_sensor", "switch", "input_boolean"].includes(domain)) return "";
    const attributes = item?.state?.attributes || {};
    if (domain === "sensor" && (attributes.unit_of_measurement
      || (attributes.device_class && attributes.device_class !== "enum"))) return "";
    // Classify the signal itself: a controller's name does not describe what
    // each of its entities measures. A command switch only grants permission.
    const text = [item?.entry?.entity_id, item?.entry?.name, item?.entry?.original_name,
      item?.state?.attributes?.friendly_name].filter(Boolean).join(" ").toLocaleLowerCase();
    if (item?.state?.attributes?.device_class === "temperature"
      || includesAny(text, ["температур", "temperature", "t°", "target", "целев", "уставк", "циркуляц", "circulation", "насос", "pump"])) return "";
    if (["switch", "input_boolean"].includes(domain)
      || includesAny(text, ["enable", "включ", "разреш"])) return "permission";
    if (includesAny(text, ["ready", "готов"])) return "readiness";
    if (/(?:^|[^a-zа-яё])(?:heating|нагрев|нагревается|active|работа|работает)(?=$|[^a-zа-яё])/.test(text)) return "activity";
    if (includesAny(text, ["status", "state", "состояни"])) return "status";
    return "";
  };

  ElementClass.prototype._dhwStateV096 = function dhwStateV096(items) {
    // Prefer measured operation over readiness and permission, independent of
    // registry order and current value. An unavailable activity stays unknown.
    for (const signal of ["activity", "status", "readiness", "permission"]) {
      const item = items.find((candidate) => this._dhwSignalV096(candidate) === signal);
      if (item) return item;
    }
    return null;
  };

  ElementClass.prototype._dhwStatusV096 = function dhwStatusV096(item) {
    if (this._isMissingV096(item)) return "Нет данных";
    const current = rawState(item);
    const signal = this._dhwSignalV096(item);
    const on = ["on", "true", "1"].includes(current);
    const off = ["off", "false", "0"].includes(current);
    if (signal === "permission") {
      if (on) return "Разрешено";
      if (off) return "Отключено";
    } else if (signal === "readiness") {
      if (on || ["ready", "готов", "готово"].includes(current)) return "Готово";
      if (off || ["not_ready", "не готов", "не готово"].includes(current)) return "Не готово";
    } else if (signal === "activity") {
      if (on || ["active", "running", "heat", "heating", "нагрев"].includes(current)) return "Нагрев";
      if (off || ["idle", "standby"].includes(current)) return "Не нагревается";
    } else if (signal === "status") {
      if (["heating", "нагрев"].includes(current)) return "Нагрев";
      if (["ready", "готов", "готово"].includes(current)) return "Готово";
    }
    return this._stateText(item);
  };

  ElementClass.prototype._connectionStatusV096 = function connectionStatusV096(items, online) {
    const usableCount = items.filter((item) => !this._isMissingV096(item)).length;
    const onlineState = rawState(online);
    const onlineActive = !!online && !this._isMissingV096(online)
      && (this._isActive(online) || onlineStates.has(onlineState));
    const onlineInactive = !!online && !this._isMissingV096(online)
      && (this._isInactive(online) || offlineStates.has(onlineState));
    if (usableCount === 0 || onlineInactive) {
      return { offline: true, unknown: false, text: "Нет связи", tone: "offline", reason: "Телеметрия ZONT недоступна" };
    }
    if (!onlineActive) {
      return { offline: false, unknown: true, text: "Нет данных", tone: "unknown", reason: "Состояние связи с контроллером неизвестно" };
    }
    const contract = this._config().source?.transport;
    const kind = String(contract?.kind || "").trim().toLocaleLowerCase();
    const evidence = String(contract?.evidence || "").trim();
    const transport = contract?.confirmed === true && evidence ? transportStates.get(kind) : null;
    if (!transport) {
      return { offline: false, unknown: true, text: "Нет данных", tone: "unknown", reason: "Канал связи с контроллером не подтверждён" };
    }
    return { offline: false, unknown: false, ...transport, reason: "" };
  };

  ElementClass.prototype._isActiveErrorV089 = function isActiveErrorV089(item) {
    if (!item || this._isProblem(item)) return false;
    const state = rawState(item);
    if (clearErrorStates.has(state) || /^0(?:[.,]0+)?(?:\s|$)/.test(state) || this._isInactive(item)) return false;
    const numeric = Number(state.replace(",", "."));
    if (Number.isFinite(numeric)) return numeric !== 0;
    return true;
  };

  ElementClass.prototype._role = function roleV089(item) {
    const text = this._text(item);
    if (includesAny(text, ["циркуляц", "circulation"])) return "circulation";
    return originalRole.call(this, item);
  };

  ElementClass.prototype._meterScale = function meterScaleV089(item) {
    const role = this._role(item);
    const text = this._text(item);
    if (["pressure_dhw", "pressure_irrigation"].includes(role)) return [0, 6];
    if (["pressure_system", "pressure_boiler"].includes(role)) return [0, 3];
    if (includesAny(text, ["тёпл", "тепл", "warm floor", "floor heating"])) return [0, 45];
    if (includesAny(text, ["радиатор", "котел", "котёл", "boiler", "гидрострел"])) return [0, 75];
    return originalMeterScale.call(this, item);
  };

  ElementClass.prototype._mixerState = function mixerStateV089(opening, closing) {
    const openingValid = !!opening && !this._isProblem(opening);
    const closingValid = !!closing && !this._isProblem(closing);
    if (!openingValid || !closingValid) return "Нет данных";
    const openingActive = this._isActive(opening);
    const closingActive = this._isActive(closing);
    if (openingActive && closingActive) return "Ошибка сигналов";
    if (openingActive) return "Открывается";
    if (closingActive) return "Закрывается";
    return "Неподвижен";
  };

  ElementClass.prototype._boilerSet = function boilerSetV089(items, reserve = false) {
    const fallback = originalBoilerSet.call(this, items, reserve);
    if (reserve) {
      return {
        ...fallback,
        state: this._boundV089(items, "reserveState", fallback.state),
        current: this._boundV089(items, "reserveCurrent", fallback.current),
        supply: this._boundV089(items, "reserveCurrent", fallback.supply || fallback.current),
        target: this._boundV089(items, "reserveTarget", fallback.target),
        error: this._boundV089(items, "reserveError", fallback.error),
      };
    }
    return {
      ...fallback,
      state: this._boundV089(items, "mainState", fallback.state),
      current: this._boundV089(items, "mainCurrent", fallback.current),
      supply: this._boundV089(items, "mainCurrent", fallback.supply || fallback.current),
      target: this._boundV089(items, "mainTarget", fallback.target),
      ret: this._boundV089(items, "mainReturn", fallback.ret),
      modulation: this._boundV089(items, "mainModulation", fallback.modulation),
      pressure: this._boundV089(items, "mainPressure", fallback.pressure),
      error: this._boundV089(items, "mainError", fallback.error),
    };
  };

  ElementClass.prototype._diagnostics = function diagnosticsV089(items) {
    const controllerItems = this._unique([
      this._boundV089(items, "online", () => this._find(items, ["online", "controller online", "подключ"])),
      this._boundV089(items, "controllerPower", () => this._find(items, ["питан", "power"])),
      this._boundV089(items, "supplyVoltage", () => this._find(items, ["напряжение питан", "supply voltage"])),
      this._boundV089(items, "batteryVoltage", () => this._find(items, ["напряжение батар", "battery voltage"])),
    ]);
    const errorSources = this._unique(items.filter((item) => this._role(item) === "error"));
    const activeErrors = errorSources.filter((item) => this._isActiveErrorV089(item));
    const unavailableErrors = errorSources.filter((item) => this._isProblem(item));
    const actualProblems = this._unique(items.filter((item) =>
      this._isProblem(item) && !["rssi", "battery", "error"].includes(this._role(item)))).slice(0, 12);
    const eBus = this._unique(items.filter((item) =>
      includesAny(this._text(item), ["ebus"])
      && ["modulation", "pressure_boiler", "temperature", "dhw", "return", "supply"].includes(this._role(item))))
      .slice(0, 10);
    const controllerHtml = controllerItems.length
      ? controllerItems.map((item) => this._compactCard(item)).join("")
      : '<div class="empty problem">Телеметрия контроллера не найдена.</div>';
    const errorHtml = !errorSources.length
      ? '<div class="empty">Источники состояния ошибок не найдены.</div>'
      : activeErrors.length
      ? activeErrors.slice(0, 8).map((item) => this._compactCard(item)).join("")
      : unavailableErrors.length
        ? '<div class="empty problem">Состояние ошибок недоступно.</div>'
        : '<div class="ok-card"><ha-icon icon="mdi:check-circle-outline"></ha-icon><span>Активных ошибок нет</span></div>';
    const problemsHtml = actualProblems.length
      ? actualProblems.map((item) => this._compactCard(item)).join("") : "";
    const eBusHtml = eBus.length
      ? eBus.map((item) => this._compactCard(item)).join("")
      : '<div class="empty">Данные eBUS не найдены.</div>';
    return `${this._section("Контроллер H2000+ Pro", this._grid(controllerHtml))}`
      + `${this._section("Активные ошибки", this._grid(errorHtml))}`
      + `${problemsHtml ? this._section("Проблемы доступности", this._grid(problemsHtml)) : ""}`
      + `${this._section("eBUS", this._grid(eBusHtml))}`;
  };

  ElementClass.prototype._systemOverviewV089 = function systemOverviewV089(items, boilers = this._boilerIndicators?.(items)) {
    const mainFallback = this._boilerSet(items, false);
    const reserveFallback = this._boilerSet(items, true);
    const main = {
      ...mainFallback,
      state: this._boundV089(items, "mainState", mainFallback.state),
      current: this._boundV089(items, "mainCurrent", mainFallback.current),
      supply: this._boundV089(items, "mainCurrent", mainFallback.supply || mainFallback.current),
      target: this._boundV089(items, "mainTarget", mainFallback.target),
      ret: this._boundV089(items, "mainReturn", mainFallback.ret),
      modulation: this._boundV089(items, "mainModulation", mainFallback.modulation),
      pressure: this._boundV089(items, "mainPressure", mainFallback.pressure),
      error: this._boundV089(items, "mainError", mainFallback.error),
    };
    const reserveBoiler = {
      ...reserveFallback,
      state: this._boundV089(items, "reserveState", reserveFallback.state),
      current: this._boundV089(items, "reserveCurrent", reserveFallback.current),
      supply: this._boundV089(items, "reserveCurrent", reserveFallback.supply || reserveFallback.current),
      target: this._boundV089(items, "reserveTarget", reserveFallback.target),
      error: this._boundV089(items, "reserveError", reserveFallback.error),
    };
    const value = (item, fallback = "—") => {
      if (!item) return fallback;
      return this._isMissingV096(item) ? "Нет данных" : this._value(item, fallback);
    };
    const state = (item, fallback = "Нет данных") => {
      if (this._isMissingV096(item)) return fallback;
      return this._stateText(item);
    };
    const valid = (item) => !!item && !this._isMissingV096(item);
    const active = (item) => !!item && this._isActive(item);
    const entityAttr = (item) => item?.entry?.entity_id ? ` data-entity="${esc(item.entry.entity_id)}"` : "";
    const scope = (words) => items.filter((item) => includesAny(this._text(item), words));
    const numericIn = (pool, include = [], exclude = []) => pool.find((item) =>
      this._number(item) != null
      && (!include.length || includesAny(this._text(item), include))
      && (!exclude.length || !includesAny(this._text(item), exclude)));

    const radiatorItems = scope(["радиатор", "radiator"]);
    const floorItems = scope(["тёпл", "тепл", "warm floor", "floor heating"]);
    const dhwItems = scope(["гвс", "dhw", "горяч"]);
    const circulationItems = scope(["циркуляц", "circulation"]);

    const circuit = (pool) => {
      const pump = pool.find((item) => this._isStateLike(item)
        && includesAny(this._text(item), ["насос", "pump"])
        && !includesAny(this._text(item), ["температур", "датчик"]));
      const enabled = pool.find((item) => this._isStateLike(item)
        && !includesAny(this._text(item), ["насос", "pump", "температур", "датчик", "открытие", "закрытие"]));
      return {
        supply: this._find(pool, ["подач", "supply", ">>>"]),
        ret: this._find(pool, ["обрат", "return", "<<<"]),
        current: numericIn(pool, ["температур", "temperature", "t°"], ["целев", "target", "уставк"]),
        target: this._find(pool, ["целев", "target", "расчёт", "расчет", "уставк"]),
        pump,
        enabled,
      };
    };
    const radiators = circuit(radiatorItems);
    const floor = circuit(floorItems);
    radiators.supply = this._boundV089(items, "radiatorsSupply", radiators.supply);
    radiators.ret = this._boundV089(items, "radiatorsReturn", radiators.ret);
    radiators.enabled = this._boundV089(items, "radiatorsState", radiators.enabled);
    floor.supply = this._boundV089(items, "floorSupply", floor.supply);
    floor.ret = this._boundV089(items, "floorReturn", floor.ret);
    floor.enabled = this._boundV089(items, "floorState", floor.enabled);
    radiators.pump ||= items.find((item) => this._isStateLike(item)
      && includesAny(this._text(item), ["радиатор", "radiator"])
      && includesAny(this._text(item), ["насос", "pump"]));
    floor.pump ||= items.find((item) => this._isStateLike(item)
      && includesAny(this._text(item), ["тёпл", "тепл", "floor"])
      && includesAny(this._text(item), ["насос", "pump"]));

    const circulationState = this._boundV089(items, "circulationState", () =>
      circulationItems.find((item) => this._isStateLike(item)
        && includesAny(this._text(item), ["насос", "pump"]))
      || this._findState(circulationItems, ["включ", "active", "состояни", "status"])
      || this._findState(items, ["циркуляц"], ["температур", "t°"]));
    const circulationTemperature = this._boundV089(items, "circulationTemperature", () =>
      numericIn(circulationItems, ["температур", "temperature", "t°"])
      || numericIn(circulationItems));
    const dhwMeasurements = dhwItems.filter((item) => {
      const attributes = item.state?.attributes || {};
      const text = [item.entry.entity_id, item.entry.name, item.entry.original_name,
        attributes.friendly_name].filter(Boolean).join(" ").toLocaleLowerCase();
      return item.entry.entity_id.startsWith("sensor.") && !this._dhwSignalV096(item)
        && !includesAny(text, ["циркуляц", "circulation", "хвс", "давлен", "pressure", "целев", "target", "уставк"])
        && (attributes.device_class === "temperature"
          || ["°C", "°F", "K"].includes(attributes.unit_of_measurement)
          || (!attributes.unit_of_measurement && includesAny(text, ["температур", "temperature", "t°"])));
    });
    const dhwTemperature = this._boundV089(items, "dhwTemperature", () =>
      dhwMeasurements[0]);
    const dhwState = this._dhwStateV096(dhwItems);
    const coldWaterPressure = this._boundV089(items, "coldWaterPressure", () => items.find((item) => {
      const text = this._text(item);
      return includesAny(text, ["давлен", "pressure"])
        && includesAny(text, ["хвс", "питьев", "cold water"])
        && !includesAny(text, ["полив"]);
    }));
    const systemPressure = this._boundV089(items, "systemPressure", () =>
      this._find(items, ["давлен", "pressure"], ["хвс", "питьев", "полив", "cold water"])
      || main.pressure);
    const hydraulicTemperature = this._boundV089(items, "hydraulicTemperature", () =>
      numericIn(scope(["гидрострел", "hydraulic"]), ["температур", "temperature", "t°"])
      || numericIn(scope(["гидрострел", "hydraulic"])));
    const indoor = this._boundV089(items, "indoorTemperature", () =>
      this._find(items, ["гостиная", "комнат", "в доме", "indoor"], ["влаж", "humidity", "целев", "target"]));
    const outdoor = this._boundV089(items, "outdoorTemperature", () =>
      this._find(items, ["улиц", "outdoor", "вне дома", "weather"], ["влаж", "humidity"]));
    const online = this._boundV089(items, "online", () =>
      this._find(items, ["online", "подключ", "controller online"]));
    const reserveState = this._boundV089(items, "reserveState", () =>
      this._findState(items, ["резерв", "reserve"], ["температур", "t°", "ошиб"])
      || reserveBoiler.state);
    const mixerItems = scope(["смесител", "mixing", "кран", "valve"]);
    const mixerOpening = this._boundV089(items, "mixerOpening", () =>
      this._findState(mixerItems, ["открытие", "opening"]));
    const mixerClosing = this._boundV089(items, "mixerClosing", () =>
      this._findState(mixerItems, ["закрытие", "closing"]));
    const mixerOpeningActive = active(mixerOpening);
    const mixerClosingActive = active(mixerClosing);
    const mixerConflict = mixerOpeningActive && mixerClosingActive;
    const mixerText = this._mixerState(mixerOpening, mixerClosing);
    const mixerSignalItem = mixerOpeningActive ? mixerOpening
      : mixerClosingActive ? mixerClosing : mixerOpening || mixerClosing;
    const mixerDot = () => mixerConflict
      ? '<i class="z82-dot problem" title="Одновременно включены открытие и закрытие"></i>'
      : statusDot(mixerSignalItem);

    const errorSources = items.filter((item) => this._role(item) === "error");
    const errors = errorSources.filter((item) => this._isActiveErrorV089(item));
    const errorDataProblems = errorSources.filter((item) => this._isProblem(item));
    const essentials = [
      main.current || main.supply, main.ret, reserveBoiler.current || reserveBoiler.supply,
      dhwTemperature, systemPressure, indoor, outdoor,
    ];
    const essentialProblems = essentials.filter((item) => this._isMissingV096(item));
    const connectionStatus = this._connectionStatusV096(items, online);
    const offline = connectionStatus.offline;
    const connectionUnknown = connectionStatus.unknown;
    const timestamps = items.map(updateTimestamp).filter((timestamp) => timestamp != null);
    const latestTimestamp = timestamps.length ? Math.max(...timestamps) : null;
    const dataAge = latestTimestamp == null ? null : Math.max(0, Date.now() - latestTimestamp);
    const stale = dataAge != null && dataAge > STALE_AFTER_MS;
    const freshnessUnknown = dataAge == null;
    const actuatorProblem = mixerConflict;
    const attention = offline || connectionUnknown || stale || freshnessUnknown
      || errors.length > 0 || errorDataProblems.length > 0 || essentialProblems.length > 0 || actuatorProblem;
    const title = offline ? "Нет связи" : errors.length || actuatorProblem ? "Требует внимания"
      : connectionUnknown || stale || freshnessUnknown || errorDataProblems.length || essentialProblems.length ? "Ограниченные данные"
        : "Система работает";
    const subtitle = offline ? "Телеметрия ZONT недоступна"
      : errors.length ? "Проверьте сообщения контроллера"
        : actuatorProblem ? "Проверьте сигналы смесительного крана"
          : connectionUnknown ? connectionStatus.reason
            : stale ? "Показания давно не обновлялись"
              : freshnessUnknown ? "Время обновления данных неизвестно"
                : errorDataProblems.length ? "Состояние ошибок контроллера недоступно"
                  : essentialProblems.length ? "Часть показаний временно недоступна" : "Отопление и ГВС в норме";
    const onlineText = connectionStatus.text;
    const onlineTone = connectionStatus.tone;
    const freshness = offline || freshnessUnknown ? "Нет данных"
      : stale ? "Данные устарели" : "Данные актуальны";
    const mode = this._currentMode(items);

    const statusClass = (item) => active(item) ? "on"
      : item && this._isInactive(item) ? "off" : valid(item) ? "ready" : "problem";
    const nodeStatusClass = (item) => statusClass(item);
    const statusDot = (item, label = state(item)) => `<i class="z82-dot ${statusClass(item)}" title="${esc(label)}"></i>`;
    const lineRow = (label, item, tone = "", fallback = "—") => `
      <div class="z82-row"><span class="${tone}">${esc(label)}</span><strong>${esc(value(item, fallback))}</strong></div>`;

    const boilerCard = (number, subtitleText, set, reserve = false) => {
      const indicator = boilers?.[reserve ? "reserve" : "main"];
      const flame = indicator?.flame?.state;
      const signal = flame ? indicator.flame : indicator?.circuit;
      const status = indicator?.label || "Нет данных";
      const tone = flame === "on" ? "on" : signal?.state === "on" ? "ready"
        : signal?.state === "off" ? "off" : "problem";
      const statusItem = items.find(item => item.entry.entity_id === signal?.entityId);
      const visualItem = set.current || set.supply;
      return `<article class="z82-equipment z82-boiler-card ${reserve ? "reserve" : ""}"${entityAttr(statusItem || visualItem)}>
        <header><h3>Котёл ${number}</h3><span>${esc(subtitleText)}</span></header>
        <div class="z82-boiler-visual">
          <ha-icon class="z82-flame${flame === "on" ? " on" : ""}" icon="${esc(indicator?.icon || "mdi:help-circle-outline")}" aria-hidden="true"></ha-icon>
          <div class="z82-boiler-art"><i></i><b>${esc(value(visualItem))}</b>${!reserve ? '<span class="z82-mini-tank"></span>' : ""}</div>
          <i class="z82-dot ${tone}" title="${esc(status)}" aria-hidden="true"></i>
        </div>
        <div class="z82-rows">
          ${lineRow("Подача", set.supply || set.current, "hot")}
          ${lineRow("Обратка", set.ret, "cold")}
          ${!reserve ? lineRow("ГВС (бойлер)", dhwTemperature, "cold") : ""}
          <div class="z82-row z82-boiler-status"><span>Статус</span><strong class="z82-state ${tone}">${esc(status)}</strong></div>
        </div>
      </article>`;
    };

    const dhwNumber = this._number(dhwTemperature);
    const fill = dhwNumber == null ? 0 : Math.max(8, Math.min(92, (dhwNumber / 70) * 100));
    const shellWaterFill = fill * 0.59;
    const dhwStatusText = this._dhwStatusV096(dhwState);
    const dhwCard = `<article class="z82-equipment z82-dhw-card"${entityAttr(dhwTemperature)}>
      <header><h3>ГВС <span>(бойлер Котла 1)</span></h3></header>
      <div class="z82-dhw-schematic">
        <div class="z82-tank">
          <i class="z82-water" style="height:${shellWaterFill.toFixed(1)}%"></i>
          <span class="z82-port hot"></span><span class="z82-port loop"></span><span class="z82-port cold"></span>
        </div>
        <div class="z82-dhw-temperature"><ha-icon icon="mdi:thermometer"></ha-icon><strong>${esc(value(dhwTemperature))}</strong><small>${esc(dhwStatusText)}</small>${statusDot(dhwState, dhwStatusText)}</div>
        <i class="z82-pipe z82-hot-pipe"></i><i class="z82-flow-arrow hot"></i>
        <i class="z82-pipe z82-loop-branch"></i><i class="z82-pipe z82-loop-return"></i><i class="z82-pipe z82-loop-vertical"></i><i class="z82-flow-arrow loop"></i>
        <span class="z82-loop-pump ${statusClass(circulationState)}" title="Насос циркуляции: ${esc(state(circulationState))}"><ha-icon icon="mdi:pump"></ha-icon></span>
        <i class="z82-pipe z82-cold-pipe"></i><i class="z82-flow-arrow cold"></i>
        <div class="z82-hot-water"><ha-icon icon="mdi:faucet"></ha-icon><span>Выход ГВС</span><strong>${esc(value(dhwTemperature))}</strong></div>
        <div class="z82-circulation-loop"><span>Циркуляция</span><strong>${esc(value(circulationTemperature))}</strong><small>${esc(state(circulationState))}</small></div>
        <div class="z82-cold-water"><ha-icon icon="mdi:gauge"></ha-icon><span>Вход ХВС</span><strong>${esc(value(coldWaterPressure))}</strong></div>
      </div>
    </article>`;

    const connection = (tone, direction, position) =>
      `<i class="z82-connection ${tone} ${direction}" style="left:${position}%"><b></b></i>`;

    const circuitCard = (titleText, icon, set, mixed = false) => {
      const pump = set.pump;
      const circuitState = pump || set.enabled;
      const circuitLabel = pump ? "Насос контура" : "Состояние контура";
      return `<article class="z82-circuit-card"${entityAttr(circuitState || set.supply || set.current)}>
        <header><div><h3>${esc(titleText)}</h3></div><ha-icon class="z82-circuit-icon" icon="${icon}"></ha-icon></header>
        <div class="z82-circuit-device">
          <div class="z82-pump-art ${statusClass(circuitState)}"><ha-icon icon="mdi:pump"></ha-icon></div>
          <div><span>${esc(circuitLabel)}</span><strong>${esc(state(circuitState))}</strong></div>
          ${statusDot(circuitState)}
        </div>
        ${mixed ? `<div class="z82-mixer"><ha-icon icon="mdi:valve"></ha-icon><div><span>Смесительный кран</span><strong>${esc(mixerText)}</strong></div>${mixerDot()}</div>` : ""}
        <div class="z82-circuit-values">
          <div><span>Подача</span><i class="hot"></i><strong>${esc(value(set.supply || set.current))}</strong></div>
          <div><span>Обратка</span><i class="cold"></i><strong>${esc(value(set.ret))}</strong></div>
        </div>
      </article>`;
    };

    const metricCard = (label, item, icon, fallback = "—", forcedValue = null, noteOverride = null) => {
      const display = forcedValue ?? value(item, fallback);
      const note = noteOverride ?? (!item && forcedValue == null ? "Нет данных" : item && this._isProblem(item) ? "Источник недоступен" : "Норма");
      return `<div class="z82-metric ${item && this._isProblem(item) ? "problem" : ""}"${entityAttr(item)}>
        <ha-icon icon="${icon}"></ha-icon><span>${esc(label)}</span><strong>${esc(display)}</strong><small>${esc(note)}</small>
      </div>`;
    };

    const nodeCard = (label, item, icon, note = "") => `<div class="z82-node ${nodeStatusClass(item)}"${entityAttr(item)}>
      <strong>${esc(label)}</strong><ha-icon icon="${icon}"></ha-icon><span>${esc(state(item))}</span>${note ? `<small>${esc(note)}</small>` : ""}
    </div>`;

    const modeVisual = (label) => {
      const text = String(label).toLocaleLowerCase();
      if (includesAny(text, ["выключ", "отключ"])) return ["mdi:power", "Выключено"];
      if (includesAny(text, ["лето", "гвс"])) return ["mdi:water-outline", label];
      if (includesAny(text, ["эконом", "эко"])) return ["mdi:leaf", label];
      return ["mdi:home-thermometer-outline", label];
    };
    const modes = this._modeButtons(items);
    const modeButtons = modes.length ? modes.slice(0, 4).map((item) => {
      const label = this._modeLabel(item) || "Режим";
      const [icon, visibleLabel] = modeVisual(label);
      const selected = this._modeActive(item, mode);
      return `<button class="z82-mode ${selected ? "selected" : ""}" data-mode-entity="${esc(item.entry.entity_id)}" data-mode-label="${esc(label)}" ${this._busyMode || this._isProblem(item) ? "disabled" : ""}>
        <ha-icon icon="${icon}"></ha-icon><strong>${esc(visibleLabel)}</strong><span>${selected ? "Сейчас активен" : "Доступен"}</span>
      </button>`;
    }).join("") : `<div class="z82-empty">Кнопки режимов ZONT в Home Assistant не найдены.</div>`;

    const nodeNote = (set) => set.enabled && set.pump ? `Насос: ${state(set.pump).toLocaleLowerCase()}` : "";

    const issueLabel = errors.length > 1 ? `Ошибок: ${errors.length}`
      : errors.length === 1 ? "Ошибка контроллера"
        : actuatorProblem ? "Ошибка крана"
          : errorDataProblems.length ? "Ошибки: нет данных"
            : essentialProblems.length ? `Нет данных: ${essentialProblems.length}`
            : stale ? "Данные устарели"
              : connectionUnknown ? "Связь: нет данных"
                : freshnessUnknown ? "Свежесть: нет данных" : "";

    return `<div class="z82-system ${attention ? "attention" : ""} ${offline ? "offline" : ""}">
      <div class="z82-head">
        <div><span class="z82-eyebrow">СОСТОЯНИЕ СИСТЕМЫ</span><h1>${esc(title)}</h1><p>${esc(subtitle)}</p></div>
        <div class="z82-statuses">
        <div class="z82-online ${onlineTone}" role="status" aria-label="${esc(`${onlineText}. ${freshness}`)}"><i></i><strong>${esc(onlineText)}</strong><small class="${stale ? "stale" : freshnessUnknown || offline ? "unknown" : "current"}">${esc(freshness)}</small></div>
          ${attention && !offline ? `<button type="button" class="z82-notice" data-open-diagnostics><i></i><span>${esc(issueLabel)}</span></button>` : ""}
        </div>
      </div>

      <div class="z82-equipment-grid">
        ${boilerCard(1, "основной + ГВС", main, false)}
        ${boilerCard(2, "резервный", reserveBoiler, true)}
        ${dhwCard}
      </div>

      <div class="z82-hydro-stage" aria-label="Гидравлическая схема отопления">
        ${connection("hot", "down", 12)}${connection("cold", "up", 21)}
        ${connection("hot", "down", 34)}${connection("cold", "up", 43)}
        <div class="z82-air-vent"></div>
        <div class="z82-hydro"><strong>ГИДРОСТРЕЛКА</strong><div class="z82-hydro-values"><span><ha-icon icon="mdi:thermometer"></ha-icon>${esc(value(hydraulicTemperature))}</span><span><ha-icon icon="mdi:gauge"></ha-icon>${esc(value(systemPressure))}</span></div></div>
        ${connection("hot", "down-bottom", 24)}${connection("cold", "up-bottom", 33)}
        ${connection("hot", "down-bottom", 71)}${connection("cold", "up-bottom", 80)}
      </div>

      <div class="z82-circuits-grid">
        ${circuitCard("Контур 1 · Радиаторы", "mdi:radiator", radiators)}
        ${circuitCard("Контур 2 · Тёплый пол", "mdi:heating-coil", floor, true)}
      </div>

      <div class="z82-legend"><span><i class="hot"></i>Подача</span><span><i class="cold"></i>Обратка</span><span><i class="loop"></i>Циркуляция ГВС</span><span><b class="on"></b>Работает</span><span><b class="off"></b>Выключено</span><span><b class="problem"></b>Нет данных</span></div>
      <div class="z82-metrics">
        ${metricCard("Режим", null, "mdi:home-thermometer-outline", "Определяется ZONT", mode, mode === "Определяется ZONT" ? "Проверить" : "Активен")}
        ${metricCard("Температура в доме", indoor, "mdi:thermometer")}
        ${metricCard("Уличная температура", outdoor, "mdi:weather-partly-cloudy")}
        ${metricCard("Давление системы", systemPressure, "mdi:gauge")}
      </div>
    </div>

    <section class="z82-section"><span class="z82-eyebrow">ОСНОВНЫЕ УЗЛЫ</span><div class="z82-nodes">
      ${nodeCard("Радиаторы", radiators.enabled || radiators.pump, "mdi:radiator", nodeNote(radiators))}
      ${nodeCard("Тёплый пол", floor.enabled || floor.pump, "mdi:heating-coil", nodeNote(floor))}
      ${nodeCard("Циркуляция ГВС", circulationState, "mdi:pump", active(circulationState) ? "Насос работает" : "Насос остановлен")}
      ${nodeCard("Резерв", reserveState, "mdi:water-boiler-off", "Резервный котёл")}
    </div></section>

    <section class="z82-section"><span class="z82-eyebrow">ТЕКУЩИЙ РЕЖИМ</span>${this._commandError ? `<div class="empty problem">Команда не выполнена: ${esc(this._commandError)}</div>` : ""}<div class="z82-modes">${modeButtons}</div></section>`;
  };

  ElementClass.prototype._states = function statesV089(items) {
    return this._systemOverviewV089(items);
  };

  ElementClass.prototype._render = function patchedRenderV089(...args) {
    const result = originalRender.apply(this, args);
    const root = this.shadowRoot;
    if (!root) return result;

    root.getElementById("zont-v080-style")?.remove();
    root.getElementById("zont-v081-style")?.remove();

    root.getElementById("zont-v082-style")?.remove();

    root.getElementById("zont-v083-style")?.remove();

    root.getElementById("zont-v084-style")?.remove();

    root.getElementById("zont-v085-style")?.remove();

    root.getElementById("zont-v086-style")?.remove();

    root.getElementById("zont-v087-style")?.remove();

    root.getElementById("zont-v088-style")?.remove();

    root.getElementById("zont-v089-style")?.remove();

    root.getElementById("zont-v0810-style")?.remove();

    root.getElementById("zont-v0811-style")?.remove();

    if (!root.getElementById("zont-v0812-style")) {
      const style = document.createElement("style");
      style.id = "zont-v0812-style";
      style.textContent = `
      .header{grid-template-columns:64px 1fr 64px!important;min-height:92px!important;padding:max(10px,env(safe-area-inset-top,0px)) 20px 10px!important;border-bottom:1px solid var(--divider-color,#e5e5e5)!important;box-shadow:none!important}.rail{width:52px!important;height:52px!important;border-radius:16px!important;background:var(--card-background-color,#fff)!important;box-shadow:0 6px 20px rgba(0,0,0,.06)!important}.rail ha-icon{--mdc-icon-size:31px!important}#back{justify-self:start}#refresh{justify-self:end;color:var(--primary-color,#087de0)!important}.heading strong{font-size:24px!important;font-weight:760!important}.heading span{margin-top:5px!important;font-size:14px!important;color:var(--secondary-text-color,#666)!important}
      main{width:min(100%,980px)!important}.z82-system,.z82-section{background:var(--card-background-color,#fff);border:1px solid var(--divider-color,#ddd);border-radius:22px;padding:16px;margin-bottom:16px}.z82-system.attention{border-color:var(--warning-color,#ff9800)}.z82-system.offline{border-color:var(--error-color,#db4437)}.z82-head{display:flex;justify-content:space-between;gap:12px;align-items:flex-start}.z82-eyebrow{font-size:10.5px;font-weight:760;letter-spacing:.14em;color:var(--secondary-text-color,#666)}.z82-head h1{font-size:29px;line-height:1.04;margin:7px 0 4px}.z82-head p{margin:0;color:var(--secondary-text-color,#666);font-size:14px}.z82-online{min-width:112px;display:grid;grid-template-columns:9px auto;gap:2px 7px;align-items:center;padding:10px 12px;border-radius:999px;background:color-mix(in srgb,var(--success-color,#43a047) 10%,var(--card-background-color,#fff));color:var(--success-color,#43a047)}.z82-online i{width:8px;height:8px;border-radius:50%;background:currentColor}.z82-online strong{font-size:12px}.z82-online small{grid-column:1/3;text-align:center;font-size:8.5px;color:var(--secondary-text-color,#777)}.z82-system.attention .z82-online{color:var(--warning-color,#ff9800);background:color-mix(in srgb,var(--warning-color,#ff9800) 10%,var(--card-background-color,#fff))}.z82-system.offline .z82-online{color:var(--error-color,#db4437)}
      .z82-equipment-grid{display:grid;grid-template-columns:minmax(0,.92fr) minmax(0,.92fr) minmax(0,1.55fr);gap:10px;margin-top:16px}.z82-equipment{min-width:0;border:1px solid var(--divider-color,#ddd);border-radius:18px;padding:12px;background:var(--card-background-color,#fff)}.z82-equipment header{text-align:center;min-height:38px}.z82-equipment h3{font-size:14px;margin:0;line-height:1.15}.z82-equipment header>span,.z82-equipment h3 span{display:block;margin-top:4px;font-size:9.5px;font-weight:550;color:var(--secondary-text-color,#666)}.z82-boiler-visual{height:130px;display:flex;align-items:center;justify-content:center;gap:5px;position:relative}.z82-flame{align-self:flex-start;margin-top:25px;color:var(--secondary-text-color,#aaa);--mdc-icon-size:25px}.z82-flame.on{color:#f0442d}.z82-boiler-art{width:70px;height:108px;position:relative;border:1px solid #c9c9c9;border-radius:7px;background:linear-gradient(115deg,#ececec 0,#fff 44%,#dedede);box-shadow:0 6px 13px rgba(0,0,0,.08)}.z82-boiler-art:before{content:"";position:absolute;left:25px;top:-8px;width:20px;height:8px;border-radius:4px 4px 0 0;background:#171717}.z82-boiler-art i{position:absolute;left:9px;bottom:13px;width:28px;height:9px;border-radius:2px;background:#17312d;box-shadow:inset 0 0 0 2px #0a1715}.z82-boiler-art b{position:absolute;left:11px;bottom:13px;width:24px;color:#3dd35a;font:700 6.5px/9px monospace;text-align:center}.z82-mini-tank{position:absolute;right:5px;bottom:9px;width:19px;height:47px;border:1px solid #aaa;border-radius:8px;background:linear-gradient(to top,#238ed2 0 54%,#f7f7f7 55%)}.z82-dot{width:16px;height:16px;border-radius:50%;display:inline-grid;place-items:center;background:var(--secondary-text-color,#aaa);box-shadow:inset 0 0 0 4px #fff;flex:none}.z82-dot.on,.z82-dot.ready{background:var(--success-color,#24a148)}.z82-dot.problem{background:var(--warning-color,#ff9800)}.z82-rows{display:grid;gap:6px}.z82-row{display:flex;align-items:baseline;justify-content:space-between;gap:5px;font-size:9.5px}.z82-row span:before{content:"";display:inline-block;width:5px;height:5px;margin-right:5px;border:1.5px solid currentColor;border-radius:50%;vertical-align:1px}.z82-row span.hot{color:#ed342d}.z82-row span.cold{color:#117ed8}.z82-row strong{font-size:10.5px;text-align:right}.z82-state.on{color:var(--success-color,#24a148)}
      .z82-dhw-body{display:grid;grid-template-columns:76px minmax(0,1fr);grid-template-rows:150px auto;position:relative;min-height:210px}.z82-tank{align-self:center;justify-self:center;position:relative;width:54px;height:126px;border:1px solid #bbb;border-radius:25px 25px 14px 14px;background:linear-gradient(90deg,#e4e4e4,#fff 38%,#d4d4d4);overflow:hidden;box-shadow:0 7px 13px rgba(0,0,0,.07)}.z82-tank:before{content:"";position:absolute;left:5px;right:5px;top:6px;height:9px;border-radius:50%;background:#171717;z-index:3}.z82-water{position:absolute;left:7px;right:7px;bottom:7px;max-height:88%;background:linear-gradient(#7bc8ec,#178bd4);border-radius:2px 2px 9px 9px}.z82-port{position:absolute!important;right:-6px!important;width:8px!important;height:7px!important;border:1px solid #666!important;background:#ccc!important;z-index:4}.z82-port.hot{top:16px}.z82-port.loop{top:66px}.z82-port.cold{bottom:5px}.z82-dhw-temperature{align-self:center;display:grid;grid-template-columns:18px auto 18px;gap:2px 5px;align-items:center}.z82-dhw-temperature ha-icon{grid-row:1/3;--mdc-icon-size:16px}.z82-dhw-temperature strong{font-size:14px}.z82-dhw-temperature small{grid-column:2;font-size:9px;font-weight:650}.z82-dhw-temperature .z82-dot{grid-column:3;grid-row:1/3;width:14px;height:14px}
      .z82-water-lines{grid-column:1/3;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;border-top:1px solid var(--divider-color,#eee);padding-top:8px}.z82-water-lines>div{position:relative;min-width:0;padding-top:16px;text-align:center}.z82-water-lines>div>i:not(.branch):not(.return){position:absolute;left:8%;right:8%;top:7px;height:3px;border-radius:3px}.z82-hot-water>i{background:#ed342d}.z82-cold-water>i{background:#117ed8}.z82-circulation-loop>i.branch{position:absolute;left:10%;right:10%;top:7px;height:3px;background:#842197}.z82-water-lines ha-icon{--mdc-icon-size:18px}.z82-hot-water ha-icon{color:#ed342d}.z82-circulation-loop ha-icon{color:#842197}.z82-cold-water ha-icon{color:#117ed8}.z82-water-lines span,.z82-water-lines strong,.z82-water-lines small{display:block;overflow:hidden;text-overflow:ellipsis}.z82-water-lines span{font-size:7.7px;color:var(--secondary-text-color,#666);white-space:nowrap}.z82-water-lines strong{font-size:9.5px;margin-top:2px;white-space:nowrap}.z82-water-lines small{font-size:7.3px;color:var(--secondary-text-color,#777);white-space:nowrap}
      .z82-hydro-stage{position:relative;height:46px;margin:48px 5% 54px}.z82-hydro{position:absolute;inset:0;border-radius:7px;background:linear-gradient(#3a3d40,#16191c 50%,#313438);box-shadow:0 5px 10px rgba(0,0,0,.16);color:#fff;display:flex;align-items:center;justify-content:center;gap:9px}.z82-hydro ha-icon{--mdc-icon-size:17px}.z82-hydro strong{font-size:13px;letter-spacing:.02em}.z82-hydro span{font-size:12px}.z82-hydro:before,.z82-hydro:after{content:"";position:absolute;top:13px;width:13px;height:20px;background:#25292d;border:1px solid #111}.z82-hydro:before{left:-11px;border-radius:7px 0 0 7px}.z82-hydro:after{right:-11px;border-radius:0 7px 7px 0}.z82-air-vent{position:absolute;left:50%;top:-25px;width:11px;height:25px;z-index:4;background:linear-gradient(90deg,#b06c13,#eda742,#8c510d);border-radius:3px 3px 0 0}.z82-connection{position:absolute;z-index:3;width:4px;height:42px;border-radius:3px}.z82-connection.hot{background:#ed342d}.z82-connection.cold{background:#117ed8}.z82-connection.down,.z82-connection.up{bottom:100%}.z82-connection.down-bottom,.z82-connection.up-bottom{top:100%}.z82-connection b{position:absolute;left:-4px;width:12px;height:12px;border-radius:3px;background:linear-gradient(90deg,#8b4d08,#e49a25,#6e3904);border:1px solid #6b3a05}.z82-connection.down b,.z82-connection.up b{bottom:-6px}.z82-connection.down-bottom b,.z82-connection.up-bottom b{top:-6px}.z82-connection:after{content:"";position:absolute;left:-4px;border-left:6px solid transparent;border-right:6px solid transparent}.z82-connection.down:after,.z82-connection.down-bottom:after{border-top:8px solid #ed342d;bottom:13px}.z82-connection.up:after,.z82-connection.up-bottom:after{border-bottom:8px solid #117ed8;top:13px}
      .z82-circuits-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.z82-circuit-card{border:1px solid var(--divider-color,#ddd);border-radius:18px;padding:14px}.z82-circuit-card header{display:flex;align-items:center;justify-content:space-between;gap:8px}.z82-circuit-card h3{font-size:14px;line-height:1.2;margin:0}.z82-circuit-icon{color:#ef3e2f;--mdc-icon-size:31px}.z82-circuit-device,.z82-mixer{display:flex;align-items:center;gap:8px;margin-top:16px}.z82-pump-art{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:#171717;color:#777;flex:none}.z82-pump-art.on{color:#26b34b;box-shadow:0 0 0 2px color-mix(in srgb,#26b34b 25%,transparent)}.z82-pump-art ha-icon{--mdc-icon-size:22px}.z82-circuit-device>div:nth-child(2),.z82-mixer>div{min-width:0;flex:1}.z82-circuit-device span,.z82-circuit-device strong,.z82-mixer span,.z82-mixer strong{display:block;font-size:9px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.z82-circuit-device strong,.z82-mixer strong{font-size:10px;margin-top:2px}.z82-circuit-device .z82-dot,.z82-mixer .z82-dot{width:13px;height:13px}.z82-mixer>ha-icon{color:#a56612;--mdc-icon-size:34px}.z82-circuit-values{margin-top:18px;display:grid;gap:9px}.z82-circuit-values>div{display:grid;grid-template-columns:1fr auto;gap:3px 8px;align-items:end}.z82-circuit-values span{font-size:8px}.z82-circuit-values strong{font-size:11px}.z82-circuit-values i{grid-row:2;height:3px;border-radius:3px}.z82-circuit-values i.hot{background:#ed342d}.z82-circuit-values i.cold{background:#117ed8}
      .z82-legend{margin:12px 0 0;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px 18px;padding:9px 10px;border:1px solid var(--divider-color,#ddd);border-radius:14px}.z82-legend span{display:flex;align-items:center;gap:6px;font-size:8.5px}.z82-legend i{width:25px;height:3px;border-radius:3px}.z82-legend i.hot{background:#ed342d}.z82-legend i.cold{background:#117ed8}.z82-legend i.loop{background:#842197}.z82-legend b{width:12px;height:12px;border-radius:50%;background:var(--success-color,#24a148);box-shadow:inset 0 0 0 3px #fff}
      .z82-metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:12px}.z82-metric{min-height:88px;border:1px solid var(--divider-color,#ddd);border-radius:15px;padding:9px;display:grid;grid-template-columns:25px 1fr;align-content:center;gap:2px 6px}.z82-metric ha-icon{grid-row:1/4;align-self:center;color:var(--secondary-text-color,#666)}.z82-metric span{font-size:8.5px;color:var(--secondary-text-color,#777)}.z82-metric strong{font-size:12px;line-height:1.12}.z82-metric small{font-size:8px;color:var(--success-color,#43a047)}.z82-metric.problem{border-color:var(--warning-color,#ff9800)}.z82-metric.problem small{color:var(--warning-color,#ff9800)}
      .z82-nodes,.z82-modes{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:12px}.z82-node{min-height:118px;border:1px solid var(--divider-color,#ddd);border-radius:16px;padding:11px 6px;display:flex;flex-direction:column;align-items:center;text-align:center}.z82-node>strong{font-size:10.5px}.z82-node ha-icon{--mdc-icon-size:34px;margin:10px 0 7px;color:var(--secondary-text-color,#666)}.z82-node span{font-size:9.5px;font-weight:650;color:var(--secondary-text-color,#666)}.z82-node small{font-size:8px;color:var(--secondary-text-color,#777);margin-top:5px}.z82-node.on ha-icon,.z82-node.on span{color:var(--success-color,#43a047)}.z82-node.problem{border-color:var(--warning-color,#ff9800)}
      .z82-mode{min-height:112px;border:1px solid var(--divider-color,#ddd);border-radius:16px;background:var(--card-background-color,#fff);color:inherit;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;padding:8px}.z82-mode ha-icon{--mdc-icon-size:32px;color:var(--secondary-text-color,#666)}.z82-mode strong{font-size:10.5px}.z82-mode span{font-size:8.5px;color:var(--secondary-text-color,#777)}.z82-mode.selected{border-color:var(--primary-color,#087de0);background:color-mix(in srgb,var(--primary-color,#087de0) 7%,var(--card-background-color,#fff))}.z82-mode.selected ha-icon,.z82-mode.selected span{color:var(--primary-color,#087de0)}.z82-mode:disabled{opacity:.55}.z82-empty{grid-column:1/-1;padding:18px;border:1px solid var(--divider-color,#ddd);border-radius:14px;color:var(--secondary-text-color,#777);font-size:12px}
      @media(max-width:520px){main{padding-top:12px!important;padding-left:8px!important;padding-right:8px!important}.header{grid-template-columns:58px 1fr 58px!important;min-height:86px!important;padding-left:10px!important;padding-right:10px!important}.rail{width:48px!important;height:48px!important}.heading strong{font-size:22px!important}.heading span{font-size:12.5px!important}.z82-system,.z82-section{padding:11px;border-radius:18px}.z82-head h1{font-size:24px}.z82-head p{font-size:11px}.z82-online{min-width:90px;padding:7px 8px}.z82-online strong{font-size:10px}.z82-online small{font-size:7.3px}.z82-equipment-grid{gap:5px}.z82-equipment{padding:7px;border-radius:14px}.z82-equipment h3{font-size:11px}.z82-equipment header>span,.z82-equipment h3 span{font-size:7.3px}.z82-boiler-visual{height:112px}.z82-boiler-art{width:55px;height:91px}.z82-boiler-art:before{left:19px}.z82-flame{--mdc-icon-size:18px}.z82-row{font-size:7.4px}.z82-row strong{font-size:8px}.z82-dhw-body{grid-template-columns:55px minmax(0,1fr);grid-template-rows:125px auto;min-height:184px}.z82-tank{width:43px;height:105px}.z82-dhw-temperature{grid-template-columns:13px auto 12px;gap:1px 3px}.z82-dhw-temperature ha-icon{--mdc-icon-size:13px}.z82-dhw-temperature strong{font-size:10px}.z82-dhw-temperature small{font-size:7px}.z82-water-lines{gap:2px}.z82-water-lines span{font-size:5.8px}.z82-water-lines strong{font-size:7px}.z82-water-lines small{font-size:5.5px}.z82-water-lines ha-icon{--mdc-icon-size:14px}.z82-hydro-stage{margin-left:4%;margin-right:4%;height:40px}.z82-hydro strong{font-size:10px}.z82-hydro span{font-size:9px}.z82-circuits-grid{gap:6px}.z82-circuit-card{padding:9px}.z82-circuit-card h3{font-size:10.5px}.z82-circuit-device,.z82-mixer{gap:5px;margin-top:12px}.z82-circuit-values{margin-top:13px}.z82-metrics,.z82-nodes,.z82-modes{gap:5px}.z82-metric{min-height:82px;padding:6px;grid-template-columns:19px 1fr}.z82-metric ha-icon{--mdc-icon-size:20px}.z82-metric span{font-size:6.8px}.z82-metric strong{font-size:9px}.z82-metric small{font-size:6.4px}.z82-node,.z82-mode{min-height:100px;padding:6px 2px}.z82-node ha-icon,.z82-mode ha-icon{--mdc-icon-size:28px}.z82-node>strong,.z82-mode strong{font-size:8.5px}.z82-node span,.z82-mode span{font-size:7.3px}.z82-legend{gap:6px 10px}.z82-legend span{font-size:6.8px}}
      /* v0.8.3 mobile hierarchy and hydraulic-scheme corrections */
      .app{padding-bottom:calc(72px + env(safe-area-inset-bottom,0px))!important}
      .header{grid-template-columns:50px 1fr 50px!important;min-height:72px!important;padding:max(6px,env(safe-area-inset-top,0px)) 12px 6px!important}
      .rail{width:44px!important;height:44px!important;border-radius:14px!important;box-shadow:0 3px 12px rgba(0,0,0,.05)!important}
      .rail ha-icon{--mdc-icon-size:27px!important}.heading strong{font-size:21px!important}.heading span{margin-top:3px!important;font-size:12px!important}
      .bottom{padding:4px 7px calc(4px + env(safe-area-inset-bottom,0px))!important}.tab{min-height:54px!important;border-radius:12px!important;gap:3px!important;padding:3px 2px!important}.tab ha-icon{--mdc-icon-size:22px!important}.tab span{font-size:9.5px!important}
      .z82-system.attention{border-color:var(--divider-color,#ddd)}.z82-system.offline{border-color:var(--error-color,#db4437)}
      .z82-statuses{display:flex;flex-direction:column;align-items:flex-end;gap:6px}.z82-system.attention:not(.offline) .z82-online{color:var(--success-color,#43a047)!important;background:color-mix(in srgb,var(--success-color,#43a047) 10%,var(--card-background-color,#fff))!important}
      .z82-notice{display:flex;align-items:center;gap:5px;padding:5px 9px;border-radius:999px;background:color-mix(in srgb,var(--warning-color,#ff9800) 10%,var(--card-background-color,#fff));color:var(--warning-color,#ff9800);font-size:8px;font-weight:700;white-space:nowrap}.z82-notice i{width:6px;height:6px;border-radius:50%;background:currentColor}
      .z82-dot.on{background:var(--success-color,#24a148)}.z82-dot.off{background:var(--secondary-text-color,#aaa)}.z82-dot.ready{background:var(--primary-color,#087de0)}.z82-dot.problem{background:var(--warning-color,#ff9800)}
      .z82-row strong{white-space:nowrap}.z82-state:not(.on){color:var(--secondary-text-color,#666)}

      .z82-dhw-schematic{position:relative;height:220px;min-height:220px;overflow:hidden}.z82-dhw-schematic .z82-tank{position:absolute;left:13px;top:35px;width:58px;height:142px;overflow:visible}.z82-dhw-schematic .z82-water{max-height:86%}.z82-dhw-schematic .z82-port.hot{top:15px}.z82-dhw-schematic .z82-port.loop{top:84px}.z82-dhw-schematic .z82-port.cold{left:24px!important;right:auto!important;bottom:-6px}
      .z82-dhw-temperature{position:absolute;left:84px;top:87px;display:grid;grid-template-columns:16px auto 14px;gap:2px 4px;align-items:center;z-index:4}.z82-dhw-temperature ha-icon{grid-row:1/3;--mdc-icon-size:15px}.z82-dhw-temperature strong{font-size:13px;white-space:nowrap}.z82-dhw-temperature small{grid-column:2;font-size:8.5px;font-weight:650;white-space:nowrap}.z82-dhw-temperature .z82-dot{grid-column:3;grid-row:1/3;width:13px;height:13px}
      .z82-pipe{position:absolute;display:block;z-index:1;border-radius:3px}.z82-hot-pipe{left:70px;right:54px;top:50px;height:3px;background:#ed342d}.z82-loop-branch{left:67%;top:50px;width:3px;height:37px;background:#842197}.z82-loop-vertical{left:67%;top:87px;width:3px;height:47px;background:#842197}.z82-loop-return{left:70px;right:33%;top:131px;height:3px;background:#842197}.z82-cold-pipe{left:42px;right:54px;top:190px;height:3px;background:#117ed8}.z82-cold-pipe:before{content:"";position:absolute;left:0;bottom:0;width:3px;height:15px;background:#117ed8}
      .z82-flow-arrow{position:absolute;z-index:2;width:0;height:0}.z82-flow-arrow.hot{right:50px;top:46px;border-top:5px solid transparent;border-bottom:5px solid transparent;border-left:8px solid #ed342d}.z82-flow-arrow.loop{left:72px;top:127px;border-top:5px solid transparent;border-bottom:5px solid transparent;border-right:8px solid #842197}.z82-flow-arrow.cold{left:46px;top:186px;border-top:5px solid transparent;border-bottom:5px solid transparent;border-right:8px solid #117ed8}
      .z82-hot-water,.z82-circulation-loop,.z82-cold-water{position:absolute;right:0;width:126px;z-index:3;display:grid;grid-template-columns:23px minmax(0,1fr);column-gap:5px;align-items:center}.z82-hot-water{top:9px;color:#ed342d}.z82-circulation-loop{top:77px;color:#842197}.z82-cold-water{bottom:0;color:#117ed8}.z82-hot-water ha-icon,.z82-circulation-loop ha-icon,.z82-cold-water ha-icon{grid-row:1/4;--mdc-icon-size:21px}.z82-hot-water span,.z82-circulation-loop span,.z82-cold-water span{font-size:7.5px;color:var(--secondary-text-color,#666);white-space:nowrap}.z82-hot-water strong,.z82-circulation-loop strong,.z82-cold-water strong{font-size:9.5px;color:var(--primary-text-color,#202124);white-space:nowrap}.z82-circulation-loop small{font-size:7.2px;color:var(--secondary-text-color,#777);white-space:nowrap}

      .z82-hydro-stage{height:30px;margin:36px 6% 40px}.z82-hydro{border-radius:9px;background:linear-gradient(#62686d,#454b50);box-shadow:0 2px 5px rgba(0,0,0,.12);gap:0}.z82-hydro strong{position:absolute;left:50%;transform:translateX(-50%);font-size:10.5px;letter-spacing:.035em;white-space:nowrap}.z82-hydro-values{position:absolute;right:9px;display:flex;align-items:center;gap:7px}.z82-hydro-values span{display:flex;align-items:center;gap:2px;font-size:8.5px;white-space:nowrap}.z82-hydro-values ha-icon{--mdc-icon-size:11px}.z82-hydro:before,.z82-hydro:after{top:8px;width:9px;height:14px;background:#4a5055;border-color:#34383c}.z82-hydro:before{left:-8px}.z82-hydro:after{right:-8px}.z82-air-vent{top:-16px;width:7px;height:16px;border-radius:2px 2px 0 0}.z82-connection{width:3px;height:29px}.z82-connection b{left:-3px;width:9px;height:9px}.z82-connection.down b,.z82-connection.up b{bottom:-4px}.z82-connection.down-bottom b,.z82-connection.up-bottom b{top:-4px}.z82-connection:after{left:-3px;border-left-width:4px;border-right-width:4px}.z82-connection.down:after,.z82-connection.down-bottom:after{border-top-width:6px;bottom:9px}.z82-connection.up:after,.z82-connection.up-bottom:after{border-bottom-width:6px;top:9px}

      .z82-legend{gap:7px 13px}.z82-legend b{width:11px;height:11px}.z82-legend b.on{background:var(--success-color,#24a148)}.z82-legend b.off{background:var(--secondary-text-color,#aaa)}.z82-legend b.problem{background:var(--warning-color,#ff9800)}
      .z82-node{min-height:88px;padding:9px 6px}.z82-node ha-icon{--mdc-icon-size:27px;margin:6px 0 4px}.z82-node.ready ha-icon,.z82-node.ready span{color:var(--primary-color,#087de0)}.z82-node.off ha-icon,.z82-node.off span{color:var(--secondary-text-color,#777)}.z82-node.problem{border-color:var(--warning-color,#ff9800)}

      @media(max-width:640px){.z82-equipment-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.z82-dhw-card{grid-column:1/-1}.z82-dhw-card header{min-height:32px}.z82-dhw-schematic{height:218px;min-height:218px}.z82-boiler-card{padding:10px}.z82-boiler-card h3{font-size:13px}.z82-row{font-size:9px}.z82-row strong{font-size:10px}}
      @media(max-width:520px){main{padding-top:9px!important}.header{grid-template-columns:46px 1fr 46px!important;min-height:68px!important;padding-left:9px!important;padding-right:9px!important}.rail{width:42px!important;height:42px!important}.heading strong{font-size:20px!important}.heading span{font-size:11px!important}.z82-system,.z82-section{padding:11px;border-radius:18px}.z82-head{gap:8px}.z82-head h1{font-size:23px}.z82-head p{font-size:10.5px}.z82-statuses{gap:4px}.z82-online{min-width:88px;padding:7px 8px}.z82-online strong{font-size:10px}.z82-online small{font-size:7px}.z82-notice{font-size:6.8px;padding:4px 7px}.z82-equipment{padding:9px;border-radius:15px}.z82-equipment h3{font-size:12px}.z82-equipment header>span,.z82-equipment h3 span{font-size:8px}.z82-boiler-visual{height:108px}.z82-boiler-art{width:59px;height:93px}.z82-boiler-art:before{left:20px}.z82-flame{--mdc-icon-size:19px}.z82-row{font-size:8.2px}.z82-row strong{font-size:9px}.z82-hydro-stage{height:27px;margin:32px 5% 35px}.z82-hydro strong{font-size:8.5px}.z82-hydro-values{right:6px;gap:4px}.z82-hydro-values span{font-size:6.7px}.z82-hydro-values ha-icon{--mdc-icon-size:9px}.z82-circuits-grid{gap:7px}.z82-circuit-card{padding:10px}.z82-circuit-card h3{font-size:10.5px}.z82-metrics,.z82-nodes,.z82-modes{grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}.z82-metric{min-height:72px;padding:8px;grid-template-columns:22px 1fr}.z82-metric span{font-size:8px}.z82-metric strong{font-size:11px}.z82-metric small{font-size:7.5px}.z82-node{min-height:80px}.z82-mode{min-height:88px;padding:7px}.z82-mode strong{font-size:9.5px}.z82-mode span{font-size:7.8px}.z82-legend{gap:5px 9px}.z82-legend span{font-size:6.8px}.tab{min-height:50px!important}.tab ha-icon{--mdc-icon-size:21px!important}.tab span{font-size:8.8px!important}}
      @media(max-width:380px){.z82-circuits-grid{grid-template-columns:1fr}.z82-hot-water,.z82-circulation-loop,.z82-cold-water{width:112px}.z82-dhw-temperature{left:79px}.z82-hydro strong{left:40%}}

      /* v0.8.4 — one-screen mobile system overview */
      .z82-notice{border:0;font:inherit;cursor:pointer}
      @media(max-width:640px){
        .z82-equipment-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}
        .z82-dhw-card{grid-column:auto}
      }
      @media(max-width:520px){
        main{padding:6px 7px 18px!important}
        .z82-system{padding:8px;border-radius:16px;margin-bottom:11px}
        .z82-head{gap:5px}.z82-eyebrow{font-size:8px}.z82-head h1{font-size:20px;margin:4px 0 2px}.z82-head p{font-size:8.5px}
        .z82-statuses{gap:3px}.z82-online{min-width:77px;padding:5px 6px;grid-template-columns:7px auto;gap:1px 4px}.z82-online i{width:6px;height:6px}.z82-online strong{font-size:8.5px}.z82-online small{font-size:5.8px}.z82-notice{font-size:5.8px;padding:3px 6px}

        .z82-equipment-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;margin-top:9px}
        .z82-equipment{padding:5px;border-radius:11px}.z82-equipment header{min-height:27px}.z82-equipment h3{font-size:9.5px}.z82-equipment header>span,.z82-equipment h3 span{margin-top:2px;font-size:6.1px}
        .z82-boiler-visual{height:66px;gap:2px}.z82-boiler-art{width:39px;height:58px;border-radius:5px}.z82-boiler-art:before{left:14px;top:-5px;width:12px;height:5px}.z82-boiler-art i{left:5px;bottom:7px;width:18px;height:6px}.z82-boiler-art b{left:6px;bottom:7px;width:16px;font-size:4.3px;line-height:6px}.z82-mini-tank{right:3px;bottom:5px;width:12px;height:29px;border-radius:5px}.z82-flame{margin-top:15px;--mdc-icon-size:13px}.z82-boiler-visual .z82-dot{width:10px;height:10px;box-shadow:inset 0 0 0 3px #fff}
        .z82-rows{gap:2px}.z82-row{gap:2px;font-size:6.8px;line-height:1.05}.z82-row span:before{width:3px;height:3px;margin-right:2px;border-width:1px}.z82-row strong{font-size:7.6px}.z82-state{max-width:58%;overflow:hidden;text-overflow:ellipsis}

        .z82-dhw-card{grid-column:auto}.z82-dhw-card header{min-height:27px}.z82-dhw-schematic{height:133px;min-height:133px;overflow:hidden}
        .z82-dhw-schematic .z82-tank{left:2px;top:27px;width:35px;height:88px;border-radius:17px 17px 9px 9px}.z82-dhw-schematic .z82-tank:before{left:3px;right:3px;top:4px;height:6px}.z82-dhw-schematic .z82-water{left:4px;right:4px;bottom:4px}.z82-dhw-schematic .z82-port{right:-4px!important;width:6px!important;height:5px!important}.z82-dhw-schematic .z82-port.hot{top:8px}.z82-dhw-schematic .z82-port.loop{top:59px}.z82-dhw-schematic .z82-port.cold{left:14px!important;bottom:-4px}
        .z82-dhw-temperature{left:1px;right:1px;top:0;display:grid;grid-template-columns:10px minmax(0,1fr) 9px;gap:0 2px}.z82-dhw-temperature ha-icon{grid-row:1/3;--mdc-icon-size:9px}.z82-dhw-temperature strong{font-size:7.4px}.z82-dhw-temperature small{font-size:5.6px}.z82-dhw-temperature .z82-dot{width:8px;height:8px;box-shadow:inset 0 0 0 2px #fff}
        .z82-hot-pipe{left:37px;right:22px;top:35px;height:2px}.z82-loop-branch{left:64%;top:35px;width:2px;height:30px}.z82-loop-vertical{left:64%;top:65px;width:2px;height:27px}.z82-loop-return{left:37px;right:36%;top:90px;height:2px}.z82-cold-pipe{left:18px;right:22px;top:124px;height:2px}.z82-cold-pipe:before{width:2px;height:10px}
        .z82-flow-arrow.hot{right:18px;top:32px;border-top-width:4px;border-bottom-width:4px;border-left-width:6px}.z82-flow-arrow.loop{left:38px;top:87px;border-top-width:4px;border-bottom-width:4px;border-right-width:6px}.z82-flow-arrow.cold{left:20px;top:121px;border-top-width:4px;border-bottom-width:4px;border-right-width:6px}
        .z82-hot-water,.z82-circulation-loop,.z82-cold-water{right:-2px;width:52px;grid-template-columns:12px minmax(0,1fr);column-gap:1px}.z82-hot-water{top:24px}.z82-circulation-loop{top:59px}.z82-cold-water{bottom:-1px}.z82-hot-water ha-icon,.z82-circulation-loop ha-icon,.z82-cold-water ha-icon{--mdc-icon-size:11px}.z82-hot-water span,.z82-circulation-loop span,.z82-cold-water span{font-size:5.6px}.z82-hot-water strong,.z82-circulation-loop strong,.z82-cold-water strong{font-size:6.7px}.z82-circulation-loop small{font-size:5.1px;overflow:hidden;text-overflow:ellipsis}

        .z82-hydro-stage{height:23px;margin:25px 4% 29px}.z82-hydro{border-radius:7px}.z82-hydro strong{font-size:8px}.z82-hydro-values{right:4px;gap:3px}.z82-hydro-values span{font-size:5.6px}.z82-hydro-values ha-icon{--mdc-icon-size:7px}.z82-hydro:before,.z82-hydro:after{top:6px;width:7px;height:11px}.z82-hydro:before{left:-6px}.z82-hydro:after{right:-6px}.z82-air-vent{top:-12px;width:5px;height:12px}.z82-connection{width:2px;height:22px}.z82-connection b{left:-3px;width:7px;height:7px}.z82-connection.down b,.z82-connection.up b{bottom:-3px}.z82-connection.down-bottom b,.z82-connection.up-bottom b{top:-3px}.z82-connection:after{left:-3px;border-left-width:4px;border-right-width:4px}.z82-connection.down:after,.z82-connection.down-bottom:after{border-top-width:5px;bottom:7px}.z82-connection.up:after,.z82-connection.up-bottom:after{border-bottom-width:5px;top:7px}

        .z82-circuits-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}.z82-circuit-card{padding:7px;border-radius:13px;display:flex;flex-direction:column}.z82-circuit-card h3{font-size:9px}.z82-circuit-icon{--mdc-icon-size:22px}.z82-circuit-device,.z82-mixer{gap:4px;margin-top:6px}.z82-pump-art{width:27px;height:27px}.z82-pump-art ha-icon{--mdc-icon-size:17px}.z82-circuit-device span,.z82-mixer span{font-size:6.4px}.z82-circuit-device strong,.z82-mixer strong{font-size:7.4px;margin-top:1px}.z82-mixer strong{white-space:normal;line-height:1.05;overflow:visible}.z82-mixer>ha-icon{--mdc-icon-size:25px}.z82-circuit-device .z82-dot,.z82-mixer .z82-dot{width:9px;height:9px;box-shadow:inset 0 0 0 2px #fff}.z82-circuit-values{margin-top:auto;padding-top:7px;gap:4px}.z82-circuit-values>div{gap:1px 5px}.z82-circuit-values span{font-size:6.2px}.z82-circuit-values strong{font-size:8.5px}.z82-circuit-values i{height:2px}

        .z82-legend{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px 5px;margin-top:7px;padding:5px 4px;border-radius:10px}.z82-legend span{justify-content:center;gap:3px;font-size:5.7px;white-space:nowrap}.z82-legend i{width:16px;height:2px}.z82-legend b{width:8px;height:8px;box-shadow:inset 0 0 0 2px #fff}
        .z82-metrics{grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;margin-top:7px}.z82-metric{min-height:56px;padding:4px;grid-template-columns:14px minmax(0,1fr);gap:1px 3px;border-radius:10px}.z82-metric ha-icon{--mdc-icon-size:15px}.z82-metric span{font-size:5.7px;line-height:1.05}.z82-metric strong{font-size:7.7px}.z82-metric small{font-size:5.5px}
        .z82-section{padding:9px;border-radius:16px}.z82-nodes,.z82-modes{gap:5px}.z82-node{min-height:68px}.z82-mode{min-height:76px}
      }
      @media(max-width:380px){
        .z82-equipment-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.z82-circuits-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.z82-hydro strong{left:39%}.z82-hot-water,.z82-circulation-loop,.z82-cold-water{width:47px}.z82-hot-water span,.z82-circulation-loop span,.z82-cold-water span{font-size:4.6px}.z82-hot-water strong,.z82-circulation-loop strong,.z82-cold-water strong{font-size:5.8px}
      }

      /* v0.8.5 — readability pass while retaining the one-screen topology */
      @media(max-width:520px){
        .z82-online{min-width:82px;padding:6px 7px}.z82-online strong{font-size:9.8px}.z82-online small{font-size:6.6px}.z82-notice{font-size:7px;padding:4px 7px}

        .z82-equipment{padding:7px}.z82-equipment header{min-height:31px}.z82-equipment h3{font-size:11px}.z82-equipment header>span,.z82-equipment h3 span{font-size:7.3px}
        .z82-boiler-visual{height:74px}.z82-boiler-art{width:44px;height:66px}.z82-boiler-art:before{left:15px;top:-6px;width:14px;height:6px}.z82-boiler-art i{left:6px;bottom:8px;width:20px;height:7px}.z82-boiler-art b{left:7px;bottom:8px;width:18px;font-size:4.8px;line-height:7px}.z82-mini-tank{width:14px;height:34px}.z82-flame{--mdc-icon-size:15px}.z82-boiler-visual .z82-dot{width:12px;height:12px}
        .z82-rows{gap:3px}.z82-row{font-size:7.8px;line-height:1.12}.z82-row span:before{width:4px;height:4px;margin-right:3px}.z82-row strong{font-size:8.9px}

        .z82-dhw-schematic{height:148px;min-height:148px}.z82-dhw-schematic .z82-tank{left:2px;top:30px;width:40px;height:100px}.z82-dhw-schematic .z82-port.hot{top:9px}.z82-dhw-schematic .z82-port.loop{top:67px}.z82-dhw-schematic .z82-port.cold{left:16px!important}
        .z82-dhw-temperature{top:1px;grid-template-columns:12px minmax(0,1fr) 10px;gap:0 3px}.z82-dhw-temperature ha-icon{--mdc-icon-size:11px}.z82-dhw-temperature strong{font-size:9.2px}.z82-dhw-temperature small{font-size:6.7px}.z82-dhw-temperature .z82-dot{width:9px;height:9px}
        .z82-hot-pipe{left:42px;right:24px;top:39px}.z82-loop-branch{left:64%;top:39px;height:35px}.z82-loop-vertical{left:64%;top:74px;height:27px}.z82-loop-return{left:42px;right:36%;top:99px}.z82-cold-pipe{left:21px;right:24px;top:140px}.z82-cold-pipe:before{height:11px}
        .z82-flow-arrow.hot{right:20px;top:36px}.z82-flow-arrow.loop{left:43px;top:96px}.z82-flow-arrow.cold{left:23px;top:137px}
        .z82-hot-water,.z82-circulation-loop,.z82-cold-water{right:-2px;width:56px;grid-template-columns:14px minmax(0,1fr);column-gap:2px}.z82-hot-water{top:27px}.z82-circulation-loop{top:67px}.z82-cold-water{bottom:0}.z82-hot-water ha-icon,.z82-circulation-loop ha-icon,.z82-cold-water ha-icon{--mdc-icon-size:13px}.z82-hot-water span,.z82-circulation-loop span,.z82-cold-water span{font-size:6.2px}.z82-hot-water strong,.z82-circulation-loop strong,.z82-cold-water strong{font-size:7.8px}.z82-circulation-loop small{font-size:6.3px}

        .z82-hydro-stage{height:25px;margin-top:27px;margin-bottom:31px}.z82-hydro strong{font-size:9.3px}.z82-hydro-values{gap:5px}.z82-hydro-values span{font-size:7px}.z82-hydro-values ha-icon{--mdc-icon-size:9px}

        .z82-circuit-card{padding:9px}.z82-circuit-card h3{font-size:10.5px}.z82-circuit-icon{--mdc-icon-size:26px}.z82-circuit-device,.z82-mixer{gap:6px;margin-top:8px}.z82-pump-art{width:32px;height:32px}.z82-pump-art ha-icon{--mdc-icon-size:20px}.z82-circuit-device span,.z82-mixer span{font-size:7.6px}.z82-circuit-device strong,.z82-mixer strong{font-size:9px}.z82-mixer strong{font-size:9.2px;line-height:1.12}.z82-mixer>ha-icon{--mdc-icon-size:29px}.z82-circuit-device .z82-dot,.z82-mixer .z82-dot{width:11px;height:11px}.z82-circuit-values{padding-top:9px;gap:6px}.z82-circuit-values span{font-size:7.5px}.z82-circuit-values strong{font-size:10.5px}.z82-circuit-values i{height:3px}

        .z82-legend{gap:6px 7px;padding:7px 5px}.z82-legend span{gap:4px;font-size:7.1px}.z82-legend i{width:20px;height:3px}.z82-legend b{width:10px;height:10px}
        .z82-metrics{grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-top:8px}.z82-metric{min-height:62px;padding:7px;grid-template-columns:20px minmax(0,1fr);gap:1px 5px;border-radius:12px}.z82-metric ha-icon{--mdc-icon-size:20px}.z82-metric span{font-size:8px;line-height:1.1}.z82-metric strong{font-size:11px}.z82-metric small{font-size:7.4px}
      }
      @media(max-width:380px){
        .z82-equipment h3{font-size:10px}.z82-row{font-size:7.1px}.z82-row strong{font-size:8px}.z82-hot-water,.z82-circulation-loop,.z82-cold-water{width:50px}.z82-hot-water span,.z82-circulation-loop span,.z82-cold-water span{font-size:5.5px}.z82-hot-water strong,.z82-circulation-loop strong,.z82-cold-water strong{font-size:7px}.z82-circulation-loop small{font-size:5.6px}
      }

      /* v0.8.6 — light hydraulic separator and fuller use of vertical space */
      .z82-hydro{box-sizing:border-box;border:1px solid #c9c9c9;background:linear-gradient(115deg,#ececec 0,#fff 44%,#dedede);box-shadow:0 4px 10px rgba(0,0,0,.09);color:var(--primary-text-color,#202124)}
      .z82-hydro-values{color:var(--secondary-text-color,#666)}
      .z82-hydro:before,.z82-hydro:after{box-sizing:border-box;border-color:#b8b8b8;background:linear-gradient(115deg,#e6e6e6,#fff 48%,#d7d7d7)}
      @media(max-width:520px){
        .z82-boiler-visual{height:84px}.z82-boiler-art{width:47px;height:73px}.z82-boiler-art:before{left:16px;top:-6px;width:15px;height:6px}.z82-boiler-art i{left:6px;bottom:9px;width:21px;height:7px}.z82-boiler-art b{left:7px;bottom:9px;width:19px}.z82-mini-tank{right:4px;bottom:7px;width:15px;height:38px}.z82-flame{margin-top:18px;--mdc-icon-size:17px}
        .z82-dhw-schematic .z82-tank{top:26px;height:106px}.z82-dhw-schematic .z82-port.loop{top:71px}.z82-hot-pipe{top:35px}.z82-loop-branch{top:35px;height:38px}.z82-loop-vertical{top:73px;height:31px}.z82-loop-return{top:102px}.z82-cold-pipe{top:142px}.z82-flow-arrow.hot{top:32px}.z82-flow-arrow.loop{top:99px}.z82-flow-arrow.cold{top:139px}.z82-hot-water{top:23px}.z82-circulation-loop{top:67px}
        .z82-hydro-stage{height:29px;margin-top:27px;margin-bottom:31px}.z82-hydro{border-radius:8px}.z82-hydro:before,.z82-hydro:after{top:7px;height:15px}.z82-hydro strong{font-size:9.5px}.z82-hydro-values span{font-size:7.2px}
      }

      /* v0.8.7 — readable operational typography on wide screens */
      @media(min-width:521px){
        .z82-equipment header{min-height:44px}.z82-equipment h3{font-size:17px}.z82-equipment header>span,.z82-equipment h3 span{font-size:12px}.z82-row{font-size:12px}.z82-row strong{font-size:13.5px}.z82-rows{gap:8px}
        .z82-dhw-temperature{grid-template-columns:21px auto 19px;gap:2px 7px}.z82-dhw-temperature ha-icon{--mdc-icon-size:19px}.z82-dhw-temperature strong{font-size:18px}.z82-dhw-temperature small{font-size:11.5px}.z82-dhw-temperature .z82-dot{width:16px;height:16px}
        .z82-hot-water,.z82-circulation-loop,.z82-cold-water{width:144px;grid-template-columns:25px minmax(0,1fr);column-gap:7px}.z82-hot-water ha-icon,.z82-circulation-loop ha-icon,.z82-cold-water ha-icon{--mdc-icon-size:23px}.z82-hot-water span,.z82-circulation-loop span,.z82-cold-water span{font-size:10px}.z82-hot-water strong,.z82-circulation-loop strong,.z82-cold-water strong{font-size:12.5px}.z82-circulation-loop small{font-size:9.5px}
        .z82-hydro strong{font-size:14px}.z82-hydro-values{right:14px;gap:11px}.z82-hydro-values span{font-size:11px}.z82-hydro-values ha-icon{--mdc-icon-size:13px}
        .z82-circuit-card h3{font-size:17px}.z82-circuit-icon{--mdc-icon-size:35px}.z82-circuit-device span,.z82-mixer span{font-size:11.5px}.z82-circuit-device strong,.z82-mixer strong{font-size:13.5px}.z82-circuit-device .z82-dot,.z82-mixer .z82-dot{width:15px;height:15px}.z82-circuit-values span{font-size:11px}.z82-circuit-values strong{font-size:14px}
        .z82-legend span{font-size:10.5px}.z82-metric span{font-size:10.5px}.z82-metric strong{font-size:14px}.z82-metric small{font-size:10px}
      }
      /* v0.8.9 — connection state must not inherit the general warning colour */
      .z82-online.online{color:var(--success-color,#43a047)!important;background:color-mix(in srgb,var(--success-color,#43a047) 10%,var(--card-background-color,#fff))!important}
      .z82-online.unknown{color:var(--warning-color,#ff9800)!important;background:color-mix(in srgb,var(--warning-color,#ff9800) 10%,var(--card-background-color,#fff))!important}
      .z82-online.offline{color:var(--error-color,#db4437)!important;background:color-mix(in srgb,var(--error-color,#db4437) 10%,var(--card-background-color,#fff))!important}

      /* v0.8.10 — readable mobile hydroseparator and a stable DHW schematic */
      @media(max-width:520px){
        .z82-equipment-grid{grid-template-columns:minmax(0,.92fr) minmax(0,.92fr) minmax(0,1.16fr)}
        .z82-boiler-card{padding-left:6px;padding-right:6px}.z82-dhw-card{padding-left:6px;padding-right:6px}

        .z82-dhw-schematic{height:154px;min-height:154px}.z82-dhw-schematic .z82-tank{left:1px;top:27px;width:38px;height:110px}.z82-dhw-schematic .z82-port.hot{top:9px}.z82-dhw-schematic .z82-port.loop{top:73px}.z82-dhw-schematic .z82-port.cold{left:15px!important}
        .z82-dhw-temperature{left:1px;right:1px;top:0;grid-template-columns:12px minmax(0,1fr) 10px;gap:0 3px}.z82-dhw-temperature ha-icon{--mdc-icon-size:11px}.z82-dhw-temperature strong{font-size:9.6px}.z82-dhw-temperature small{font-size:7px}.z82-dhw-temperature .z82-dot{width:9px;height:9px}
        .z82-hot-pipe{left:39px;right:7px;top:38px;height:2px}.z82-loop-branch{left:46%;top:38px;width:2px;height:39px}.z82-loop-vertical{left:46%;top:77px;width:2px;height:31px}.z82-loop-return{left:39px;right:54%;top:106px;height:2px}.z82-cold-pipe{left:18px;right:7px;top:147px;height:2px}.z82-cold-pipe:before{width:2px;height:12px}
        .z82-flow-arrow.hot{right:3px;top:35px}.z82-flow-arrow.loop{left:40px;top:103px}.z82-flow-arrow.cold{left:20px;top:144px}
        .z82-hot-water,.z82-circulation-loop,.z82-cold-water{right:-1px;width:61px;grid-template-columns:14px minmax(0,1fr);column-gap:3px;z-index:5}.z82-hot-water{top:27px}.z82-circulation-loop{top:68px}.z82-cold-water{bottom:-1px}.z82-hot-water ha-icon,.z82-circulation-loop ha-icon,.z82-cold-water ha-icon{position:relative;z-index:2;--mdc-icon-size:14px;background:var(--card-background-color,#fff);border-radius:50%}.z82-hot-water span,.z82-circulation-loop span,.z82-cold-water span,.z82-hot-water strong,.z82-circulation-loop strong,.z82-cold-water strong,.z82-circulation-loop small{position:relative;z-index:2;background:var(--card-background-color,#fff);line-height:1.05}.z82-hot-water span,.z82-circulation-loop span,.z82-cold-water span{font-size:6.8px}.z82-hot-water strong,.z82-circulation-loop strong,.z82-cold-water strong{font-size:8.5px}.z82-circulation-loop small{font-size:6.6px}

        .z82-hydro-stage{height:32px;margin-top:29px;margin-bottom:34px}.z82-hydro{border-radius:9px}.z82-hydro strong{left:42%;font-size:11px;font-weight:800;letter-spacing:.025em}.z82-hydro-values{right:7px;gap:5px;color:#40464b;font-weight:650}.z82-hydro-values span{font-size:9.2px;gap:2px}.z82-hydro-values ha-icon{--mdc-icon-size:11px}.z82-hydro:before,.z82-hydro:after{top:8px;height:16px}
      }

      /* v0.8.11 — physical pump symbols and clean DHW callouts */
      .z82-loop-pump{position:absolute;left:67%;top:105px;z-index:7;width:28px;height:28px;box-sizing:border-box;transform:translate(-50%,-50%);display:grid;place-items:center;border:2px solid currentColor;border-radius:50%;background:#171717;color:#842197;box-shadow:0 0 0 2px var(--card-background-color,#fff)}.z82-loop-pump ha-icon{--mdc-icon-size:18px}.z82-loop-pump.off{color:var(--secondary-text-color,#888)}.z82-loop-pump.ready{color:var(--primary-color,#087de0)}.z82-loop-pump.problem{color:var(--warning-color,#ff9800)}
      .z82-pump-art.off{color:var(--secondary-text-color,#777)}.z82-pump-art.ready{color:var(--primary-color,#087de0)}.z82-pump-art.problem{color:var(--warning-color,#ff9800)}
      .z82-circulation-loop{box-sizing:border-box;grid-template-columns:minmax(0,1fr);padding-left:35px}
      .z82-hot-water:before,.z82-circulation-loop:before,.z82-cold-water:before{content:"";position:absolute;top:-2px;right:-2px;bottom:-2px;z-index:1;border-radius:4px;background:var(--card-background-color,#fff);pointer-events:none}.z82-hot-water:before,.z82-cold-water:before{left:26px}.z82-circulation-loop:before{left:33px}.z82-hot-water>*,.z82-circulation-loop>*,.z82-cold-water>*{position:relative;z-index:2}
      @media(max-width:520px){
        .z82-loop-pump{left:46%;top:92px;width:20px;height:20px;border-width:1.5px;box-shadow:0 0 0 1.5px var(--card-background-color,#fff)}.z82-loop-pump ha-icon{--mdc-icon-size:13px}
        .z82-circulation-loop{grid-template-columns:minmax(0,1fr);padding-left:20px}.z82-hot-water:before,.z82-cold-water:before{left:16px}.z82-circulation-loop:before{left:18px}
      }

      /* v0.8.12 — HACS-packaged equipment artwork with live overlays */
      .z82-boiler-art{border:0;background:transparent url("${BOILER_CASING_IMAGE}") center/100% 100% no-repeat;box-shadow:0 6px 13px rgba(0,0,0,.08)}
      .z82-boiler-art:before{display:none}
      .z82-dhw-schematic .z82-tank{border:0;background:transparent;box-shadow:none}
      .z82-dhw-schematic .z82-tank:before{content:"";display:block;position:absolute;inset:0;width:auto;height:auto;border-radius:0;background:transparent url("${DHW_SHELL_IMAGE}") center/100% 100% no-repeat;z-index:3;pointer-events:none}
      .z82-dhw-schematic .z82-water{left:24%;right:24%;bottom:16%;max-height:59%;z-index:1;border-radius:3px 3px 8px 8px}
      `;
      root.appendChild(style);
    }

    const menu = root.getElementById("back");
    if (menu) {
      const icon = menu.querySelector("ha-icon");
      if (icon) icon.setAttribute("icon", "mdi:menu");
      menu.setAttribute("aria-label", "Меню Home Assistant");
      menu.onclick = () => this.dispatchEvent(new Event("hass-toggle-menu", { bubbles: true, composed: true }));
    }

    const diagnostics = root.querySelector("[data-open-diagnostics]");
    if (diagnostics) diagnostics.onclick = () => this._selectTab("diagnostics");

    const heading = root.querySelector(".heading span");
    if (heading) {
      const base = String(heading.textContent || "Отопление и ГВС").replace(/\s*·\s*UI\s*v?[0-9.]+\s*$/i, "");
      heading.textContent = `${base} · UI v${UI_VERSION}`;
    }
    const statesLabel = root.querySelector('button[data-tab="states"] span');
    if (statesLabel) statesLabel.textContent = "Состояние";
    return result;
  };

  ElementClass.prototype.__zontV0812 = true;
  return true;
}

if (!installV0812()) customElements.whenDefined(ELEMENT_NAME).then(() => installV0812());

// NikaS Standard v2.2 shell adapter. The domain renderer above owns only the
// heating views; the vendored shell kit owns the host boundary and chrome.
function installV095() {
  const ElementClass = customElements.get(ELEMENT_NAME);
  if (!ElementClass || ElementClass.prototype.__zontV095) return false;

  const domainRender = ElementClass.prototype._render;
  const legacyDisconnected = ElementClass.prototype.disconnectedCallback;
  const SCALE_MIN = .75;
  const SCALE_MAX = 2;
  const SNAP_MIN = .97;
  const SNAP_MAX = 1.03;
  const PAN_THRESHOLD = 4;
  const TAP_DURATION = 320;
  const DOUBLE_TAP_GAP = 380;
  const CLICK_GUARD_MS = 420;
  const ZOOM_KEY = "nikas:panel-transform:v2:zont:panel";
  const VIEW_MODE_KEY = "nikas:zont:view-mode";
  const VIEW_MODES = ["auto", "phone", "desktop"];
  const DESKTOP_PANEL_WIDTH = 944;

  const readViewMode = () => {
    try {
      const saved = localStorage.getItem(VIEW_MODE_KEY);
      if (VIEW_MODES.includes(saved)) return saved;
    } catch (_error) { /* Storage is optional. */ }
    return "auto";
  };

  const clamp = (value, minimum, maximum) => Math.min(maximum, Math.max(minimum, value));
  const finite = (value, fallback = 0) => Number.isFinite(Number(value)) ? Number(value) : fallback;
  const touchDistance = (touches) => Math.hypot(
    touches[0].clientX - touches[1].clientX,
    touches[0].clientY - touches[1].clientY,
  );
  const touchMidpoint = (touches) => ({
    x: (touches[0].clientX + touches[1].clientX) / 2,
    y: (touches[0].clientY + touches[1].clientY) / 2,
  });

  const syncAttributes = (current, fresh) => {
    for (const attribute of [...current.attributes]) {
      if (attribute.name === "data-more-info-bound" || (current.tagName === "DETAILS" && attribute.name === "open")) continue;
      if (!fresh.hasAttribute(attribute.name)) current.removeAttribute(attribute.name);
    }
    for (const attribute of [...fresh.attributes]) {
      if (current.getAttribute(attribute.name) !== attribute.value) {
        current.setAttribute(attribute.name, attribute.value);
      }
    }
  };
  const morph = (current, fresh) => {
    if (!current || !fresh || current.nodeType !== fresh.nodeType || current.nodeName !== fresh.nodeName) {
      current?.replaceWith(fresh.cloneNode(true));
      return;
    }
    if (current.nodeType === Node.TEXT_NODE) {
      if (current.nodeValue !== fresh.nodeValue) current.nodeValue = fresh.nodeValue;
      return;
    }
    syncAttributes(current, fresh);
    const freshChildren = [...fresh.childNodes];
    for (let index = 0; index < freshChildren.length; index += 1) {
      const oldChild = current.childNodes[index];
      const newChild = freshChildren[index];
      if (!oldChild) {
        current.append(newChild.cloneNode(true));
        continue;
      }
      morph(oldChild, newChild);
    }
    while (current.childNodes.length > freshChildren.length) current.lastChild?.remove();
  };

  const refreshPhases = {
    idle: ["mdi:refresh", "Обновить"],
    busy: ["mdi:refresh", "Обновление данных"],
    success: ["mdi:check", "Запрос обновления выполнен"],
    error: ["mdi:alert-circle-outline", "Не удалось обновить данные"],
  };

  ElementClass.prototype._setHeaderRefreshPhase = function (phase) {
    const shell = this.__zontShellV095;
    if (!shell) return;
    const [glyph, label] = refreshPhases[phase];
    shell.refresh.dataset.phase = phase;
    shell.refresh.disabled = phase === "busy";
    shell.refresh.setAttribute("aria-busy", String(phase === "busy"));
    shell.refresh.setAttribute("aria-label", label);
    shell.refresh.title = label;
    shell.refresh.querySelector("ha-icon").setAttribute("icon", glyph);
    shell.refreshStatus.dataset.phase = phase;
    shell.refreshStatus.textContent = phase === "success" || phase === "error" ? label : "";
  };

  ElementClass.prototype._requestHeaderRefresh = async function () {
    if (this._headerRefreshRun || !this.isConnected) return;
    clearTimeout(this._headerRefreshResultTimer);
    const request = {};
    this._headerRefreshRun = request;
    this._setHeaderRefreshPhase("busy");
    const startedAt = performance.now();
    let succeeded = false;

    try {
      if (!this._registry?.length) await this._load(true);
      if (this._headerRefreshRun !== request) return;
      // CoordinatorEntity refreshes all ZONT telemetry for its config entry.
      // Use one telemetry sensor per coordinator, never a control entity.
      const sensors = new Map();
      for (const { entry } of this._entries()) {
        if (entry.platform !== "zont_ha" || !entry.entity_id.startsWith("sensor.")) continue;
        const key = entry.config_entry_id || entry.platform;
        if (!sensors.has(key)) sensors.set(key, entry.entity_id);
      }
      const hass = this._hass;
      if (sensors.size && hass?.services?.homeassistant?.update_entity && typeof hass.callService === "function") {
        const result = await hass.callService("homeassistant", "update_entity", { entity_id: [...sensors.values()] });
        if (this._headerRefreshRun !== request) return;
        if (result !== false && result?.success !== false) {
          await this._load(true);
          succeeded = !this._error;
        }
      }
    } catch (_error) {
      succeeded = false;
    }

    const remaining = 900 - (performance.now() - startedAt);
    if (remaining > 0) await new Promise(resolve => setTimeout(resolve, remaining));
    if (this._headerRefreshRun !== request || !this.isConnected) return;
    this._headerRefreshRun = null;
    this._setHeaderRefreshPhase(succeeded ? "success" : "error");
    this._headerRefreshResultTimer = setTimeout(() => {
      this._headerRefreshResultTimer = null;
      this._setHeaderRefreshPhase("idle");
    }, 1400);
  };

  ElementClass.prototype._mountNikasShellV095 = function mountNikasShellV095() {
    if (this.__zontShellV095?.shell?.isConnected) {
      if (!this.__zontBoundaryCleanupV095) {
        this.__zontBoundaryCleanupV095 = createNikasShellScrollBoundaryGuard({
          host: this,
          viewport: this.__zontShellV095.viewport,
        });
      }
      this.__zontShellV095.applyViewLayout();
      this._installZoomV095();
      return this.__zontShellV095;
    }

    this._zontViewMode ??= readViewMode();
    domainRender.call(this);
    const root = this.shadowRoot;
    const frame = root?.querySelector("[data-zont-domain-frame]");
    const domain = frame?.querySelector("[data-zont-domain-content]");
    const active = this._activeTab();
    if (!root || !frame || !domain || !active) return null;
    const initialHtml = domain.innerHTML;

    const style = document.createElement("style");
    style.dataset.nikasShellV22 = "true";
    style.textContent = `${nikasShellV2Styles()}
      .nikas-shell{--zont-button-radius:8px;--zont-button-accent:#f5c443}
      .zont-button{
        display:inline-flex;align-items:center;justify-content:center;gap:6px;min-block-size:44px;
        padding:6px 12px;border:1px solid var(--divider-color,#d1d5db);border-radius:var(--zont-button-radius);
        background:var(--card-background-color,#fff);color:var(--primary-text-color,#20262e);
        font-family:inherit;font-size:13px;font-weight:600;line-height:1.2;cursor:pointer;
      }
      .zont-button--icon{inline-size:44px;padding:0}
      .zont-button ha-icon{--mdc-icon-size:20px;flex-shrink:0}
      .zont-button:is([aria-pressed="true"],[aria-current="page"]){
        border-color:currentColor;
        background:color-mix(in srgb,var(--zont-button-accent) 24%,var(--card-background-color,#fff));
      }
      .zont-button--primary{background:var(--zont-button-accent);border-color:var(--zont-button-accent);color:#231802;font-weight:700}
      .nikas-shell :is(button,summary):focus-visible{outline:2px solid var(--primary-color,#3278bf);outline-offset:2px}
      .nikas-shell .nikas-shell__tab:focus-visible{outline-offset:-3px}
      .nikas-shell .nikas-shell__tab.zont-button{gap:1px;flex-direction:column;padding:2px 3px 4px}
      .nikas-shell .nikas-shell__tab.zont-button[aria-current="page"]{color:var(--primary-text-color,#20262e);cursor:default}
      .nikas-shell .nikas-shell__side-action{border-radius:var(--zont-button-radius)}
      .nikas-shell[data-nikas-color-mode="light"]{--zont-warm-surface:#f4f1ee;--zont-warm-edge:#d8d3cd}
      .nikas-shell[data-zont-header="compact"][data-nikas-color-mode="light"] .nikas-shell__title{
        background:var(--zont-warm-surface);border-color:var(--zont-warm-edge);
      }
      .zont-compact-title-row{display:flex;align-items:center;justify-content:center;gap:7px;min-inline-size:0}
      .zont-compact-title-row .overview-lamps:empty{display:none}
      .zont-compact-title-row .overview-lamps{gap:4px}
      .zont-compact-title-row .overview-lamp ha-icon{--mdc-icon-size:18px}
      .zont-title-status{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%)}
      .overview-boiler-thumb{background-image:url("${MAIN_BOILER_THUMBNAIL}")}
      .zont-stage{position:relative;display:block;will-change:transform}
      .zont-viewport.zoomed .zont-stage{position:absolute;inset-block-start:0;inset-inline:0;margin-inline:auto}
      .zont-work-view{inline-size:min(100%,980px);min-block-size:100%;margin:0 auto}
      .zont-work-view[hidden]{display:none!important}
      .nikas-shell[data-zont-view="phone"] .zont-work-view{max-inline-size:520px}
      .nikas-shell[data-zont-layout="desktop"]{
        grid-template-areas:"header" "tabs" "viewport";
        grid-template-rows:calc(60px + env(safe-area-inset-top,0px)) 64px minmax(0,1fr);
      }
      .nikas-shell[data-zont-layout="desktop"] .nikas-shell__tabs{
        padding-block-end:6px;border-top:0;border-bottom:1px solid var(--divider-color,#dfe3e8);box-shadow:none;
      }
      .nikas-shell[data-zont-layout="desktop"] .zont-stage{padding-block-end:calc(20px + env(safe-area-inset-bottom,0px))}
      .zont-desktop-brand{display:none}
      .nikas-shell[data-zont-header="wide"]{
        grid-template-areas:"header" "viewport";
        grid-template-rows:calc(64px + env(safe-area-inset-top,0px)) minmax(0,1fr);
      }
      .nikas-shell[data-zont-header="wide"] .nikas-shell__header{
        --zont-header-frame-padding:16px;
        --zont-header-frame-inset:max(var(--zont-header-frame-padding), (100% - 1232px) / 2);
        grid-template-columns:max-content minmax(0,1fr) 44px 44px;gap:12px;
        padding-inline:calc(var(--zont-header-frame-inset) + env(safe-area-inset-left,0px))
          calc(24px + env(safe-area-inset-right,0px));
        background:var(--card-background-color,#fff);
      }
      @container nikas-panel (min-width:1024px){
        .nikas-shell[data-zont-header="wide"] .nikas-shell__header{--zont-header-frame-padding:24px}
      }
      .nikas-shell[data-zont-header="wide"] .nikas-shell__title{
        position:relative;justify-self:start;inline-size:auto;block-size:52px;padding:0 3px;
        display:flex;align-items:center;text-align:start;border-color:transparent;
        border-radius:8px;background:transparent;box-shadow:none;
      }
      .nikas-shell[data-zont-header="wide"] .nikas-shell__title:active{
        background:color-mix(in srgb,var(--primary-color,#03a9d9) 12%,transparent);
      }
      .nikas-shell[data-zont-header="wide"] .zont-compact-title-row{display:none}
      .nikas-shell[data-zont-header="wide"] #zont-versions{
        position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);pointer-events:none;
      }
      .nikas-shell[data-zont-header="wide"] .zont-desktop-brand{
        display:flex;align-items:center;gap:9px;font-size:clamp(15px,1.36cqi,20px);font-weight:750;white-space:nowrap;color:#000;
      }
      .nikas-shell[data-nikas-color-mode="dark"] .zont-desktop-brand{color:#fff}
      .zont-desktop-brand ha-icon{
        display:grid;place-items:center;inline-size:34px;block-size:34px;border-radius:8px;
        background:#4e606e;color:#fff;--mdc-icon-size:24px;
      }
      .nikas-shell[data-zont-header="wide"] .nikas-shell__tabs{
        grid-area:auto;align-self:stretch;align-items:center;padding:0 0 0 10px;
        border:0;border-inline-start:1px solid var(--divider-color,#dfe3e8);background:transparent;
      }
      .nikas-shell[data-zont-header="wide"] .nikas-shell__tab.zont-button{
        flex-direction:row;gap:6px;padding:3px 4px;block-size:44px;
      }
      .nikas-shell[data-zont-header="wide"] .nikas-shell__tab ha-icon{--mdc-icon-size:22px;flex:0 0 22px}
      .nikas-shell[data-zont-header="wide"] .nikas-shell__tab small{flex:0 1 auto;font-size:clamp(12px,1.3cqi,13px)}
      .zont-scale-status{position:absolute;z-index:90;inset-inline-start:50%;inset-block-end:calc(76px + env(safe-area-inset-bottom,0px));transform:translate(-50%,10px);opacity:0;pointer-events:none;padding:9px 14px;border-radius:999px;background:rgba(20,27,34,.88);color:#fff;font-size:13px;font-weight:720;white-space:nowrap;transition:opacity .14s ease,transform .14s ease}
      .nikas-shell[data-zont-layout="desktop"] .zont-scale-status{inset-block-end:calc(12px + env(safe-area-inset-bottom,0px))}
      .zont-scale-status.visible{opacity:1;transform:translate(-50%,0)}
      #zont-refresh[data-phase="busy"] ha-icon{animation:zont-refresh-spin 900ms linear infinite}
      #zont-refresh[data-phase="success"] ha-icon{color:#43a047}
      #zont-refresh[data-phase="error"] ha-icon{color:#e53935}
      @keyframes zont-refresh-spin{to{transform:rotate(360deg)}}
      .zont-refresh-status{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);pointer-events:none}
      .zont-refresh-status[data-phase="error"]{inset-block-start:calc(100% + 6px);inset-inline-end:12px;inline-size:auto;block-size:auto;max-inline-size:calc(100% - 24px);clip-path:none;padding:7px 10px;border:1px solid var(--divider-color);border-radius:10px;background:var(--card-background-color);font-size:13px}
      @media(prefers-reduced-motion:reduce){#zont-refresh[data-phase="busy"] ha-icon{animation:none}}

      .z82-head{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(168px,44%);gap:12px!important;align-items:start!important}
      .z82-statuses{min-inline-size:0}
      .z82-online{min-inline-size:168px!important;min-block-size:58px!important;max-inline-size:100%;display:grid!important;grid-template-columns:10px minmax(0,1fr)!important;grid-template-rows:auto auto;gap:3px 11px!important;align-items:center!important;padding:12px 14px!important;border:1px solid color-mix(in srgb,var(--divider-color,#dfe3e8) 72%,transparent)!important;border-radius:18px!important;background:var(--card-background-color,#fff)!important;box-shadow:0 4px 14px rgba(0,0,0,.055)!important;white-space:nowrap}
      .z82-online i{grid-row:1/3!important;inline-size:10px!important;block-size:10px!important;border-radius:50%!important;background:currentColor!important}
      .z82-online strong{font-size:16px!important;font-weight:700!important;line-height:1.05!important}
      .z82-online small{font-size:13px!important;font-weight:600!important;line-height:1.05!important;color:var(--secondary-text-color,#68737d)!important}
      .z82-online small.stale{color:var(--warning-color,#f6a623)!important}
      .z82-online.online{color:var(--success-color,#43a047)!important;background:color-mix(in srgb,var(--success-color,#43a047) 11%,var(--card-background-color,#fff))!important;border-color:color-mix(in srgb,var(--success-color,#43a047) 30%,var(--divider-color,#dfe3e8))!important}
      .z82-online.reserve{color:var(--primary-color,#087de0)!important;background:color-mix(in srgb,var(--primary-color,#087de0) 9%,var(--card-background-color,#fff))!important;border-color:color-mix(in srgb,var(--primary-color,#087de0) 28%,var(--divider-color,#dfe3e8))!important}
      .z82-online.unknown{color:var(--disabled-text-color,var(--secondary-text-color,#68737d))!important;background:color-mix(in srgb,var(--secondary-text-color,#68737d) 8%,var(--card-background-color,#fff))!important;border-color:color-mix(in srgb,var(--secondary-text-color,#68737d) 28%,var(--divider-color,#dfe3e8))!important}
      .z82-online.offline{color:var(--error-color,#db4437)!important;background:color-mix(in srgb,var(--error-color,#db4437) 10%,var(--card-background-color,#fff))!important;border-color:color-mix(in srgb,var(--error-color,#db4437) 30%,var(--divider-color,#dfe3e8))!important}

      .z82-equipment-grid{grid-template-columns:minmax(0,.92fr) minmax(0,.92fr) minmax(0,1.16fr)!important;gap:6px!important;align-items:stretch!important}
      .z82-equipment{min-inline-size:0!important;overflow:hidden}
      .z82-dhw-card{grid-column:auto!important}
      .z82-online{border-radius:18px!important}
      .z82-head h1{font-size:25px!important}
      .z82-head p,.z82-notice,.z82-equipment h3,.z82-equipment header>span,.z82-equipment h3 span,.z82-row,.z82-row strong,.z82-dhw-temperature strong,.z82-dhw-temperature small,.z82-hot-water span,.z82-circulation-loop span,.z82-cold-water span,.z82-hot-water strong,.z82-circulation-loop strong,.z82-cold-water strong,.z82-circulation-loop small,.z82-hydro strong,.z82-hydro-values span,.z82-circuit-card h3,.z82-circuit-device span,.z82-mixer span,.z82-circuit-device strong,.z82-mixer strong,.z82-circuit-values span,.z82-circuit-values strong,.z82-metric span,.z82-metric strong,.z82-metric small,.z82-node>strong,.z82-node span,.z82-node small,.z82-mode strong,.z82-mode span{font-size:12px!important}
      .z82-eyebrow{font-size:12px!important}.z82-metric strong,.z82-circuit-values strong,.z82-dhw-temperature strong{font-size:14px!important}

      @container nikas-panel (max-width:520px){
        .z82-system,.z82-section{padding:10px!important}.z82-head h1{font-size:22px!important}.z82-head p{font-size:12px!important}
        .z82-equipment-grid{grid-template-columns:minmax(0,.92fr) minmax(0,.92fr) minmax(0,1.16fr)!important;gap:5px!important}.z82-equipment{padding:7px!important}.z82-dhw-card{grid-column:auto!important}.z82-equipment header{min-height:38px!important}
        .z82-boiler-card{padding-inline:6px!important}.z82-boiler-card .z82-row{display:grid!important;grid-template-columns:minmax(0,1fr);gap:2px!important}.z82-boiler-card .z82-row strong{text-align:start!important;overflow-wrap:anywhere}.z82-boiler-visual{height:102px!important}.z82-boiler-art{width:62px!important;height:96px!important}.z82-flame{--mdc-icon-size:20px!important}
        .z82-dhw-schematic{height:174px!important;min-height:174px!important;overflow:hidden}.z82-dhw-schematic .z82-tank{left:4%!important;top:31px!important;width:46px!important;height:124px!important}.z82-hot-pipe{left:calc(4% + 46px)!important;right:5%!important;top:45px!important}.z82-loop-branch{left:52%!important;top:45px!important;height:42px!important}.z82-loop-vertical{left:52%!important;top:87px!important;height:36px!important}.z82-loop-return{left:calc(4% + 46px)!important;right:48%!important;top:121px!important}.z82-cold-pipe{left:calc(4% + 19px)!important;right:5%!important;top:164px!important}.z82-loop-pump{left:52%!important;top:105px!important;width:24px!important;height:24px!important}.z82-loop-pump ha-icon{--mdc-icon-size:16px!important}
        .z82-hot-water,.z82-circulation-loop,.z82-cold-water{right:0!important;width:64px!important}.z82-hot-water{top:27px!important}.z82-circulation-loop{top:76px!important}.z82-cold-water{bottom:0!important}
        .z82-hydro-stage{height:42px!important;margin:42px 5% 48px!important}.z82-hydro strong{left:37%!important}.z82-hydro-values{right:8px!important}
        .z82-circuits-grid{grid-template-columns:1fr!important;gap:8px!important}.z82-circuit-card{padding:12px!important}.z82-metrics,.z82-nodes,.z82-modes{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px!important}.z82-metric,.z82-node,.z82-mode{min-height:92px!important}.z82-legend{gap:8px 12px!important}
      }
      @container nikas-panel (max-width:359px){
        .z82-head{grid-template-columns:minmax(0,1fr)!important}.z82-statuses{grid-column:1}.z82-online{inline-size:100%;min-inline-size:0!important}
        .z82-equipment-grid{grid-template-columns:minmax(0,.92fr) minmax(0,.92fr) minmax(0,1.16fr)!important}.z82-equipment{padding-inline:5px!important}.z82-equipment h3{font-size:12px!important}.z82-boiler-art{width:52px!important;height:82px!important}.z82-boiler-visual{height:88px!important}.z82-dhw-schematic{height:160px!important;min-height:160px!important}
      }
      @media(prefers-reduced-motion:reduce){.zont-scale-status{transition:none}}
    `;
    root.append(style);

    const shell = document.createElement("div");
    shell.id = "zont-shell-v095";
    shell.className = "nikas-shell";
    shell.innerHTML = `
      <header class="nikas-shell__header">
        <button id="zont-menu" class="nikas-shell__side-action" type="button" aria-label="Открыть меню Home Assistant"><ha-icon icon="mdi:menu"></ha-icon></button>
        <button id="zont-title" class="nikas-shell__title" type="button" aria-label="Вернуться в исходную базовую панель NikaS" aria-describedby="zont-versions zont-title-status">
          <span class="zont-compact-title-row"><strong class="zont-compact-title">Отопление</strong><span class="overview-lamps"></span></span>
          <span class="zont-desktop-brand"><ha-icon icon="mdi:home-assistant" aria-hidden="true"></ha-icon>Home Assistant NikaS</span><small id="zont-versions">UI v${UI_VERSION} / —</small>
          <span id="zont-title-status" class="zont-title-status"></span>
        </button>
        <button id="zont-refresh" class="nikas-shell__side-action nikas-shell__side-action--right nikas-shell__side-action--refresh" type="button" aria-label="Обновить"><ha-icon icon="mdi:refresh" aria-hidden="true"></ha-icon></button>
        <span class="zont-refresh-status" role="status" aria-live="polite" aria-atomic="true"></span>
      </header>
      <div id="zont-work" class="zont-viewport nikas-shell__viewport" role="main" aria-label="Рабочая область панели Отопление. Масштабирование двумя пальцами">
        <div id="zont-stage" class="zont-stage nikas-shell__canvas nikas-shell__content"></div>
      </div>
      <div id="zont-tabs" class="nikas-shell__tabs" role="navigation" aria-label="Основные разделы" style="--nikas-shell-tab-count:5"></div>
      <div id="zont-scale-status" class="zont-scale-status" role="status" aria-live="polite">Масштаб 100%</div>`;
    frame.replaceWith(shell);

    const viewport = shell.querySelector("#zont-work");
    const stage = shell.querySelector("#zont-stage");
    const nav = shell.querySelector("#zont-tabs");
    const scaleStatus = shell.querySelector("#zont-scale-status");
    const header = shell.querySelector(".nikas-shell__header");
    const menuButton = shell.querySelector("#zont-menu");
    const titleButton = shell.querySelector("#zont-title");
    const applyViewLayout = () => {
      const wide = shell.clientWidth >= DESKTOP_PANEL_WIDTH;
      const mode = this._zontViewMode;
      const layout = mode === "auto" ? (wide ? "desktop" : "phone") : mode;
      const wideHeader = wide && layout === "desktop";
      const headerLayout = wideHeader ? "wide" : "compact";
      shell.classList.toggle("zont-wide", wide);
      if (shell.dataset.zontView !== mode) shell.dataset.zontView = mode;
      if (shell.dataset.zontLayout === layout && shell.dataset.zontHeader === headerLayout) return;
      shell.dataset.zontLayout = layout;
      shell.dataset.zontHeader = headerLayout;
      titleButton.setAttribute("aria-label", wideHeader
        ? "Home Assistant NikaS, вернуться к обзору"
        : "Вернуться в исходную базовую панель NikaS");
      const focused = root.activeElement;
      if (wideHeader) {
        header.insertBefore(titleButton, menuButton);
        header.insertBefore(nav, menuButton);
      } else {
        shell.insertBefore(nav, layout === "desktop" ? viewport : scaleStatus);
        header.insertBefore(menuButton, titleButton);
      }
      if (focused && root.activeElement !== focused) focused.focus({ preventScroll: true });
    };
    shell.addEventListener("click", (event) => {
      const button = event.target.closest?.("button[data-zont-view-mode]");
      const mode = button?.dataset.zontViewMode;
      if (!["auto", "phone", "desktop"].includes(mode)) return;
      this._zontViewMode = this._zontViewMode === mode && !button.hasAttribute("data-zont-view-explicit") ? "auto" : mode;
      try { localStorage.setItem(VIEW_MODE_KEY, this._zontViewMode); } catch (_error) { /* Apply for this session. */ }
      applyViewLayout();
      this._queue();
    });
    const initialView = document.createElement("div");
    initialView.className = "zont-work-view";
    initialView.dataset.view = active.id;
    initialView.innerHTML = initialHtml;
    stage.append(initialView);

    const navButtons = [];
    for (const tab of this._tabs()) {
      const button = document.createElement("button");
      button.className = "nikas-shell__tab zont-button";
      button.type = "button";
      button.dataset.tab = tab.id;
      const icon = document.createElement("ha-icon");
      icon.setAttribute("icon", tab.icon || "mdi:view-dashboard-outline");
      icon.setAttribute("aria-hidden", "true");
      const label = document.createElement("small");
      label.textContent = tab.label || tab.id;
      button.append(icon, label);
      button.onclick = () => this._selectTab(tab.id);
      nav.append(button);
      navButtons.push(button);
    }

    const config = this._config();

    menuButton.onclick = () => this.dispatchEvent(new CustomEvent(
      "hass-toggle-menu",
      { bubbles: true, composed: true },
    ));
    shell.querySelector("#zont-title").onclick = () => navigateNikasShell(
      "/home/overview",
    );
    const refresh = shell.querySelector("#zont-refresh");
    refresh.onclick = () => { void this._requestHeaderRefresh(); };

    this.__zontShellV095 = {
      shell,
      viewport,
      stage,
      refresh,
      titleButton,
      titleLamps: titleButton.querySelector(".overview-lamps"),
      titleStatus: titleButton.querySelector("#zont-title-status"),
      versionCaption: shell.querySelector("#zont-versions"),
      refreshStatus: shell.querySelector(".zont-refresh-status"),
      navButtons,
      applyViewLayout,
      views: new Map([[active.id, initialView]]),
      active: active.id,
    };
    applyViewLayout();
    this._bindWorkActionsV095(initialView);
    this._installZoomV095();
    this.__zontBoundaryCleanupV095 = createNikasShellScrollBoundaryGuard({ host: this, viewport });
    return this.__zontShellV095;
  };

  ElementClass.prototype._bindWorkActionsV095 = function bindWorkActionsV095() {};

  ElementClass.prototype._patchViewV095 = function patchViewV095(view, html) {
    const fresh = document.createElement("div");
    fresh.className = view.className;
    fresh.dataset.view = view.dataset.view;
    fresh.hidden = view.hidden;
    fresh.innerHTML = html;
    const openDetails = new Set([...view.querySelectorAll("details[data-detail][open]")].map(details => details.dataset.detail));
    morph(view, fresh);
    for (const details of view.querySelectorAll("details[data-detail]")) {
      details.open = openDetails.has(details.dataset.detail);
    }
    this._bindWorkActionsV095(view);
  };

  ElementClass.prototype._render = function renderV095() {
    let shell = this.__zontShellV095;
    if (!shell?.shell?.isConnected || !this.__zontBoundaryCleanupV095) shell = this._mountNikasShellV095();
    if (!shell) return;
    const integrationVersion = this._config().integration_version;
    const versions = `UI v${UI_VERSION} / ${integrationVersion || "—"}`;
    if (shell.versionCaption.textContent !== versions) shell.versionCaption.textContent = versions;
    if (shell.titleButton.title !== versions) shell.titleButton.title = versions;
    const darkMode = this._hass?.themes?.darkMode ?? window.matchMedia("(prefers-color-scheme: dark)").matches;
    const colorMode = darkMode ? "dark" : "light";
    if (shell.shell.dataset.nikasColorMode !== colorMode) shell.shell.dataset.nikasColorMode = colorMode;
    if (shell.refresh.dataset.nikasColorMode !== colorMode) shell.refresh.dataset.nikasColorMode = colorMode;
    const active = this._activeTab();
    if (!active) return;
    const items = this._entries();
    let view = shell.views.get(active.id);
    if (!view) {
      view = document.createElement("div");
      view.className = "zont-work-view";
      view.dataset.view = active.id;
      view.hidden = true;
      shell.stage.append(view);
      shell.views.set(active.id, view);
    }
    this._patchViewV095(view, this._content(active, items));
    const overviewLamps = view.querySelector(".overview-lamps");
    if (overviewLamps) morph(shell.titleLamps, overviewLamps);
    else if (shell.titleLamps.hasChildNodes()) shell.titleLamps.replaceChildren();
    const titleStatus = Array.from(shell.titleLamps.children, lamp => lamp.getAttribute("aria-label")).join(". ");
    if (shell.titleStatus.textContent !== titleStatus) shell.titleStatus.textContent = titleStatus;
    const changed = shell.active !== active.id;
    for (const [id, cached] of shell.views) {
      cached.hidden = id !== active.id;
      cached.classList.toggle("active", id === active.id);
    }
    shell.active = active.id;
    for (const button of shell.navButtons) {
      const selected = button.dataset.tab === (active.navId || active.id);
      button.classList.toggle("active", selected);
      button.disabled = selected;
      if (selected) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    }
    if (changed) this.__zontZoomV095?.onTabChange();
    else this.__zontZoomV095?.clamp();
  };

  ElementClass.prototype._installZoomV095 = function installZoomV095() {
    const shell = this.__zontShellV095;
    if (!shell || this.__zontZoomV095?.viewport === shell.viewport) return;
    const { viewport, stage } = shell;
    let state = { scale: 1, x: 0, y: 0 };
    try {
      const stored = JSON.parse(localStorage.getItem(ZOOM_KEY) || "null");
      if (stored) {
        state = {
          scale: clamp(finite(stored.scale, 1), SCALE_MIN, SCALE_MAX),
          x: finite(stored.x),
          y: finite(stored.y),
        };
      }
    } catch (_error) { /* stored zoom is optional */ }
    if (state.scale >= SNAP_MIN && state.scale <= SNAP_MAX) state = { scale: 1, x: 0, y: 0 };
    else if (state.scale <= 1) state = { scale: state.scale, x: 0, y: 0 };
    let gesture = null;
    let lastTwoFingerTap = 0;
    let suppressClicksUntil = 0;

    const save = () => {
      try { localStorage.setItem(ZOOM_KEY, JSON.stringify(state)); } catch (_error) { /* optional */ }
    };
    const bounds = (scale = state.scale) => {
      if (scale <= 1) return { minX: 0, minY: 0 };
      const width = Math.max(stage.offsetWidth, stage.scrollWidth, 1);
      const height = Math.max(stage.offsetHeight, stage.scrollHeight, 1);
      return {
        minX: Math.min(0, viewport.clientWidth - width * scale),
        minY: Math.min(0, viewport.clientHeight - height * scale),
      };
    };
    const normalize = (scale, x, y) => {
      const nextScale = clamp(finite(scale, 1), SCALE_MIN, SCALE_MAX);
      if (nextScale <= 1) return { scale: nextScale, x: 0, y: 0 };
      const edge = bounds(nextScale);
      return {
        scale: nextScale,
        x: clamp(finite(x), edge.minX, 0),
        y: clamp(finite(y), edge.minY, 0),
      };
    };
    const apply = (persist = false) => {
      state = normalize(state.scale, state.x, state.y);
      const zoomed = state.scale > 1.0001;
      viewport.classList.toggle("zoomed", zoomed);
      stage.style.transform = Math.abs(state.scale - 1) < .0001
        ? "none"
        : `translate3d(${state.x}px,${state.y}px,0) scale(${state.scale})`;
      if (zoomed) { viewport.scrollLeft = 0; viewport.scrollTop = 0; }
      if (persist) save();
    };
    const showScaleStatus = () => {
      const status = shell.shell.querySelector("#zont-scale-status");
      if (!status) return;
      status.classList.add("visible");
      clearTimeout(this.__zontScaleTimerV095);
      this.__zontScaleTimerV095 = setTimeout(() => status.classList.remove("visible"), 1100);
    };
    const reset = (announce = false) => {
      state = { scale: 1, x: 0, y: 0 };
      viewport.scrollLeft = 0;
      viewport.scrollTop = 0;
      apply(true);
      if (announce) showScaleStatus();
    };
    const resetPosition = () => {
      viewport.scrollLeft = 0;
      viewport.scrollTop = 0;
      state = normalize(state.scale, 0, 0);
      apply(true);
    };
    const cancelPendingHold = (target) => {
      if (!target?.dispatchEvent) return;
      const init = { bubbles: true, composed: true, cancelable: false, pointerType: "touch" };
      target.dispatchEvent(typeof PointerEvent === "function"
        ? new PointerEvent("pointercancel", init)
        : new Event("pointercancel", init));
    };

    const touchStart = (event) => {
      if (event.touches.length === 1) {
        const touch = event.touches[0];
        gesture = {
          startedAt: performance.now(), moved: false, multi: false,
          startX: touch.clientX, startY: touch.clientY,
          startState: { ...state }, target: event.composedPath?.()[0] || event.target,
        };
        return;
      }
      if (event.touches.length !== 2) return;
      const midpoint = touchMidpoint(event.touches);
      const rect = viewport.getBoundingClientRect();
      const localX = midpoint.x - rect.left - stage.offsetLeft;
      const localY = midpoint.y - rect.top - stage.offsetTop;
      const nativeScrollY = state.scale <= 1 ? viewport.scrollTop : 0;
      gesture = {
        ...(gesture || {}),
        startedAt: gesture?.startedAt || performance.now(),
        moved: false,
        multi: true,
        distance: Math.max(1, touchDistance(event.touches)),
        scale: state.scale,
        contentX: (localX - state.x) / state.scale,
        contentY: (localY + nativeScrollY - state.y) / state.scale,
        midX: midpoint.x,
        midY: midpoint.y,
        target: gesture?.target || event.target,
      };
      cancelPendingHold(gesture.target);
      suppressClicksUntil = Date.now() + CLICK_GUARD_MS;
      if (event.cancelable) event.preventDefault();
    };
    const touchMove = (event) => {
      if (!gesture) return;
      if (gesture.multi && event.touches.length === 2) {
        const midpoint = touchMidpoint(event.touches);
        const currentDistance = Math.max(1, touchDistance(event.touches));
        const travel = Math.hypot(midpoint.x - gesture.midX, midpoint.y - gesture.midY);
        if (!gesture.moved
          && Math.abs(currentDistance - gesture.distance) < PAN_THRESHOLD
          && travel < PAN_THRESHOLD) return;
        gesture.moved = true;
        const rect = viewport.getBoundingClientRect();
        const localX = midpoint.x - rect.left - stage.offsetLeft;
        const localY = midpoint.y - rect.top - stage.offsetTop;
        const scale = clamp(gesture.scale * currentDistance / gesture.distance, SCALE_MIN, SCALE_MAX);
        if (scale > 1) viewport.scrollTop = 0;
        state = normalize(
          scale,
          localX - gesture.contentX * scale,
          localY - gesture.contentY * scale,
        );
        apply();
        cancelPendingHold(gesture.target);
        suppressClicksUntil = Date.now() + CLICK_GUARD_MS;
        if (event.cancelable) event.preventDefault();
        return;
      }
      if (state.scale <= 1 || event.touches.length !== 1 || gesture.multi) return;
      const touch = event.touches[0];
      const deltaX = touch.clientX - gesture.startX;
      const deltaY = touch.clientY - gesture.startY;
      if (!gesture.moved && Math.hypot(deltaX, deltaY) < PAN_THRESHOLD) return;
      if (!gesture.moved) cancelPendingHold(gesture.target);
      gesture.moved = true;
      state = normalize(
        gesture.startState.scale,
        gesture.startState.x + deltaX,
        gesture.startState.y + deltaY,
      );
      apply();
      suppressClicksUntil = Date.now() + CLICK_GUARD_MS;
      if (event.cancelable) event.preventDefault();
    };
    const touchEnd = (event, cancelled = false) => {
      if (!gesture) return;
      if (cancelled) gesture.moved = true;
      if (event.touches.length) return;
      const completed = gesture;
      const now = performance.now();
      const twoFingerTap = !cancelled && completed.multi && !completed.moved
        && now - completed.startedAt <= TAP_DURATION;
      if (completed.moved && state.scale >= SNAP_MIN && state.scale <= SNAP_MAX) {
        reset(true);
      } else if (twoFingerTap) {
        if (now - lastTwoFingerTap <= DOUBLE_TAP_GAP) {
          lastTwoFingerTap = 0;
          reset(true);
        } else lastTwoFingerTap = now;
      } else apply(true);
      if (completed.moved || completed.multi) suppressClicksUntil = Date.now() + CLICK_GUARD_MS;
      gesture = null;
    };
    const touchCancel = (event) => touchEnd(event, true);
    const clickGuard = (event) => {
      if (Date.now() >= suppressClicksUntil) return;
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation?.();
    };

    viewport.addEventListener("touchstart", touchStart, { capture: true, passive: false });
    viewport.addEventListener("touchmove", touchMove, { capture: true, passive: false });
    viewport.addEventListener("touchend", touchEnd, { capture: true, passive: false });
    viewport.addEventListener("touchcancel", touchCancel, { capture: true, passive: false });
    viewport.addEventListener("click", clickGuard, true);
    viewport.addEventListener("contextmenu", clickGuard, true);
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(() => {
      shell.applyViewLayout();
      apply(true);
    }) : null;
    observer?.observe(viewport);
    observer?.observe(stage);

    this.__zontZoomV095 = {
      viewport,
      clamp: () => apply(),
      onTabChange: resetPosition,
      reset,
      cleanup: () => {
        viewport.removeEventListener("touchstart", touchStart, true);
        viewport.removeEventListener("touchmove", touchMove, true);
        viewport.removeEventListener("touchend", touchEnd, true);
        viewport.removeEventListener("touchcancel", touchCancel, true);
        viewport.removeEventListener("click", clickGuard, true);
        viewport.removeEventListener("contextmenu", clickGuard, true);
        observer?.disconnect();
      },
    };
    apply(true);
  };

  ElementClass.prototype.disconnectedCallback = function disconnectedV095() {
    this.__zontZoomV095?.cleanup();
    this.__zontZoomV095 = null;
    this.__zontBoundaryCleanupV095?.();
    this.__zontBoundaryCleanupV095 = null;
    clearTimeout(this.__zontScaleTimerV095);
    clearTimeout(this._headerRefreshResultTimer);
    this._headerRefreshRun = null;
    this._setHeaderRefreshPhase("idle");
    return legacyDisconnected?.call(this);
  };
  ElementClass.prototype.__zontV095 = true;
  return true;
}

if (!installV095()) customElements.whenDefined(ELEMENT_NAME).then(() => installV095());
// END custom_components/zont_local/frontend/zont-app.js
// BEGIN custom_components/zont_local/frontend/daily-overview.js
// Read-only daily views. The shared shell remains the only viewport owner.
(() => {
  const Panel = customElements.get("zont-local-panel");
  const p = Panel.prototype;
  const escape = (v) => String(v ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
  const number = (v) => v !== null && v !== undefined && String(v).trim() !== "" && Number.isFinite(Number(v)) ? Number(v) : null;
  const unavailable = (s) => !s || ["unknown", "unavailable"].includes(s.state);
  const metric = (label, item, icon, note) => ({
    label, item, icon, note,
    value: unavailable(item?.state) ? null : number(String(item.state.state).replace(",", ".")),
  });
  const tabs = [
    {id:"overview", label:"Обзор", icon:"mdi:home-outline"},
    {id:"climate", label:"Климат", icon:"mdi:thermometer"},
    {id:"zones", label:"Зоны", icon:"mdi:home-thermometer-outline"},
    {id:"statistics", label:"Статистика", icon:"mdi:chart-bar"},
    {id:"settings", label:"Настройка", icon:"mdi:cog-outline"},
  ];
  p._tabs = () => tabs;
  const load = p._load;
  p._load = function(force = false) {
    if (force) {
      this._overviewReportRequest = null;
      this._boilerReportRequest = null;
      this._overviewTemperatureHistory = null;
    }
    if (force && !this.__dailyHistoryLoading) this.__dailyHistory = null;
    return load.call(this, force);
  };
  p._pressMode = async () => {}; // No command path in the read-only product.
  p._bindWorkActionsV095 = function(view) {
    if (view.dataset?.view !== "overview" || view.__overviewBound) return;
    view.__overviewBound = true;
    view.addEventListener("click", event => {
      const outlet = event.target.closest?.("button[data-overview-outlet]");
      if (outlet) {
        outlet.dispatchEvent(new CustomEvent("hass-more-info", {
          detail: {entityId: outlet.dataset.overviewOutlet}, bubbles: true, composed: true,
        }));
        return;
      }
      if (event.target.closest?.("button[data-overview-history]")) {
        this.__htMetric = "floor1";
        this.__htPeriod = 1;
        this._selectTab("history");
      }
    });
  };
  p._dailyZones = function() {
    const config = this._config();
    const states = this._hass?.states;
    return (config.zone_entities || []).map((id) => {
      const state = states?.[id];
      const a = state?.attributes || {};
      const missing = unavailable(state);
      const roomSource = config.zone_room_sources?.[id];
      const sourceStatus = states?.[roomSource?.selector]?.state;
      const sourceWarning = Boolean(roomSource && sourceStatus !== "remote_temperature");
      const sourceNote = !roomSource ? "" : {
        remote_temperature: "Внешний датчик",
        remote_source_offline: "Внешний датчик: термоголовка не получает данные",
        local_temperature: "Внешний датчик: термоголовка использует встроенный датчик",
      }[sourceStatus] || "Режим датчика термоголовки неизвестен";
      const current = roomSource ? number(states?.[roomSource.temperature]?.state)
        : missing ? null : number(a.current_temperature);
      const target = missing ? null : number(a.temperature);
      const action = missing ? null : a.hvac_action;
      return {id, name:config.zone_labels?.[id] || a.friendly_name || id, current, target, missing, sourceNote, sourceWarning,
        roomTemperatureEntity: roomSource?.temperature, usesInternalSensor: sourceStatus === "local_temperature",
        active: action === "heating", uncertain:missing || current === null || target === null || !["heating", "idle", "off"].includes(action),
        delta:current !== null && target !== null ? current - target : null,
        action:action === "heating" ? "Нагрев" : ["idle", "off"].includes(action) ? "Не нагревается" : "Активность неизвестна"};
    }).sort((a,b) => Number(b.missing) - Number(a.missing) || Number(b.active) - Number(a.active) || a.name.localeCompare(b.name, "ru"));
  };
  const row = (name, value, note = "") => `<div class="daily-row"><strong>${escape(name)}</strong><div>${escape(value)}<small>${escape(note)}</small></div></div>`;
  const section = (title, body) => `<section class="daily-section"><h2>${escape(title)}</h2>${body}</section>`;
  const style = `<style>
    .daily{color:var(--primary-text-color);padding:14px;max-width:900px;margin:auto}
    .daily h1{font-size:24px;margin:0 0 8px}.daily h2{font-size:17px;margin:0 0 10px}
    .daily-section{margin:0 0 16px}.daily-chart{display:block;width:100%;max-width:600px;background:var(--card-background-color)}.daily-chart text{fill:var(--secondary-text-color);font-size:12px}.daily-row{display:flex;justify-content:space-between;align-items:center;gap:14px;padding:14px;background:var(--card-background-color);border-bottom:1px solid var(--divider-color);min-height:54px}
    .daily-row strong{font-size:15px;font-weight:500;overflow-wrap:anywhere}.daily-row div{text-align:right;font-size:16px;font-variant-numeric:tabular-nums}
    .daily small{display:block;font-size:12px;color:var(--secondary-text-color);margin-top:4px}.daily details{margin:12px 0}.daily summary{padding:14px;min-height:44px}.daily-note{padding:14px;background:var(--secondary-background-color);margin-bottom:14px;border-radius:12px}
    .zont-work-view[data-view="overview"]{inline-size:100%;container:zont-overview / inline-size}
    .daily.daily-overview{max-width:none;padding:0}
    .overview{
      --overview-card:var(--card-background-color,#fff);
      --overview-edge:var(--divider-color,#d7d4d0);
      --overview-muted:var(--secondary-text-color,#555);
      --overview-chart-accent:#3278bf;
      display:grid;gap:14px;padding:18px;margin:auto;
      background:color-mix(in srgb,#8a7969 6%,var(--primary-background-color,#f6f5f3));
      border-radius:14px;
    }
    .overview > *{min-width:0}
    .overview-hero{display:flex;align-items:start;justify-content:space-between;gap:12px}
    .overview-hero > div:first-child{flex:1;min-width:0}
    .overview-hero h1{font-size:clamp(23px,3.8cqi,34px);margin:0;line-height:1.2;font-weight:700}
    .overview-hero small{font-size:13px;line-height:1.4}
    .overview-desktop-title,.overview-desktop-subtitle{display:none}
    .nikas-shell[data-zont-header="wide"] .overview-compact-title,
    .nikas-shell[data-zont-header="wide"] .overview-compact-subtitle{display:none}
    .nikas-shell[data-zont-header="wide"] .overview-desktop-title{display:inline}
    .nikas-shell[data-zont-header="wide"] .overview-hero h1{
      font-size:clamp(32px,3.8cqi,48px);font-weight:750;line-height:1.06;
    }
    .nikas-shell[data-zont-header="wide"] .overview-desktop-subtitle{
      display:block;margin:4px 0 0;color:var(--overview-muted);font-size:clamp(15px,1.65cqi,21px);line-height:1.3;
    }
    .overview-actions{display:flex;align-items:center;gap:8px}
    .overview-boiler-thumb{display:none}
    .nikas-shell[data-zont-header="compact"] .overview-hero{
      display:grid;grid-template-columns:minmax(0,1fr) var(--zont-thumb-size) 94px;align-items:center;
      --zont-thumb-size:94px;gap:8px;padding:8px;border:1px solid var(--overview-edge);border-radius:14px;
      background:var(--overview-card);
    }
    .nikas-shell[data-zont-header="compact"] .overview-hero .overview-lamps{display:none}
    .nikas-shell[data-zont-header="compact"] .overview-hero h1{overflow-wrap:anywhere}
    .nikas-shell[data-zont-header="compact"] .overview-boiler-thumb{
      display:block;aspect-ratio:1;border:1px solid var(--zont-warm-edge,var(--overview-edge));border-radius:12px;
      background-color:var(--zont-warm-surface,var(--secondary-background-color,#eee));
      background-size:auto 86%;background-repeat:no-repeat;background-position:center;
    }
    .nikas-shell[data-zont-header="compact"] .overview-actions{flex-direction:column;align-items:stretch;gap:6px}
    .nikas-shell[data-zont-header="compact"] .overview-actions .overview-journal{padding-inline:0}
    @container zont-overview (max-width:355px){
      .nikas-shell[data-zont-header="compact"] .overview-hero{--zont-thumb-size:58px;gap:6px}
      .nikas-shell[data-zont-header="compact"] .overview-hero h1{font-size:clamp(15px,5.25cqi,20px)}
    }
    .overview-view-choice{display:flex;align-items:center;gap:6px;color:var(--overview-muted);font-size:13px}
    .overview-journal{white-space:nowrap}
    .overview-journal-wide,.zont-wide[data-zont-layout="desktop"] .overview-journal-narrow{display:none}
    .zont-wide[data-zont-layout="desktop"] .overview-journal-wide{display:inline}
    .overview-kpis{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
    .overview-side-rows{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
    .overview-side-row{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;column-gap:5px;min-height:44px}
    .overview-side-row .overview-value{margin:0;gap:3px;font-size:17px}
    .overview-side-row .overview-value span{font-size:12px}
    .overview-side-row .overview-value.is-missing{font-size:12px;color:var(--overview-muted)}
    .overview-board,.overview-operation{display:grid;gap:9px}
    .overview-panel{min-width:0;margin:0;padding:11px;background:var(--overview-card);border:1px solid var(--overview-edge);border-radius:12px}
    .overview-panel h2{margin:0 0 6px;font-size:17px;font-weight:650}
    .overview-chart-panel .overview-chart-source{margin:0 0 6px}
    .overview-plot{display:grid;grid-template-columns:max-content minmax(0,1fr);column-gap:7px;row-gap:4px;color:var(--overview-muted);font-size:11px}
    .overview-plot-values,.overview-plot-times{display:flex;justify-content:space-between}
    .overview-plot-values{flex-direction:column;text-align:end;line-height:1}
    .overview-plot-times{grid-column:2}
    .overview-temperature-chart{display:block;width:100%;height:145px}
    .overview-chart-panel .overview-chart-message{min-height:88px;margin:0;display:grid;place-items:center;text-align:center;color:var(--overview-muted)}
    .overview :is(.overview-contours-panel,.overview-heating-panel) .overview-nodes{border:0;border-radius:0}
    .overview :is(.overview-contours-panel,.overview-heating-panel) .overview-node{padding:5px 1px;min-height:44px}
    .overview-contours-panel .overview-node-status{
      border-radius:7px;background:color-mix(in srgb,currentColor 8%,var(--overview-card));padding:4px 7px;
    }
    .overview-equipment-item strong{display:flex;align-items:center;gap:5px;font-size:13px;font-weight:550}
    .overview-equipment-item ha-icon{--mdc-icon-size:18px;color:var(--overview-muted)}
    .overview-equipment-item.is-flame ha-icon{color:var(--warning-color,#ec7b2f)}
    .overview-equipment-status{font-size:12px;color:var(--overview-muted);overflow-wrap:anywhere}
    .overview-outlet-controls{display:flex;flex-wrap:wrap;align-items:center;column-gap:4px;min-width:0}
    .daily .overview-outlet-details{margin:0}
    .daily .overview-outlet-details > summary{
      display:grid;place-items:center;inline-size:44px;min-height:44px;padding:0;
      list-style:none;cursor:pointer;color:var(--overview-muted);
    }
    .overview-outlet-details > summary::-webkit-details-marker{display:none}
    .overview-outlet-details ha-icon{--mdc-icon-size:16px}
    .overview-outlet-details small{margin:0 0 6px;line-height:1.35}
    .overview .overview-node-link{min-height:44px;padding:0;border:0;border-radius:3px;background:transparent;color:inherit;font:inherit;text-align:start;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
    .nikas-shell[data-zont-header="wide"] .overview{gap:9px;padding:12px}
    .nikas-shell[data-zont-header="wide"] .overview-hero h1{font-size:clamp(30px,3.2cqi,42px)}
    .nikas-shell[data-zont-header="wide"] .overview-kpis{grid-template-columns:repeat(4,minmax(0,1fr))}
    .nikas-shell[data-zont-header="wide"] .overview-board{
      grid-template-columns:clamp(150px,15cqi,190px) minmax(0,1fr) clamp(150px,15cqi,190px);
      align-items:start;
    }
    .nikas-shell[data-zont-header="wide"] .overview-side-rows{grid-template-columns:minmax(0,1fr);gap:0}
    .nikas-shell[data-zont-header="wide"] .overview-side-row + .overview-side-row{border-top:1px solid var(--overview-edge)}
    .nikas-shell[data-zont-header="wide"] .overview-heating-panel .overview-node{padding-block:0}
    .nikas-shell[data-zont-header="wide"] .overview-operation{grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);align-items:start}
    .nikas-shell[data-zont-header="wide"] .overview-panel{padding:9px 11px}
    .nikas-shell[data-zont-header="wide"] .overview-temperature-chart{height:170px}
    .nikas-shell[data-zont-header="wide"] .overview :is(.overview-floor,.overview-metric){padding:8px 10px}
    .nikas-shell[data-zont-header="wide"] .overview-kpis .overview-value{font-size:21px;margin:4px 0 2px}
    .nikas-shell[data-zont-header="wide"] .overview-value span{font-size:13px}
    @container zont-overview (max-width:520px){
      .overview{padding:10px;gap:10px}
      .overview-kpis,.overview-side-rows{gap:6px}
    }
    .overview-heading,.overview-lamps,.overview-status{display:flex;align-items:center;gap:7px}
    .overview-heading{flex-wrap:wrap}.overview-lamp{position:relative;display:inline-flex;color:var(--secondary-text-color)}
    .overview-lamp ha-icon{--mdc-icon-size:20px}
    .overview-lamp-question{position:absolute;inset-inline-end:-2px;bottom:-1px;width:11px;height:11px;display:grid;place-items:center;border-radius:50%;background:var(--card-background-color);font-size:10px;font-weight:700;line-height:1}
    .overview-lamp.online,.overview-lamp.current{color:var(--success-color,#43a047)}
    .overview-lamp.offline,.overview-lamp.stale{color:var(--warning-color,#ff9800)}
    .daily .overview-diagnostics{margin:0}
    .overview-diagnostics > summary{display:flex;align-items:center;justify-content:space-between;gap:8px;list-style:none;padding:0;font-size:14px;font-weight:650;cursor:pointer}
    .overview-diagnostics > summary::-webkit-details-marker{display:none}
    .overview-diagnostics > summary ha-icon{color:var(--overview-muted);--mdc-icon-size:20px}
    .overview-diagnostics[open] > summary ha-icon{transform:rotate(180deg)}
    .overview-diagnostics small{overflow-wrap:anywhere}.overview-status{font-size:13px;margin-bottom:6px}
    .daily button.overview-floor{display:block;text-align:start;width:100%;min-height:44px;border:1px solid var(--divider-color);border-radius:16px;background:var(--overview-card);color:var(--primary-text-color);font:inherit;padding:14px;cursor:pointer}.overview-floor small{overflow-wrap:anywhere}
    .overview-metric{min-width:0;padding:14px;border-radius:16px;border:1px solid var(--divider-color);background:var(--card-background-color)}.overview-label{display:flex;align-items:center;gap:7px;color:var(--secondary-text-color);font-size:13px}.overview-label ha-icon{--mdc-icon-size:18px;color:var(--primary-color)}.overview-value{display:flex;align-items:baseline;flex-wrap:wrap;gap:5px;font-size:27px;font-weight:600;margin:8px 0 5px;font-variant-numeric:tabular-nums}.overview-value span{font-size:17px;font-weight:400;white-space:nowrap}.overview-metric small{font-size:12px;line-height:1.3;overflow-wrap:anywhere}.overview-nodes{overflow:hidden;border:1px solid var(--divider-color);border-radius:16px;background:var(--card-background-color)}.overview-node{display:grid;grid-template-columns:26px minmax(0,1fr) auto;align-items:center;gap:10px;padding:13px;border-bottom:1px solid var(--divider-color);min-height:54px}.overview-node:last-child{border:0}.overview-node > ha-icon{--mdc-icon-size:22px;color:var(--node-color,var(--primary-color))}.overview-node strong{font-size:14px;font-weight:500}.overview-node > span{font-size:12px;color:var(--node-color,var(--secondary-text-color))}.overview-empty{padding:14px;color:var(--secondary-text-color);font-size:13px}
    .overview-node.is-on{--node-color:color-mix(in srgb,#ec7b2f 60%,var(--primary-text-color))}
    .overview-node.is-off{--node-color:color-mix(in srgb,var(--primary-color,#03a9cf) 60%,var(--primary-text-color))}
    .overview-node.is-unavailable{--node-color:var(--secondary-text-color)}
    .overview-node.has-reading{grid-template-columns:var(--overview-node-icon-width,26px) minmax(0,1fr) minmax(62px,17%) minmax(74px,21%);gap:4px 8px}
    .overview-node-status{text-align:end}
    .overview-node-pump{display:grid;place-items:center;justify-self:center;width:25px;height:25px;border:1px solid currentColor;border-radius:50%}
    .overview-node-pump ha-icon{display:block;--mdc-icon-size:19px;transform-origin:center}
    @keyframes overview-pump-spin{to{transform:rotate(1turn)}}
    @media (prefers-reduced-motion:no-preference){.overview-node.is-on .overview-node-pump ha-icon{animation:overview-pump-spin 1.4s linear infinite}}
    .overview-node > .overview-node-power{color:var(--primary-text-color);text-align:center;font-variant-numeric:tabular-nums}
    .overview-node > .overview-node-power.is-missing{color:var(--secondary-text-color)}
    @container nikas-panel (max-width:400px){.daily{padding:10px}.daily-row{padding:12px;gap:8px}.daily-row strong{font-size:14px}.overview :is(.overview-metric,button.overview-floor){padding:9px}.overview-label{gap:4px}.overview-label ha-icon{--mdc-icon-size:16px}.overview-value{font-size:25px}}
    @container nikas-panel (max-width:400px){.overview-node.has-reading{--overview-node-icon-width:22px;column-gap:6px;padding-inline:9px}}
  </style>`;
  p._dailyZoneRow = function(z) {
    const value = z.current === null ? "Нет данных" : `${z.current.toLocaleString("ru")} °C`;
    const goal = z.target === null ? "цель неизвестна" : `цель ${z.target.toLocaleString("ru")} °C`;
    const delta = z.delta === null ? "" : ` · Δ ${z.delta > 0 ? "+" : ""}${z.delta.toLocaleString("ru")} °C`;
    return row(z.name, value, z.missing ? "Источник недоступен" : `${goal}${delta} · ${z.action}`);
  };
  const controllerConnectivity = (items) => {
    const signals = items.filter(i => i.entry.entity_id.startsWith("binary_sensor.") && i.state?.attributes?.device_class === "connectivity");
    return signals.length === 1 ? signals[0] : null;
  };
  p._dailyOverviewModel = function(items) {
    // Match the measured quantity using entity metadata, never controller/device names.
    const text = i => [i.entry.name,i.entry.original_name,i.state?.attributes?.friendly_name].filter(Boolean).join(" ").toLocaleLowerCase();
    const isTemp = i => i.entry.entity_id.startsWith("sensor.") && (i.state?.attributes?.device_class === "temperature" || ["°C","°F","K"].includes(i.state?.attributes?.unit_of_measurement));
    const unique = pool => pool.length === 1 ? pool[0] : null;
    const temperatures = items.filter(isTemp);
    const measured = temperatures.filter(i=>!/целев|уставк|target/.test(text(i)));
    const living = unique(measured.filter(i=>/гостиная/.test(text(i))));
    const namedChild = measured.filter(i=>/детск[а-яё]*[ _-]+ильи/.test(text(i)));
    const child = unique(namedChild.length ? namedChild : measured.filter(i=>/детск[а-яё]*[ _-]+2(?:[^\d]|$)/.test(text(i))));
    const outdoor = unique(temperatures.filter(i=>/уличн.*датчик|outdoor.*sensor/.test(text(i)))) || unique(temperatures.filter(i=>/улиц|outdoor/.test(text(i)) && !/интернет|internet|целев|target/.test(text(i))));
    const dhw = unique(temperatures.filter(i=>/гвс|dhw|горяч/.test(text(i)) && !/целев|уставк|target|циркуляц|обрат|return|расч[её]т/.test(text(i))));
    const pressure = unique(items.filter(i=>(i.state?.attributes?.device_class === "pressure" || ["bar","бар","kPa"].includes(i.state?.attributes?.unit_of_measurement)) && /теплонос|систем|system/.test(text(i)) && !/хвс|питьев|полив/.test(text(i))));
    const floors = [
      {...metric("1 этаж",living,"mdi:home-thermometer-outline","Гостиная · ZONT"),room:"living"},
      {...metric("2 этаж",child,"mdi:home-thermometer-outline","Детская Ильи · ZONT"),room:"ilya"},
    ];
    const nodes = [];
    const controllerOffline = controllerConnectivity(items)?.state?.state === "off";
    const operatingSignals = items.filter(item => {
      const entry = item.entry;
      const deviceClass = item.state?.attributes?.device_class || entry.device_class || entry.original_device_class;
      return entry.entity_id.startsWith("binary_sensor.") &&
        (!deviceClass || ["running", "power", "heat"].includes(deviceClass)) &&
        !/разреш|enable|ошиб|авари|неисправ|перегрев|блокир|error|fault|alarm|problem|overheat|lockout/.test(`${text(item)} ${entry.entity_id}`);
    });
    for (const [name,pattern,icon] of [["Радиаторы",/радиатор|radiator/,"mdi:radiator"],["Тёплый пол",/т[её]пл.*пол|floor/,"mdi:heating-coil"],["Циркуляция",/циркуляц|circulation/,"mdi:pump"]]) {
      const signal = unique(operatingSignals.filter(item => pattern.test(text(item))));
      if (!signal) continue;
      const state = controllerOffline ? "unavailable" : signal.state?.state;
      if (["on","active","running","heating"].includes(state)) {
        nodes.push({name,icon,pump:true,tone:"is-on",label:"Включено"});
      } else if (state === "off") {
        nodes.push({name,icon,pump:true,tone:"is-off",label:"Выключено"});
      } else {
        nodes.push({name,icon,pump:true,tone:"is-unavailable",label:"Недоступно"});
      }
    }
    return {
      floors,
      outdoor: metric("На улице",outdoor,"mdi:weather-snowy","Уличный датчик"),
      dhw: metric("ГВС",dhw,"mdi:water-thermometer-outline","Температура воды"),
      pressure: metric("Давление",pressure,"mdi:gauge","Теплоноситель"),
      nodes,
    };
  };
  const freshnessLimit = 15 * 60 * 1000;
  const reportPollInterval = 60 * 1000;
  p._refreshOverviewReports = function(items, requestField) {
    const hass = this._hass;
    if (!hass?.callApi) return;
    const ids = [...new Set(items.filter(item => !Number.isFinite(Date.parse(item.state?.last_reported)))
      .map(item => item.entry.entity_id))];
    if(!ids.length)return;
    const key=ids.join(',');
    const last=this[requestField];
    if(last?.key===key && (last.pending || Date.now()-last.started<reportPollInterval))return;
    const request={key,started:Date.now(),pending:true,reports:last?.key===key ? last.reports : new Map()};
    this[requestField]=request;
    Promise.allSettled(ids.map(id=>Promise.resolve().then(()=>hass.callApi('GET','states/'+encodeURIComponent(id)))))
      .then(results=>{
        if(this[requestField]!==request)return;
        request.pending=false;
        request.reports=new Map(results.flatMap((result,index)=>
          result.status==='fulfilled' && Number.isFinite(Date.parse(result.value?.last_reported))
            ? [[ids[index],result.value]] : []));
        const active = this.__zontShellV095?.active;
        if (active === 'overview' || (active === 'statistics' && requestField === '_boilerReportRequest')) this._queue();
      });
  };
  const boilerRoles = {
    main: /основн|(?:^|[^a-z])(?:main|primary)(?![a-z])/i,
    reserve: /резерв|(?:^|[^a-z])(?:reserve|backup)(?![a-z])/i,
  };
  const boilerNonSignals = /разреш|запрос|потребност|команд|ошиб|авари|блокир|enable|demand|request|relay|error|fault|alarm|lockout/i;
  const boilerFlameName = /горелк|плам|(?:^|[^a-z])(?:burner|flame)(?![a-z])/i;
  const boilerCircuitName = /состояние|(?:^|[^a-z])(?:status|state)(?![a-z])/i;
  const sameController = (a, b) => a.platform === b.platform &&
    a.config_entry_id === b.config_entry_id && a.device_id === b.device_id;
  const binaryValue = state => !state?.attributes?.restored && ['on','off'].includes(state?.state) ? state.state : null;
  const modulationValue = state => {
    if (state?.attributes?.restored || state?.attributes?.unit_of_measurement !== '%') return null;
    const value = number(String(state.state).replace(',', '.'));
    return value !== null && value >= 0 && value <= 100 ? value : null;
  };
  const workFreshnessLimit = 120_000;
  p._boilerIndicators = function(items) {
    const states = this._hass?.states;
    const operatingSources = this._config?.().boiler_operating_sources || {};
    const byId = new Map(items.map(item => [item.entry.entity_id, item.state]));
    const registry = this._registry ?? items.map(item => item.entry);
    const entries = registry.filter(entry =>
      ['zont','zont_ha'].includes(entry.platform) && !entry.disabled_by && entry.config_entry_id &&
      entry.device_id && entry.unique_id && (entry.entity_id.startsWith('binary_sensor.') ||
        entry.entity_id === operatingSources.main));
    const candidates = entries.map(entry => ({entry, state: states?.[entry.entity_id] ?? byId.get(entry.entity_id)}));
    const deviceClass = ({entry,state}) => entry.original_device_class || state?.attributes?.device_class;
    const readings = [];
    const now = Date.now();
    const select = (pool, suffix, name) => pool.filter(({entry}) => suffix.test(entry.unique_id) && name.test(entry.original_name));
    const read = (sources, valueOf = binaryValue, maxAge = freshnessLimit) => {
      if (sources.length !== 1) return {state:null, reason:sources.length ? 'Несколько источников' : 'Источник не найден'};
      const item = sources[0], entityId = item.entry.entity_id;
      const source = {entityId, state:null};
      // The local relay entity already verifies controller connectivity and freshness.
      let reconnected = 0;
      if (item.entry.platform !== 'zont_local') {
        const online = candidates.filter(candidate => sameController(candidate.entry, item.entry) &&
          /_online$/i.test(candidate.entry.unique_id) && [undefined,null,'connectivity'].includes(deviceClass(candidate)));
        if (online.length !== 1) return {...source, reason:'Источник связи не определён'};
        const link = binaryValue(online[0].state);
        if (link !== 'on') return {...source, reason:link === 'off' ? 'Нет связи с ZONT' : 'Нет данных о связи с ZONT'};
        reconnected = Date.parse(online[0].state.last_changed || online[0].state.last_updated);
      }
      const value = valueOf(item.state);
      if (value === null) return {...source, reason:'Нет данных'};
      readings.push(item);
      const cached = this._boilerReportRequest?.reports.get(entityId);
      // The state stream omits unchanged reports. A GET receipt can extend
      // freshness only for the same value, and never before the latest update.
      const updated = Date.parse(item.state.last_updated || item.state.last_changed);
      const liveReport = Date.parse(item.state.last_reported);
      const cachedReport = cached?.state === item.state.state ? Date.parse(cached.last_reported) : NaN;
      const reported = Number.isFinite(liveReport) ? liveReport
        : cachedReport >= updated ? cachedReport : Date.parse(item.state.last_changed);
      if (!Number.isFinite(reported) || !Number.isFinite(reconnected) || reported < reconnected || reported > now) {
        return {...source, reason:'Нет актуального сообщения от источника'};
      }
      if (now - reported > maxAge) return {...source, reason:'Данные устарели'};
      return {...source, state:value};
    };
    const result = Object.fromEntries(Object.entries(boilerRoles).map(([role, pattern]) => {
      const other = boilerRoles[role === 'main' ? 'reserve' : 'main'];
      // The registry identity is stable across display-name changes. Circuit
      // activity, modulation and requests never qualify as direct flame data.
      const pool = candidates.filter(item => {
        const name = item.entry.original_name || '';
        return item.entry.entity_id.startsWith('binary_sensor.') &&
          pattern.test(name) && !other.test(name) && !boilerNonSignals.test(name) &&
          [undefined,null,'heat','running'].includes(deviceClass(item));
      });
      const flameSources = select(pool, /_(burner|flame)$/i, boilerFlameName);
      const circuitSources = select(pool, /_boiler$/i, boilerCircuitName);
      const differentControllers = flameSources.length === 1 && circuitSources.length === 1 &&
        !sameController(flameSources[0].entry, circuitSources[0].entry);
      const flame = differentControllers
        ? {entityId:flameSources[0].entry.entity_id, state:null, reason:'Источники относятся к разным контроллерам'}
        : read(flameSources);
      const circuit = read(circuitSources);
      const indicator = flame.state === 'on' ? {label:'Пламя есть', icon:'mdi:fire'}
        : flame.state === 'off' ? {label:'Пламени нет', icon:'mdi:fire-off'}
        : circuit.state === 'on' ? {label:'Контур активен', icon:'mdi:heating-coil'}
        : circuit.state === 'off' ? {label:'Контур неактивен', icon:'mdi:heating-coil'}
        : {label:'Нет данных', icon:'mdi:help-circle-outline'};
      const workEntity = operatingSources[role];
      let work = null;
      if (workEntity && role === 'main') {
        const sources = candidates.filter(item => item.entry.entity_id === workEntity && workEntity.startsWith('sensor.'));
        const source = read(sources, modulationValue, workFreshnessLimit);
        const modulation = source.state;
        work = {...source, name:'Модуляция eBUS', active:modulation > 0,
          reading:modulation === null ? null : `${modulation.toLocaleString('ru')} %`,
          label:modulation === null ? 'Нет данных о модуляции' : modulation > 0 ? 'Горелка работает' : 'Горелка выключена'};
      } else if (workEntity) {
        const sources = registry.filter(entry => entry.platform === 'zont_local' && !entry.disabled_by &&
          entry.unique_id === workEntity && entry.entity_id.startsWith('binary_sensor.'))
          .map(entry => ({entry, state:states?.[entry.entity_id] ?? byId.get(entry.entity_id)}));
        const source = read(sources, binaryValue, workFreshnessLimit);
        const label = {on:'Реле замкнуто',off:'Реле разомкнуто'}[source.state];
        work = {...source, name:'Реле № 8 ZONT', active:source.state === 'on', reading:label,
          label:label || 'Нет данных о реле'};
      }
      return [role, {...indicator, flame, circuit, work}];
    }));
    this._refreshOverviewReports(readings, '_boilerReportRequest');
    return result;
  };
  const lamp = (icon, tone, label, kind) => '<span class="overview-lamp '+tone+'"'+
    (kind ? ' role="img" aria-label="'+escape(kind+' · '+label)+'" title="'+escape(label)+'"' : ' aria-hidden="true"')+
    '><ha-icon icon="'+icon+'" aria-hidden="true"></ha-icon>'+
    (icon === "mdi:clock-outline" ? '<span class="overview-lamp-question" aria-hidden="true">?</span>' : '')+'</span>';
  p._overviewStatus = function(items, readings, boilers = {}) {
    const online = controllerConnectivity(items);
    const state = online?.state?.state;
    const connection = state==="on" ? ["mdi:cloud","online","ZONT на связи"]
      : state==="off" ? ["mdi:cloud-off-outline","offline","Нет связи с ZONT"]
      : ["mdi:cloud-question-outline","unknown","Нет данных о связи"];
    const transport = state==="on" ? this._connectionStatusV096(items,online) : null;
    if (readings.every(m => m.value !== null)) this._refreshOverviewReports(readings.map(m => m.item), '_overviewReportRequest');
    // The compressed frontend stream may only include last_updated, which
    // does not advance when an unchanged measurement is reported again.
    const reports = readings.map(m=>m.value===null ? NaN : Date.parse(m.item.state.last_reported ||
      this._overviewReportRequest?.reports.get(m.item.entry.entity_id)?.last_reported));
    const age = reports.every(Number.isFinite) ? Date.now()-Math.min(...reports) : NaN;
    const freshness = !Number.isFinite(age) || age<0
      ? ["mdi:clock-outline","unknown","Нет данных о свежести"]
      : age>freshnessLimit ? ["mdi:clock-alert-outline","stale","Данные в HA устарели"]
      : ["mdi:check-circle-outline","current","Данные в HA актуальны"];
    const detail = status => '<div class="overview-status">'+lamp(...status)+escape(status[2])+'</div>';
    const suffix = Number.isFinite(age) && age>=0 ? ' · до '+Math.floor(age/60000)+' мин назад' : '';
    const boilerDetails = Object.values(boilers).map(({flame,circuit,work}, index) => {
      const signal = (name, source, value) => `<small>Котёл ${index + 1} · ${name} · ${escape(value || source.reason)}${source.entityId ? ' · ' + escape(source.entityId) : ''}</small>`;
      return (work ? signal(work.name,work,work.reading) : signal('Пламя',flame,{on:'Есть',off:'Нет'}[flame.state])) +
        signal('Контур ZONT',circuit,{on:'Активен',off:'Неактивен'}[circuit.state]);
    }).join('');
    return {
      lamps: lamp(...connection,"Связь")+lamp(...freshness,"Свежесть"),
      diagnostics: '<details class="overview-panel overview-diagnostics" data-detail="zont-diagnostics"><summary>Диагностика ZONT<ha-icon icon="mdi:chevron-down" aria-hidden="true"></ha-icon></summary>'+
        detail(connection)+detail(freshness)+'<small>Канал к контроллеру · '+escape(transport && !transport.unknown ? transport.text : "Не подтверждён")+
        '</small><small>Отметка получения показаний в Home Assistant'+suffix+'</small>'+
        readings.map(m=>'<small>'+escape(m.label)+' · '+escape(m.item?.entry.entity_id || "Источник не определён")+'</small>').join('')+boilerDetails+'</details>',
    };
  };
  const pumpLabels = {
    "is-on": "Насос · Включён по данным ZONT",
    "is-off": "Насос · Выключен по данным ZONT",
    "is-unavailable": "Насос · Нет данных",
  };
  const outletPowerWatts = (registry, states, entityId) => {
    const deviceId = registry.find(entry => entry.entity_id === entityId && !entry.disabled_by)?.device_id;
    if (!deviceId) return null;
    const candidates = registry.filter(entry => entry.device_id === deviceId && !entry.disabled_by &&
      entry.entity_id.startsWith("sensor.") &&
      (states[entry.entity_id]?.attributes?.device_class || entry.device_class || entry.original_device_class) === "power");
    if (candidates.length !== 1) return null;
    const reading = states[candidates[0].entity_id];
    const value = number(reading?.state);
    if (value === null) return null;
    const unit = reading.attributes?.unit_of_measurement;
    if (unit === "W") return value;
    return unit === "kW" ? number(value * 1000) : null;
  };
  p._zontViewButtons = function(explicit = false) {
    const choices = [["phone","Телефон","mdi:cellphone"],["desktop","ПК","mdi:monitor"]];
    if (explicit) choices.unshift(["auto","Авто","mdi:monitor-cellphone"]);
    return choices.map(([mode,label,icon]) =>
      `<button type="button" class="zont-button${explicit ? "" : " zont-button--icon"}" data-zont-view-mode="${mode}"${explicit ? ' data-zont-view-explicit' : ''} aria-label="${label}" aria-pressed="${mode === (this._zontViewMode || "auto")}" title="${label}"><ha-icon icon="${icon}" aria-hidden="true"></ha-icon>${explicit ? label : ""}</button>`).join("");
  };
  p._dailyOverview = function(items, zones) {
    const {floors,outdoor,dhw,pressure,nodes} = this._dailyOverviewModel(items);
    const equipment = this._htEquipmentModel?.(items);
    const supply = metric("Подача",equipment?.supply,"mdi:radiator","Основной котёл");
    const readings = [...floors,outdoor,dhw,pressure,...(supply.item ? [supply] : [])];
    const missing = readings.filter(m=>m.value===null).length;
    const unavailableZones = zones.filter(z=>z.missing).length;
    const zonesToCheck = zones.filter(z=>!z.missing && (z.uncertain || z.sourceWarning)).length;
    const errors = items.filter(i=>this._role(i)==="error" && this._isActiveErrorV089(i)).length;
    const hasIssue = missing || unavailableZones || errors || zonesToCheck;
    const title = errors ? "Требует внимания" : hasIssue ? "Есть замечания" : "Показания получены";
    const notes = [errors ? `Ошибок оборудования: ${errors}` : "",unavailableZones ? `Зон без связи: ${unavailableZones}` : "",missing ? `Нет показаний: ${missing}` : "",zonesToCheck ? `Зон для проверки: ${zonesToCheck}` : ""].filter(Boolean);
    const boilers = this._boilerIndicators(items);
    const status = this._overviewStatus(items,readings,boilers);
    const metricLabel = m => `<span class="overview-label"><ha-icon icon="${m.icon}" aria-hidden="true"></ha-icon>${escape(m.label)}</span>`;
    const metricValue = m => {
      const value = m.value===null ? "Нет данных" : escape(m.value.toLocaleString("ru",{maximumFractionDigits:2}))+
        '<span>'+escape(m.item.state.attributes?.unit_of_measurement || '')+'</span>';
      return '<span class="overview-value'+(m.value===null ? ' is-missing' : '')+'">'+value+'</span>';
    };
    const metricBody = m => metricLabel(m)+metricValue(m)+'<small>'+escape(m.note)+'</small>';
    const renderMetric = m => m.room
      ? '<button type="button" data-climate-room="'+m.room+'" class="overview-floor">'+metricBody(m)+'</button>'
      : '<div class="overview-metric">'+metricBody(m)+'</div>';
    const defaultContour = (name, icon) => ({name,icon,tone:"is-unavailable",label:"Нет данных"});
    const contours = [
      nodes.find(node => node.name === "Радиаторы") || defaultContour("Радиаторы","mdi:radiator"),
      nodes.find(node => node.name === "Тёплый пол") || defaultContour("Тёплый пол","mdi:heating-coil"),
      ...nodes.filter(node => !["Радиаторы","Тёплый пол"].includes(node.name)),
    ];
    const nodeRows = contours.map(n => {
      const pumpLabel = pumpLabels[n.tone];
      const pump = n.pump ? `<span class="overview-node-pump" role="img" aria-label="${pumpLabel}" title="${pumpLabel}"><ha-icon icon="mdi:fan" aria-hidden="true"></ha-icon></span>` : "";
      return `<div class="overview-node ${n.tone}${n.pump ? " has-reading" : ""}"><ha-icon icon="${n.icon}" aria-hidden="true"></ha-icon><strong>${n.name}</strong>${pump}<span class="overview-node-status">${n.label}</span></div>`;
    }).join("");
    const equipmentSummary = Object.values(boilers).map(({label,flame,work}, index) =>
      `<div class="overview-side-row overview-equipment-item${(work ? work.active : flame.state === 'on') ? ' is-flame' : ''}">
      <strong><ha-icon icon="mdi:fire" aria-hidden="true"></ha-icon>Котёл ${index + 1}</strong>
      <span class="overview-equipment-status">${work?.label || label}</span></div>`).join("");
    const states = this._hass?.states || {};
    const outlets = (this._config().heating_outlets || []).map(outlet => {
      const state = states[outlet.entity_id]?.state;
      const tone = state === "on" ? "is-on" : state === "off" ? "is-off" : "is-unavailable";
      const status = state === "on" ? "Включена" : state === "off" ? "Выключена" : state === "unavailable" ? "Нет связи" : "Нет данных";
      const power = outletPowerWatts(this._registry || [], states, outlet.entity_id);
      const reading = power === null ? '<span class="overview-node-power is-missing" title="Нет данных о мощности">—</span>'
        : `<span class="overview-node-power" title="Потребляемая мощность">${power.toLocaleString("ru", {maximumFractionDigits:1})}\u00a0Вт</span>`;
      const range = Number.isFinite(outlet.on_below) && Number.isFinite(outlet.off_above)
        ? `<details class="overview-outlet-details" data-detail="threshold-${escape(outlet.entity_id)}">
          <summary aria-label="Пороги · ${escape(outlet.label)}" title="Пороги электрообогрева"><ha-icon icon="mdi:information-outline" aria-hidden="true"></ha-icon></summary>
          <small>Вкл. ниже ${outlet.on_below.toLocaleString("ru")} °C · Выкл. выше ${outlet.off_above.toLocaleString("ru")} °C</small>
        </details>`
        : "";
      return `<div class="overview-node ${tone} has-reading"><ha-icon icon="mdi:power-socket-eu" aria-hidden="true"></ha-icon><div class="overview-outlet-controls"><strong><button type="button" class="overview-node-link" data-overview-outlet="${escape(outlet.entity_id)}">${escape(outlet.label)}</button></strong>${range}</div>${reading}<span class="overview-node-status">${status}</span></div>`;
    }).join("");
    const heating = outlets ? `<section class="overview-panel overview-heating-panel">
      <h2>Электрообогрев</h2><div class="overview-nodes">${outlets}</div>
    </section>` : "";
    const kpis = [...floors,outdoor,dhw].map(renderMetric).join("");
    const controllerName = "Контроллер ZONT";
    const controllerModel = "H2000+ PRO";
    return `<div class="overview">
      <div class="overview-hero">
        <div>
          <div class="overview-heading">
            <h1><span class="overview-compact-title">${controllerName}</span><span class="overview-desktop-title">Отопление</span></h1>
            <span class="overview-lamps">${status.lamps}</span>
          </div>
          <p class="overview-desktop-subtitle">${controllerName} · ${controllerModel}</p>
          <small class="overview-compact-subtitle">${controllerModel}</small>
          ${hasIssue ? `<small>${escape(title+" · "+notes.join(" · "))}</small>` : ""}
        </div>
        <div class="overview-boiler-thumb" role="img" aria-label="Основной котёл Vaillant ecoCOMPACT VSC 266/4-5 150"></div>
        <div class="overview-actions">
          <button type="button" class="zont-button zont-button--primary overview-journal" data-overview-history>
            <ha-icon icon="mdi:clock-outline" aria-hidden="true"></ha-icon>
            <span class="overview-journal-narrow">Журнал</span>
            <span class="overview-journal-wide">Открыть журнал</span>
          </button>
          <div class="overview-view-choice" role="group" aria-label="Вид" title="Авто, когда обе кнопки выключены">${this._zontViewButtons()}</div>
        </div>
      </div>
      <section class="overview-kpis" aria-label="Температуры">${kpis}</section>
      <div class="overview-operation">
        <section class="overview-panel overview-contours-panel">
          <h2>Контуры</h2><div class="overview-nodes">${nodeRows}</div>
        </section>
        ${heating}
      </div>
      <div class="overview-board">
        <section class="overview-panel overview-equipment-summary">
          <h2>Котлы</h2><div class="overview-side-rows">${equipmentSummary}</div>
        </section>
        <section class="overview-panel overview-chart-panel">
          <h2>Температура за 24 часа</h2>
          <small class="overview-chart-source">Гостиная</small>
          ${this._overviewTemperatureChart(floors[0])}
        </section>
        <section class="overview-panel overview-system-readings">
          <h2>Система</h2>
          <div class="overview-side-rows">
            ${[supply,pressure].map(m => `<div class="overview-side-row">${metricLabel(m)}${metricValue(m)}</div>`).join("")}
          </div>
        </section>
      </div>
      ${status.diagnostics}
    </div>`;
  };
  const overviewHistoryWindow = 24 * 60 * 60 * 1000;
  const overviewHistoryInterval = 60 * 1000;
  const chartMessage = (message) => `<p class="overview-chart-message" role="status">${message}</p>`;

  const overviewHistorySvg = (samples, {id, label, unit, start, end, timeZone}) => {
    const points = samples.filter(sample => sample && (!sample.entity_id || sample.entity_id === id))
      .map(sample => ({
        time: Date.parse(sample.last_changed || sample.last_updated),
        value: unavailable(sample) ? null : number(String(sample.state ?? "").replace(",", ".")),
      }))
      .filter(point => point.time >= start && point.time <= end)
      .sort((a, b) => a.time - b.time);
    const values = points.filter(({value}) => value !== null).map(({value}) => value);
    if (!values.length) return chartMessage("Нет записей о температуре за 24 часа");

    const [min, max] = values.reduce(([low, high], value) => [Math.min(low, value), Math.max(high, value)], [Infinity, -Infinity]);
    const padding = Math.max(.5, (max - min) * .1);
    const low = min - padding;
    const high = max + padding;
    const plot = {left:0, right:360, top:4, bottom:108};
    const x = time => (plot.left + (time - start) / overviewHistoryWindow * (plot.right - plot.left)).toFixed(1);
    const y = value => (plot.bottom - (value - low) / (high - low) * (plot.bottom - plot.top)).toFixed(1);
    const runs = [];
    let run = null;
    for (const point of points) {
      const position = x(point.time);
      // Recorder values remain in effect until the next recorded transition.
      if (run) {
        run.end = position;
        run.path += `H${position}`;
      }
      if (point.value === null) {
        run = null;
      } else if (run) {
        run.path += `V${y(point.value)}`;
      } else {
        run = {start:position, end:position, path:`M${position},${y(point.value)}`};
        runs.push(run);
      }
    }
    if (run) {
      run.end = x(end);
      run.path += `H${run.end}`;
    }

    const scale = new Intl.NumberFormat("ru", {maximumFractionDigits:1});
    const clock = new Intl.DateTimeFormat("ru", {timeZone, hour:"2-digit", minute:"2-digit"});
    const ticks = [high, (high + low) / 2, low];
    const guides = ticks.map(value =>
      `<line x1="${plot.left}" x2="${plot.right}" y1="${y(value)}" y2="${y(value)}" stroke="var(--divider-color,#d7d4d0)" vector-effect="non-scaling-stroke"/>`).join("");
    const valuesLabels = ticks.map(value => `<span>${escape(scale.format(value))}${unit ? ` ${escape(unit)}` : ""}</span>`).join("");
    const timeLabels = [start, start + overviewHistoryWindow / 2, end].map(time =>
      `<span>${escape(clock.format(time))}</span>`).join("");
    const trace = runs.map(({path}) => path).join(" ");
    const area = runs.map(({start, end, path}) => `${path}L${end},${plot.bottom}H${start}Z`).join(" ");
    return `<div class="overview-plot" role="img" aria-label="${escape(label)}: температура за 24 часа">
      <div class="overview-plot-values" aria-hidden="true">${valuesLabels}</div>
      <svg class="overview-temperature-chart" viewBox="0 0 360 112" preserveAspectRatio="none" aria-hidden="true">
        <path d="${area}" fill="var(--overview-chart-accent,#387cb3)" fill-opacity=".16"/>
        ${guides}
        <path class="overview-temperature-line" d="${trace}" fill="none" stroke="var(--overview-chart-accent,#387cb3)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
      </svg>
      <div class="overview-plot-times" aria-hidden="true">${timeLabels}</div>
    </div>`;
  };

  p._overviewTemperatureChart = function(metric) {
    const id = metric?.item?.entry.entity_id;
    if (!id) {
      this._overviewTemperatureHistory = null;
      return chartMessage("Источник температуры не найден");
    }
    const hass = this._hass;
    if (typeof hass?.callApi !== "function") return chartMessage("История температуры недоступна");

    const end = Date.now();
    const previous = this._overviewTemperatureHistory;
    const unit = metric.item.state.attributes?.unit_of_measurement;
    const timeZone = hass.config?.time_zone;
    const sameSource = previous?.id === id && previous.unit === unit && previous.timeZone === timeZone;
    if (sameSource && (previous.pending || end - previous.end < overviewHistoryInterval)) return previous.html;

    const start = end - overviewHistoryWindow;
    const request = {
      id, start, end, unit, timeZone,
      label: metric.item.state.attributes?.friendly_name || metric.label,
      pending: true,
      html: sameSource ? previous.html : chartMessage("Загружаю историю температуры…"),
    };
    this._overviewTemperatureHistory = request;
    const path = `history/period/${new Date(start).toISOString()}?filter_entity_id=${encodeURIComponent(id)}`
      + `&end_time=${encodeURIComponent(new Date(end).toISOString())}&minimal_response&no_attributes&significant_changes_only=0`;
    const finish = (html) => {
      if (this._overviewTemperatureHistory !== request) return;
      request.pending = false;
      request.html = html;
      if (this.isConnected && this.__zontShellV095?.active === "overview") this._queue();
    };
    Promise.resolve().then(() => hass.callApi("GET", path)).then(data => {
      if (!Array.isArray(data) || (data.length && !Array.isArray(data[0]))) {
        finish(chartMessage("История температуры недоступна"));
        return;
      }
      finish(overviewHistorySvg(data[0] || [], request));
    }).catch(() => finish(chartMessage("История температуры недоступна")));
    return request.html;
  };

  p._dailyHistory = function(items) {
    if (!this.__dailyHistory && !this.__dailyHistoryLoading) {
      const ids = [...new Set([...this._dailyZones().map(z=>z.id), ...items.filter(i=>i.state?.attributes?.device_class === "temperature").slice(0,6).map(i=>i.entry.entity_id)])];
      if (!ids.length) return '<div class="daily-note">Нет источников для истории.</div>';
      this.__dailyHistoryLoading = true;
      const start = new Date(Date.now()-86400000).toISOString();
      const end = new Date().toISOString();
      Promise.resolve().then(() => this._hass.callApi("GET", `history/period/${start}?filter_entity_id=${encodeURIComponent(ids.join(","))}&end_time=${encodeURIComponent(end)}`))
        .then(data => { this.__dailyHistory = {data:Array.isArray(data)?data:[], error:null}; })
        .catch(error => { this.__dailyHistory = {data:[], error:String(error?.message || error)}; })
        .finally(() => {this.__dailyHistoryLoading=false; this._queue();});
    }
    if (!this.__dailyHistory) return '<div class="daily-note">Загружаю историю за последние 24 часа…</div>';
    if (this.__dailyHistory.error) return `<div class="daily-note">История недоступна: ${escape(this.__dailyHistory.error)}</div>`;
    const series = this.__dailyHistory.data;
    if (!series.length) return '<div class="daily-note">В Recorder нет записей за выбранные сутки.</div>';
    return section("Последние 24 часа", series.map(samples => {
      if (!samples.length) return "";
      const last = samples[samples.length-1];
      const name = this._hass.states[last.entity_id]?.attributes?.friendly_name || last.entity_id;
      const readings = samples.filter(s=>!unavailable(s)).map(s=>number(last.entity_id.startsWith("climate.")?s.attributes?.current_temperature:s.state)).filter(v=>v!==null);
      const range = readings.reduce((r,v)=>[Math.min(r[0],v),Math.max(r[1],v)],[Infinity,-Infinity]);
      const trend = this._dailyTemperatureChart(samples, last.entity_id, name);
      return row(name, readings.length ? `${range[0].toLocaleString("ru")} … ${range[1].toLocaleString("ru")} °C` : "Нет измерений", `${samples.length} записей · диапазон доступных значений`) + trend;
    }).join("")) + '<small>Пробелы Recorder не считаются нормальной работой. Циклы горелки не рассчитываются без подтверждённого сигнала.</small>';
  };
  p._dailyTemperatureChart = function(samples, id, name) {
    const end = Date.now(), start = end - 86400000;
    const points = samples.map(s=>({t:Date.parse(s.last_updated || s.last_changed),v:unavailable(s)?null:number(id.startsWith("climate.")?s.attributes?.current_temperature:s.state)})).filter(p=>Number.isFinite(p.t)).sort((a,b)=>a.t-b.t);
    const values = points.filter(p=>p.v!==null && p.t>=start && p.t<=end).map(p=>p.v);
    if (!values.length) return "";
    const [min,max] = values.reduce((r,v)=>[Math.min(r[0],v),Math.max(r[1],v)],[Infinity,-Infinity]);
    const padding = Math.max(.5,(max-min)*.1), low = min-padding, high = max+padding;
    let path="", pen=false;
    for (const point of points) {
      if(point.v===null || point.t<start || point.t>end){pen=false;continue;}
      const x=48+(point.t-start)/86400000*290, y=112-(point.v-low)/(high-low)*88;
      path += `${pen?"L":"M"}${x.toFixed(1)},${y.toFixed(1)} `; pen=true;
    }
    return `<svg class="daily-chart" viewBox="0 0 360 150" role="img" aria-label="${escape(name)}: температура за 24 часа"><title>${escape(name)} · °C</title><rect x="48" y="24" width="290" height="88" fill="none" stroke="var(--divider-color)"/><text x="4" y="28">${high.toFixed(1)}°</text><text x="4" y="112">${low.toFixed(1)}°</text><text x="48" y="137">24 ч назад</text><text x="338" y="137" text-anchor="end">Сейчас</text><path d="${path}" fill="none" stroke="var(--primary-color)" stroke-width="2"/></svg>`;
  };
  p._content = function(active, items) {
    const zones = this._dailyZones();
    let html = "";
    if (active.id === "zones") {
      const priority = zones.filter(z=>z.active || z.uncertain || (z.delta !== null && z.delta !== 0));
      const rest = zones.filter(z=>!priority.includes(z));
      html = section("Активные и требующие внимания", priority.map(z=>this._dailyZoneRow(z)).join("") || '<div class="daily-note">Нет активных зон и замечаний.</div>');
      if (rest.length) html += `<details><summary>Остальные зоны · ${rest.length}</summary>${rest.map(z=>this._dailyZoneRow(z)).join("")}</details>`;
      html += '<small>Δ — фактическое отличие от уставки, не аварийный порог. Режим auto не означает нагрев.</small>';
    } else if (active.id === "history") html = this._dailyHistory(items);
    else {
      html = this._dailyOverview(items, zones);
    }
    return `${style}<div class="daily${active.id === "overview" ? " daily-overview" : ""}">${html}</div>`;
  };
})();
// END custom_components/zont_local/frontend/daily-overview.js
// BEGIN custom_components/zont_local/frontend/heating-detail-tabs.js
// Approved detail-tab presentation. Values are always HA telemetry, never mock data.
(() => {
  const p = customElements.get('zont-local-panel').prototype;
  const esc = value => String(value ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const num = value => value !== null && value !== undefined && String(value).trim() && Number.isFinite(Number(value)) ? Number(value) : null;
  const missing = state => !state || ['unknown','unavailable'].includes(state.state);
  const ownText = item => [item?.entry?.original_name,item?.entry?.name,item?.state?.attributes?.friendly_name].filter(Boolean).join(' ').toLowerCase();
  const unique = values => values.length === 1 ? values[0] : null;
  const temperature = item => item?.entry?.entity_id.startsWith('sensor.') && (item.state?.attributes?.device_class === 'temperature' || ['°C','°F','K'].includes(item.state?.attributes?.unit_of_measurement));
  const fmt = value => value === null ? 'Нет данных' : Number(value).toLocaleString('ru',{maximumFractionDigits:1,minimumFractionDigits:1});
  const value = item => missing(item?.state) ? 'Нет данных' : `${esc(item.state.state)} ${esc(item.state.attributes?.unit_of_measurement || '')}`;
  const line = (name,v) => `<div class="ht-line"><span>${esc(name)}</span><strong>${v}</strong></div>`;
  const detail = (key,title,html) => `<details class="ht-card" data-detail="${esc(key)}"><summary>${esc(title)}</summary><div class="ht-detail">${html}</div></details>`;
  const inlineDetail = (key, html) => '<details class="ht-inline-diagnostics" data-detail="'+esc(key)+
    '"><summary>Диагностика</summary><div class="ht-detail">'+html+'</div></details>';
  const title = text => `<h2 class="ht-title">${text}</h2>`;
  const warning = text => `<div class="ht-warning">${esc(text)}</div>`;
  const styles = `<style>
    .ht{max-width:660px;margin:0 auto;color:var(--primary-text-color)}.ht-title{font-size:24px!important;margin:0 0 16px!important}.ht h3{font-size:14px;font-weight:500;color:var(--secondary-text-color);margin:17px 0 9px}.ht-card{background:var(--card-background-color);border:1px solid var(--divider-color);border-radius:16px;overflow:hidden;margin:0 0 10px}.ht-pad{padding:15px}.ht-head{display:flex;justify-content:space-between;align-items:start;gap:10px;font-size:16px;font-weight:500}.ht small{font-size:12px;line-height:1.45;color:var(--secondary-text-color)}.ht-status{font-size:12px;color:var(--secondary-text-color);font-weight:400}.ht-heating{color:var(--warning-color,#d78c35)}.ht-values{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:16px}.ht-values>div+div{border-left:1px solid var(--divider-color);padding-left:14px}.ht-values strong{font-size:27px;display:block;margin-top:4px;font-weight:500;font-variant-numeric:tabular-nums}.ht-values em{font-style:normal;font-size:15px}.ht-foot{border-top:1px solid var(--divider-color);padding-top:10px;margin-top:12px;font-size:12px;color:var(--secondary-text-color)}.ht-line{display:flex;justify-content:space-between;gap:14px;align-items:center;min-height:40px;padding:8px 0;border-bottom:1px solid var(--divider-color);font-size:13px;overflow-wrap:anywhere}.ht-line:last-child{border:0}.ht-line span{color:var(--secondary-text-color)}.ht-line strong{font-size:13px;font-weight:500;text-align:right;min-width:0}.ht summary{list-style:none;padding:13px 15px;min-height:48px;font-size:14px;display:flex;justify-content:space-between;gap:10px;align-items:center}.ht summary::-webkit-details-marker{display:none}.ht summary:after{content:'⌄';color:var(--secondary-text-color)}.ht details[open]>summary:after{content:'⌃'}.ht-detail{padding:0 15px 14px}.ht-warning{padding:12px 14px;border-radius:14px;background:color-mix(in srgb,var(--warning-color,#d78c35) 12%,var(--card-background-color));font-size:13px;margin-bottom:12px}.ht-count{font-size:13px;color:var(--secondary-text-color);margin-bottom:15px}.ht-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
    .ht-pills{display:flex;gap:6px;margin-bottom:12px}
    .ht-pills .zont-button{flex:1;min-width:0;padding-inline:5px;text-align:center}
    .ht-chart{display:block;width:100%;height:auto}.ht-chart text{fill:var(--secondary-text-color);font-size:12px}.ht-range{font-size:12px;color:var(--secondary-text-color);padding:8px 0}.ht-band{height:12px;background:var(--secondary-background-color);border-radius:4px;position:relative;overflow:hidden;margin:8px 0 14px}.ht-band i{position:absolute;top:0;height:100%;background:var(--primary-color);border-radius:2px}.ht-source-id{font-size:11px;overflow-wrap:anywhere;display:block;color:var(--secondary-text-color)}
    .ht .ht-section-choice{max-width:22rem}
    .ht-settings .ht-pills{margin-top:8px}
    .ht-settings .ht-pills .zont-button{flex-wrap:wrap}
    .ht-inline-diagnostics{border-top:1px solid var(--divider-color)}.ht > .ht-card,.ht-grid > .ht-card{min-width:0}
    .ht .z82-boiler-status > strong{max-width:none;white-space:normal;overflow-wrap:anywhere}
    .ht-count .ht-offline{color:var(--error-color,#d64545)}
    .ht-zone-title{min-width:0;min-height:44px;margin:-12px 0;padding:12px 0;border:0;background:transparent;color:inherit;font:inherit;text-align:start;text-decoration:underline;text-underline-offset:3px;text-decoration-color:var(--primary-color);overflow-wrap:anywhere;cursor:pointer}
    .ht-zone-title:focus-visible{outline:2px solid var(--primary-color);outline-offset:3px;border-radius:3px}
    .ht-zone-foot{display:flex;justify-content:space-between;align-items:center;gap:8px}
    .ht-window{display:inline-flex;flex:none}.ht-window ha-icon{--mdc-icon-size:20px}
    .ht-window-open{color:var(--yellow-color,#ffc107)}.ht-window-closed{color:var(--primary-color,#03a9cf)}
    .ht-climate-head,.ht .ht-climate-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(57px,75px) minmax(49px,64px) 12px;align-items:center;gap:7px}
    .ht-climate-head{padding:6px 15px;color:var(--secondary-text-color);font-size:12px}
    .ht-climate-head span:not(:first-child),.ht-climate-row .ht-reading{text-align:end}
    .ht-climate-row strong{font-weight:550;overflow-wrap:anywhere}
    .ht-climate-row .ht-reading{font-variant-numeric:tabular-nums;font-weight:500;font-size:13px}
    .ht-climate-reading-label{display:none}
    .ht-zone-source{display:block;min-block-size:1.45em}
    .ht-climate>details+details{border-top:1px solid var(--divider-color)}
    .ht{padding:14px}
    .ht-zone-group,.ht-equipment-cards,.ht-history-body,.ht-history-activity,.ht-filters{display:contents}
    .nikas-shell[data-zont-header="wide"] .ht{max-width:none;padding:6px 8px}
    .nikas-shell[data-zont-header="wide"] .ht-title{margin-bottom:8px!important}
    .nikas-shell[data-zont-header="wide"] .ht h3{margin:9px 0 6px}
    .nikas-shell[data-zont-header="wide"] .ht-card{margin-bottom:6px;border-radius:12px}
    .nikas-shell[data-zont-header="wide"] .ht-pad{padding:8px 10px}
    .nikas-shell[data-zont-header="wide"] .ht summary{min-height:44px;padding:7px 10px}
    .nikas-shell[data-zont-header="wide"] .ht-line{min-height:30px;padding:4px 0}
    .nikas-shell[data-zont-header="wide"] .ht-detail{padding:0 10px 8px}
    .nikas-shell[data-zont-header="wide"] .ht-values{margin-top:6px;gap:8px}
    .nikas-shell[data-zont-header="wide"] .ht-values strong{font-size:21px;margin-top:1px}
    .nikas-shell[data-zont-header="wide"] .ht-foot{margin-top:6px;padding-top:5px}
    .nikas-shell[data-zont-header="wide"] .ht-count{margin-bottom:6px}
    .nikas-shell[data-zont-header="wide"] :is(.ht-zone-group,.ht-equipment-cards,.ht-history-body,.ht-filters){
      display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;align-items:start;
    }
    .nikas-shell[data-zont-header="wide"] .ht-climate-head{display:none}
    .nikas-shell[data-zont-header="wide"] .ht-climate{
      display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;align-items:start;
      background:transparent;border:0;
    }
    .nikas-shell[data-zont-header="wide"] .ht-climate>details{
      min-width:0;background:var(--card-background-color);border:1px solid var(--divider-color);border-radius:10px;
    }
    .nikas-shell[data-zont-header="wide"] .ht-climate-reading-label{display:block;font-weight:400}
    .nikas-shell[data-zont-header="wide"] .ht-zone-group{grid-template-columns:repeat(3,minmax(0,1fr));align-items:stretch}
    .nikas-shell[data-zont-header="wide"] .ht-zone-group>.ht-card{display:flex;flex-direction:column}
    .nikas-shell[data-zont-header="wide"] .ht-zone-group .ht-pad{flex:1}
    .nikas-shell[data-zont-header="wide"] .ht-history-body{grid-template-columns:minmax(0,1.6fr) minmax(0,1fr)}
    .nikas-shell[data-zont-header="wide"] .ht-history-activity{display:block}
    .nikas-shell[data-zont-header="wide"] .ht-history-activity h3{margin-top:0}
    .nikas-shell[data-zont-header="wide"] .ht-chart{max-block-size:220px}
    .nikas-shell[data-zont-header="wide"] .ht-pills{margin:0 0 7px}
    @container nikas-panel (max-width:359px){.ht-pad{padding:12px}.ht-head{font-size:15px}.ht-values strong{font-size:24px}.ht-title{font-size:22px!important}}
  </style>`;
  const baseContent = p._content;
  const bind = p._bindWorkActionsV095;
  p._bindWorkActionsV095 = function(view) {
    bind.call(this,view);
    if(view.__htBound)return;
    view.__htBound=true;
    view.addEventListener('click',event=>{
      const button=event.target.closest?.('button[data-ht-section],button[data-ht-metric],button[data-ht-period],button[data-climate-room],button[data-ht-zone-entity]');
      if(!button || !view.contains(button))return;
      const section=button.dataset.htSection;
      if(section){
        if(section!==this._active){
          this._htSectionFocus=section;
          this._selectTab(section);
        }
        return;
      }
      const entityId=button.dataset.htZoneEntity;
      if(entityId){
        if(entityId.startsWith('climate.')&&this._config().zone_entities?.includes(entityId)){
          button.dispatchEvent(new CustomEvent('hass-more-info',{detail:{entityId},bubbles:true,composed:true}));
        }
        return;
      }
      if(button.dataset.climateRoom){
        this._climateTarget=button.dataset.climateRoom;
        this._selectTab('climate');
        return;
      }
      if(button.dataset.htMetric)this.__htMetric=button.dataset.htMetric;
      if(button.dataset.htPeriod)this.__htPeriod=Number(button.dataset.htPeriod);
      this._queue();
    });
  };
  const originalLoad=p._load;
  p._load=function(force=false){
    if(force){
      this.__htRequest=(this.__htRequest||0)+1;
      this.__htHistoryDirty=true;
    }
    return originalLoad.call(this,force);
  };
  const render = p._render;
  p._render = function() {
    render.call(this);
    const shell=this.__zontShellV095;
    if(this._htSectionFocus){
      if(this._htSectionFocus===shell?.active){
        shell.views.get(shell.active)?.querySelector('[data-ht-section][aria-pressed="true"]')?.focus({preventScroll:true});
      }
      this._htSectionFocus=null;
    }
    if(shell?.active==='overview' && !this._overviewReportTimer){
      this._overviewReportTimer=setTimeout(()=>{
        this._overviewReportTimer=null;
        if(this.isConnected && this.__zontShellV095?.active==='overview')this._queue();
      },60*1000);
    }else if(shell?.active!=='overview' && this._overviewReportTimer){
      clearTimeout(this._overviewReportTimer);
      this._overviewReportTimer=null;
    }
    if(!this._climateTarget || shell?.active!=='climate' || this._loading)return;
    const room=shell.views.get('climate')?.querySelector('details[data-climate-room="'+this._climateTarget+'"]');
    this._climateTarget=null;
    if(!room)return;
    room.open=true;
    room.querySelector('summary').focus({preventScroll:true});
    const offset=room.getBoundingClientRect().top-shell.viewport.getBoundingClientRect().top;
    if(!shell.viewport.classList.contains('zoomed'))shell.viewport.scrollTop+=offset-8;
  };

  const disconnect = p.disconnectedCallback;
  p.disconnectedCallback = function() {
    clearTimeout(this._overviewReportTimer);
    this._overviewReportTimer=null;
    return disconnect.call(this);
  };

  const climateLabel = 'datchik_klimata_pomeshcheniia';
  const climateKinds = ['temperature','humidity','battery'];
  const roomName = name => name.replace(/^\s*\d+(?:\.\d+)?\.?\s*[-–—]\s*/,'');
  p._htClimate = function() {
    const intro=title('Температура и влажность')+'<small>Home Assistant · ярлык «Датчик климата помещения»</small>';
    if(this._loading&&!this._areas)return intro+warning('Загружаю реестр помещений…');
    if(!this._areas||!this._registry)return intro+warning('Реестр помещений недоступен');
    const rooms=new Map();
    const devices=[...this._devices.values()].filter(device=>device.labels?.includes(climateLabel));
    const taggedIds=new Set(devices.map(device=>device.id));
    const entriesByDevice=new Map();
    for(const entry of this._registry){
      if(entry.disabled_by||!entry.entity_id.startsWith('sensor.')||!taggedIds.has(entry.device_id))continue;
      if(!entriesByDevice.has(entry.device_id))entriesByDevice.set(entry.device_id,[]);
      entriesByDevice.get(entry.device_id).push(entry);
    }
    for(const device of devices){
      const entries=entriesByDevice.get(device.id)||[];
      const assigned=new Set(entries.map(e=>e.area_id).filter(Boolean));
      const areaId=device.area_id || (assigned.size===1 ? assigned.values().next().value : null);
      const area=this._areas.get(areaId);
      if(!area)continue;
      const states={temperature:[],humidity:[],battery:[]};
      for(const entry of entries){
        const state=this._hass?.states?.[entry.entity_id];
        const kind=entry.device_class || entry.original_device_class || state?.attributes?.device_class;
        if(climateKinds.includes(kind))states[kind].push(state);
      }
      if(!rooms.has(areaId))rooms.set(areaId,{area,sources:[]});
      rooms.get(areaId).sources.push({device,states});
    }
    if(!rooms.size)return intro+warning('Нет помещений с основным датчиком');
    const asReading = state => {
      const reading=num(state?.state);
      return reading===null ? 'Нет данных' : fmt(reading)+' '+esc(state.attributes?.unit_of_measurement || '');
    };
    const timestamp = state => {
      const time=Date.parse(state?.last_updated);
      return Number.isFinite(time) ? esc(new Date(time).toLocaleString('ru',{dateStyle:'short',timeStyle:'short',
        timeZone:this._hass?.config?.time_zone})) : 'Нет данных';
    };
    const cards=[...rooms.values()].sort((a,b)=>a.area.name.localeCompare(b.area.name,'ru',{numeric:true})).map(({area,sources})=>{
      const name=roomName(area.name);
      const target=name.toLowerCase()==='гостиная'?'living':/^детск[а-яё]*\s+ильи$/i.test(name)?'ilya':'';
      const source=unique(sources);
      const temp=unique(source?.states.temperature||[]);
      const humidity=unique(source?.states.humidity||[]);
      const battery=unique(source?.states.battery||[]);
      const note = source ? line('Основной датчик',esc(source.device.name_by_user || source.device.name || 'Датчик климата'))+
        line('Температура обновлена в HA',timestamp(temp))+line('Влажность обновлена в HA',timestamp(humidity))+
        (battery ? line('Батарея датчика',asReading(battery)) : '')+
        (source.states.temperature.length>1||source.states.humidity.length>1 ? '<small>Несколько показаний одного типа. Проверьте сущности устройства.</small>' : '')
        : '<small>Несколько устройств с ярлыком. Оставьте один основной датчик для помещения.</small>';
      return '<details data-detail="room-'+esc(area.area_id)+'"'+(target?' data-climate-room="'+target+'"':'')+
        '><summary class="ht-climate-row"><strong>'+esc(name)+'</strong><span class="ht-reading"><small class="ht-climate-reading-label">Темп.</small>'+asReading(temp)+
        '</span><span class="ht-reading"><small class="ht-climate-reading-label">Влажн.</small>'+asReading(humidity)+'</span></summary><div class="ht-detail">'+note+'</div></details>';
    }).join('');
    return intro+'<div class="ht-climate-head"><span>Помещение</span><span>Темп.</span><span>Влажн.</span></div><div class="ht-card ht-climate">'+cards+'</div>';
  };
  p._htZoneName=function(zone){
    return this._config().zone_labels?.[zone.id] || zone.name.replace(/^🌡️\s*/,'').replace(/^ТГ\s*\d*\s*/,'').replace(/^Пол\s+/,'').trim() || 'Зона';
  };
  p._htZoneWindows=function(){
    const entries=this._registry || [];
    const areaOf=entry=>entry.area_id || this._devices.get(entry.device_id)?.area_id;
    const climates=entries.filter(entry=>entry.entity_id.startsWith('climate.'));
    const climateDevices=new Set(climates.map(entry=>entry.device_id).filter(Boolean));
    const windowsByArea=new Map();
    for(const entry of entries){
      if(entry.disabled_by||!entry.entity_id.startsWith('binary_sensor.')||climateDevices.has(entry.device_id))continue;
      const state=this._hass?.states?.[entry.entity_id];
      const kind=entry.device_class || state?.attributes?.device_class || entry.original_device_class;
      const area=areaOf(entry);
      if(kind!=='window'||!area)continue;
      if(!windowsByArea.has(area))windowsByArea.set(area,[]);
      windowsByArea.get(area).push(state?.state);
    }
    return new Map(climates.map(entry=>[entry.entity_id,windowsByArea.get(areaOf(entry))]));
  };
  const windowIcon=states=>{
    if(!states?.length)return '';
    const multiple=states.length>1;
    const [status,label,icon]=states.includes('on') ? ['open',multiple?'Есть открытое окно':'Окно открыто','mdi:window-open']
      : states.every(state=>state==='off') ? ['closed',multiple?'Окна закрыты':'Окно закрыто','mdi:window-closed']
      : ['unknown',multiple?'Нет данных об окнах':'Нет данных об окне','mdi:help-circle-outline'];
    return `<span class="ht-window ht-window-${status}" role="img" aria-label="${label}" title="${label}"><ha-icon icon="${icon}" aria-hidden="true"></ha-icon></span>`;
  };
  p._htZoneCard=function(zone,windowStates){
    const delta=zone.delta===null?'Отклонение неизвестно':zone.delta===0?'Температура у цели':`${zone.delta<0?'Ниже':'Выше'} цели на ${fmt(Math.abs(zone.delta))} °C`;
    const source=zone.roomTemperatureEntity?'Датчик комнаты':'';
    const mode=zone.usesInternalSensor?'Внутренний датчик':zone.sourceWarning?'Проверить датчик':'';
    const diagnostic=line('Статус термоголовки',esc(zone.missing?'Нет связи':zone.action))+
      line('Источник температуры в карточке',esc(zone.roomTemperatureEntity||'Термоголовка'))+
      (zone.sourceNote?line('Режим датчика термоголовки',esc(zone.sourceNote)):'')+line('Сущность',esc(zone.id));
    const entityId=esc(zone.id);
    return '<div class="ht-card" data-zone="'+entityId+'"><div class="ht-pad"><div class="ht-head">'+
      '<button type="button" class="ht-zone-title" data-ht-zone-entity="'+entityId+'">'+esc(this._htZoneName(zone))+
      '</button><span class="ht-status '+(zone.active?'ht-heating':'')+'">'+esc(zone.action)+'</span></div><div class="ht-values"><div><small>Сейчас</small><strong>'+
      fmt(zone.current)+(zone.current===null?'':' <em>°C</em>')+'</strong><small class="ht-zone-source">'+source+'</small></div><div><small>Цель</small><strong>'+
      fmt(zone.target)+(zone.target===null?'':' <em>°C</em>')+'</strong><small class="ht-zone-source" title="'+esc(zone.sourceNote||'')+'">'+mode+'</small></div></div><div class="ht-foot ht-zone-foot"><span>'+
      esc(zone.uncertain?'Часть данных не передаётся · '+delta:delta)+'</span>'+windowIcon(windowStates)+'</div></div>'+inlineDetail('zone-'+zone.id,diagnostic)+'</div>';
  };
  p._htZones=function(zones){
    const active=zones.filter(z=>z.active&&!z.missing);
    const absent=zones.filter(z=>z.missing);
    const idle=zones.filter(z=>!z.missing&&!z.active);
    const check=idle.filter(z=>z.sourceWarning||z.uncertain);
    const rest=idle.filter(z=>!z.sourceWarning&&!z.uncertain);
    const windows=this._htZoneWindows();
    const card=zone=>this._htZoneCard(zone,windows.get(zone.id));
    const group=list=>'<div class="ht-zone-group">'+list.map(card).join('')+'</div>';
    const zonesToCheck=zones.filter(z=>!z.missing&&(z.uncertain||z.sourceWarning)).length;
    const count=(total,label,tone)=>`<span${total ? ` class="${tone}"` : ''}>${total} ${label}</span>`;
    const summary=[count(active.length,'нагревает','ht-heating'),count(absent.length,'без связи','ht-offline'),
      count(zonesToCheck,zonesToCheck===1?'требует проверки':'требуют проверки','ht-heating')].join(' · ');
    return title('Зоны')+(zones.length?`<div class="ht-count">${summary}</div>`:'')+
      (active.length?'<h3>Сейчас нагревается</h3>'+group(active):'')+
      (check.length?'<h3>Требуют проверки</h3>'+group(check):'')+
      (absent.length?detail('absent',`Нет связи · ${absent.length} термостата`,absent.map(z=>line(this._htZoneName(z),z.current===null?'Нет данных':`${fmt(z.current)} °C · датчик комнаты`)+inlineDetail('zone-'+z.id,line('Статус термоголовки','Недоступна')+line('Сущность',esc(z.id)))).join('')):'')+
      (rest.length?detail('rest',`Не нагреваются · ${rest.length}`,group(rest)):'')+
      (!zones.length?warning('Термостаты не настроены'):'')+
      (zones.length?'<small>Отклонение от уставки не означает аварию. Режим auto не подтверждает нагрев.</small>':'');
  };
  p._htEquipmentModel=function(items){
    const pick=(pool,re)=>unique(pool.filter(i=>re.test(ownText(i))));
    const preferred=(pool,...patterns)=>{
      for(const pattern of patterns){
        const matches=pool.filter(i=>pattern.test(ownText(i)));
        if(matches.length)return unique(matches);
      }
      return unique(pool);
    };
    const primary=items.filter(i=>/[eе]bus|основн|main/.test(ownText(i))&&!/резерв|reserve/.test(ownText(i)));
    const reserve=items.filter(i=>/резерв|reserve/.test(ownText(i)));
    const temps=pool=>pool.filter(temperature);
    const excluded=/гвс|dhw|обрат|return|<<<|целев|устав|расч[её]т|target|вне дома|улиц|наруж|outdoor|outside/;
    const mainTemp=temps(primary).filter(i=>!excluded.test(ownText(i)));
    const reserveTemp=temps(reserve).filter(i=>!excluded.test(ownText(i)));
    const signal=re=>pick(items.filter(i=>i.entry.entity_id.startsWith('binary_sensor.')&&!/разреш|enable/.test(ownText(i))),re);
    return {
      supply:preferred(mainTemp, /[eе]bus.*t°\s*тн/, /подач|supply|>>>/, /актуальн[а-яё]*[ _]+температур|actual[ _]+temp/),
      ret:pick(temps(primary),/обрат|return|<<</),
      reserve:preferred(reserveTemp,/актуальн[а-яё]*[ _]+температур|actual[ _]+temp/,/подач|supply|>>>/),
      modulation:pick(primary,/модуляц|modulation/),
      radiators:signal(/радиатор|radiator/),
      floor:signal(/т[её]пл.*пол|floor/),
      circulation:signal(/циркуляц|circulation/),
      dhw:this._dailyOverviewModel(items).dhw.item,
    };
  };
  const signalValue=item=>missing(item?.state)?'Нет данных':['on','heating','active','running'].includes(item.state.state)?'Включено':['off','idle','standby'].includes(item.state.state)?'Выключено':'Состояние неизвестно';
  p._htEquipment=function(items,{embedded=false,statisticsSources=[],boilers=this._boilerIndicators?.(items)}={}){
    const m=this._htEquipmentModel(items);
    const relocated=item=>Boolean(item && statisticsSources.includes(item.entry.entity_id));
    const dhwStatus=this._dhwStateV096(items.filter(i=>/гвс|dhw/.test(ownText(i))));
    const pair=(a,b)=>'<div class="ht-values"><div><small>Подача</small><strong>'+value(a)+
      '</strong></div><div><small>Обратка</small><strong>'+value(b)+'</strong></div></div>';
    const errors=pattern=>{
      const sources=items.filter(i=>pattern.test(ownText(i))&&/ошиб|error|fault/.test(ownText(i)));
      return sources.length?sources.map(i=>line('Ошибки',value(i))).join(''):line('Ошибки','Нет данных');
    };
    const source=(label,item)=>line(label,esc(item?.entry.entity_id || 'Источник не определён'));
    const signalLine=(name,signal,on,off)=>{
      if(signal?.state && statisticsSources.includes(signal.entityId))return '';
      const state=signal?.state==='on'?on:signal?.state==='off'?off:'Нет данных';
      const reason=signal?.reason===state?null:signal?.reason;
      return line(name,[state,signal?.entityId,reason].filter(Boolean).map(esc).join(' · '));
    };
    const boilerSignals=boiler=>signalLine('Пламя горелки',boiler?.flame,'Есть','Нет')+
      signalLine('Контур ZONT',boiler?.circuit,'Активен','Неактивен');
    const card=(key,header,body,diagnostics)=>'<div class="ht-card"><div class="ht-pad"><div class="ht-head">'+header+
      '</div>'+body+'</div>'+inlineDetail(key,diagnostics)+'</div>';
    const main=card('boiler','<span>Котёл 1</span><span class="ht-status">Основной</span>',
      '<small>Отопление и ГВС</small>'+pair(m.supply,m.ret),
      boilerSignals(boilers?.main)+(!relocated(m.modulation)?line('Модуляция',value(m.modulation)):'')+
      errors(/основн|main|[eе]bus/)+source('Источник подачи',m.supply)+source('Источник обратки',m.ret));
    const reserve=card('reserve-diagnostics','<span>Котёл 2</span><span class="ht-status">Резерв</span>',
      line('Температура',value(m.reserve)),boilerSignals(boilers?.reserve)+
      errors(/резерв|reserve/)+source('Источник температуры',m.reserve));
    const circuits=[['radiators','Радиаторы',m.radiators],['floor','Тёплый пол',m.floor]].map(([key,name,item])=>
      card(key+'-diagnostics',name,'<div class="ht-foot">'+signalValue(item)+'</div>',source('Источник состояния',item))).join('');
    const water=card('dhw-diagnostics','<span>Горячая вода</span><span>'+value(m.dhw)+'</span>',
      line('Циркуляция',signalValue(m.circulation))+(dhwStatus?line(this._dhwSignalV096(dhwStatus)==='readiness'?'Готовность':'Состояние ГВС',esc(this._dhwStatusV096(dhwStatus))):''),
      source('Источник температуры ГВС',m.dhw)+source('Источник циркуляции',m.circulation));
    const scheme=items.length?detail('scheme','Гидравлическая схема',this._systemOverviewV089(items,boilers)):'';
    return (embedded?'<h3 class="bs-equipment-title">Оборудование</h3>':title('Оборудование'))+'<div class="ht-equipment-cards">'+main+reserve+'<div class="ht-grid">'+circuits+'</div>'+water+'</div>'+scheme;
  };
  p._htHistoryData=function(items){
    const days=this.__htPeriod===7?7:1, m=this._htEquipmentModel(items), {floors,outdoor}=this._dailyOverviewModel(items);
    const ids=[...new Set([...floors.map(floor=>floor.item),outdoor.item,m.dhw,m.radiators,m.floor].filter(Boolean).map(i=>i.entry.entity_id))];
    const key=days+':'+ids.join(',');
    const current=this.__htHistory;
    if(current?.key!==key || this.__htHistoryDirty){
      this.__htHistoryDirty=false;
      const previous=current?.key===key && current.data.length ? current : null;
      const request=(this.__htRequest||0)+1;this.__htRequest=request;
      const end=Date.now(),start=end-days*86400000;
      this.__htHistory={...(previous || {key,start,end,data:[]}),loading:true,error:null};
      if(!ids.length){this.__htHistory.loading=false;return this.__htHistory;}
      Promise.resolve().then(()=>this._hass.callApi('GET',`history/period/${new Date(start).toISOString()}?filter_entity_id=${encodeURIComponent(ids.join(','))}&end_time=${encodeURIComponent(new Date(end).toISOString())}`))
        .then(data=>{if(this.__htRequest===request)this.__htHistory={key,start,end,loading:false,data:Array.isArray(data)?data:[],error:null};})
        .catch(error=>{if(this.__htRequest===request)this.__htHistory={...(previous || {key,start,end,data:[]}),loading:false,error:String(error?.message||error)};})
        .finally(()=>{if(this.__htRequest===request)this._queue();});
    }
    return this.__htHistory;
  };
  p._htChart=function(samples,range,unit){
    const points=samples.map(s=>({t:Date.parse(s.last_updated||s.last_changed),v:missing(s)?null:num(s.state)})).filter(s=>Number.isFinite(s.t)).sort((a,b)=>a.t-b.t);
    const values=points.filter(s=>s.t>=range.start&&s.t<=range.end&&s.v!==null).map(s=>s.v);
    if(!values.length)return warning('Нет измерений за выбранный период');
    const [min,max]=values.reduce((r,v)=>[Math.min(r[0],v),Math.max(r[1],v)],[Infinity,-Infinity]);
    const pad=Math.max(.5,(max-min)*.15),lo=min-pad,hi=max+pad;
    let d='',pen=false;
    for(const s of points){if(s.t<range.start||s.t>range.end||s.v===null){pen=false;continue;}d+=`${pen?'L':'M'}${(44+(s.t-range.start)/(range.end-range.start)*280).toFixed(1)},${(116-(s.v-lo)/(hi-lo)*96).toFixed(1)} `;pen=true;}
    return `<svg class="ht-chart" viewBox="0 0 348 158" role="img" aria-label="Температура, ${esc(unit)}"><title>История измерений</title><rect x="44" y="20" width="280" height="96" fill="none" stroke="var(--divider-color)"/><text x="2" y="24">${hi.toFixed(1)}</text><text x="2" y="116">${lo.toFixed(1)}</text><text x="44" y="147">${range.end-range.start>86400000?'7 дн':'24 ч'} назад</text><text x="324" y="147" text-anchor="end">Сейчас</text><path d="${d}" fill="none" stroke="var(--primary-color)" stroke-width="2"/></svg><div class="ht-range">${fmt(min)}–${fmt(max)} ${esc(unit)} · диапазон измерений</div>`;
  };
  p._htActivity=function(samples,range){
    const ordered=samples.map(s=>({...s,t:Date.parse(s.last_updated||s.last_changed)})).filter(s=>Number.isFinite(s.t)).sort((a,b)=>a.t-b.t);
    if(!ordered.length)return '<small>Нет истории сигнала</small>';
    const segments=ordered.map((s,i)=>{const start=Math.max(range.start,s.t),end=Math.min(range.end,ordered[i+1]?.t||range.end);if(missing(s)||!['on','active','running','heating'].includes(s.state)||end<=start)return '';return `<i style="left:${(start-range.start)/(range.end-range.start)*100}%;width:${(end-start)/(range.end-range.start)*100}%"></i>`;}).join('');
    return `<div class="ht-band" role="img" aria-label="Подтверждённые интервалы включения">${segments}</div>`;
  };
  p._htHistory=function(items){
    const selected=['floor1','floor2','dhw','outside'].includes(this.__htMetric)?this.__htMetric:'floor1',days=this.__htPeriod===7?7:1;
    const button=(key,name,attr,on)=>`<button type="button" class="zont-button" ${attr}="${key}" aria-pressed="${on}">${name}</button>`;
    const controls=`<div class="ht-filters"><div class="ht-pills">${[['floor1','1 этаж'],['floor2','2 этаж'],['outside','На улице'],['dhw','ГВС']].map(([key,name])=>button(key,name,'data-ht-metric',selected===key)).join('')}</div><div class="ht-pills">${button(1,'24 ч','data-ht-period',days===1)}${button(7,'7 дн','data-ht-period',days===7)}</div></div>`;
    const history=this._htHistoryData(items),m=this._htEquipmentModel(items),{floors,outdoor}=this._dailyOverviewModel(items);
    if(history.loading && !history.data.length)return title('История')+controls+warning('Загружаю историю…');
    if(history.error && !history.data.length)return title('История')+controls+warning('История недоступна: '+history.error);
    const item={floor1:floors[0].item,floor2:floors[1].item,outside:outdoor.item,dhw:m.dhw}[selected];
    const series=id=>history.data.find(s=>s[0]?.entity_id===id)||[];
    const name={floor1:floors[0].note,floor2:floors[1].note,outside:'Уличный датчик',dhw:'Горячая вода'}[selected];
    return title('История')+controls+`<div class="ht-history-body"><div class="ht-card ht-pad"><div class="ht-head"><span>${name}</span><span>${value(item)}</span></div>${this._htChart(series(item?.entry.entity_id),history,item?.state?.attributes?.unit_of_measurement||'°C')}</div><div class="ht-history-activity"><h3>Активность контуров</h3><div class="ht-card ht-pad">`+
      [['Радиаторы',m.radiators],['Тёплый пол',m.floor]].map(([name,item])=>`<small>${name}</small>${this._htActivity(series(item?.entry.entity_id),history)}`).join('')+'</div>'+'<small>Полосы означают включение контура. Пропуски не считаются нормальной работой.</small></div></div>'+
      (history.error ? warning('Не удалось обновить историю. Показаны последние данные.') : '');
  };
  p._content=function(active,items){
    if(active.id==='overview')return baseContent.call(this,active,items);
    let html;
    if(active.id==='statistics'||active.id==='history'){
      const sections=[['statistics','Сводка'],['history','История']];
      const buttons=sections.map(([id,label])=>
        `<button type="button" class="zont-button" data-ht-section="${id}" aria-pressed="${active.id===id}">${label}</button>`).join('');
      html=`<div class="ht-pills ht-section-choice" role="group" aria-label="Раздел статистики">${buttons}</div>`+
        (active.id==='statistics'?this._htStatistics(items):this._htHistory(items));
    }else if(active.id==='settings'){
      html=title('Настройка')+`<section class="ht-card ht-pad ht-settings">
        <h3>Вид панели</h3>
        <div class="ht-pills" role="group" aria-label="Вид панели">${this._zontViewButtons(true)}</div>
        <small>Авто подбирает вид по ширине панели. Выбор сохраняется в этом браузере.</small>
      </section>`;
    }else if(active.id==='zones'){
      html=this._htZones(this._dailyZones());
    }else{
      html=this._htClimate();
    }
    return `${styles}<div class="ht">${html}</div>`;
  };
})();
// END custom_components/zont_local/frontend/heating-detail-tabs.js
// BEGIN custom_components/zont_local/frontend/boiler-statistics.js
// Statistics are collected by the integration even when this panel is closed.
(() => {
  const p = customElements.get('zont-local-panel').prototype;
  const esc = value => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  const finite = value => typeof value === 'number' && Number.isFinite(value);
  const number = value => finite(value) ? value.toLocaleString('ru', {maximumFractionDigits: 1}) : 'Нет данных';
  const duration = seconds => {
    if (!finite(seconds)) return 'Нет данных';
    const total = Math.max(0, Math.round(seconds));
    if (total < 60) return `${total}\u00a0с`;
    const minutes = Math.floor(total / 60), hours = Math.floor(minutes / 60);
    if (hours) return `${hours}\u00a0ч${minutes % 60 ? ` ${minutes % 60}\u00a0мин` : ''}`;
    return `${minutes}\u00a0мин${total % 60 ? ` ${total % 60}\u00a0с` : ''}`;
  };
  const daysOf = panel => [1, 7, 30].includes(panel.__bsDays) ? panel.__bsDays : 1;
  const operatingSignals = {
    ebus_modulation: {
      label:'Модуляция eBUS', meaning:'Контроллер сообщает работу горелки при модуляции выше 0 %. Значение 0 % означает, что горелка выключена.',
      count:'Запуски горелки', countOf:'запусков горелки', time:'Время работы горелки', mean:'Средний цикл горелки',
      short:'Короткие циклы горелки', shortSeries:'коротких циклов горелки', transition:'Переходы от 0 % к модуляции выше 0 %',
    },
    relay_8: {
      label:'Реле № 8 ZONT', meaning:'Замкнутое реле означает команду на включение электрокотла. Для подтверждения нагрева нужен отдельный сигнал тока или мощности.',
      count:'Замыкания реле', countOf:'замыканий реле', time:'Время замыкания реле', mean:'Среднее время замыкания',
      short:'Короткие включения реле', shortSeries:'коротких включений реле', transition:'Переходы от разомкнутого к замкнутому состоянию',
    },
  };
  const historicalSignals = {
    burner: {
      label:'Подтверждённый сигнал горелки', count:'Розжиги', countOf:'розжигов', time:'Время горения', mean:'Средний цикл',
      short:'Короткие циклы', shortSeries:'коротких циклов', transition:'Наблюдаемые переходы выкл. → вкл.',
    },
    activity: {
      label:'Активность котлового контура ZONT', count:'Включения', countOf:'включений', time:'Время активности', mean:'Среднее включение',
      short:'Короткие включения', shortSeries:'коротких включений контура', transition:'Наблюдаемые переходы выкл. → вкл.',
    },
  };
  const formatStamp = (stamp, hass) => new Date(stamp).toLocaleString('ru', {
    day:'2-digit', month:'2-digit', hour:'2-digit', minute:'2-digit', timeZone:hass?.config?.time_zone,
  });
  const styles = `<style>
    .bs-controls{margin-top:12px}
    .bs-head{display:flex;justify-content:space-between;align-items:center;gap:12px;margin:17px 0 10px}
    .bs-head strong{font-size:17px}.bs-live{font-size:12px;text-align:right;color:var(--secondary-text-color)}
    .bs-note{border-radius:13px;padding:12px 14px;margin:10px 0;background:var(--secondary-background-color);font-size:13px;line-height:1.55;overflow-wrap:anywhere}
    .bs-note strong{display:block;font-weight:600}.bs-note.warn{background:color-mix(in srgb,var(--warning-color,#d78c35) 13%,var(--card-background-color))}
    .bs-note.good{background:color-mix(in srgb,var(--success-color,#238b45) 12%,var(--card-background-color))}
    .bs-metrics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:14px 0}
    .bs-metric{min-width:0;border:1px solid var(--divider-color);border-radius:14px;padding:13px;background:var(--card-background-color)}
    .bs-metric>span{display:block;font-size:12px;color:var(--secondary-text-color);line-height:1.4;min-height:34px}
    .bs-metric>strong{display:block;font-size:23px;font-weight:600;line-height:1.25;font-variant-numeric:tabular-nums;overflow-wrap:anywhere;margin:7px 0}
    .bs-metric>small{display:block;font-size:12px;line-height:1.45}.bs-coverage{font-size:12px;color:var(--secondary-text-color);line-height:1.55;margin-bottom:12px}
    .bs-chart{display:block;width:100%;height:auto}.bs-chart text{font-size:12px;fill:var(--secondary-text-color)}
    .bs-equipment-title{font-size:20px!important;color:var(--primary-text-color)!important;margin:24px 0 12px!important}
    .bs-equipment{border-top:1px solid var(--divider-color);margin-top:22px;padding-top:1px}
    .bs-source{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:10px;padding:9px 0;font-size:12px;border-bottom:1px solid var(--divider-color)}
    .bs-source:last-child{border:0}.bs-source span{color:var(--secondary-text-color)}.bs-source strong{font-weight:500;overflow-wrap:anywhere;text-align:right}
    .nikas-shell[data-zont-header="wide"] .bs-metrics{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:7px 0}
    .nikas-shell[data-zont-header="wide"] .bs-metric{padding:7px 9px;border-radius:10px}
    .nikas-shell[data-zont-header="wide"] .bs-metric>span{min-height:0}
    .nikas-shell[data-zont-header="wide"] .bs-metric>strong{margin:3px 0;font-size:21px}
    .nikas-shell[data-zont-header="wide"] .bs-head{margin:6px 0}
    .nikas-shell[data-zont-header="wide"] .bs-note{padding:6px 9px;margin:6px 0}
    .nikas-shell[data-zont-header="wide"] .bs-coverage{margin-bottom:5px}
    .nikas-shell[data-zont-header="wide"] .bs-chart{max-block-size:190px}
    .nikas-shell[data-zont-header="wide"] .bs-equipment{margin-top:9px}
    .nikas-shell[data-zont-header="wide"] .bs-equipment-title{margin:8px 0 6px!important}
    @container nikas-panel (max-width:359px){.bs-metrics{gap:8px}.bs-metric{padding:10px}.bs-metric>strong{font-size:20px}}
  </style>`;

  const oldTabFromLocation = p._tabFromLocation;
  p._tabFromLocation = function() {
    const tab = oldTabFromLocation.call(this);
    return tab === 'equipment' || globalThis.location?.hash === '#equipment' ? 'statistics' : tab;
  };
  const oldLoad = p._load;
  p._load = function(force = false) {
    if (force) {
      this.__bsDirty = true;
      this.__bsGeneration = (this.__bsGeneration || 0) + 1;
    }
    return oldLoad.call(this, force);
  };
  const oldBind = p._bindWorkActionsV095;
  p._bindWorkActionsV095 = function(view) {
    oldBind.call(this, view);
    if (view.__bsBound) return;
    view.__bsBound = true;
    view.addEventListener('click', event => {
      const button = event.target.closest?.('button[data-bs-days],button[data-bs-boiler]');
      if (!button || !view.contains(button)) return;
      if (button.dataset.bsDays && [1, 7, 30].includes(Number(button.dataset.bsDays))) {
        this.__bsDays = Number(button.dataset.bsDays);
      }
      if (['main', 'reserve'].includes(button.dataset.bsBoiler)) this.__bsBoiler = button.dataset.bsBoiler;
      this._queue();
    });
  };
  const oldRender = p._render;
  p._render = function() {
    oldRender.call(this);
    if (this.__zontShellV095?.active === 'statistics' && !this.__bsTimer) {
      this.__bsTimer = setTimeout(() => {
        this.__bsTimer = null;
        if (this.isConnected && this.__zontShellV095?.active === 'statistics') this._queue();
      }, 60000);
    } else if (this.__zontShellV095?.active !== 'statistics' && this.__bsTimer) {
      clearTimeout(this.__bsTimer);
      this.__bsTimer = null;
    }
  };
  const oldDisconnect = p.disconnectedCallback;
  p.disconnectedCallback = function() {
    clearTimeout(this.__bsTimer);
    this.__bsTimer = null;
    this.__bsDirty = true;
    this.__bsGeneration = (this.__bsGeneration || 0) + 1;
    return oldDisconnect.call(this);
  };

  p._boilerStatisticsData = function() {
    const days = daysOf(this), current = this.__bsData;
    if (current?.days === days && !this.__bsDirty &&
        (current.loading || Date.now() - current.fetchedAt < 60000)) return current;
    this.__bsDirty = false;
    const generation = (this.__bsGeneration || 0) + 1;
    this.__bsGeneration = generation;
    const accepted = current?.days === days ? current.data : null;
    this.__bsData = {days, data: accepted, contextData: current?.data || current?.contextData,
      loading: true, error: null, fetchedAt: 0};
    Promise.resolve().then(() => {
      if (!this._hass?.callWS) throw new Error('Сервис статистики недоступен');
      return this._hass.callWS({type: 'zont_local/boiler_statistics', days});
    }).then(data => {
      if (this.__bsGeneration !== generation) return;
      if (data?.days !== days || !Array.isArray(data.boilers)) throw new Error('Некорректный ответ статистики');
      this.__bsData.data = data;
    }).catch(error => {
      if (this.__bsGeneration === generation) this.__bsData.error = String(error?.message || error);
    }).finally(() => {
      if (this.__bsGeneration !== generation) return;
      this.__bsData.loading = false;
      this.__bsData.fetchedAt = Date.now();
      this._queue();
    });
    return this.__bsData;
  };

  p._boilerCountChart = function(summary, signal) {
    const buckets = Array.isArray(summary?.buckets) ? summary.buckets : [];
    if (!buckets.length || !buckets.some(b => b.known_seconds > 0)) {
      return '<div class="bs-note" style="min-height:120px">Нет наблюдений для графика</div>';
    }
    const max = Math.max(1, ...buckets.map(b => finite(b.activations) ? b.activations : 0));
    const span = 286 / buckets.length;
    const format = at => finite(at) ? esc(formatStamp(at * 1000, this._hass)) : 'Нет данных';
    const bars = buckets.map((bucket, i) => {
      const x = 35 + span * i, width = Math.max(2, span * .68);
      const value = bucket.known_seconds > 0 && finite(bucket.activations) ? bucket.activations : null;
      const partial = value !== null && bucket.known_seconds < bucket.end - bucket.start - 1;
      const height = value === null ? 3 : Math.max(1, value / max * 95);
      const label = `${format(bucket.start)}: ${value === null ? 'нет данных' : `${value} ${signal.countOf}`}. ${partial ? 'Неполные данные. ' : ''}Учтено ${duration(bucket.known_seconds)} из ${duration(bucket.end-bucket.start)}`;
      const fill = value === null ? 'var(--secondary-text-color)' : partial ? 'var(--warning-color,#d78c35)' : 'var(--primary-color)';
      return `<rect x="${x.toFixed(2)}" y="${(117-height).toFixed(2)}" width="${width.toFixed(2)}" height="${height.toFixed(2)}" rx="1" fill="${fill}" opacity="${value === null ? '.4' : '.85'}"><title>${label}</title></rect>`;
    }).join('');
    return `<svg class="bs-chart" viewBox="0 0 348 155" role="img" aria-label="${signal.count} по интервалам"><title>${signal.count} по интервалам</title><path d="M32 20 V118 H326" fill="none" stroke="var(--divider-color)"/><text x="3" y="25">${max}</text><text x="12" y="119">0</text>${bars}<text x="34" y="143">${daysOf(this) === 1 ? '24 ч' : `${daysOf(this)} дн`} назад</text><text x="325" y="143" text-anchor="end">Сейчас</text></svg><small>Оранжевые отметки показывают неполные интервалы, серые показывают пропуски. В подсказке указано время наблюдения.</small>`;
  };

  p._htStatistics = function(items) {
    const days = daysOf(this), selected = this.__bsBoiler === 'reserve' ? 'reserve' : 'main';
    const state = this._boilerStatisticsData(), data = state.data || state.contextData;
    const boilers = this._boilerIndicators?.(items);
    const indicator = boilers?.[selected];
    const button = (attribute, key, label, active) => `<button type="button" class="zont-button" ${attribute}="${key}" aria-pressed="${active}">${label}</button>`;
    const controls = '<div class="ht-filters"><div class="ht-pills bs-controls" aria-label="Котёл">' +
      button('data-bs-boiler','main','Основной',selected==='main') + button('data-bs-boiler','reserve','Резервный',selected==='reserve') + '</div>' +
      '<div class="ht-pills bs-controls" aria-label="Период">' + [[1,'24 часа'],[7,'7 дней'],[30,'30 дней']].map(([key,label]) =>
        button('data-bs-days',key,label,days===key)).join('') + '</div></div>';
    const boiler = data?.boilers?.find(b => b.id === selected);
    const operating = operatingSignals[boiler?.signal_kind];
    const source = boiler?.source || {};
    const work = indicator?.work;
    const statisticsSources = [];
    if (state.data && !state.error && boiler) {
      const liveSignal = indicator?.flame?.state ? indicator.flame : indicator?.circuit;
      if (!operating && liveSignal?.state && liveSignal.entityId === source.entity_id && typeof boiler.current?.active === 'boolean') {
        statisticsSources.push(liveSignal.entityId);
      }
      if (source.modulation_entity_id && (operating ? work?.entityId === source.modulation_entity_id && finite(work?.state) : finite(boiler.current?.modulation))) {
        statisticsSources.push(source.modulation_entity_id);
      }
    }
    const equipment = `<section class="bs-equipment" data-equipment-section>${this._htEquipment(items, {embedded:true,statisticsSources,boilers})}</section>`;
    const base = styles + '<h2 class="ht-title">Статистика котла</h2>' + controls;
    if (!data) {
      return base + `<div class="bs-note" role="status">${state.error ? 'Статистика недоступна: ' + esc(state.error) : 'Загружаю статистику…'}</div>` + equipment;
    }
    if (!boiler) return base + '<div class="bs-note">Нет данных выбранного котла</div>' + equipment;
    // Keep source details mounted during a period change, without presenting
    // the previous period's aggregates under the newly selected period.
    const s = state.data ? boiler.summary || {} : {};
    const signal = operating || historicalSignals[boiler.signal_kind] || historicalSignals.activity;
    const burner = boiler.signal_kind === 'burner' || boiler.signal_kind === 'ebus_modulation';
    const relay = boiler.signal_kind === 'relay_8';
    const known = finite(s.known_seconds) && s.known_seconds > 0;
    const stale = Boolean(state.error) || !state.data;
    const received = Date.parse(data.generated_at);
    const stamp = Number.isFinite(received) ? formatStamp(received, this._hass) : 'время неизвестно';
    const live = (operating ? work?.label : indicator?.label) || 'Нет данных';
    const currentKnown = boiler.current?.active != null && (!operating || work?.entityId === source.entity_id && work?.state != null);
    const collectionIssue = ['storage_error','starting'].includes(data.collection_status);
    let status;
    const recentCoverage = finite(s.recent_coverage_percent) ? s.recent_coverage_percent : 0;
    if (state.error) status = '<strong>Данные не обновлены</strong>Текущее состояние по сохранённой статистике не оценивается.';
    else if (!state.data && state.loading) status = '<strong>Загружаю статистику…</strong>Ожидаю данные выбранного периода.';
    else if (data.collection_status === 'storage_error') status = '<strong>Ошибка сохранения статистики</strong>Наблюдения показаны, но сохранение истории пока не подтверждено.';
    else if (data.collection_status === 'starting') status = '<strong>Сбор статистики запускается</strong>Загружаю сохранённую историю.';
    else if (!known) status = operating ? '<strong>Недостаточно данных по текущему источнику</strong>Показатели появятся после получения достоверных наблюдений.' : '<strong>Недостаточно данных</strong>Статистика появится после получения достоверных наблюдений.';
    else if (s.cycling_detected) status = `<strong>Обнаружена серия ${signal.shortSeries}</strong>Не менее трёх завершённых коротких включений за последний час.`;
    else if (!burner && !relay) status = '<strong>Учёт активности контура</strong>Нет подтверждённых данных о пламени. Тактование горелки не оценивается.';
    else if (recentCoverage < 95 || !currentKnown) status = `<strong>Данные за последний час неполные</strong>В известных интервалах серия ${signal.shortSeries} не обнаружена.`;
    else status = `<strong>Серии ${signal.shortSeries} не обнаружены</strong>Оценка по наблюдениям за последний час.`;
    const tone = state.error || data.collection_status === 'storage_error' || known && s.cycling_detected ? ' warn' : !stale && !collectionIssue && known && (burner || relay) && recentCoverage >= 95 && currentKnown ? ' good' : '';
    const threshold = finite(data.short_cycle_seconds) ? data.short_cycle_seconds : 180;
    const metric = (label, text, note) => `<div class="bs-metric"><span>${label}</span><strong>${text}</strong><small>${note}</small></div>`;
    const val = key => known ? s[key] : null;
    const metrics = '<div class="bs-metrics" data-boiler-metrics>' +
      metric(signal.count, number(val('activations')), signal.transition) +
      metric(signal.time, duration(val('active_seconds')), 'В пределах выбранного периода') +
      metric(signal.mean, duration(val('mean_cycle_seconds')), known ? `${number(s.completed_cycles)} завершённых циклов` : 'Только завершённые циклы') +
      metric(signal.short, number(val('short_cycles')), `Продолжительность < ${duration(threshold)}`) +
      metric('Доля активности', finite(val('duty_percent')) ? number(s.duty_percent) + ' %' : 'Нет данных', 'От времени с достоверными данными') +
      (relay ? '' : metric('Средняя модуляция', finite(val('modulation_percent')) ? number(s.modulation_percent) + ' %' : 'Нет данных', burner ? 'С учётом времени работы горелки' : 'С учётом времени активности')) + '</div>';
    const line = (name, value) => `<div class="bs-source"><span>${esc(name)}</span><strong>${esc(value || 'Нет данных')}</strong></div>`;
    const priorPeriods = Array.isArray(boiler.previous_sources) ? boiler.previous_sources : [];
    const priorRows = (state.data ? priorPeriods : []).map(previous => {
      const observed = previous.summary || {};
      const priorSignal = operatingSignals[previous.signal_kind] || historicalSignals[previous.signal_kind];
      const end = finite(previous.ended_at) ? ` · до ${formatStamp(previous.ended_at * 1000, this._hass)}` : '';
      return line((priorSignal?.label || 'Прежний сигнал ZONT') + end,
        `${priorSignal?.time || 'Время активности'} ${duration(observed.active_seconds)} · ${priorSignal?.count || 'Переходы выкл. → вкл.'} ${number(observed.activations)} · ${duration(observed.known_seconds)} с данными`);
    }).join('');
    const priorContent = priorRows ? priorRows + '<small>Прежний сигнал ZONT мог отражать состояние контура или горелки. Наблюдения по каждому источнику показаны отдельно.</small>'
      : state.loading && priorPeriods.length ? '<small>Загружаю историю выбранного периода…</small>' : '';
    const previous = priorContent ? `<details class="ht-card" data-detail="statistics-previous-${selected}"><summary>История по прежним источникам</summary><div class="ht-detail">${priorContent}</div></details>` : '';
    const notification = data.notification_status === 'unsupported' ? 'Центр не поддерживает события котла' : 'Центр уведомлений не подключён';
    const modulation = operating ? work?.reading : finite(boiler.current?.modulation) ? `${number(boiler.current.modulation)} %` : null;
    const diagnostics = `<details class="ht-card" data-detail="statistics-${selected}"><summary>Источники и качество данных</summary><div class="ht-detail">` +
      line('Сигнал', signal.label) + line('Сущность', source.entity_id) +
      (operating && work?.reason ? line('Текущее показание', work.reason) : '') +
      (relay ? '' : line('Доступность контроллера', source.online_entity_id) + line('Разделение отопления и ГВС', source.mode_entity_id ? 'Есть источник режима' : 'Нет подтверждённого режима горелки') +
        (operating ? '' : line('Источник модуляции', source.modulation_entity_id)) +
        line(stale && !operating ? 'Модуляция в последних данных' : 'Модуляция сейчас', modulation) +
        line('Время с модуляцией', duration(val('modulation_known_seconds')))) +
      line('Короткий цикл', `< ${duration(threshold)} · порог в параметрах интеграции`) +
      line('Уведомления', notification) +
      '<small>Состояние при запуске HA и после потери связи не считается включением. Разрывы исключены из времени наблюдения. При редком опросе короткое включение может не попасть в историю.</small></div></details>';
    const refreshText = state.error ? `Не удалось обновить статистику: ${esc(state.error)}. ${state.data ? `Последние данные статистики: ${esc(stamp)}.` : 'Нет данных выбранного периода.'}` :
      state.loading ? 'Обновляю данные…' : '';
    const refresh = `<div class="${state.error ? 'bs-note warn' : 'bs-coverage'}" role="status">${refreshText}</div>`;
    const warnings = Array.isArray(boiler.warnings) ? boiler.warnings.filter(Boolean).map(w => `<div class="bs-note">${esc(w)}</div>`).join('') : '';
    return base + `<div class="bs-head"><strong>${esc(boiler.name)}</strong><span class="bs-live">${esc(live)}</span></div>` +
      (operating ? `<div class="bs-coverage">${operating.meaning}</div>` : '') +
      `<div class="bs-note${tone}" role="status">${status}</div>` + refresh +
      `<div class="bs-coverage">Учтено ${number(known ? s.coverage_percent : 0)} % периода · ${duration(known ? s.known_seconds : 0)} с данными</div>` + metrics +
      `<section class="ht-card ht-pad"><div class="ht-head">${signal.count} по интервалам</div>${this._boilerCountChart(s, signal)}</section>` +
      `<div>${previous}</div><div>${warnings}</div>` + diagnostics + equipment;
  };
})();
// END custom_components/zont_local/frontend/boiler-statistics.js
