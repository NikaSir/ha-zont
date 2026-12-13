const {chromium}=require('playwright');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const {ui_version:uiVersion}=JSON.parse(fs.readFileSync('custom_components/zont_local/frontend/panel_manifest.json','utf8'));
const desktopPanelWidth=944;
async function assertFits(locator,label) {
 const layout=await locator.evaluate(root=>{
  const bounds=root.getBoundingClientRect();
  const elements=[...root.querySelectorAll('*')];
  const position=(node)=>{
   const range=document.createRange();
   range.selectNodeContents(node);
   const r=node.nodeType===Node.TEXT_NODE?range.getBoundingClientRect():node.getBoundingClientRect();
   return [Math.round(r.left),Math.round(r.right)];
  };
  const overflow=elements.flatMap(el=>[el,...[...el.childNodes].filter(node=>node.nodeType===Node.TEXT_NODE)])
   .map(node=>({tag:node.parentElement?.tagName,name:node.className||node.textContent?.trim().slice(0,90),edges:position(node)}))
   .filter(({edges:[left,right]})=>right>bounds.right+1 || (right>left && left<bounds.left-1)).slice(-12);
  return {width:root.clientWidth,scroll:root.scrollWidth,viewport:innerWidth,overflow};
 });
 assert.ok(layout.scroll<=layout.width+1,label+': '+JSON.stringify(layout));
}
async function assertOverviewLayout(overview, hostWidth, expectStacked) {
 const telemetry=overview.locator('.overview-kpis');
 const chartPanel=overview.locator('.overview-chart-panel');
 const equipmentPanel=overview.locator('.overview-equipment-summary');
 const [readings,chart,boilers,system,contours,heating]=await Promise.all([
  telemetry,chartPanel,equipmentPanel,overview.locator('.overview-system-readings'),
  overview.locator('.overview-contours-panel'),overview.locator('.overview-heating-panel'),
 ].map(panel=>panel.boundingBox()));
 assert.ok([readings,chart,boilers,system,contours,heating].every(Boolean));
 assert.deepEqual(await telemetry.locator('.overview-label').allTextContents(),['1 этаж','2 этаж','На улице','ГВС']);
 const cards=await telemetry.locator(':scope > *').all();
 const cardBoxes=await Promise.all(cards.map(card=>card.boundingBox()));
 assert.ok(cardBoxes.every(Boolean));
 assert.ok(contours.y>=readings.y+readings.height-1 && boilers.y>=Math.max(contours.y+contours.height,heating.y+heating.height)-1);
 const [main,reserve]=await Promise.all(
  (await equipmentPanel.locator('.overview-equipment-item').all()).map(item=>item.boundingBox()));
 if(expectStacked) {
  const [floor1,floor2,outdoor,dhw]=cardBoxes;
  assert.ok(floor1.x<floor2.x && Math.abs(floor1.y-floor2.y)<2);
  assert.ok(outdoor.x<dhw.x && Math.abs(outdoor.y-dhw.y)<2);
  assert.ok(outdoor.y>=floor1.y+floor1.height-1 && Math.abs(outdoor.x-floor1.x)<2 && Math.abs(dhw.x-floor2.x)<2);
  assert.ok(main.x<reserve.x && Math.abs(main.y-reserve.y)<2);
  assert.ok(chart.y>=boilers.y+boilers.height-1 && system.y>=chart.y+chart.height-1);
  assert.ok(Math.abs(chart.width-readings.width)<2 && heating.y>=contours.y+contours.height-1);
 } else {
  assert.ok(reserve.y>=main.y+main.height-1);
  assert.ok([chart,system].every(panel=>Math.abs(panel.y-boilers.y)<2));
  assert.ok(boilers.x+boilers.width<=chart.x && chart.x+chart.width<=system.x);
  assert.ok(chart.width>readings.width*.55 && Math.abs(contours.y-heating.y)<2);
  assert.ok(Math.abs(boilers.width-system.width)<2 && Math.abs(boilers.height-system.height)<2 && boilers.height<chart.height);
  const [supply,pressure]=await Promise.all(
   (await overview.locator('.overview-system-readings .overview-side-row').all()).map(item=>item.boundingBox()));
  assert.ok(Math.abs(main.y-supply.y)<2 && Math.abs(reserve.y-pressure.y)<2);
  assert.ok(cardBoxes.every((card,i)=>Math.abs(card.y-cardBoxes[0].y)<2 && (!i||card.x>cardBoxes[i-1].x)));
 }
 const svg=chartPanel.locator('.overview-temperature-chart');
 if(await svg.count()){
  assert.equal(await svg.getAttribute('preserveAspectRatio'),'none');
  assert.ok((await svg.boundingBox()).width>chart.width*.68,'plot fills the chart column');
 }
 await assertFits(overview,`overview at ${hostWidth}px`);
}

async function assertBoilerIndicators(overview, expected) {
 const rows=overview.locator('.overview-equipment-summary .overview-equipment-item');
 assert.deepEqual((await rows.locator('strong').allTextContents()).map(text=>text.trim()),['Котёл 1','Котёл 2']);
 for(const [index,status] of expected.entries()) {
  const row=rows.nth(index);
  await row.getByText(status,{exact:true}).waitFor();
  const indicator=row.locator('ha-icon');
  assert.equal(await indicator.getAttribute('icon'),'mdi:fire');
  assert.equal(await indicator.getAttribute('aria-hidden'),'true','visible text conveys the boiler status');
  assert.equal(await row.evaluate(el=>el.classList.contains('is-flame')),status==='Пламя есть',
   'only confirmed flame highlights the boiler icon');
  await assertFits(row,`Котёл ${index+1} · ${status}`);
 }
}

async function assertNavigationPlacement(panel, preference, layout) {
 const shell=panel.locator('.nikas-shell');
 const tabs=panel.locator('#zont-tabs');
 const work=panel.locator('#zont-work');
 await shell.and(panel.locator(`[data-zont-view="${preference}"][data-zont-layout="${layout}"]`)).waitFor();
 const wideHeader=layout==='desktop' && await shell.evaluate((node,width)=>node.clientWidth>=width,desktopPanelWidth);
 await shell.and(panel.locator(`[data-zont-header="${wideHeader?'wide':'compact'}"]`)).waitFor();
 assert.equal(await tabs.count(),1,'one navigation bar is reused');
 const tabButtons=tabs.getByRole('button');
 assert.deepEqual(await Promise.all((await tabButtons.all()).map(button=>button.locator('small').innerText())),
  ['Обзор','Климат','Зоны','Статистика','Настройка']);
 const [tabsBounds,workBounds,domOrder]=await Promise.all([
  tabs.boundingBox(),
  work.boundingBox(),
  tabs.evaluate(node=>Boolean(node.compareDocumentPosition(node.getRootNode().querySelector('#zont-work'))&Node.DOCUMENT_POSITION_FOLLOWING)),
 ]);
 assert.ok(tabsBounds&&workBounds);
 const above=layout==='desktop';
 assert.equal(domOrder,above,'keyboard order follows the visible navigation placement');
 assert.ok(above
  ? tabsBounds.y+tabsBounds.height<=workBounds.y+2
  : workBounds.y+workBounds.height<=tabsBounds.y+2,
 `navigation is ${above?'above':'below'} the work area in ${preference}/${layout}`);
 const overview=panel.locator('.zont-work-view[data-view="overview"]:not([hidden])');
 const brand=panel.locator('#zont-title .zont-desktop-brand');
 const overviewTitle=overview.getByRole('heading',{level:1,name:wideHeader?'Отопление':'Контроллер ZONT',exact:true});
 await overviewTitle.waitFor();
 if(wideHeader){
  await brand.waitFor();
  assert.equal((await brand.innerText()).trim(),'Home Assistant NikaS');
  assert.equal(await brand.locator('ha-icon').getAttribute('icon'),'mdi:home-assistant');
  assert.equal(await panel.getByRole('button',{name:'Home Assistant NikaS, вернуться к обзору'}).count(),1);
  const header=panel.locator('.nikas-shell__header');
  assert.equal(await header.locator('#zont-tabs').count(),1,'wide navigation belongs to the header row');
  const boxes=await Promise.all([header,brand,tabButtons.first(),tabButtons.last(),panel.locator('#zont-menu'),panel.locator('#zont-refresh')]
   .map(item=>item.boundingBox()));
  const [bar,brandLabel,firstTab,lastTab,menu,refresh]=boxes;
  assert.ok(boxes.every(Boolean),'all desktop header controls are visible');
  const midpoint=box=>box.y+box.height/2;
  assert.ok([brandLabel,firstTab,lastTab,menu,refresh].every(box=>Math.abs(midpoint(box)-midpoint(bar))<=2),
   'brand, navigation and actions are vertically aligned in one row');
  assert.ok(brandLabel.x+brandLabel.width<=firstTab.x+1 && lastTab.x+lastTab.width<=Math.min(menu.x,refresh.x)+1,
   'brand precedes the tabs, with room for both actions on the right');
  assert.ok(await tabs.locator('small').evaluateAll(labels=>labels.every(label=>label.scrollWidth<=label.clientWidth+1)),
   'every desktop tab label fits without truncation');
  await assertFits(header,'wide header');
  const subtitle=overview.locator('.overview-desktop-subtitle');
  assert.equal((await subtitle.innerText()).trim(),'Контроллер ZONT · H2000+ PRO');
  const [titleBox,subtitleBox,cards]=await Promise.all([overviewTitle,subtitle,overview.locator('.overview-kpis')]
   .map(item=>item.boundingBox()));
  assert.ok(titleBox && subtitleBox && cards && Math.abs(titleBox.x-subtitleBox.x)<=2 &&
   titleBox.y+titleBox.height<=subtitleBox.y+2 && subtitleBox.y+subtitleBox.height<=cards.y+2,
  'desktop title and subtitle align to the left above the cards');
  const [titleSize,subtitleSize]=await Promise.all([overviewTitle,subtitle].map(item=>
   item.evaluate(node=>parseFloat(getComputedStyle(node).fontSize))));
  assert.ok(titleSize>=30 && titleSize>subtitleSize,
   'the desktop heading is visibly larger than its subtitle');
 }else{
  assert.equal(await brand.isVisible(),false,'compact header retains the centered ZONT title');
  assert.equal(await overview.locator('.overview-compact-subtitle').innerText(),'H2000+ PRO');
 }
}

