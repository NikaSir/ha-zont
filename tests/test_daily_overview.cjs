const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
class Panel {}
vm.runInNewContext(fs.readFileSync('custom_components/zont_local/frontend/daily-overview.js','utf8'), {customElements:{get:()=>Panel}});
const p = new Panel();
p._config = () => ({zone_entities:['climate.a','climate.b','climate.c','climate.d']});
p._hass = {states:{
 'climate.a':{state:'auto',attributes:{current_temperature:0,temperature:0,hvac_action:'idle'}},
 'climate.b':{state:'auto',attributes:{current_temperature:20,temperature:22,hvac_action:'heating'}},
 'climate.c':{state:'unavailable',attributes:{current_temperature:99,temperature:99,hvac_action:'heating'}},
 'climate.d':{state:'auto',attributes:{current_temperature:21,temperature:16}},
}};
const zones = p._dailyZones();
const find = id => zones.find(z=>z.id===`climate.${id}`);
assert.equal(find('a').current,0);
assert.equal(find('a').uncertain,false);
assert.equal(find('b').active,true);
assert.equal(find('c').current,null);
assert.equal(find('c').active,false);
assert.equal(find('d').active,false,'auto without hvac_action is not heating');
assert.equal(find('d').uncertain,true);
let commands = 0;
p._hass.callService=()=>commands++;
p._pressMode('button.test');
p._bindWorkActionsV095({});
assert.equal(commands,0);
assert.deepEqual(Array.from(p._tabs(),t=>t.id),['overview','climate','zones','statistics','settings']);
p._config = () => ({
 zone_entities:['climate.b'],
 zone_room_sources:{'climate.b':{temperature:'sensor.b_room',selector:'select.b_source'}},
});
p._hass.states['sensor.b_room']={state:'19.5'};
p._hass.states['select.b_source']={state:'remote_source_offline'};
let [roomZone]=p._dailyZones();
assert.equal(roomZone.current,19.5);
assert.equal(roomZone.target,22);
assert.equal(roomZone.active,true);
assert.equal(roomZone.delta,-2.5);
assert.equal(roomZone.sourceNote,'Внешний датчик: термоголовка не получает данные');
assert.equal(roomZone.sourceWarning,true);
assert.equal(roomZone.roomTemperatureEntity,'sensor.b_room');
p._hass.states['select.b_source'].state='unavailable';
[roomZone]=p._dailyZones();
assert.equal(roomZone.current,19.5,'room temperature remains available independently of the selector');
assert.equal(roomZone.sourceWarning,true);
assert.equal(roomZone.sourceNote,'Режим датчика термоголовки неизвестен');
p._hass.states['select.b_source'].state='remote_temperature';
p._hass.states['sensor.b_room'].state='unavailable';
[roomZone]=p._dailyZones();
assert.equal(roomZone.current,null,'missing room sensor must not fall back to valve temperature');
assert.equal(roomZone.uncertain,true);
assert.equal(roomZone.sourceNote,'Внешний датчик');
assert.equal(roomZone.sourceWarning,false);
assert.equal(roomZone.usesInternalSensor,false);
p._hass.states['select.b_source'].state='local_temperature';
p._hass.states['sensor.b_room'].state='19.5';
[roomZone]=p._dailyZones();
assert.equal(roomZone.usesInternalSensor,true);
assert.equal(roomZone.current,19.5,'internal control mode does not change the displayed room sensor');
console.log('Daily overview: zones and read-only checks passed');
const measured = (id,name,value,unit='°C') => ({entry:{entity_id:id,original_name:name},state:{state:value,attributes:{friendly_name:name,unit_of_measurement:unit}}});
const fixture = [measured('sensor.internet','Погода из интернета','4'),measured('sensor.street','Уличный датчик','4.5'),measured('sensor.room','Гостиная (t°)','23.2'),measured('sensor.child','Детская 1','22.9'),measured('sensor.water','eBUS Основной №2 t° ГВС','45'),measured('sensor.pressure','Теплоноситель','1.9','bar'),measured('binary_sensor.floor','Тёплый пол','on','')];
fixture.push(measured('sensor.zont_child2','Детская 2 (t°)','22.6'));
const model=p._dailyOverviewModel(fixture);
assert.deepEqual(Array.from(model.floors,m=>m.label),['1 этаж','2 этаж']);
assert.deepEqual(Array.from(model.floors,m=>m.value),[23.2,22.6]);
assert.equal(model.outdoor.value,4.5);
assert.equal(model.dhw.value,45);
assert.equal(model.pressure.value,1.9);
assert.deepEqual(Array.from(p._dailyOverviewModel([...fixture].reverse()).floors,m=>m.value),[23.2,22.6]);
assert.equal(p._dailyOverviewModel([...fixture,measured('sensor.room2','Гостиная','24')]).floors[0].value,null);
assert.equal(p._dailyOverviewModel(fixture.filter(i=>i.entry.entity_id!=='sensor.zont_child2')).floors[1].value,null);
p._role=()=>'';
p._isActiveErrorV089=()=>false;
p._connectionStatusV096=()=>({unknown:true});
const signal=measured('binary_sensor.online','Controller online','on','');
signal.state.attributes.device_class='connectivity';
for(const metric of fixture) metric.state.last_reported=new Date().toISOString();
fixture.push(
 measured('binary_sensor.radiators','Радиаторы','off',''),
 measured('binary_sensor.circulation','Циркуляция','unavailable',''),
);
const overview=p._dailyOverview([...fixture,signal],[]);
assert.match(p._dailyOverview([...fixture,signal],[{missing:false,uncertain:false,sourceWarning:true}]), /Есть замечания · Зон для проверки: 1/);
assert.match(overview,/<h2>Контуры<\/h2>/);
const unavailableDhw=fixture.map(item=>item.entry.entity_id==='sensor.water'
 ? {...item,state:{...item.state,state:'unavailable'}} : item);
