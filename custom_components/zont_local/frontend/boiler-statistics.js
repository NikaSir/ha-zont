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