async function assertAdaptiveHeader(panel,panelWidth,sidebarWidth) {
 const wide=panelWidth>=desktopPanelWidth;
 const context=`panel ${panelWidth}px with HA sidebar ${sidebarWidth}px`;
 const shell=panel.locator(`.nikas-shell[data-zont-view="auto"][data-zont-header="${wide?'wide':'compact'}"]`);
 await shell.waitFor();
 const layout=await shell.evaluate(root=>{
  const header=root.querySelector('.nikas-shell__header');
  const frame=root.querySelector('#zont-stage');
  const nav=root.querySelector('#zont-tabs');
  const rect=node=>{
   const {left,right,top,bottom,width,height}=node.getBoundingClientRect();
   return {left,right,top,bottom,width,height};
  };
  const contentEdges=node=>{
   const style=getComputedStyle(node),{left,right}=rect(node);
   return [left+parseFloat(style.paddingLeft),right-parseFloat(style.paddingRight)];
  };
  return {
   shell:rect(root),header:rect(header),headerEdges:contentEdges(header),
   frame:rect(frame),frameEdges:contentEdges(frame),inHeader:nav.parentElement===header,
   work:rect(root.querySelector('#zont-work')),nav:rect(nav),
   title:rect(root.querySelector('#zont-title')),
   actions:['#zont-menu','#zont-refresh'].map(selector=>rect(root.querySelector(selector))),
   buttons:[...nav.querySelectorAll('button')].map(button=>{
    const label=button.querySelector('small');
    const range=document.createRange();
    range.selectNodeContents(label);
    const text=range.getBoundingClientRect(),box=rect(label),font=getComputedStyle(label);
    return {
     box:rect(button),label:label.textContent,icon:rect(button.querySelector('ha-icon')),
     fontSize:parseFloat(font.fontSize),fontWeight:font.fontWeight,
     labelFits:text.left>=box.left-.1&&text.right<=box.right+.1,
    };
   }),
  };
 });
 const near=(actual,expected,message)=>{
  assert.ok(Math.abs(actual-expected)<=1,`${context}: ${message} (${actual}, expected ${expected})`);
 };
 near(layout.shell.left,sidebarWidth,'shell starts after the HA sidebar');
 near(layout.shell.width,panelWidth,'shell uses the remaining HA panel width');
 near(layout.header.width,panelWidth,'header background spans the panel');
 near(layout.frame.width,Math.min(panelWidth,1280),'work frame uses at most 1280px');
 near(layout.frame.left-layout.shell.left,layout.shell.right-layout.frame.right,'work frame is centered');
 assert.equal(layout.inHeader,wide,`${context}: navigation placement`);
 assert.equal(layout.buttons.length,5,`${context}: five tabs`);
 const [first]=layout.buttons;
 for(const {box,label,icon,fontSize,fontWeight,labelFits} of layout.buttons){
  near(box.width,first.box.width,`${label} fills its equal column`);
  near(box.height,wide?44:52,`${label} button height`);
  near(icon.width,wide?22:20,`${label} icon width`);
  assert.equal(fontWeight,'700',`${context}: ${label} font weight`);
  const expectedSize=wide?Math.min(13,Math.max(12,panelWidth*.013)):12;
  assert.ok(Math.abs(fontSize-expectedSize)<.02,`${context}: ${label} font size`);
  assert.ok(labelFits,`${context}: ${label} fully visible`);
 }
 for(const action of layout.actions){
  near(action.width,44,'side control width');
  near(action.height,44,'side control height');
 }
 if(wide){
  near(layout.headerEdges[0],layout.frameEdges[0],'header and work share the left inset');
  near(layout.shell.right-layout.headerEdges[1],24,'desktop actions have a stable right inset');
  near(layout.title.left,layout.headerEdges[0],'title starts at the frame edge');
  near(layout.actions[1].right,layout.headerEdges[1],'refresh ends at the header inset');
 }else{
  assert.ok(layout.work.bottom<=layout.nav.top+1,`${context}: compact tabs are below the work area`);
 }
 return first.box.width;
}

async function testAdaptiveHeader(browser) {
 const page=await browser.newPage({viewport:{width:1155,height:900}});
 try{
  await page.route('http://zont.test/**',route=>route.fulfill({contentType:'text/html',body:'<html><body></body></html>'}));
  await page.goto('http://zont.test/');
  await mountOverviewFixture(page,1155,true);
  const panel=page.locator('zont-local-panel');
  const setSidebar=width=>panel.evaluate((element,width)=>{
   element.style.width=`calc(100% - ${width}px)`;
   element.style.marginLeft=`${width}px`;
  },width);
  const measure=async(width,sidebar)=>{
   await page.setViewportSize({width:width+sidebar,height:900});
   await setSidebar(sidebar);
   return assertAdaptiveHeader(panel,width,sidebar);
  };
  for(const sidebar of [0,56,256]){
   await measure(desktopPanelWidth-1,sidebar);
   await measure(desktopPanelWidth,sidebar);
  }
 const narrowWidth=await measure(1024,0);
 const frameWidth=await measure(1280,0);
 assert.ok(narrowWidth<frameWidth,'buttons grow as more desktop space becomes available');
  for(const [windowWidth,sidebar] of [[1920,0],[1920,256],[2560,256]]){
   const tabWidth=await measure(windowWidth-sidebar,sidebar);
   assert.ok(tabWidth>frameWidth,'tabs keep growing beyond the work frame cap');
  }

  const actionCoordinates = () => panel.locator('#zont-menu, #zont-refresh').evaluateAll(actions=>actions.map(action=>{
   const {x,y}=action.getBoundingClientRect();
   return {x,y};
  }));
  const openSidebarTabWidth=await measure(1440-256,256);
  const openSidebarActions=await actionCoordinates();
  const narrowSidebarTabWidth=await measure(1440-56,56);
  assert.deepEqual(await actionCoordinates(),openSidebarActions,'sidebar resize keeps both controls at the same coordinates');
  assert.ok(openSidebarTabWidth<narrowSidebarTabWidth,'tabs stretch as the sidebar narrows');

  await measure(1155,0);
  const brand=panel.locator('#zont-title .zont-desktop-brand');
  for(const [darkMode,color] of [[true,'rgb(255, 255, 255)'],[false,'rgb(0, 0, 0)']]){
   await panel.evaluate((element,darkMode)=>{
    element.hass={...element.hass,themes:{darkMode}};
   },darkMode);
   await panel.locator(`[data-nikas-color-mode="${darkMode?'dark':'light'}"] .zont-desktop-brand`).waitFor();
   assert.equal(await brand.evaluate(element=>getComputedStyle(element).color),color);
  }
  const tabs=panel.locator('#zont-tabs');
  const statistics=tabs.locator('[data-tab="statistics"]');
  await statistics.click();
  await tabs.locator('[data-tab="climate"]').focus();
  await page.keyboard.press('Tab');
  const zones=tabs.locator('[data-tab="zones"]');
  const hasVisibleFocus=button=>button.getRootNode().activeElement===button
   && button.matches(':focus-visible') && getComputedStyle(button).outlineStyle!=='none';
  assert.ok(await zones.evaluate(hasVisibleFocus),'keyboard focus is visible before resizing');
  for(const sidebar of [256,0]){
   await setSidebar(sidebar);
   await assertAdaptiveHeader(panel,1155-sidebar,sidebar);
   assert.equal(await statistics.getAttribute('aria-current'),'page','selected tab survives a sidebar resize');
   assert.ok(await zones.evaluate(hasVisibleFocus),'keyboard focus survives the navigation move');
  }
 }finally{
  await page.close();
 }
}