unavailableDhw.push(measured('binary_sensor.dhw_heating','ГВС нагрев','on',''));
const overviewWithoutDhwReading=p._dailyOverview([...unavailableDhw,signal],[]);
assert.match(overviewWithoutDhwReading,/overview-lamp unknown[^>]*aria-label="Свежесть · Нет данных о свежести"/);
assert.match(overviewWithoutDhwReading,/Нет показаний: 1/);
assert.match(overviewWithoutDhwReading,/ГВС<\/span><span class="overview-value is-missing">Нет данных<\/span>/);
const nodeRow = (html, name) => html.split('<div class="overview-node ').find(row => row.includes(`<strong>${name}</strong>`) || row.includes(`>${name}</button></strong>`)) || '';
assert.equal(nodeRow(overviewWithoutDhwReading,'ГВС'),'','DHW still has no circuit row when it is heating');
for(const [name,tone,status,pump] of [
 ['Тёплый пол','is-on','Включено','Насос · Включён по данным ZONT'],
 ['Радиаторы','is-off','Выключено','Насос · Выключен по данным ZONT'],
 ['Циркуляция','is-unavailable','Недоступно','Насос · Нет данных'],
]){
 const row=nodeRow(overview,name);
 assert.ok(row.startsWith(tone));
 assert.ok(row.includes(`aria-label="${pump}"`));
 assert.match(row,/<ha-icon icon="mdi:fan"/);
 assert.ok(row.includes(`>${status}</span>`));
}
const radiatorFault=measured('binary_sensor.radiator_pump_fault','Ошибка насоса Радиаторы','on','');
radiatorFault.state.attributes.device_class='problem';
assert.equal(p._dailyOverviewModel([radiatorFault]).nodes.length,0,'a pump fault does not indicate operation');
assert.ok(nodeRow(p._dailyOverview([...fixture,signal,radiatorFault],[]),'Радиаторы').startsWith('is-off'),'a fault does not obscure the circuit signal');
assert.equal((overview.match(/class="overview-metric"/g)||[]).length,2);
assert.doesNotMatch(overview,/В доме|<strong>ГВС<\/strong>/);
assert.equal((overview.match(/icon="mdi:fire"/g)||[]).length,2);
assert.doesNotMatch(overview,/overview-equipment-item is-flame/);
assert.equal((overview.match(/data-climate-room=/g)||[]).length,2);
assert.match(overview,/overview-lamp online[^>]*aria-label="Связь · ZONT на связи"[^]*?<ha-icon icon="mdi:cloud"/);
assert.match(overview,/overview-lamp current[^>]*aria-label="Свежесть · Данные в HA актуальны"[^]*?<ha-icon icon="mdi:check-circle-outline"/);
assert.match(overview,/Канал к контроллеру.*Не подтверждён/);
signal.state.state='off';
const offline=p._dailyOverview([...fixture,signal],[]);
assert.match(offline,/overview-lamp offline[^>]*aria-label="Связь · Нет связи с ZONT"[^]*?<ha-icon icon="mdi:cloud-off-outline"/);
assert.match(offline,/overview-lamp current[^>]*aria-label="Свежесть · Данные в HA актуальны"[^]*?<ha-icon icon="mdi:check-circle-outline"/);
assert.ok(nodeRow(offline,'Тёплый пол').startsWith('is-unavailable'),'connection loss invalidates the last retained pump state');
fixture.find(i=>i.entry.entity_id==="sensor.room").state.last_reported=new Date(Date.now()-16*60000).toISOString();
signal.state.state='on';
const stale=p._dailyOverview([...fixture,signal],[]);
assert.match(stale,/overview-lamp online/);
assert.match(stale,/overview-lamp stale[^>]*aria-label="Свежесть · Данные в HA устарели"[^>]*><ha-icon icon="mdi:clock-alert-outline"/);
const unknownFreshness = /overview-lamp unknown[^>]*aria-label="Свежесть · Нет данных о свежести"[^>]*><ha-icon icon="mdi:clock-outline"[^>]*><\/ha-icon><span [^>]*aria-hidden="true">\?<\/span>/;
signal.state.state='unknown';
assert.match(p._dailyOverview([...fixture,signal],[]),/mdi:cloud-question-outline/);
assert.match(p._dailyOverview(fixture.filter(i=>i.entry.entity_id!=='sensor.zont_child2'),[]),unknownFreshness);
assert.ok(!overview.includes('Погода из интернета'));
assert.ok(overview.includes('Тёплый пол'));
console.log('Overview: ZONT floor sources and independent status lamps passed');

