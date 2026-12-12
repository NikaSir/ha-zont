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
