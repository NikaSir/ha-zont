const assert = require("node:assert");
const fs = require("node:fs");
const vm = require("node:vm");

const fullSource = fs.readFileSync("custom_components/zont_local/frontend/zont-ui.js", "utf8");
assert.match(fullSource, /Standalone semantic ZONT panel/, "standalone bundle must embed the generic renderer");
assert.match(fullSource, /const ELEMENT_NAME = "zont-local-panel"/, "ZONT must use its integration-owned custom element");
assert.doesNotMatch(fullSource, /nikas-generated-zont/, "ZONT must not reuse the retired shared custom element");
assert.doesNotMatch(fullSource, /^import\s+/m, "standalone bundle must not use runtime imports");
assert.doesNotMatch(fullSource, /["'](?:sensor|binary_sensor)\.nikas_h2000_pro_/, "frontend must not bind installation-specific entity IDs");
assert.doesNotMatch(fullSource, /const CONTROLLER_FACTS/, "controller facts must come from the HA device registry");
const appMarker = "// ZONT UI v0.9.6";
const appOffset = fullSource.indexOf(appMarker);
assert.ok(appOffset >= 0, "standalone bundle must contain the approved ZONT application layer");
let source = fullSource.slice(appOffset);

class FakeElement {}

FakeElement.prototype._render = function render() {};
FakeElement.prototype._role = function role(item) { return item.role || "other"; };
FakeElement.prototype._meterScale = function meterScale() { return [5, 75]; };
FakeElement.prototype._boilerSet = function boilerSet() { return {}; };
FakeElement.prototype._text = function text(item) { return item.text || ""; };
FakeElement.prototype._isProblem = function isProblem(item) {
  return ["unknown", "unavailable"].includes(String(item?.state?.state));
};
FakeElement.prototype._isInactive = function isInactive(item) {
  return ["off", "0", "false"].includes(String(item?.state?.state).toLowerCase());
};
FakeElement.prototype._isActive = function isActive(item) {
  return ["on", "1", "true"].includes(String(item?.state?.state).toLowerCase());
};
FakeElement.prototype._stateText = function stateText(item) {
  return String(item?.state?.state || "Нет данных");
};
FakeElement.prototype._config = function config() {
  return { source: { transport: { kind: "unknown", confirmed: false, evidence: "upstream_entities_do_not_expose_transport" } } };
};

vm.runInNewContext(source, {
  customElements: {
    get: () => FakeElement,
    whenDefined: async () => FakeElement,
  },
  console,
});

const panel = new FakeElement();
const item = (state, role = "error", text = "") => ({ role, text, state: { state } });

for (const clear of ["0", "0.0", "0,0", "off", "Нет ошибок", "no errors"]) {
  assert.equal(panel._isActiveErrorV089(item(clear)), false, `clear error state: ${clear}`);
}
assert.equal(panel._isActiveErrorV089(item("12")), true);
assert.equal(panel._isActiveErrorV089(item("unavailable")), false);

assert.equal(panel._mixerState(item("off"), item("off")), "Неподвижен");
assert.equal(panel._mixerState(item("on"), item("off")), "Открывается");
assert.equal(panel._mixerState(item("off"), item("on")), "Закрывается");
assert.equal(panel._mixerState(item("on"), item("on")), "Ошибка сигналов");
assert.equal(panel._mixerState(item("unavailable"), item("off")), "Нет данных");

for (const missing of [undefined, item(""), item("   "), item("unknown"), item("unavailable")]) {
  assert.equal(panel._number(missing), null, "missing numeric states must not become zero");
}
assert.equal(panel._number(item("0")), 0, "an explicit numeric zero must remain valid");
assert.equal(panel._number(item("44,5")), 44.5);
// DHW discovery and labels are covered against the full production element in
// test_zont_dhw_truth.cjs, without substituting its state/discovery methods.

const usableTelemetry = [item("22")];
assert.deepEqual(
  panel._connectionStatusV096(usableTelemetry, item("on")),
  { offline: false, unknown: true, text: "Нет данных", tone: "unknown", reason: "Канал связи с контроллером не подтверждён" },
  "online alone must not be presented as a local transport",
);
panel._config = () => ({ source: { transport: { kind: "local", confirmed: true, evidence: "integration-owned local API" } } });
assert.equal(panel._connectionStatusV096(usableTelemetry, item("on")).text, "Локально");
panel._config = () => ({ source: { transport: { kind: "local", confirmed: true, evidence: "" } } });
assert.equal(panel._connectionStatusV096(usableTelemetry, item("on")).text, "Нет данных", "a transport claim without evidence must fail closed");
panel._config = () => ({ source: { transport: { kind: "cloud", confirmed: true, evidence: "integration-owned cloud API" } } });
assert.equal(panel._connectionStatusV096(usableTelemetry, item("on")).text, "Облако");
panel._config = () => ({ source: { transport: { kind: "reserve", confirmed: true, evidence: "integration-owned reserve path" } } });
assert.deepEqual(panel._connectionStatusV096(usableTelemetry, item("on")).text, "Резерв");
assert.equal(panel._connectionStatusV096(usableTelemetry, item("off")).text, "Нет связи");

assert.deepEqual(panel._meterScale(item("2.6", "pressure_dhw")), [0, 6]);
assert.deepEqual(panel._meterScale(item("1.7", "pressure_system")), [0, 3]);
assert.deepEqual(panel._meterScale(item("25", "temperature", "тёплый пол")), [0, 45]);

assert.match(source, /class="z82-loop-pump/, "DHW circulation pump must be a physical line node");
assert.match(source, /z82-pump-art[\s\S]{0,160}<ha-icon icon="mdi:pump"/, "heating circuit status rows must use a pump symbol");

const panelManifest = JSON.parse(fs.readFileSync("custom_components/zont_local/frontend/panel_manifest.json", "utf8"));
const integrationManifest = JSON.parse(fs.readFileSync("custom_components/zont_local/manifest.json", "utf8"));
assert.equal(panelManifest.ui_version, integrationManifest.version, "panel and integration manifest versions must match");
assert.equal(panelManifest.shell_version, "2.1");
assert.equal(panelManifest.title, "Отопление");
assert.equal(panelManifest.path, "/dashboard-zont");
assert.equal(panelManifest.owner, "zont_local");
assert.equal(panelManifest.safe_return_route, "/home/overview");
for (const asset of panelManifest.assets) {
  const path = `custom_components/zont_local/frontend/${asset.path}`;
  assert.ok(fs.existsSync(path), `declared panel asset must exist: ${path}`);
  assert.match(source, new RegExp(asset.path.split("/").at(-1).replaceAll(".", "\\.")), `frontend must reference ${asset.path}`);
}

const integrationSource = fs.readFileSync("custom_components/zont_local/__init__.py", "utf8");
const constantsSource = fs.readFileSync("custom_components/zont_local/const.py", "utf8");
assert.match(integrationSource, /panel_custom\.async_register_panel/, "zont_local must register its own HA panel");
assert.match(integrationSource, /module_url=FRONTEND_MODULE_URL/, "panel registration must load the local bundle");
assert.doesNotMatch(integrationSource, /add_extra_js_url/, "ZONT must not be injected globally into Home Assistant");
assert.match(constantsSource, /PANEL_URL_PATH = "dashboard-zont"/, "the existing public route must remain stable");
assert.match(constantsSource, /PANEL_WEB_COMPONENT_NAME = "zont-local-panel"/, "the panel element must be ZONT-owned");
assert.match(constantsSource, /PANEL_TITLE = "Отопление"/, "the HA menu must use the approved panel name");

assert.match(fullSource, /hass-toggle-menu/, "left Header rail must open the native HA menu");
assert.match(fullSource, /id="zont-title" class="nikas-shell__title"/, "Header title must be one source-aware plaque");
assert.match(fullSource, /nikas\.specialized\.source_route\.v1/, "panel must consume the shared source hand-off");
assert.match(fullSource, /nikas\.specialized\.source_route_at\.v1/, "panel must validate the shared hand-off timestamp");
assert.match(fullSource, /if \(!route \|\| !timestamp\) return null/);
assert.match(fullSource, /age < 0 \|\| age > NIKAS_SOURCE_ROUTE_MAX_AGE_MS/);
assert.match(fullSource, /\/dashboard-house-v13\/home/, "House return must use the canonical v13 entry");
assert.match(fullSource, /\/dashboard-rooms-v11\/rooms/, "Rooms return must use the canonical v11 entry");
assert.match(fullSource, /\/dashboard-actions\/home/, "Actions return must use its canonical entry");
assert.match(fullSource, /\/dashboard-infrastructure\/overview/, "Infrastructure return must use its canonical entry");
assert.match(fullSource, /<small id="zont-versions">UI v\$\{UI_VERSION\} \/ —<\/small>/, "Header starts with the UI version and an explicit unknown integration version");
assert.doesNotMatch(fullSource, /history\.back\s*\(/, "browser history is not a navigation contract");
assert.doesNotMatch(fullSource, /mdi:arrow-left/, "the permanent Header must not retain a legacy Back arrow");
assert.doesNotMatch(fullSource, /["']\/dashboard-house["']/, "legacy House root must not be a return route");
assert.match(fullSource, /zont-viewport nikas-shell__viewport/, "panel must mount exactly one standard work viewport");
assert.match(fullSource, /SCALE_MIN = \.75/, "zoom minimum must be 75 percent");
assert.match(fullSource, /SCALE_MAX = 2/, "zoom maximum must be 200 percent");
assert.match(fullSource, /SNAP_MIN = \.97/, "near-100 pinch must snap to origin");
assert.match(fullSource, /touch-action:pan-y/, "100 percent must retain native vertical scrolling");
assert.match(fullSource, /state\.scale <= 1 \|\| event\.touches\.length !== 1/, "one-finger transform pan must be gated above 100 percent");
assert.match(fullSource, /Масштаб 100%/, "two-finger reset must provide confirmation");
assert.doesNotMatch(fullSource, /zoom-(?:in|out)|data-zoom|scale-controls/, "permanent zoom controls are prohibited");
assert.match(fullSource, /views: new Map/, "work views must be cached instead of rebuilding the shell");
assert.match(fullSource, /morph\(view, fresh\)/, "telemetry must patch the active cached view");
assert.match(fullSource, /:host\{\s*display:block;position:relative;inline-size:100%;block-size:100%/, "the application shell must bind to the Home Assistant host");
assert.doesNotMatch(fullSource, /position:fixed|100vh|100vw/, "browser-window shell geometry is prohibited");
assert.match(fullSource, /overflow-anchor:none/, "telemetry must not move the native scroll anchor");
assert.doesNotMatch(fullSource, /refresh\.onclick = \(\) => \{ this\._registry = null/, "refresh must not blank the work view");
assert.match(fullSource, /if \(!Array\.isArray\(this\._registry\)\) \{[\s\S]{0,180}this\._registry = \[\]/, "initial registry failure must stay explicit");
assert.match(fullSource, /Показаны последние принятые данные/, "refresh failure must retain and label the previous registry snapshot");
assert.match(fullSource, /\.nikas-shell__tab ha-icon\{--mdc-icon-size:26px/, "Bottom Tab Bar must use canonical MDI size");
assert.match(fullSource, /\.nikas-shell__tab small\{[\s\S]{0,180}font-size:12px/, "Bottom Tab labels must remain readable");
assert.match(fullSource, /createNikasShellScrollBoundaryGuard\(\{ host: this, viewport \}\)/, "host boundary guard must be installed");
assert.match(fullSource, /passive: false, capture: true/, "iOS boundary guard must be capture-phase and non-passive");
assert.match(fullSource, /transportStates/, "connection indicator must use an explicit transport contract");
assert.match(fullSource, /contract\?\.confirmed === true && evidence/, "transport must carry confirmation and evidence");
assert.doesNotMatch(source, /dhwNumber >= 45 \? "Готово" : "Нагрев"/, "temperature must not imply DHW operation");
assert.match(fullSource, /"Данные актуальны"/, "connection indicator must report freshness independently");
assert.match(fullSource, /min-block-size:58px!important/, "connection indicator must keep canonical height");
assert.match(fullSource, /grid-template-columns:10px minmax\(0,1fr\)/, "connection indicator must keep its lamp inside the plaque");
assert.match(fullSource, /device\.sw_version/, "device facts must be registry-backed");
assert.equal((fullSource.match(/\.callService\(/g)||[]).length,1, "manual telemetry refresh is the only direct service call");
assert.match(fullSource, /hass\.callService\("homeassistant", "update_entity",/, "the only direct service refreshes telemetry");
assert.equal((fullSource.match(/['"]hass-more-info['"]/g)||[]).length,2,"thermostat and heating outlet names open native entity details");

const equipmentMarkup = source.indexOf('<div class="z82-equipment-grid">');
const boilerOne = source.indexOf('boilerCard(1, "основной + ГВС"', equipmentMarkup);
const boilerTwo = source.indexOf('boilerCard(2, "резервный"', equipmentMarkup);
const dhw = source.indexOf("${dhwCard}", equipmentMarkup);
assert.ok(equipmentMarkup >= 0 && boilerOne > equipmentMarkup && boilerTwo > boilerOne && dhw > boilerTwo,
  "hydraulic equipment order must remain Boiler 1, Boiler 2, DHW tank");
assert.match(fullSource, /grid-template-columns:minmax\(0,\.92fr\) minmax\(0,\.92fr\) minmax\(0,1\.16fr\)!important/,
  "phone equipment layout must remain a three-column row");
assert.match(fullSource, /\.z82-dhw-card\{grid-column:auto!important\}/,
  "DHW tank must not wrap below both boilers");

const brand = "custom_components/zont_local/brand/icon.png";
assert.ok(fs.existsSync(brand) && fs.statSync(brand).size > 0, "packaged HACS brand icon must exist");

console.log("ZONT frontend semantic scenarios passed");