const timestamp = minutes => new Date(Date.now() - minutes * 60000).toISOString();
const boilerSignal = (id,name,unique_id,state,device_class='heat') => {
 const item = measured(`binary_sensor.${id}`,name,state,'');
 Object.assign(item.entry,{platform:'zont_ha',device_id:'zont',config_entry_id:'zont-entry',unique_id});
 Object.assign(item.state,{last_reported:timestamp(1),last_changed:timestamp(20),last_updated:timestamp(20)});
 item.state.attributes.device_class=device_class;
 return item;
};
const boilerOnline = boilerSignal('zont_online','ZONT online','zont_online','on','connectivity');
const mainCircuit = boilerSignal('main_status','Основной_состояние','main_boiler','on');
const reserveCircuit = boilerSignal('reserve_status','Резервный_состояние','reserve_boiler','off');
const reserveFlame = boilerSignal('reserve_flame','Пламя резервного котла','reserve_flame','on');
reserveFlame.state.attributes.friendly_name='Пламя основного котла';
const mainFlame = boilerSignal('main_flame','Горелка основного котла','main_burner','off');
const demand = boilerSignal('main_request','Запрос пламени основного котла','request_flame','on');
const renamed = boilerSignal('renamed','Реле основного котла','relay','on');
renamed.state.attributes.friendly_name='Пламя основного котла';
const modulation = measured('sensor.modulation','Модуляция основного котла','25','%');
modulation.state.attributes.icon='mdi:fire';
const boilerPanel = new Panel();
boilerPanel._config=()=>({});
boilerPanel._role=()=>'';
boilerPanel._connectionStatusV096=()=>({unknown:true});
const baseBoilers = [boilerOnline, mainCircuit, reserveCircuit, demand, renamed, modulation];
const indications = (...extra) => boilerPanel._boilerIndicators([...baseBoilers,...extra]);
assert.equal(indications().main.label,'Контур активен');
assert.equal(indications().reserve.label,'Контур неактивен');
assert.equal(indications(reserveFlame).reserve.label,'Пламя есть');
assert.equal(indications(reserveFlame).main.label,'Контур активен');
assert.equal(indications(mainFlame).main.label,'Пламени нет','verified off outranks circuit on');
const diagnosed=boilerPanel._dailyOverview([...fixture,...baseBoilers,reserveFlame],[]);
assert.equal((diagnosed.match(/icon="mdi:fire"/g)||[]).length,2);
assert.equal((diagnosed.match(/overview-equipment-item is-flame/g)||[]).length,1);
assert.match(diagnosed,/Котёл 1 · Пламя · Источник не найден/);
assert.match(diagnosed,/Котёл 2 · Пламя · Есть · binary_sensor.reserve_flame/);
assert.equal(nodeRow(diagnosed,'Основной котёл'),'','boilers have no duplicate name-based flame indicator');
const electricRelay = boilerSignal('reserve_relay','Реле резервного котла','relay','on');
Object.assign(electricRelay.entry,{platform:'zont_local',unique_id:'local-entry_relay_8'});
const liveModulation = measured('sensor.main_modulation','Основной котёл · Модуляция','29','%');
Object.assign(liveModulation.entry,{platform:'zont_ha',device_id:'zont',config_entry_id:'zont-entry',unique_id:'main_modulation'});
liveModulation.state.last_reported=timestamp(1);
boilerPanel._config=()=>({boiler_operating_sources:{main:'sensor.main_modulation',reserve:'local-entry_relay_8'}});
const workSources=[...baseBoilers,electricRelay,liveModulation];
let work=boilerPanel._boilerIndicators(workSources);
assert.equal(work.main.work.label,'Горелка работает');
assert.equal(work.main.work.reading,'29 %');
assert.equal(work.reserve.work.label,'Реле замкнуто');
assert.equal(work.reserve.work.active,true);
liveModulation.state.state='0';
electricRelay.state.state='off';
work=boilerPanel._boilerIndicators(workSources);
assert.equal(work.main.work.label,'Горелка выключена','zero modulation outranks active circuit for the overview');
assert.equal(work.reserve.work.label,'Реле разомкнуто');
assert.equal(work.reserve.work.active,false);
liveModulation.state.state='29';
liveModulation.state.last_reported=timestamp(3);
electricRelay.state.state='unavailable';
work=boilerPanel._boilerIndicators(workSources);
assert.equal(work.main.work.label,'Нет данных о модуляции');
assert.equal(work.reserve.work.label,'Нет данных о реле');
boilerPanel._config=()=>({});
const duplicate = boilerSignal('duplicate','Горелка основного котла','duplicate_burner','on');
assert.equal(indications(mainFlame,duplicate).main.flame.reason,'Несколько источников');
duplicate.entry.disabled_by='user';
assert.equal(indications(mainFlame,duplicate).main.label,'Пламени нет');
const foreign = boilerSignal('foreign','Пламя основного котла','foreign_flame','on');
foreign.entry.device_id='different';
assert.equal(indications(foreign).main.label,'Контур активен');
mainFlame.state.state='on';
mainFlame.state.last_reported=timestamp(16);
assert.equal(indications(mainFlame).main.label,'Контур активен','stale flame falls back to fresh circuit');
assert.equal(indications(mainFlame).main.flame.reason,'Данные устарели');
mainFlame.state.last_reported=timestamp(1);
boilerOnline.state.state='off';
assert.equal(indications(mainFlame).main.label,'Нет данных','offline clears retained flame and circuit');
boilerOnline.state.state='on';
boilerOnline.state.last_changed=timestamp(0.5);
assert.equal(indications(mainFlame).main.label,'Нет данных','retained signals cannot survive reconnection');
mainFlame.state.last_reported=timestamp(0.25);
assert.equal(indications(mainFlame).main.label,'Пламя есть');
mainFlame.state.state='unavailable';
assert.equal(indications(mainFlame).main.label,'Нет данных');
console.log('Boiler indicators: source identity, independence, fallback, freshness and reconnection passed');

