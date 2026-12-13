const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

class Panel {
  _load() {}
  _render() {}
  _bindWorkActionsV095() {}
  _tabFromLocation() { return this.locationTab || 'overview'; }
  disconnectedCallback() {}
}
const context = { customElements: { get: () => Panel }, setTimeout, clearTimeout, Date };
for (const name of ['daily-overview.js', 'heating-detail-tabs.js', 'boiler-statistics.js']) {
  vm.runInNewContext(fs.readFileSync('custom_components/zont_local/frontend/' + name, 'utf8'), context);
}
const make = () => {
  const p = new Panel();
  p._config = () => ({ zone_entities: [] });
  p._hass = { states: {}, config: { time_zone: 'UTC' } };
  p._queue = () => {};
  p._systemOverviewV089 = () => '';
  p._dhwStateV096 = () => null;
  return p;
};
const summary = {
  activations: 9, active_seconds: 14400, known_seconds: 72000,
  completed_cycles: 8, short_cycles: 2, mean_cycle_seconds: 900,
  duty_percent: 20, modulation_percent: 0, modulation_known_seconds: 3600,
  coverage_percent: 83.3, first_observed_at: 1767312000,
  last_observed_at: 1767398399, cycling_detected: false,
  buckets: [{start:1767312000,end:1767315600,activations:2,known_seconds:3600}],
};
const response = (days = 1, stats = summary) => ({
  days, generated_at: '2026-01-03T00:00:00Z', short_cycle_seconds: 180,
  notification_status: 'unavailable',
  boilers: [
    {id:'main', name:'Основной котёл', signal_kind:'activity', source:{entity_id:'binary_sensor.main',modulation_entity_id:'sensor.modulation',online_entity_id:'binary_sensor.online'},current:{active:true,modulation:17},summary:stats,warnings:[]},
    {id:'reserve',name:'Резервный котёл',signal_kind:null,source:{reason:'missing_activity'},current:{active:null,modulation:null},summary:{...stats,known_seconds:0,coverage_percent:0,activations:null},warnings:[]},
  ],
});
const tick = () => new Promise(resolve => setImmediate(resolve));
const stamp = new Date().toISOString();
const signal = (entity_id, original_name, unique_id, device_class) => ({
  entry:{entity_id,original_name,unique_id,platform:'zont_ha',config_entry_id:'zont',device_id:'controller'},
  state:{state:'on',attributes:{device_class},last_changed:stamp,last_reported:stamp},
});
const online = signal('binary_sensor.online','ZONT online','controller_online','connectivity');
const activity = signal('binary_sensor.main','Основной состояние','main_boiler','heat');