async function mountOverviewFixture(page,width,light) {
  await page.setContent(`<style>html,body{margin:0;width:100%;height:100%;--primary-text-color:${light?'#141414':'#eee'};--secondary-text-color:${light?'#5f5f5f':'#aaa'};--card-background-color:${light?'#fdfdfd':'#202020'};--primary-background-color:${light?'#f7f7f7':'#111'};--secondary-background-color:${light?'#efefef':'#282828'};--divider-color:${light?'#ddd':'#444'};--primary-color:#03a9cf}zont-local-panel{display:block;width:100%;height:100%}</style>`);
  await page.addScriptTag({path:'custom_components/zont_local/frontend/zont-ui.js'});
  await page.evaluate(emptyOverviewHistory=>{
   // Home Assistant supplies this element in production. Give the fixture
   // the same icon footprint so visibility and layout assertions are meaningful.
   customElements.define('ha-icon',class extends HTMLElement {
    constructor(){
     super();
     // The panel patches host attributes on updates. Keep size inside the
     // custom element, like the Home Assistant implementation does.
     const root=this.attachShadow({mode:'open'});
     root.innerHTML='<style>:host{display:inline-block;width:var(--mdc-icon-size,24px);height:var(--mdc-icon-size,24px)}</style>';
    }
   });
   const panel=document.createElement('zont-local-panel');
   const data=[['sensor.room','Гостиная (t°)','23.2','°C'],['sensor.child','Детская 2 (t°)','22.6','°C'],['sensor.out','Уличный датчик','4.5','°C'],
    ['sensor.main_supply','eBUS Основной котёл · Подача','46.3','°C'],
    ['sensor.kontroller_otopleniia_sample_h2000_pro_ebus_osnovnoi_no2_tdeg_gvs','t° ГВС','45','°C'],['sensor.p','Теплоноситель','1.9','bar'],['binary_sensor.floor','Тёплый пол','on',''],
    ['binary_sensor.radiators','Радиаторы','off',''],['binary_sensor.circulation','Циркуляция','unavailable',''],
    ['binary_sensor.online','Controller online','on','']];
   panel._registry=data.map(([entity_id,name])=>({entity_id,original_name:name,platform:'zont'}));
   panel._hass={states:Object.fromEntries(data.map(([entity_id,friendly_name,state,unit_of_measurement])=>[entity_id,{entity_id,state,attributes:{friendly_name,unit_of_measurement},last_updated:new Date().toISOString()}]))};
   const controller={platform:'zont',config_entry_id:'zont-test-entry',device_id:'zont-test-controller'};
   Object.assign(panel._registry.find(entry=>entry.entity_id==='binary_sensor.online'),controller,{unique_id:'h2000_online'});
   panel._hass.states['binary_sensor.online'].attributes.device_class='connectivity';
   for(const [id,unique_id,original_name,state] of [
    ['main_flame','h2000_24_flame','Пламя основного котла','on'],
    ['reserve_flame','h2000_30_flame','Пламя резервного котла','unavailable'],
    ['main_circuit','h2000_24_boiler','Основной котёл · Состояние','off'],
    ['reserve_circuit','h2000_30_boiler','Резервный котёл · Состояние','on'],
   ]) {
    const entity_id=`binary_sensor.${id}`;
    panel._registry.push({entity_id,unique_id,original_name,...controller});
    panel._hass.states[entity_id]={entity_id,state,attributes:{friendly_name:original_name,device_class:'heat'},last_reported:new Date().toISOString()};
   }
   panel._areas=new Map([['child',{area_id:'child',name:'05 - Детская Ильи'}]]);
   panel._devices=new Map([['child',{id:'child',area_id:'child',labels:['datchik_klimata_pomeshcheniia'],name:'Zigbee Илья'}]]);
   panel._registry.push({entity_id:'sensor.child_ha',device_id:'child',original_device_class:'temperature',platform:'mqtt'});
   panel._registry.push({entity_id:'climate.a',area_id:'room'},{entity_id:'binary_sensor.room_window',area_id:'room',device_class:'window'});
   panel._hass.states['binary_sensor.room_window']={state:'off',attributes:{device_class:'window'}};
   panel._hass.states['sensor.child_ha']={state:'24.4',attributes:{device_class:'temperature',unit_of_measurement:'°C'}};
   panel._hass.states['climate.a']={state:'auto',attributes:{friendly_name:'ТГ Гардероб',current_temperature:20,temperature:22,hvac_action:'heating'}};
   panel._hass.states['climate.b']={state:'unavailable',attributes:{friendly_name:'Гараж'}};
   panel._hass.states['sensor.hall_temperature']={state:'13.2',attributes:{unit_of_measurement:'°C'}};
   panel._hass.states['switch.socket_wf4']={state:'on',attributes:{}};
   panel._hass.states['switch.socket_wf2']={state:'off',attributes:{}};
   panel._hass.states['switch.socket_wf3']={state:'unavailable',attributes:{}};
   for(const [socket,state] of [['wf4','1187.5'],['wf2','0.0'],['wf3','unavailable']]){
    const sensor=`sensor.${socket}_power`;
    panel._registry.push({entity_id:`switch.socket_${socket}`,device_id:socket},{entity_id:sensor,device_id:socket});
    panel._hass.states[sensor]={state,attributes:{device_class:'power',unit_of_measurement:'W'}};
   }
   window.testHistoryRequests=[];
   panel._hass.callApi=async(method,path)=>{
    if(method==='GET' && path.startsWith('states/')){
     const reading=panel.hass.states[decodeURIComponent(path.slice('states/'.length))];
     return {state:reading?.state,last_reported:reading?.last_reported || new Date().toISOString()};
    }
    if(method==='GET' && path.startsWith('history/period/')){
     const request=new URL(path,location.origin).searchParams;
     const end=Date.parse(request.get('end_time'));
     window.testHistoryRequests.push({path,ids:request.get('filter_entity_id')});
     if(emptyOverviewHistory && request.get('filter_entity_id')==='sensor.room') return [];
     return [[
      {entity_id:'sensor.room',state:'22.1',last_changed:new Date(end-24*3600000).toISOString()},
      {entity_id:'sensor.room',state:'22.4',last_changed:new Date(end-19*3600000).toISOString()},
      {entity_id:'sensor.room',state:'unavailable',last_changed:new Date(end-15*3600000).toISOString()},
      {entity_id:'sensor.room',state:'23.1',last_changed:new Date(end-14*3600000).toISOString()},
      {entity_id:'sensor.room',state:'23.2',last_changed:new Date(end-2*3600000).toISOString()},
     ]];
    }
    throw new Error('Unexpected request '+method+' '+path);
   };
   panel._hass.callWS=async request=>{
    if(request.type==='config/entity_registry/list')return panel._registry;
    if(request.type==='config/device_registry/list')return [...panel._devices.values()];
    if(request.type==='config/area_registry/list')return [...panel._areas.values()];
    if(request.type!=='zont_local/boiler_statistics')throw new Error('Unexpected request '+request.type);
    const end=Date.now()/1000,start=end-request.days*86400;
    const summary={activations:12,active_seconds:28800,known_seconds:request.days*86400*.86,
     completed_cycles:11,short_cycles:0,mean_cycle_seconds:2300,duty_percent:38.8,
     modulation_percent:23.4,modulation_known_seconds:28000,coverage_percent:86,
     cycling_detected:false,buckets:Array.from({length:request.days===1?24:request.days},(_,i)=>({
      start:start+i*(end-start)/(request.days===1?24:request.days),end:start+(i+1)*(end-start)/(request.days===1?24:request.days),
      activations:i%4,known_seconds:i===3?0:3600,
     }))};
    return {days:request.days,generated_at:new Date().toISOString(),short_cycle_seconds:180,notification_status:'unavailable',
     boilers:[{id:'main',name:'Основной котёл',signal_kind:'ebus_modulation',source:{entity_id:'sensor.modulation',modulation_entity_id:'sensor.modulation',online_entity_id:'binary_sensor.online'},
      current:{active:true,modulation:17},summary,warnings:[],previous_sources:[{signal_kind:'legacy',ended_at:start+(end-start)*.1,
       summary:{activations:3,active_seconds:600,known_seconds:1800}}]},
      {id:'reserve',name:'Резервный котёл',signal_kind:'relay_8',source:{entity_id:'binary_sensor.reserve_relay'},current:{active:false,modulation:null},
       summary:{...summary,activations:0,active_seconds:0,completed_cycles:0,mean_cycle_seconds:null,duty_percent:0,modulation_percent:null},warnings:[]}]};
   };
   panel._panel={config:{source:{platforms:['zont']},zone_entities:['climate.a','climate.b'],zone_sensors:[{entity_id:'sensor.hall_temperature',label:'Тамбур'}],heating_outlets:[{entity_id:'switch.socket_wf4',label:'Тамбур · WF4',on_below:8,off_above:10},{entity_id:'switch.socket_wf2',label:'Веранда · WF2',on_below:8,off_above:10},{entity_id:'switch.socket_wf3',label:'Веранда · WF3',on_below:8,off_above:10}]}};
   document.body.append(panel);
   window.testPanel=panel;
  },width===320);
}