(async () => {
 const panel = new Panel();
 const signal = boilerSignal('rest_flame','Пламя основного котла','rest_flame','on');
 const online = boilerSignal('rest_online','ZONT online','rest_online','on','connectivity');
 delete signal.state.last_reported;
 online.state.last_changed=timestamp(2);
 const calls=[];
 panel._hass={callApi:async (method,path)=>{
  calls.push([method,path]);
  return {state:'on',last_reported:timestamp(0.5)};
 }};
 const sources=[signal,online];
 assert.equal(panel._boilerIndicators(sources).main.label,'Нет данных');
 await new Promise(resolve=>setTimeout(resolve,0));
 assert.equal(panel._boilerIndicators(sources).main.label,'Пламя есть','a matching HA report renews unchanged flame');
 signal.state.state='off';
 signal.state.last_changed=timestamp(0.25);
 signal.state.last_updated=signal.state.last_changed;
 assert.equal(panel._boilerIndicators(sources).main.label,'Пламени нет','an old GET cannot restore a previous flame state');
 assert.deepEqual(calls,[['GET','states/binary_sensor.rest_flame']]);
 console.log('Boiler REST receipt timestamps: stable state and old response passed');
})().catch(error=>{console.error(error);process.exitCode=1;});
// A state can be reported unchanged. Frontend last_updated is not a receipt.
const stable=fixture.find(i=>i.entry.entity_id==='sensor.room');
stable.state.last_updated=stable.state.last_reported;
delete stable.state.last_reported;
assert.match(p._dailyOverview([...fixture,signal],[]),unknownFreshness);
stable.state.last_reported=new Date().toISOString();
const now = Date.now();
const sample = (v, offset) => ({entity_id:'sensor.temperature',state:v,last_changed:new Date(now+offset).toISOString(),attributes:{}});
const chart = p._dailyTemperatureChart([sample('20',-60000),sample('unavailable',-30000),sample('21',-10000)], 'sensor.temperature', '<script>');
assert.ok(chart.includes('&lt;script&gt;'));
assert.ok(!chart.includes('<script>'));
const path = chart.match(/<path d="([^"]*)"/)[1];
assert.equal((path.match(/M/g)||[]).length,2,'unavailable must break the temperature line');
assert.equal((path.match(/L/g)||[]).length,0);
assert.equal(p._dailyTemperatureChart([sample('unknown',-1000)],'sensor.temperature','X'),'');
(async () => {
 p._queue=()=>{};
 p._hass.callApi=async()=>{throw new Error('<access denied>');};
 p._dailyHistory([]);
 await new Promise(resolve=>setTimeout(resolve,0));
 assert.ok(p._dailyHistory([]).includes('&lt;access denied&gt;'));
 p.__dailyHistory={data:[],error:null};
 assert.ok(p._dailyHistory([]).includes('нет записей'));
 console.log('Daily history: gaps, empty data, API error and escaping passed');
})().catch(error=>{console.error(error);process.exitCode=1;});