(async () => {
  const p = make();
  assert.deepEqual(Array.from(p._tabs(), t => t.id), ['overview','climate','zones','statistics','settings']);
  p.locationTab = 'equipment';
  assert.equal(p._tabFromLocation(), 'statistics', 'saved Equipment links migrate to Statistics');
  const calls = [];
  p._hass.callWS = args => { calls.push(args); return Promise.resolve(response(args.days)); };
  let html = p._htStatistics([activity,online]);
  assert.match(html, /Загружа/);
  assert.doesNotMatch(html, /Тактование не обнаружено|Штатная работа/);
  await tick();
  html = p._htStatistics([activity,online]);
  assert.equal(calls.length, 1, 'rendering does not duplicate a pending or cached request');
  assert.equal(calls[0].type, 'zont_local/boiler_statistics');
  assert.equal(calls[0].days, 1);
  assert.match(html, /Включения/);
  assert.match(html, /Время активности/);
  assert.match(html, /class="bs-live">Контур активен</);
  assert.match(html, /83,3/);
  assert.match(html, /0\s*%/, 'measured zero modulation remains a numeric value');
  assert.match(html, /сигнал.*пламени|пламени.*сигнал/i);
  assert.doesNotMatch(html, /Тактование не обнаружено|Штатная работа/);
  assert.equal((html.match(/data-equipment-section/g) || []).length, 1, 'equipment appears once');
  assert.ok(html.indexOf('data-equipment-section') > html.indexOf('data-boiler-metrics'), 'equipment is below statistical metrics');
  assert.ok(html.includes('data-bs-days="30"'), '30-day window remains selectable');

  p.__bsBoiler = 'reserve';
  html = p._htStatistics([]);
  assert.match(html, /Нет данных|Недостаточно данных/);
  assert.doesNotMatch(html, /83,3|Тактование не обнаружено|Штатная работа/);
  assert.equal(calls.length, 1, 'both boilers are returned in one bounded request');

  // An old period response must not overwrite the user-selected period.
  const race = make(), pending = [];
  race._hass.callWS = args => new Promise(resolve => pending.push({args,resolve}));
  race._htStatistics([]); await tick();
  race.__bsDays = 30; race._htStatistics([]); await tick();
  assert.doesNotMatch(race._htStatistics([]), /83,3/, 'new period never displays old-period aggregates while loading');
  pending[1].resolve(response(30)); await tick();
  pending[0].resolve(response(1)); await tick();
  assert.equal(race.__bsData.data.days, 30);
  assert.match(race._htStatistics([]), /data-bs-days="30" aria-pressed="true"/);

  // A refresh failure keeps accepted data, visibly labelled as not refreshed.
  race._hass.callWS = () => Promise.reject(new Error('<offline>'));
  race._load(true); race._htStatistics([]); await tick();
  html = race._htStatistics([]);
  assert.match(html, /Не удалось обновить/);
  assert.match(html, /&lt;offline&gt;/);
  assert.doesNotMatch(html, /<offline>/);
  assert.match(html, /data-boiler-metrics/);

  const stale = make(), healthy = response();
  healthy.boilers[0].signal_kind = 'burner';
  healthy.boilers[0].summary = {...summary,coverage_percent:100,recent_coverage_percent:100};
  const liveFlame = signal('binary_sensor.main','Пламя основного котла','main_flame','heat');
  stale._hass.callWS = () => Promise.resolve(healthy);
  stale._htStatistics([liveFlame,online]); await tick();
  assert.match(stale._htStatistics([liveFlame,online]), /class="bs-note good"/, 'fresh complete burner observations support the positive status');
  assert.match(stale._htStatistics([liveFlame,online]), /class="bs-live">Пламя есть</);
  const earlier = new Date(Date.now() - 20 * 60 * 1000).toISOString();
  Object.assign(liveFlame.state, {last_reported:earlier,last_changed:earlier});
  assert.match(stale._htStatistics([liveFlame,online]), /class="bs-live">Нет данных</,
    'an archived on reading must not override stale direct telemetry');
  stale._hass.callWS = () => Promise.reject(new Error('offline'));
  stale._load(true); stale._htStatistics([]); await tick();
  html = stale._htStatistics([]);
  assert.doesNotMatch(html, /class="bs-note good"|class="bs-live">Пламя есть</, 'a failed refresh cannot keep a current healthy assessment');
  assert.match(html, /Последн|Устаревш|Не удалось обновить/);
  const recentGap = make(), longWindow = response(30);
  longWindow.boilers[0].signal_kind = 'burner';
  longWindow.boilers[0].summary = {...summary,coverage_percent:99.9,recent_coverage_percent:1};
  recentGap.__bsDays = 30;
  recentGap._hass.callWS = () => Promise.resolve(longWindow);
  recentGap._htStatistics([]); await tick();
  assert.doesNotMatch(recentGap._htStatistics([]), /class="bs-note good"/, 'month coverage cannot hide missing last-hour observations');

  for (const status of ['storage_error','starting']) {
    const impaired = make(), payload = response();
    payload.collection_status = status;
    payload.boilers[0].signal_kind = 'burner';
    payload.boilers[0].summary = {...summary,recent_coverage_percent:100};
    impaired._hass.callWS = () => Promise.resolve(payload);
    impaired._htStatistics([]); await tick();
    assert.doesNotMatch(impaired._htStatistics([]), /class="bs-note good"/, `${status} cannot support a healthy archive assessment`);
  }

  const liveFallback = make();
  liveFallback._hass.callWS = () => Promise.reject(new Error('not installed'));
  const liveItems = [
    activity, online,
    {entry:{entity_id:'sensor.modulation',original_name:'Основной Модуляция',platform:'zont_ha'},state:{state:'17',attributes:{unit_of_measurement:'%'}}},
  ];
  liveFallback._htStatistics(liveItems); await tick();
  html = liveFallback._htStatistics(liveItems);
  const activeCircuit = /Контур ZONT<\/span><strong>Активен/;
  const countActiveCircuits = html => Array.from(html.matchAll(new RegExp(activeCircuit, 'g'))).length;
  assert.match(html, activeCircuit, 'existing live equipment readings survive statistics failure');
  assert.match(html, /Модуляция.*17 %/);

  const noSources = make(), unavailableSources = response();
  unavailableSources.collection_status = 'no_sources';
  unavailableSources.boilers[0].current = {active:null,modulation:null};
  unavailableSources.boilers[0].summary = {...summary,known_seconds:0};
  noSources._hass.callWS = () => Promise.resolve(unavailableSources);
  noSources._htStatistics(liveItems); await tick();
  html = noSources._htStatistics(liveItems).split('data-equipment-section')[1];
  assert.match(html, activeCircuit, 'an accepted response without usable current sources cannot hide live activity');
  assert.match(html, /Модуляция.*17 %/, 'an accepted response without usable modulation cannot hide its live fallback');

  const selective = make(), partialLive = response();
  partialLive.boilers[0].current.modulation = null;
  const bothItems = [...liveItems, signal('binary_sensor.reserve','Резервный состояние','reserve_boiler','heat')];
  selective._hass.callWS = () => Promise.resolve(partialLive);
  selective._htStatistics(bothItems); await tick();
  html = selective._htStatistics(bothItems).split('data-equipment-section')[1];
  assert.equal(countActiveCircuits(html), 1, 'only the exact activity source already rendered above is removed');
  assert.match(html, /Модуляция.*17 %/, 'deduplication is per field, even when another field has moved above');
  selective.__bsBoiler = 'reserve';
  html = selective._htStatistics(bothItems).split('data-equipment-section')[1];
  assert.equal(countActiveCircuits(html), 2, 'the other boiler retains live fields that are not rendered above');

  const deduplicated = make();
  deduplicated._hass.callWS = () => Promise.resolve(response());
  deduplicated._htStatistics(liveItems); await tick();
  html = deduplicated._htStatistics(liveItems).split('data-equipment-section')[1];
  assert.doesNotMatch(html, /binary_sensor\.main|Модуляция/, 'known fields relocated above are not repeated in equipment');

  const operating = make(), operatingResponse = response();
  const ebus = signal('sensor.modulation','Основной Модуляция','main_modulation');
  Object.assign(ebus.state, {state:'0',attributes:{unit_of_measurement:'%'}});
  const relay = signal('binary_sensor.reserve_relay','Реле Резервный котел','local_relay_8');
  relay.entry.platform = 'zont_local';
  const workItems = [activity,online,ebus,relay];
  operating._config = () => ({boiler_operating_sources:{main:'sensor.modulation',reserve:'local_relay_8'}});
  Object.assign(operatingResponse.boilers[0], {
    signal_kind:'ebus_modulation', source:{entity_id:'sensor.modulation',modulation_entity_id:'sensor.modulation',online_entity_id:'binary_sensor.online'},
    current:{active:false,modulation:0},
    summary:{...summary,activations:0,active_seconds:0,recent_coverage_percent:100},
    previous_sources:[{signal_kind:'legacy',ended_at:1767315600,summary:{...summary,activations:42,active_seconds:7200}}],
  });
  Object.assign(operatingResponse.boilers[1], {
    signal_kind:'relay_8', source:{entity_id:'binary_sensor.reserve_relay'},current:{active:true,modulation:null},
    summary:{...summary,activations:6,cycling_detected:true,recent_coverage_percent:100},
  });
  operating._hass.callWS = () => Promise.resolve(operatingResponse);
  operating._htStatistics(workItems); await tick();
  html = operating._htStatistics(workItems);
  assert.match(html, /class="bs-live">Горелка выключена</, 'fresh 0 % is off even while the old circuit is active');
  assert.match(html, /Модуляция сейчас<\/span><strong>0\s*%/);
  assert.match(html, /Запуски горелки<\/span><strong>0</);
  assert.match(html, /Время работы горелки<\/span><strong>0\s*с</);
  assert.match(html, /История по прежним источникам[\s\S]*Прежний сигнал ZONT[\s\S]*Время активности 2\s*ч[\s\S]*вкл\. 42/);
  assert.doesNotMatch(html.split('statistics-previous-main')[0], /вкл\. 42/);
  assert.match(html, activeCircuit, 'legacy circuit remains separately visible in equipment');
  Object.assign(ebus.state, {last_reported:earlier,last_changed:earlier});
  html = operating._htStatistics(workItems);
  assert.match(html, /class="bs-live">Нет данных о модуляции</);
  assert.doesNotMatch(html, /class="bs-note good"|Модуляция сейчас<\/span><strong>0\s*%/);

  operating.__bsBoiler = 'reserve';
  html = operating._htStatistics(workItems);
  assert.match(html, /class="bs-live">Реле замкнуто</);
  assert.match(html, /Замыкания реле<\/span><strong>6</);
  assert.match(html, /Время замыкания реле<\/span><strong>4\s*ч</);
  assert.match(html, /Замкнутое реле означает команду на включение электрокотла/);
  assert.match(html, /Обнаружена серия коротких включений реле/);
  assert.doesNotMatch(html, /Время горения|Средняя модуляция|История по прежним источникам/);
  relay.state.state = 'unavailable';
  operatingResponse.boilers[1].summary = {known_seconds:0,buckets:[]};
  html = operating._htStatistics(workItems);
  assert.match(html, /class="bs-live">Нет данных о реле</);
  assert.match(html, /Замыкания реле<\/span><strong>Нет данных</);

  operating.__bsBoiler = 'main';
  Object.assign(operatingResponse.boilers[0], {
    source:{reason:'Источник не найден'}, current:{active:null,modulation:null},summary:{known_seconds:0,buckets:[]},
  });
  html = operating._htStatistics(workItems.filter(item => item !== ebus));
  assert.match(html, /Недостаточно данных по текущему источнику/);
  assert.match(html, /Запуски горелки<\/span><strong>Нет данных</);
  assert.match(html, /История по прежним источникам[\s\S]*вкл\. 42/, 'missing current source retains the authorized archive');
  operatingResponse.boilers[0].previous_sources = [];
  assert.doesNotMatch(operating._htStatistics(workItems), /История по прежним источникам|вкл\. 42/,
    'an empty archive in the response exposes no prior observations');

  const partialChart = p._boilerCountChart({buckets:[{start:0,end:3600,activations:0,known_seconds:1}]},{count:'Включения',countOf:'включений'});
  assert.match(partialChart, /неполные|Неполные/);
  assert.match(partialChart, /1(?:\s|&nbsp;)*с.*1(?:\s|&nbsp;)*ч/, 'partial bucket declares actual observed time');

  const empty = make();
  empty._hass.callWS = () => Promise.resolve(response(1, {...summary,activations:null,known_seconds:0,coverage_percent:0,modulation_percent:null,buckets:[]}));
  empty._htStatistics([]); await tick();
  html = empty._htStatistics([]);
  assert.match(html, /Недостаточно данных/);
  assert.doesNotMatch(html, /Тактование не обнаружено|Штатная работа/);

  const unsafe = make();
  const payload = response(); payload.boilers[0].name = '<img src=x onerror=alert(1)>';
  unsafe._hass.callWS = () => Promise.resolve(payload);
  unsafe._htStatistics([]); await tick();
  html = unsafe._htStatistics([]);
  assert.doesNotMatch(html, /<img/);
  assert.match(html, /&lt;img/);
  console.log('Boiler statistics UI: operating signals, archive segments, periods, missing data, zero values, equipment consolidation, request races and errors passed');
})().catch(error => { console.error(error); process.exitCode = 1; });