(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.ZONT_CHROMIUM_EXECUTABLE});
 try {
 for(const [width,height] of [[320,700],[390,844],[430,932],[932,430],[768,1024],[1024,768],[1280,720],[1440,900]]) {
  const page=await browser.newPage({viewport:{width,height}});
  const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error('PAGE ERROR:',e.message);});
  // HA navigation uses same-origin history. about:blank has no usable pathname.
  await page.route('http://zont.test/**',route=>route.fulfill({contentType:'text/html',body:'<html><body></body></html>'}));
  await page.goto('http://zont.test/');
  const light=width===320 || width===430;
  await mountOverviewFixture(page,width,light);
  await page.locator('zont-local-panel .overview-metric').first().waitFor();
  await page.locator('zont-local-panel .overview-lamps:visible .current').waitFor();
  const title=page.locator('zont-local-panel #zont-title');
  await page.emulateMedia({colorScheme:light?'dark':'light'});
  await page.evaluate(darkMode=>{
   const panel=window.testPanel;
   panel.hass={...panel.hass,themes:{darkMode}};
   panel.panel={...panel.panel,config:{...panel.panel.config,integration_version:'1.9.11-beta007'}};
  },!light);
  const expectedVersion=`UI v${uiVersion} / 1.9.11-beta007`;
  await title.getByText(expectedVersion,{exact:true}).waitFor({state:'attached',timeout:3000});
  const warmTitlePalette={background:'rgb(244, 241, 238)',border:'rgb(216, 211, 205)'};
  const titlePalette=()=>title.evaluate(button=>{
   const style=getComputedStyle(button);
   return {background:style.backgroundColor,border:style.borderTopColor};
  });
  const heading=await title.evaluate(el=>{
   const rail=el.parentElement.getBoundingClientRect(), box=el.getBoundingClientRect();
   const version=el.querySelector('small'), style=getComputedStyle(version);
   const button=el.getRootNode().querySelector('#zont-refresh');
   const rgb=getComputedStyle(button).backgroundColor.match(/[0-9.]+/g).map(Number);
   const linear=v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4;
   const lightness=rgb.slice(0,3).map(v=>linear(v>1?v/255:v))
     .reduce((sum,v,i)=>sum+v*[0.2126,0.7152,0.0722][i],0);
   return {center:Math.abs(box.left+box.width/2-rail.left-rail.width/2),
     overflow:version.scrollWidth-version.clientWidth,wrap:style.whiteSpace,
     weight:getComputedStyle(el.querySelector('strong')).fontWeight,
     arrow:getComputedStyle(button.querySelector('ha-icon')).color,
     background:getComputedStyle(button).backgroundColor,contrast:1.05/(lightness+.05)};
  });
  if(width<desktopPanelWidth){
   assert.ok(heading.center<1&&heading.overflow<=1);
   assert.equal(heading.wrap,'nowrap');
   assert.equal(heading.weight,'700');
   if(light)assert.deepEqual(await titlePalette(),warmTitlePalette);
   else assert.notEqual((await titlePalette()).background,warmTitlePalette.background);
  }else{
   assert.ok((await title.getAttribute('title')).includes(expectedVersion),'desktop title retains the full version in its tooltip');
   assert.ok((await title.getAttribute('aria-describedby')).split(/\s+/).includes('zont-versions'),
    'desktop title retains the full version for assistive technology');
  }
  assert.equal(heading.arrow,light?'rgb(0, 0, 0)':'rgb(255, 255, 255)');
  if(light)assert.equal(heading.background,'rgb(255, 255, 255)');
  else assert.ok(heading.contrast>=3);
  if(width===430){
   const refresh=page.locator('zont-local-panel #zont-refresh');
   const before=await refresh.elementHandle();
   for(const darkMode of [true,false]){
    await page.evaluate(mode=>{
     const panel=window.testPanel;
     panel.hass={...panel.hass,themes:{darkMode:mode}};
    },darkMode);
    await page.waitForFunction(({button,mode})=>
     getComputedStyle(button.querySelector('ha-icon')).color===(mode?'rgb(255, 255, 255)':'rgb(0, 0, 0)'),
    {button:before,mode:darkMode});
    assert.ok(await refresh.evaluate((button,old)=>button===old,before));
    if(darkMode)assert.notEqual((await titlePalette()).background,warmTitlePalette.background);
    else assert.deepEqual(await titlePalette(),warmTitlePalette);
   }
   await before.dispose();
  }
  const panel=page.locator('zont-local-panel');
  const overview=panel.locator('.overview');
  const viewMode=panel.getByRole('group',{name:'Вид',exact:true});
  const modeButton=mode=>viewMode.getByRole('button',{name:mode==='phone'?'Телефон':'ПК',exact:true});
  const assertViewMode=async mode=>{
   for(const choice of ['phone','desktop']){
    await modeButton(choice).and(viewMode.locator(`[aria-pressed="${choice===mode}"]`)).waitFor();
   }
  };
  await assertViewMode('auto');
  assert.ok(await overview.evaluate(el=>{
   const title=[...el.querySelectorAll('h1 span')].find(node=>node.getClientRects().length).getBoundingClientRect();
   const actions=el.querySelector('.overview-actions').getBoundingClientRect();
   return title.right<=actions.left+1 || title.bottom<=actions.top+1;
  }),'heading and view toggles do not overlap');
  await assertNavigationPlacement(panel,'auto',width>=desktopPanelWidth?'desktop':'phone');
  const journalLabel=width>=desktopPanelWidth?'Открыть журнал':'Журнал';
  const journal=overview.getByRole('button',{name:journalLabel,exact:true});
  assert.ok(await journal.isVisible());
  assert.equal(await journal.evaluate(button=>getComputedStyle(button).backgroundColor),'rgb(245, 196, 67)');
  const buttonShape=locator=>locator.evaluate(button=>({
   radius:getComputedStyle(button).borderRadius,height:button.getBoundingClientRect().height,
  }));
  const overviewButtonShape=await buttonShape(modeButton('phone'));
  const journalShape=await buttonShape(journal);
  assert.ok(overviewButtonShape.height>=44 && journalShape.height>=44);
  assert.equal(journalShape.radius,overviewButtonShape.radius);
  const thumbnail=overview.locator('.overview-boiler-thumb');
  if(width<desktopPanelWidth){
   assert.equal(await thumbnail.getAttribute('aria-label'),'Основной котёл Vaillant ecoCOMPACT VSC 266/4-5 150');
   assert.match(await thumbnail.evaluate(el=>getComputedStyle(el).backgroundImage),/\/vaillant-ecocompact-vsc-266-4-5-150\.webp\?v=/);
   const [thumb,action,phone,desktop]=await Promise.all([thumbnail,journal,modeButton('phone'),modeButton('desktop')].map(node=>node.boundingBox()));
   assert.ok(thumb && Math.abs(thumb.width-thumb.height)<1 && thumb.x+thumb.width<=action.x);
   assert.ok(action.y+action.height<=phone.y+1 && phone.y===desktop.y && phone.x<desktop.x);
   if(width===430)assert.ok(Math.abs(thumb.y-action.y)<=1 && Math.abs(thumb.y+thumb.height-phone.y-phone.height)<=1);
   assert.equal(await overview.locator('.overview-lamps').isVisible(),false);
  }else assert.equal(await thumbnail.isVisible(),false);
  const primaryCards=overview.locator('.overview-kpis > *, .overview-system-readings .overview-side-row');
  assert.equal(await overview.locator('.overview-kpis button[data-climate-room] ha-icon[icon="mdi:home-thermometer-outline"]').count(),2);
  for(const [label,reading] of [['1 этаж','23,2'],['2 этаж','22,6'],['На улице','4,5'],['ГВС','45'],['Подача','46,3']]){
   const card=primaryCards.filter({has:page.getByText(label,{exact:true})});
   assert.match(await card.innerText(),new RegExp(reading+'\\s*°C'),label+' uses the live fixture sensor');
  }
  const overviewChart=overview.locator('.overview-chart-panel');
  const temperatureChart=overviewChart.locator('.overview-temperature-chart');
  if(width===320) {
   const emptyHistory=overviewChart.getByText('Нет записей о температуре за 24 часа',{exact:true});
   await emptyHistory.waitFor();
   assert.equal(await emptyHistory.getAttribute('role'),'status');
   assert.equal(await temperatureChart.count(),0,'empty Recorder history does not draw a chart');
  } else {
   await temperatureChart.waitFor();
   const temperatureLine=await temperatureChart.locator('.overview-temperature-line').getAttribute('d');
   assert.equal((temperatureLine.match(/M/g)||[]).length,2,'Recorder line stops across the unavailable interval');
  }
  const requests=await page.evaluate(()=>window.testHistoryRequests);
  const previewRequest=requests.find(request=>request.ids==='sensor.room');
  assert.ok(previewRequest,'overview queries Recorder only for its displayed room sensor');
  const previewURL=new URL(previewRequest.path,'http://zont.test/');
  const start=Date.parse(decodeURIComponent(previewURL.pathname.split('/').at(-1)));
  assert.equal(Date.parse(previewURL.searchParams.get('end_time'))-start,24*3600000);
  const initialBoilerIndicators=['Пламя есть','Контур активен'];
  await assertBoilerIndicators(overview,initialBoilerIndicators);
  await assertOverviewLayout(overview,width,width<desktopPanelWidth);
  if([390,1440].includes(width)) {
   const boilerRows=overview.locator('.overview-equipment-item');
   const mainBefore=await boilerRows.first().elementHandle();
   const reserveBefore=await boilerRows.last().elementHandle();
   const updateBoilers=updates=>page.evaluate(changes=>{
    const panel=window.testPanel, states={...panel.hass.states};
    for(const [id,change] of Object.entries(changes)){
     const entityId=`binary_sensor.${id}`;
     const time=change.last_reported || new Date().toISOString();
     states[entityId]={...states[entityId],last_reported:time,last_updated:time,
      last_changed:states[entityId].state===change.state ? states[entityId].last_changed || time : time,...change};
    }
    panel.hass={...panel.hass,states};
   },updates);
   await updateBoilers({main_flame:{state:'off'},main_circuit:{state:'on'},reserve_flame:{state:'on'}});
   await assertBoilerIndicators(overview,['Пламени нет','Пламя есть']);
   await updateBoilers({main_flame:{state:'on',last_reported:new Date(Date.now()-24*3600000).toISOString()},
    main_circuit:{state:'off'},reserve_flame:{state:'unavailable'}});
   await assertBoilerIndicators(overview,['Контур неактивен','Контур активен']);
   await updateBoilers({main_flame:{state:'on'},reserve_circuit:{state:'unknown'}});
   await assertBoilerIndicators(overview,['Пламя есть','Нет данных']);
   await updateBoilers({online:{state:'off'},reserve_flame:{state:'on'}});
   await assertBoilerIndicators(overview,['Нет данных','Нет данных']);
   await updateBoilers({online:{state:'on'}});
   await assertBoilerIndicators(overview,['Нет данных','Нет данных']);
   await updateBoilers({main_flame:{state:'on'},reserve_flame:{state:'unavailable'},reserve_circuit:{state:'on'}});
   await assertBoilerIndicators(overview,initialBoilerIndicators);
   assert.ok(await boilerRows.first().evaluate((row,before)=>row===before,mainBefore),'main boiler row stays mounted');
   assert.ok(await boilerRows.last().evaluate((row,before)=>row===before,reserveBefore),'reserve boiler row stays mounted');
   await mainBefore.dispose();
   await reserveBefore.dispose();
   await assertOverviewLayout(overview,width,width<desktopPanelWidth);
  }
  if(width===932) {
   await panel.evaluate(el=>{el.style.width='calc(100% - 256px)';el.style.marginLeft='256px';});
   await assertNavigationPlacement(panel,'auto','phone');
   await assertOverviewLayout(overview,676,true);
   await panel.evaluate(el=>{el.style.width='100%';el.style.marginLeft='0';});
   await assertNavigationPlacement(panel,'auto','phone');
   await assertOverviewLayout(overview,932,true);
  }
  if(width===1280) {
   await panel.evaluate(el=>{el.style.width='calc(100% - 256px)';el.style.marginLeft='256px';});
   await assertNavigationPlacement(panel,'auto','desktop');
   await assertOverviewLayout(overview,1024,false);
   const equipment=await overview.locator('.overview-equipment-summary').boundingBox();
   const workBounds=await panel.locator('#zont-work').boundingBox();
   assert.ok(equipment.y+equipment.height<=workBounds.y+workBounds.height,'equipment fits on the first laptop screen');
   assert.ok((await overview.locator('.overview-temperature-chart').boundingBox()).height<=181);

   const tabs=panel.locator('#zont-tabs');
   const work=panel.locator('#zont-work');
   const before=await tabs.boundingBox();
   assert.ok(await work.evaluate(node=>{node.scrollTop=node.scrollHeight;return node.scrollTop>0;}),'short desktop viewport scrolls the overview');
   const after=await tabs.boundingBox();
   assert.ok(Math.abs(before.y-after.y)<2,'upper desktop tabs remain visible during scrolling');
   await tabs.locator('button[data-tab="statistics"]').click();
   await panel.locator('.zont-work-view[data-view="statistics"]:not([hidden]) .ht-title').waitFor();
   await tabs.locator('button[data-tab="overview"]').click();
   await overview.waitFor();
   assert.equal(await work.evaluate(node=>node.scrollTop),0,'navigation resets the work viewport to the top');
   await panel.evaluate(el=>{el.style.width='100%';el.style.marginLeft='0';});
  }
  if(process.env.ZONT_SCREENSHOT_DIR && [430,1440].includes(width)) {
   await page.screenshot({path:`${process.env.ZONT_SCREENSHOT_DIR}/overview-${width}.png`});
  }
  const indicatorColor=el=>el.evaluate(node=>getComputedStyle(node).color);
  for(const [equipment, equipmentStatus, outlet, outletStatus, expectedTone, watts] of [
   ['Тёплый пол','Включено','Тамбур · WF4','Включена','orange',/^1\s?187,5\sВт$/],
   ['Радиаторы','Выключено','Веранда · WF2','Выключена','blue',/^0\sВт$/],
   ['Циркуляция','Недоступно','Веранда · WF3','Нет связи','gray',/^—$/],
  ]){
   const equipmentRow=overview.locator('.overview-node').filter({has:page.getByText(equipment,{exact:true})});
   const outletRow=overview.locator('.overview-node').filter({has:page.getByText(outlet,{exact:true})});
   const color=await indicatorColor(equipmentRow.getByText(equipmentStatus,{exact:true}));
   assert.equal(await indicatorColor(equipmentRow.locator(':scope > ha-icon')),color);
   assert.equal(await indicatorColor(outletRow.locator(':scope > ha-icon')),color);
   assert.equal(await indicatorColor(outletRow.getByText(outletStatus,{exact:true})),color);
   const rotor=equipmentRow.getByRole('img',{name:/^Насос/}).locator('ha-icon');
   assert.equal(await rotor.evaluate(el=>getComputedStyle(el).animationName),equipmentStatus==='Включено'?'overview-pump-spin':'none');
   const rotorPosition=await rotor.evaluate(el=>{
    const pump=el.parentElement.getBoundingClientRect();
    const row=el.closest('.overview-node').getBoundingClientRect();
    return (pump.left+pump.width/2-row.left)/row.width;
   });
   assert.ok(rotorPosition>=0.5 && rotorPosition<=0.73,`rotor stays in the middle column at ${width}px`);
   const power=outletRow.locator('.overview-node-power');
   assert.match(await power.textContent(),watts);
   const powerFits=await power.evaluate(el=>el.scrollWidth<=el.clientWidth+1 && el.getBoundingClientRect().right<el.nextElementSibling.getBoundingClientRect().left);
   assert.ok(powerFits,`power stays left of ${outletStatus} at ${width}px`);
   const {tone,contrast}=await equipmentRow.getByText(equipmentStatus,{exact:true}).evaluate(node=>{
    const context=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
    const rgb=value=>{
     context.fillStyle=value;
     context.fillRect(0,0,1,1);
     return [...context.getImageData(0,0,1,1).data].slice(0,3);
    };
    const luminance=values=>values.map(value=>value/255)
     .map(value=>value<=0.04045?value/12.92:((value+0.055)/1.055)**2.4)
     .reduce((sum,value,index)=>sum+value*[0.2126,0.7152,0.0722][index],0);
    const foreground=rgb(getComputedStyle(node).color);
    const background=rgb(getComputedStyle(node).backgroundColor);
    const [r,g,b]=foreground;
    const tone=r>g&&g>b?'orange':b>g&&g>r?'blue':r===g&&g===b?'gray':'other';
    const levels=[luminance(foreground),luminance(background)];
    return {tone,contrast:(Math.max(...levels)+0.05)/(Math.min(...levels)+0.05)};
   });
   assert.equal(tone,expectedTone);
   assert.ok(contrast>=4.5,`${equipmentStatus} on ${light?'light':'dark'} theme: ${contrast.toFixed(2)}:1`);
  }
  const lamps=panel.locator('.overview-lamps:visible');
  const connection=lamps.getByRole('img',{name:/^Связь/});
  const freshness=lamps.getByRole('img',{name:/^Свежесть/});
  assert.equal(await indicatorColor(connection),'rgb(67, 160, 71)');
  assert.equal(await indicatorColor(freshness),'rgb(67, 160, 71)');
  if(width===390){
   const rotor=overview.locator('.overview-node').filter({has:page.getByText('Тёплый пол',{exact:true})}).locator('.overview-node-pump ha-icon');
   await page.emulateMedia({reducedMotion:'reduce'});
   assert.equal(await rotor.evaluate(el=>getComputedStyle(el).animationName),'none');
   await page.emulateMedia({reducedMotion:'no-preference'});
   const rotorBefore=await rotor.elementHandle();
   await page.evaluate(()=>{
    const panel=window.testPanel;
    const states=panel.hass.states;
    panel.hass={...panel.hass,states:{...states,
     'sensor.room':{...states['sensor.room'],last_reported:new Date(Date.now()-16*60000).toISOString()},
     'sensor.wf4_power':{...states['sensor.wf4_power'],state:'924'},
     'sensor.main_supply':{...states['sensor.main_supply'],state:'47.1'},
    }};
   });
   await lamps.getByRole('img',{name:'Свежесть · Данные в HA устарели'}).waitFor();
   assert.equal(await indicatorColor(connection),'rgb(67, 160, 71)');
   assert.equal(await indicatorColor(freshness),'rgb(255, 152, 0)');
   assert.equal(await freshness.locator('ha-icon').getAttribute('icon'),'mdi:clock-alert-outline');
   assert.ok(await rotor.evaluate((el,previous)=>el===previous,rotorBefore),'a new reading keeps the running rotor mounted');
   await overview.getByText('924 Вт',{exact:true}).waitFor();
   const supply=primaryCards.filter({has:page.getByText('Подача',{exact:true})});
   assert.match(await supply.innerText(),/47,1\s*°C/,'the supply card reflects later telemetry');
   await page.evaluate(()=>{
    const panel=window.testPanel, states=panel.hass.states;
    panel.hass={...panel.hass,states:{...states,
     'binary_sensor.online':{...states['binary_sensor.online'],state:'off'},
     'sensor.room':{...states['sensor.room'],state:'unavailable'},
    }};
   });
   await lamps.getByRole('img',{name:'Свежесть · Нет данных о свежести'}).waitFor();
   assert.equal(await indicatorColor(connection),'rgb(255, 152, 0)');
   assert.equal(await indicatorColor(freshness),'rgb(170, 170, 170)');
   assert.equal(await freshness.locator('ha-icon').getAttribute('icon'),'mdi:clock-outline');
   assert.equal(await freshness.locator('.overview-lamp-question').textContent(),'?');
   assert.equal(await rotor.evaluate(el=>getComputedStyle(el).animationName),'none');
   const indoor=primaryCards.filter({has:page.getByText('1 этаж',{exact:true})});
   assert.doesNotMatch(await indoor.innerText(),/23,2/,'an unavailable room sensor replaces its previous value');
   await rotorBefore.dispose();
   await page.evaluate(()=>{
    const panel=window.testPanel, states=panel.hass.states;
    panel.hass={...panel.hass,states:{...states,'sensor.room':{...states['sensor.room'],state:'23.2',last_reported:new Date().toISOString()}}};
   });
  }
  assert.ok((await overview.innerText()).includes('Веранда · WF3'));
  assert.ok((await page.locator('zont-local-panel .overview').innerText()).includes('Нет связи'));
  const thresholds=overview.locator('.overview-outlet-details');
  assert.equal(await thresholds.count(),3);
  assert.equal(await thresholds.locator('small:visible').count(),0);
  const threshold=thresholds.first();
  await threshold.locator('summary').press('Enter');
  assert.equal(await threshold.locator('small').innerText(),'Вкл. ниже 8 °C · Выкл. выше 10 °C');
  assert.ok(await threshold.locator('small').isVisible());
  await page.evaluate(()=>window.testPanel._render());
  assert.ok(await threshold.evaluate(details=>details.open),'the threshold stays open after rendering');
  await threshold.locator('summary').press('Enter');
  assert.equal(await overview.getByText('В доме',{exact:true}).count(),0);
  assert.equal(await overview.locator('.overview-contours-panel').getByText(/ГВС/).count(),0);
  assert.equal(await viewMode.innerText(),'');
  assert.ok(await viewMode.evaluate(group=>group.previousElementSibling.matches('[data-overview-history]')));
  await page.evaluate(()=>{
   window.outletTargets=[];
   window.addEventListener('hass-more-info',event=>window.outletTargets.push(event.detail.entityId));
  });
  const outlet=overview.getByRole('button',{name:'Тамбур · WF4',exact:true});
  await outlet.click();
  await outlet.press('Enter');
  assert.deepEqual(await page.evaluate(()=>window.outletTargets),['switch.socket_wf4','switch.socket_wf4']);
  const diagnosticsDetails=overview.locator('details[data-detail="zont-diagnostics"]');
  const [diagnosticsBox,boardBox]=await Promise.all([
   diagnosticsDetails.boundingBox(),overview.locator('.overview-board').boundingBox(),
  ]);
  assert.ok(diagnosticsBox && boardBox && diagnosticsBox.y>=boardBox.y+boardBox.height-1);
  assert.ok(Math.abs(diagnosticsBox.x-boardBox.x)<=1 && Math.abs(diagnosticsBox.width-boardBox.width)<=1);
  assert.ok(await diagnosticsDetails.evaluate(details=>!details.open && details===details.parentElement.lastElementChild));
  const overviewDiagnostics=diagnosticsDetails.locator('summary');
  const collapsedLayout=await overviewDiagnostics.evaluate(summary=>{
   const bounds=summary.getBoundingClientRect();
   const card=summary.closest('.overview-panel');
   const style=getComputedStyle(card);
   const padding=parseFloat(style.paddingBottom)+parseFloat(style.borderBottomWidth);
   return {height:bounds.height,bottomGap:card.getBoundingClientRect().bottom-padding-bounds.bottom};
  });
  assert.ok(collapsedLayout.height>=44,'collapsed diagnostics keeps its touch target');
  assert.ok(collapsedLayout.bottomGap<=1,'collapsed diagnostics leaves no extra bottom space: '+JSON.stringify(collapsedLayout));
  await overviewDiagnostics.press('Enter');
  await page.evaluate(()=>window.testPanel._render());
  assert.ok(await diagnosticsDetails.evaluate(el=>el.open));
  if(width===390){
   const refresh=page.locator('zont-local-panel #zont-refresh');
   await page.evaluate(()=>{
    const panel=window.testPanel;
    const registry=panel._registry.map(entry=>entry.platform==='zont'
     ? {...entry,platform:'zont_ha',config_entry_id:'zont-test-entry'} : entry);
    panel._panel.config.source.platforms.push('zont_ha');
    panel._registry=registry;
    window.refreshButton=panel.shadowRoot.querySelector('#zont-refresh');
    window.refreshCalls=[];
    window.refreshReply=new Promise(resolve=>{window.finishRefresh=resolve;});
    const previousWS=panel.hass.callWS;
    panel.hass={...panel.hass,services:{homeassistant:{update_entity:{}}},callService:(...args)=>{
     window.refreshCalls.push(args);
     return window.refreshReply;
    },callWS:request=>request.type.startsWith('config/')?Promise.resolve({
     'config/entity_registry/list':registry,
     'config/device_registry/list':[...panel._devices.values()],
     'config/area_registry/list':[...panel._areas.values()],
    }[request.type]):previousWS(request)};
   });
   await refresh.click();
   assert.equal(await refresh.getAttribute('aria-busy'),'true');
   assert.ok(await refresh.isDisabled());
   assert.equal(await refresh.locator('ha-icon').evaluate(el=>getComputedStyle(el).animationDuration),'0.9s');
   assert.deepEqual(await page.evaluate(()=>window.refreshCalls),[['homeassistant','update_entity',{entity_id:['sensor.room']}]]);
   await page.evaluate(()=>{
    const panel=window.testPanel;
    window.refreshButton.click();
    panel.hass={...panel.hass};
   });
   await page.waitForTimeout(950);
   assert.ok(await refresh.isDisabled(),'slow request remains busy beyond the minimum');
   assert.equal(await page.evaluate(()=>window.refreshCalls.length),1);
   await page.evaluate(()=>window.finishRefresh({}));
   const success=page.getByRole('button',{name:'Запрос обновления выполнен'});
   await success.waitFor();
   assert.equal(await refresh.locator('ha-icon').getAttribute('icon'),'mdi:check');
   assert.ok(await page.evaluate(()=>window.refreshButton===window.testPanel.shadowRoot.querySelector('#zont-refresh')));
   assert.ok(await page.locator('zont-local-panel details[data-detail="zont-diagnostics"]').evaluate(el=>el.open));
   await page.emulateMedia({reducedMotion:'reduce'});
   await page.evaluate(()=>{window.refreshReply=Promise.resolve(false);});
   await success.press('Enter');
   assert.equal(await refresh.getAttribute('aria-busy'),'true');
   assert.equal(await refresh.locator('ha-icon').evaluate(el=>getComputedStyle(el).animationName),'none');
   const failure=page.getByRole('button',{name:'Не удалось обновить данные'});
   await failure.waitFor();
   assert.equal(await refresh.locator('ha-icon').getAttribute('icon'),'mdi:alert-circle-outline');
   await page.getByRole('status').filter({hasText:'Не удалось обновить данные'}).waitFor();
   assert.ok(await refresh.isEnabled());
   await page.getByRole('button',{name:'Обновить',exact:true}).waitFor();
   await page.evaluate(()=>{const panel=window.testPanel;panel.hass={...panel.hass,services:{}};});
   await refresh.click();
   await failure.waitFor();
   assert.equal(await page.evaluate(()=>window.refreshCalls.length),2,'missing service dispatches no request');
  }
  await overview.locator('button[data-climate-room="ilya"]').click();
  const child=page.locator('zont-local-panel details[data-climate-room="ilya"]');
  await child.waitFor();
  assert.match(await child.innerText(),/24,4 °C/);
  assert.ok(await child.evaluate(el=>el.open));
  await page.locator('zont-local-panel #zont-tabs button[data-tab="overview"]').click();
  await page.evaluate(()=>{window.shellBefore=window.testPanel.shadowRoot.querySelector('.nikas-shell');window.testPanel._render();});
  assert.ok(await page.evaluate(()=>window.shellBefore===window.testPanel.shadowRoot.querySelector('.nikas-shell')),'telemetry retains shell');
  await assertFits(page.locator('zont-local-panel .overview'),'overview');
  await overview.locator('button[data-overview-history]').click();
  await page.locator('zont-local-panel .zont-work-view[data-view="history"]:not([hidden]) .ht-title').waitFor();
  assert.equal(new URL(page.url()).hash,'#history','Журнал uses the existing history route');
  assert.equal(await panel.locator('#zont-tabs [data-tab="statistics"]').getAttribute('aria-current'),'page');
  assert.equal(await panel.locator('#zont-tabs [data-tab="history"]').count(),0);
  await page.evaluate(()=>{window.location.hash='settings';});
  await panel.locator('.zont-work-view[data-view="settings"]:not([hidden])').waitFor();
  await page.evaluate(()=>{window.location.hash='history';});
  await panel.locator('.zont-work-view[data-view="history"]:not([hidden])').waitFor();
  await page.locator('zont-local-panel #zont-tabs button[data-tab="overview"]').click();
  for(const tab of ['climate','zones','statistics','history','settings']) {
   if(tab==='history'){
    await panel.locator('.zont-work-view[data-view="statistics"] [data-ht-section="history"]').click();
   }else{
    await panel.locator(`#zont-tabs button[data-tab="${tab}"]`).click();
   }
   const view=page.locator(`zont-local-panel .zont-work-view[data-view="${tab}"]:not([hidden])`);
   await view.locator('.ht-title').waitFor();
   await assertFits(view,tab);
   if(width>=desktopPanelWidth){
    const columns=selector=>view.locator(selector).evaluate(node=>getComputedStyle(node).gridTemplateColumns.split(' ').length);
    if(tab==='climate') assert.equal(await columns('.ht-climate'),2);
    if(tab==='zones') assert.equal(await columns('.ht-zone-group'),3);
    if(tab==='history') {
     await view.locator('.ht-history-body').waitFor();
     assert.equal(await columns('.ht-history-body'),2);
    }
   }
   if(tab==='zones'){
    await page.evaluate(()=>{
     window.zoneTargets=[];
     window.addEventListener('hass-more-info',event=>window.zoneTargets.push(event.detail.entityId));
    });
    const count=view.locator('.ht-count');
    const heating=count.getByText('1 нагревает',{exact:true});
    const offline=count.getByText('1 без связи',{exact:true});
    const needsCheck=count.getByText('0 требуют проверки',{exact:true});
    assert.notEqual(await heating.evaluate(el=>getComputedStyle(el).color),await offline.evaluate(el=>getComputedStyle(el).color));
    assert.equal(await needsCheck.evaluate(el=>getComputedStyle(el).color),await count.evaluate(el=>getComputedStyle(el).color));
    const card=view.locator('[data-zone="climate.a"]');
    const windowIcon=card.locator('.ht-zone-foot .ht-window');
    assert.equal(await windowIcon.getAttribute('aria-label'),'Окно закрыто');
    assert.equal(await windowIcon.evaluate(el=>getComputedStyle(el).color),'rgb(3, 169, 207)');
    await card.locator('summary').click();
    await page.evaluate(()=>{
     const panel=window.testPanel;
     window.zoneBefore=panel.shadowRoot.querySelector('[data-zone="climate.a"]');
     panel.hass={...panel.hass,states:{...panel.hass.states,'binary_sensor.room_window':{state:'on',attributes:{device_class:'window'}}}};
    });
    await card.getByRole('img',{name:'Окно открыто'}).waitFor();
    assert.equal(await windowIcon.evaluate(el=>getComputedStyle(el).color),'rgb(255, 193, 7)');
    assert.ok(await card.locator('details').evaluate(el=>el.open&&el.parentElement===window.zoneBefore));
    assert.equal(await view.getByText('Тамбур',{exact:true}).count(),0);
    assert.equal(await view.getByText('Датчики температуры',{exact:true}).count(),0);
    assert.deepEqual(await page.evaluate(()=>window.zoneTargets),[],'diagnostics and telemetry do not open entity details');
    const zoneTitle=card.getByRole('button',{name:'Гардероб',exact:true});
    await zoneTitle.click();
    await zoneTitle.press('Enter');
    assert.deepEqual(await page.evaluate(()=>window.zoneTargets),['climate.a','climate.a']);
    await view.locator('details[data-detail="absent"] > summary').click();
    await page.evaluate(()=>window.testPanel._render());
    assert.ok(await view.locator('details[data-detail="absent"]').evaluate(el=>el.open),'telemetry preserves expanded details');
    if(width===390){
     await page.evaluate(()=>{
      const panel=window.testPanel, config=panel.panel.config;
      const head='climate.thermostat_zb_sn_04';
      const temperature='sensor.sensor_th_zb_04_temperature';
      const selector='select.thermostat_zb_sn_04_temperature_sensor_select';
      config.zone_entities.push(head);
      config.zone_labels={[head]:'Детская Саши'};
      config.zone_room_sources={[head]:{temperature,selector}};
      panel.hass={...panel.hass,states:{...panel.hass.states,
       [head]:{state:'heat',attributes:{current_temperature:25,temperature:23,hvac_action:'heating'}},
       [temperature]:{state:'23.3'},[selector]:{state:'remote_temperature'},
      }};
     });
     const sasha=view.locator('[data-zone="climate.thermostat_zb_sn_04"]');
     await sasha.getByRole('button',{name:'Детская Саши'}).click();
     assert.match(await sasha.innerText(),/23,3/);
     assert.equal((await page.evaluate(()=>window.zoneTargets)).at(-1),'climate.thermostat_zb_sn_04');
    }
   }
   if(tab==='settings'){
    const choice=view.getByRole('group',{name:'Вид панели'});
    const auto=choice.getByRole('button',{name:'Авто',exact:true});
    const phone=choice.getByRole('button',{name:'Телефон',exact:true});
    const phoneShape=await buttonShape(phone);
    assert.ok(phoneShape.height>=44);
    assert.equal(phoneShape.radius,overviewButtonShape.radius);
    await auto.and(choice.locator('[aria-pressed="true"]')).waitFor();
    await phone.click();
    await phone.and(choice.locator('[aria-pressed="true"]')).waitFor();
    await phone.click();
    await phone.and(choice.locator('[aria-pressed="true"]')).waitFor();
    await auto.click();
    await auto.and(choice.locator('[aria-pressed="true"]')).waitFor();
   }
   if(tab==='history'){
    const history=view.locator('[data-ht-section="history"]');
    const historyShape=await buttonShape(history);
    assert.ok(historyShape.height>=44);
    assert.equal(historyShape.radius,overviewButtonShape.radius);
    assert.equal(await history.getAttribute('aria-pressed'),'true');
    assert.ok(await history.evaluate(button=>button.getRootNode().activeElement===button),'keyboard focus follows the history section');
    await view.locator('[data-ht-section="statistics"]').click();
    const summary=panel.locator('.zont-work-view[data-view="statistics"]:not([hidden]) [data-ht-section="statistics"]');
    await summary.waitFor();
    assert.equal(await summary.getAttribute('aria-pressed'),'true');
    await panel.locator('.zont-work-view[data-view="statistics"]:not([hidden]) [data-ht-section="history"]').click();
    await view.locator('[data-ht-period="7"]').click();
    await page.waitForFunction(()=>window.testPanel.__htPeriod===7 && window.testPanel.__htHistory?.key.startsWith('7:') && window.testPanel.__htHistory?.loading===false);
    assert.equal(await view.locator('[data-ht-period="7"]').getAttribute('aria-pressed'),'true');
    await view.locator('[data-ht-metric="floor2"]').click();
    await view.locator('[data-ht-metric="floor2"][aria-pressed="true"]').waitFor();
    assert.match(await view.innerText(),/Детская Ильи · ZONT/);
    await view.locator('[data-ht-metric="dhw"]').click();
    await page.waitForFunction(()=>window.testPanel.__htMetric==='dhw' && window.testPanel.shadowRoot.querySelector('.zont-work-view:not([hidden]) [data-ht-metric="dhw"]')?.getAttribute('aria-pressed')==='true');
    assert.equal(await view.locator('[data-ht-metric="dhw"]').getAttribute('aria-pressed'),'true');
    if(width===390){
     await view.locator('[data-ht-metric="floor1"]').click();
     await view.locator('.ht-chart').waitFor();
     await page.evaluate(()=>{
      const panel=window.testPanel;
      const previousApi=panel.hass.callApi;
      const historyReply=new Promise(resolve=>{window.finishHistory=resolve;});
      panel.hass={...panel.hass,services:{homeassistant:{update_entity:{}}},
       callApi:(method,path)=>path.startsWith('history/')?historyReply:previousApi(method,path),
       callService:()=>Promise.resolve({})};
     });
     await page.locator('zont-local-panel #zont-refresh').click();
     await page.waitForFunction(()=>window.testPanel.__htHistory?.loading===true);
     assert.ok(await view.locator('.ht-chart').isVisible(),'manual refresh keeps the accepted graph while Recorder is loading');
     await page.evaluate(()=>{
      window.finishHistory([[{entity_id:'sensor.room',state:'22',last_changed:new Date(Date.now()-3600000).toISOString()},
       {entity_id:'sensor.room',state:'23',last_changed:new Date().toISOString()}]]);
     });
     await page.waitForFunction(()=>window.testPanel.__htHistory?.loading===false);
    }
   }
   if(tab==='statistics'){
    await view.locator('[data-boiler-metrics]').waitFor();
    const metrics=view.locator('[data-boiler-metrics]');
    assert.equal(await metrics.evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length),width>=desktopPanelWidth?3:2);

    assert.equal(await page.locator('zont-local-panel #zont-tabs button').count(),5);
    assert.equal(await view.locator('[data-equipment-section]').count(),1);
    assert.equal(await view.getByText('Оборудование',{exact:true}).count(),1);
    assert.ok(await metrics.getByText('Время работы горелки',{exact:true}).isVisible());
    assert.equal(await page.locator('zont-local-panel #zont-tabs [data-tab="equipment"]').count(),0);
    await assertFits(view,'statistics metrics');
    const previous=view.locator('[data-detail="statistics-previous-main"]');
    await previous.locator('summary').click();
    assert.ok(await previous.getByText('Прежний сигнал ZONT',{exact:false}).first().isVisible());
    await assertFits(view,'statistics with expanded earlier observations');
    const diagnostics=view.locator('[data-detail="statistics-main"]');
    await diagnostics.locator('summary').click();
    await page.evaluate(()=>{
     const panel=window.testPanel;
     window.statsDetails=panel.shadowRoot.querySelector('[data-detail="statistics-main"]');
     window.previousStatsDetails=panel.shadowRoot.querySelector('[data-detail="statistics-previous-main"]');
     panel._render();
    });
    assert.ok(await diagnostics.evaluate(node=>node.open&&node===window.statsDetails),'statistics retains open details and DOM');
    await view.locator('[data-bs-days="7"]').click();
    await page.waitForFunction(()=>window.testPanel.__bsData?.data?.days===7&&!window.testPanel.__bsData.loading);
    await page.evaluate(()=>{
     const panel=window.testPanel;
     const callWS=panel.hass.callWS;
     panel.hass={...panel.hass,callWS:request=>request.type==='zont_local/boiler_statistics'&&request.days===30
      ? new Promise(resolve=>{window.finishStatisticsPeriod=()=>resolve(callWS(request));}) : callWS(request)};
    });
    await view.locator('[data-bs-days="30"]').click();
    await previous.getByText('Загружаю историю выбранного периода…').waitFor();
    assert.ok(await diagnostics.evaluate(node=>node.open&&node===window.statsDetails),'pending period preserves diagnostics');
    assert.ok(await previous.evaluate(node=>node.open&&node===window.previousStatsDetails),'pending period preserves the archive disclosure');
    await page.evaluate(()=>window.finishStatisticsPeriod());
    await page.waitForFunction(()=>window.testPanel.shadowRoot.querySelectorAll('.bs-chart rect').length===30);
    assert.ok(await diagnostics.evaluate(node=>node.open&&node===window.statsDetails),'period switch preserves diagnostics');
    assert.ok(await previous.evaluate(node=>node.open&&node===window.previousStatsDetails),'period switch preserves the archive disclosure');
    await view.locator('[data-bs-boiler="reserve"]').click();
    await view.locator('.bs-head').getByText('Резервный котёл',{exact:true}).waitFor();
    assert.ok(await metrics.getByText('Время замыкания реле',{exact:true}).isVisible());
    assert.equal(await metrics.getByText('Средняя модуляция',{exact:true}).count(),0);
    await assertFits(view,'reserve statistics');
    await view.locator('[data-bs-boiler="main"]').click();
    await view.locator('[data-bs-days="1"]').click();
    await page.waitForFunction(()=>window.testPanel.__bsData?.data?.days===1&&!window.testPanel.__bsData.loading);
    const equipment=view.locator('[data-equipment-section]');
    const scheme=equipment.locator('[data-detail="scheme"]');
    await scheme.locator('summary').click();
    await assertFits(view,'statistics with expanded hydraulic scheme');
    await scheme.locator('summary').click();
    if(width===1440){
     await page.locator('zont-local-panel').evaluate(panel=>{panel.style.width='calc(100% - 256px)';panel.style.marginLeft='256px';});
     const bounds=await page.locator('zont-local-panel').evaluate(panel=>{
      const host=panel.getBoundingClientRect(),shell=panel.shadowRoot.querySelector('.nikas-shell').getBoundingClientRect();
      return {host:[host.left,host.right],shell:[shell.left,shell.right]};
     });
     assert.ok(bounds.host.every((value,i)=>Math.abs(value-bounds.shell[i])<2),'statistics shell stays inside the HA sidebar host');
     await assertFits(view,'statistics with desktop sidebar');
     await page.locator('zont-local-panel').evaluate(panel=>{panel.style.width='100%';panel.style.marginLeft='0';});
    }
    if(process.env.ZONT_SCREENSHOT_DIR){
     await diagnostics.evaluate(node=>{node.open=false;});
     await page.locator('zont-local-panel .nikas-shell__viewport').evaluate(node=>{node.scrollTop=0;});
     await page.screenshot({path:`${process.env.ZONT_SCREENSHOT_DIR}/statistics-${width}.png`});
     if(width===430){
      await equipment.evaluate(section=>{
       const viewport=section.getRootNode().querySelector('.nikas-shell__viewport');
       viewport.scrollTop+=section.getBoundingClientRect().top-viewport.getBoundingClientRect().top;
      });
      await page.screenshot({path:`${process.env.ZONT_SCREENSHOT_DIR}/equipment-${width}.png`});
     }
    }
   }
  }
  if(width===430 || width===1440){
   await panel.locator('#zont-tabs button[data-tab="overview"]').click();
   await overview.waitFor();
   const tabs=panel.locator('#zont-tabs');
   const originalTabs=await tabs.elementHandle();
   const forcedMode=width===430?'desktop':'phone';
   await modeButton(forcedMode).click();
   await assertViewMode(forcedMode);
   await assertNavigationPlacement(panel,forcedMode,forcedMode);
   assert.ok(await tabs.evaluate((node,original)=>node===original,originalTabs),'changing mode preserves the tab bar element');
   await originalTabs.dispose();
   assert.equal(await page.evaluate(()=>localStorage.getItem('nikas:zont:view-mode')),forcedMode);
   await assertOverviewLayout(overview,width,true);
   if(forcedMode==='phone'){
    const activeView=panel.locator('.zont-work-view:not([hidden])');
    assert.ok((await activeView.boundingBox()).width<=522,'phone mode retains compact content on a desktop');
    assert.ok(await overview.getByRole('button',{name:'Журнал',exact:true}).isVisible());
    await tabs.locator('button[data-tab="statistics"]').click();
    await activeView.locator('.ht-title').waitFor();
    assert.ok((await activeView.boundingBox()).width<=522,'phone mode also constrains secondary tabs');
    await assertFits(activeView,'statistics in phone mode');
    await tabs.locator('button[data-tab="overview"]').click();
    await overview.waitFor();
   }
   await page.reload();
   await mountOverviewFixture(page,width,light);
   await assertNavigationPlacement(panel,forcedMode,forcedMode);
   await assertViewMode(forcedMode);
   if(forcedMode==='desktop'){
    await page.setViewportSize({width:932,height:430});
    await assertNavigationPlacement(panel,'desktop','desktop');
    await assertOverviewLayout(overview,932,true);
    await page.setViewportSize({width:desktopPanelWidth,height:430});
    await assertNavigationPlacement(panel,'desktop','desktop');
    await assertOverviewLayout(overview,desktopPanelWidth,false);
    // The following iteration opens this origin in a separate context and must use Auto.
   }else{
    await modeButton('desktop').click();
    await assertViewMode('desktop');
    await assertNavigationPlacement(panel,'desktop','desktop');
    await modeButton('desktop').click();
    await assertViewMode('auto');
    assert.equal(await page.evaluate(()=>localStorage.getItem('nikas:zont:view-mode')),'auto');
    await assertNavigationPlacement(panel,'auto','desktop');
    await assertOverviewLayout(overview,width,false);
    await panel.locator('#zont-title').click();
    assert.equal(new URL(page.url()).pathname,'/home/overview','desktop brand returns to the Home Assistant NikaS overview');
   }
  }
  assert.deepEqual(errors,[]);
  await page.close();
 }
 await testAdaptiveHeader(browser);
 console.log('Browser: 8 overview viewports, adaptive header and HA sidebar transitions, Auto/Phone/PC, reload and browser isolation, navigation, boiler indicators, telemetry, Recorder, no overflow and stable shell passed');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