(async () => {
 const panel=new Panel();
 panel._config=()=>({});
 panel._connectionStatusV096=()=>({unknown:true});
 const calls=[];
 const items=structuredClone([...fixture,signal]);
 for(const item of items){
   delete item.state.last_reported;
   item.state.last_updated=new Date(Date.now()-3600000).toISOString();
 }
 panel._hass={callApi:async(method,path)=>{
   calls.push([method,path]);
   return {last_reported:new Date().toISOString()};
 }};
 const {floors,outdoor,dhw,pressure}=panel._dailyOverviewModel(items);
 const readings=[...floors,outdoor,dhw,pressure];
 assert.match(panel._overviewStatus(items,readings).lamps,unknownFreshness);
 panel._overviewStatus(items,readings);
 await new Promise(resolve=>setTimeout(resolve,0));
 assert.match(panel._overviewStatus(items,readings).lamps,/overview-lamp current[^>]*aria-label="Свежесть · Данные в HA актуальны"/);
 assert.deepEqual(calls,[
   ['GET','states/sensor.room'],['GET','states/sensor.zont_child2'],
   ['GET','states/sensor.street'],['GET','states/sensor.water'],['GET','states/sensor.pressure'],
 ]);
 console.log('Overview REST receipt timestamps: stable state stays fresh and requests are throttled');
})().catch(error=>{console.error(error);process.exitCode=1;});

// Heating outlets are independent of the ZONT registry and remain visible while off.
p._config = () => ({heating_outlets:[{entity_id:'switch.socket_wf4',label:'Тамбур · WF4',on_below:8,off_above:10},{entity_id:'switch.socket_wf2',label:'Веранда · WF2',on_below:8,off_above:10},{entity_id:'switch.socket_wf3',label:'Веранда · WF3',on_below:8,off_above:10}]});
p._hass.states['switch.socket_wf4']={state:'on',attributes:{}};
p._hass.states['switch.socket_wf2']={state:'off',attributes:{}};
p._hass.states['switch.socket_wf3']={state:'unavailable',attributes:{}};
p._registry = [
 {entity_id:'sensor.other_power',device_id:'other'},
 {entity_id:'switch.socket_wf4',device_id:'wf4'},
 {entity_id:'sensor.wf4_power',device_id:'wf4'},
 {entity_id:'sensor.wf4_voltage',device_id:'wf4'},
 {entity_id:'switch.socket_wf2',device_id:'wf2'},
 {entity_id:'sensor.wf2_power',device_id:'wf2'},
 {entity_id:'switch.socket_wf3',device_id:'wf3'},
 {entity_id:'sensor.wf3_power',device_id:'wf3',original_device_class:'power'},
];
p._hass.states['sensor.other_power']={state:'123',attributes:{device_class:'power',unit_of_measurement:'W'}};
p._hass.states['sensor.wf4_power']={state:'1.1875',attributes:{device_class:'power',unit_of_measurement:'kW'}};
p._hass.states['sensor.wf4_voltage']={state:'230',attributes:{device_class:'voltage',unit_of_measurement:'V'}};
p._hass.states['sensor.wf2_power']={state:'0.0',attributes:{device_class:'power',unit_of_measurement:'W'}};
p._hass.states['sensor.wf3_power']={state:'unavailable',attributes:{}};
let outlets=p._dailyOverview(fixture,[]);
assert.ok(outlets.includes('Электрообогрев'));
assert.ok(outlets.includes('Тамбур · WF4'));
assert.ok(outlets.includes('Веранда · WF2'));
assert.ok(outlets.includes('Веранда · WF3'));
assert.ok(outlets.includes('Включена'));
assert.ok(outlets.includes('Выключена'));
assert.ok(outlets.includes('Нет связи'));
assert.equal((outlets.match(/Вкл\. ниже 8 °C · Выкл\. выше 10 °C/g)||[]).length,3);
assert.match(nodeRow(outlets,'Тамбур · WF4'),/overview-node-power[^>]*>1\s?187,5\sВт</);
assert.match(nodeRow(outlets,'Веранда · WF2'),/overview-node-power[^>]*>0\sВт</);
assert.match(nodeRow(outlets,'Веранда · WF3'),/overview-node-power[^>]*>—</);
p._registry.push({entity_id:'sensor.wf2_other_power',device_id:'wf2'});
p._hass.states['sensor.wf2_other_power']={state:'5',attributes:{device_class:'power',unit_of_measurement:'W'}};
assert.match(nodeRow(p._dailyOverview(fixture,[]),'Веранда · WF2'),/overview-node-power[^>]*>—</,'ambiguous readings must not be assigned to a socket');
delete p._hass.states['switch.socket_wf3'];
outlets=p._dailyOverview(fixture,[]);
assert.ok(outlets.includes('Нет данных'));
assert.ok(!/data-entity=|data-service=/.test(outlets),'outlets expose no command or more-info path');
console.log('Overview heating outlets: on, off, unavailable, missing and read-only passed');
