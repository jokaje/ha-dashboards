const DEFAULT_CONFIG = Object.freeze({
  room_name: 'Eingang',
  subtitle: 'Zuhause',
  weather_entity: 'weather.home',
  doors_windows: [],
  persons: [],
  calendar_entity: '',
  reminder_entity: '',
  reminder_label: 'Hinweis',
  hallway_light_entity: 'light.hallway',
  hallway_light_label: 'Flurlicht',
  leave_service: 'scene.turn_on',
  leave_entity: 'scene.leave_home',
  leave_label: 'Alles aus',
  camera_path: '/entrance-tablet/camera',
  camera_label: 'Haust\u00fcr',
  locale: 'de-DE',
});

const LOCAL_ROUTE = /^\/[a-z0-9][a-z0-9_-]*\/[a-z0-9][a-z0-9_-]*$(?![\s\S])/;

const WEATHER = new Map(Object.entries({
  'clear-night': ['Klar', 'night'],
  cloudy: ['Bew\u00f6lkt', 'cloud'],
  fog: ['Nebel', 'fog'],
  hail: ['Hagel', 'rain'],
  lightning: ['Gewitter', 'storm'],
  'lightning-rainy': ['Gewitter', 'storm'],
  partlycloudy: ['Teils wolkig', 'partly'],
  pouring: ['Starkregen', 'rain'],
  rainy: ['Regen', 'rain'],
  snowy: ['Schnee', 'snow'],
  'snowy-rainy': ['Schneeregen', 'snow'],
  sunny: ['Sonnig', 'sun'],
  windy: ['Windig', 'fog'],
  'windy-variant': ['Windig', 'fog'],
  exceptional: ['Au\u00dfergew\u00f6hnlich', 'cloud'],
}));

const cloud = '<path d="M7 17h11a4 4 0 0 0 .4-8A6 6 0 0 0 7 11a3 3 0 0 0 0 6Z"/>';
const ICONS = {
  cloud,
  partly: cloud + '<path d="M8 3v1m-4 1 1 1M2 9h1m8-3 1-1M4.6 9a3 3 0 0 1 5.2-2"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>',
  night: '<path d="M20.5 15A8.5 8.5 0 0 1 9 3.5 8.6 8.6 0 1 0 20.5 15Z"/>',
  rain: cloud + '<path d="m9 19-1 2m5-2-1 2m5-2-1 2"/>',
  snow: cloud + '<path d="M8 20h.1m3 1h.1m3-1h.1m3 1h.1"/>',
  storm: '<path d="M8 16H7a3 3 0 0 1 0-6 6 6 0 0 1 11.4-1.9A4 4 0 0 1 18 16h-1m-4-4-3 5h4l-3 5"/>',
  fog: '<path d="M3 8h13a2.5 2.5 0 1 0-2.5-2.5M3 12h17M6 16h9a2 2 0 1 1-2 2"/>',
  none: '<path d="M6 12h12"/>',
  shieldOk: '<path d="M12 3 5 6v6c0 4.5 3 7.7 7 9 4-1.3 7-4.5 7-9V6l-7-3Z"/><path d="m9 12 2 2 4-4"/>',
  shieldAlert: '<path d="M12 3 5 6v6c0 4.5 3 7.7 7 9 4-1.3 7-4.5 7-9V6l-7-3Z"/><path d="M12 8v4m0 4h.01"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M16 3v4M8 3v4M3 10h18"/>',
  bell: '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10.3 20a2 2 0 0 0 3.4 0"/>',
  bulb: '<path d="M9 18h6m-5 3h4M12 3a6 6 0 0 0-3.8 10.6c.7.6 1.3 1.5 1.5 2.4h4.6c.2-.9.8-1.8 1.5-2.4A6 6 0 0 0 12 3Z"/>',
  power: '<path d="M12 3v8m5.6-4.6a8 8 0 1 1-11.2 0"/>',
  camera: '<rect x="3" y="6" width="14" height="12" rx="2"/><path d="m17 10 4-2v8l-4-2"/>',
  home: '<path d="m3 10.5 9-7 9 7V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5Z"/>',
};

const svg = (body, id = '') =>
  `<svg ${id ? `id="${id}"` : ''} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

const template = document.createElement('template');
template.innerHTML = `
<style>
  :host { display:block; min-inline-size:0; color-scheme:dark; font-family:system-ui,-apple-system,"Segoe UI",sans-serif; }
  *, *::before, *::after { box-sizing:border-box; }
  [hidden] { display:none !important; }
  .frame {
    --ink:#f2f1e9; --muted:#9fb7b2; --mint:#bce6d5; --amber:#f6cb94;
    --panel:rgba(255,255,255,.045); --border:rgba(188,230,213,.14);
    min-block-size:calc(100vh - var(--entrance-tablet-top-offset,var(--header-height,0px)));
    min-block-size:calc(100dvh - var(--entrance-tablet-top-offset,var(--header-height,0px)));
    padding:clamp(18px,3.6vmin,36px) clamp(20px,4.5vw,52px);
    padding-block-start:max(clamp(18px,3.6vmin,36px),env(safe-area-inset-top));
    padding-block-end:max(clamp(18px,3.6vmin,36px),env(safe-area-inset-bottom));
    display:grid; grid-template-rows:auto 1fr auto; gap:clamp(14px,2.6vmin,26px);
    color:var(--ink);
    background:radial-gradient(ellipse at 18% 12%,#233a39 0%,#152325 52%,#0f181a 100%);
    transition:background .35s ease;
  }
  .frame[data-alert] {
    --border:rgba(246,203,148,.24);
    background:radial-gradient(ellipse at 18% 12%,#3b2f24 0%,#1f201e 52%,#101718 100%);
  }
  header { display:flex; align-items:flex-start; justify-content:space-between; gap:16px; flex-wrap:wrap; }
  .brand { display:flex; align-items:center; gap:12px; }
  .badge-icon {
    inline-size:38px; block-size:38px; border-radius:12px; display:grid; place-items:center;
    background:rgba(188,230,213,.12); color:var(--mint); border:1px solid var(--border);
  }
  .frame[data-alert] .badge-icon { background:rgba(246,203,148,.14); color:var(--amber); }
  .room { font-size:13px; font-weight:700; letter-spacing:.16em; text-transform:uppercase; }
  .subtitle { color:var(--muted); font-size:13px; margin-top:2px; }
  .clock-box { text-align:end; }
  #time {
    display:block; font-size:clamp(34px,5.2vmin,54px); font-weight:550; line-height:1;
    font-variant-numeric:tabular-nums; letter-spacing:-.04em;
  }
  #date { color:var(--muted); font-size:14px; margin-top:4px; }
  .grid {
    display:grid; grid-template-columns:1.15fr 1fr; gap:clamp(12px,2.2vmin,22px);
    align-content:center;
  }
  .card {
    background:var(--panel); border:1px solid var(--border); border-radius:20px;
    padding:clamp(16px,2.4vmin,24px); display:flex; flex-direction:column; gap:12px;
    backdrop-filter:blur(8px);
  }
  .card-head {
    display:flex; align-items:center; justify-content:space-between; gap:10px;
    font-size:12px; font-weight:700; letter-spacing:.12em; text-transform:uppercase; color:var(--muted);
  }
  .card-head svg { inline-size:18px; block-size:18px; color:var(--mint); }
  .frame[data-alert] .security-card .card-head svg { color:var(--amber); }
  .security-card { grid-row:span 2; justify-content:space-between; }
  .security-status { font-size:clamp(22px,3.2vmin,32px); font-weight:600; line-height:1.18; }
  .frame[data-alert] .security-status { color:var(--amber); }
  .chips { display:flex; flex-wrap:wrap; gap:8px; }
  .chip {
    display:inline-flex; align-items:center; gap:7px; padding:6px 12px; border-radius:999px;
    font-size:13px; font-weight:550; background:rgba(188,230,213,.1); color:var(--mint);
    border:1px solid rgba(188,230,213,.18);
  }
  .chip.open { background:rgba(246,203,148,.16); color:var(--amber); border-color:rgba(246,203,148,.34); }
  .chip.away { background:rgba(255,255,255,.05); color:var(--muted); border-color:rgba(255,255,255,.1); }
  .dot { inline-size:8px; block-size:8px; border-radius:50%; background:currentColor; }
  .weather-row { display:flex; align-items:center; gap:14px; }
  .weather-row svg { inline-size:40px; block-size:40px; color:var(--mint); flex:none; }
  #temp { font-size:clamp(28px,4vmin,40px); font-weight:600; line-height:1.05; }
  #condition { color:var(--muted); font-size:14px; margin-top:2px; }
  .info-list { display:grid; gap:10px; }
  .info-item { display:flex; align-items:center; gap:10px; font-size:14px; color:var(--ink); }
  .info-item svg { inline-size:18px; block-size:18px; color:var(--mint); flex:none; }
  .info-item .muted { color:var(--muted); }
  footer { display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; }
  .actions { display:flex; align-items:center; gap:10px; flex-wrap:wrap; }
  button, a.action {
    display:inline-flex; align-items:center; justify-content:center; gap:9px;
    min-block-size:48px; padding:10px 18px; border-radius:24px; cursor:pointer;
    font:600 15px/1 system-ui,-apple-system,"Segoe UI",sans-serif; text-decoration:none;
    color:var(--mint); background:#223735; border:1px solid rgba(188,230,213,.26);
    transition:background .2s ease,border-color .2s ease,transform .12s ease;
    -webkit-tap-highlight-color:transparent;
  }
  button:hover, a.action:hover { background:#2d4744; }
  button:active, a.action:active { transform:scale(.98); }
  button[data-active="true"] { background:rgba(246,203,148,.2); color:var(--amber); border-color:rgba(246,203,148,.42); }
  button.primary { background:rgba(246,203,148,.16); color:var(--amber); border-color:rgba(246,203,148,.36); }
  button.primary:hover { background:rgba(246,203,148,.24); }
  button svg, a.action svg { inline-size:19px; block-size:19px; }
  .presence { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
  @media (max-width:760px) {
    .grid { grid-template-columns:1fr; }
    .security-card { grid-row:auto; }
    footer { flex-direction:column; align-items:stretch; }
    .actions { justify-content:space-between; }
  }
  @media (prefers-reduced-motion:reduce) { * { transition:none !important; } }
</style>
<article class="frame" aria-label="Entrance Display">
  <header>
    <div class="brand">
      <div class="badge-icon" id="brand-icon">${svg(ICONS.home)}</div>
      <div><div id="room" class="room">Eingang</div><div id="subtitle" class="subtitle">Zuhause</div></div>
    </div>
    <div class="clock-box"><time id="time"></time><div id="date"></div></div>
  </header>

  <section class="grid">
    <div class="card security-card">
      <div class="card-head"><span>T\u00fcren &amp; Fenster</span><span id="sec-icon">${svg(ICONS.shieldOk)}</span></div>
      <div id="sec-status" class="security-status">Alles geschlossen</div>
      <div id="sec-chips" class="chips"></div>
    </div>

    <div class="card">
      <div class="card-head"><span>Wetter drau\u00dfen</span></div>
      <div class="weather-row">
        ${svg(ICONS.none, 'weather-icon')}
        <div><div id="temp">--</div><div id="condition">Keine Wetterdaten</div></div>
      </div>
    </div>

    <div class="card">
      <div class="card-head"><span>Heute</span></div>
      <div class="info-list">
        <div class="info-item" id="cal-row">${svg(ICONS.calendar)}<span id="cal-text" class="muted">Kein Termin</span></div>
        <div class="info-item" id="rem-row">${svg(ICONS.bell)}<span id="rem-text" class="muted">Kein Hinweis</span></div>
      </div>
    </div>
  </section>

  <footer>
    <div id="presence" class="presence"></div>
    <div class="actions">
      <button type="button" id="btn-light">${svg(ICONS.bulb)}<span id="light-label">Flurlicht</span></button>
      <a class="action" id="btn-camera" href="/entrance-tablet/camera">${svg(ICONS.camera)}<span id="camera-label">Haust\u00fcr</span></a>
      <button type="button" class="primary" id="btn-leave">${svg(ICONS.power)}<span id="leave-label">Alles aus</span></button>
    </div>
  </footer>
</article>`;

function setText(node, value) {
  if (node && node.textContent !== value) node.textContent = value;
}

export class EntranceTabletCard extends HTMLElement {
  #ui;
  #config = { ...DEFAULT_CONFIG };
  #hass;
  #tickHandle;
  #timeFormat;
  #dateFormat;
  #numberFormat;
  #zone;
  #icon;

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.append(template.content.cloneNode(true));
    this.#ui = Object.fromEntries([...root.querySelectorAll('[id]')].map(n => [n.id, n]));
    this.#ui.frame = root.querySelector('.frame');

    this.#ui['btn-light'].addEventListener('click', () => {
      const entity = this.#config.hallway_light_entity;
      if (this.#hass && entity) this.#hass.callService('light', 'toggle', { entity_id: entity });
    });

    this.#ui['btn-leave'].addEventListener('click', () => {
      const svc = String(this.#config.leave_service || '');
      const [domain, service] = svc.split('.');
      const entity = this.#config.leave_entity;
      if (this.#hass && domain && service) {
        this.#hass.callService(domain, service, entity ? { entity_id: entity } : {});
      }
    });

    this.#ui['btn-camera'].addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      const path = this.#ui['btn-camera'].getAttribute('href');
      if (!path || location.pathname === path) return;
      history.pushState(null, '', path);
      window.dispatchEvent(new CustomEvent('location-changed', { detail: { replace: false } }));
    });

    this.#setFormatters();
    this.#renderClock();
  }

  setConfig(config) {
    const cfg = { ...DEFAULT_CONFIG, ...(config || {}) };
    this.#config = cfg;
    setText(this.#ui.room, String(cfg.room_name || DEFAULT_CONFIG.room_name));
    setText(this.#ui.subtitle, String(cfg.subtitle || DEFAULT_CONFIG.subtitle));
    setText(this.#ui['light-label'], String(cfg.hallway_light_label || DEFAULT_CONFIG.hallway_light_label));
    setText(this.#ui['camera-label'], String(cfg.camera_label || DEFAULT_CONFIG.camera_label));
    setText(this.#ui['leave-label'], String(cfg.leave_label || DEFAULT_CONFIG.leave_label));
    const camPath = cfg.camera_path;
    this.#ui['btn-camera'].hidden = !camPath;
    if (typeof camPath === 'string' && LOCAL_ROUTE.test(camPath)) {
      this.#ui['btn-camera'].setAttribute('href', camPath);
    }
    this.#ui['btn-light'].hidden = !cfg.hallway_light_entity;
    this.#ui['btn-leave'].hidden = !cfg.leave_service;
    this.#setFormatters(this.#zone);
    this.#renderClock();
  }

  getCardSize() { return 8; }

  set hass(hass) {
    this.#hass = hass;
    const states = hass?.connected === false ? undefined : hass?.states;
    this.#setFormatters(hass?.config?.time_zone);
    this.#renderClock();
    this.#renderWeather(states?.[this.#config.weather_entity]);
    this.#renderSecurity(states);
    this.#renderToday(states);
    this.#renderPresence(states);
    const lightOn = states?.[this.#config.hallway_light_entity]?.state === 'on';
    this.#ui['btn-light'].dataset.active = String(lightOn);
  }

  connectedCallback() {
    this.#renderClock();
    this.#tickHandle = window.setInterval(() => this.#renderClock(), 15000);
  }

  disconnectedCallback() {
    window.clearInterval(this.#tickHandle);
  }

  #setFormatters(zone) {
    const locale = this.#config.locale || DEFAULT_CONFIG.locale;
    if (zone === this.#zone && this.#timeFormat && this.#numberFormat) return;
    this.#zone = zone;
    const fmt = opts => {
      try { return new Intl.DateTimeFormat(locale, { ...opts, timeZone: zone }); }
      catch { return new Intl.DateTimeFormat(locale, opts); }
    };
    this.#timeFormat = fmt({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    this.#dateFormat = fmt({ weekday: 'long', day: 'numeric', month: 'long' });
    try { this.#numberFormat = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }); }
    catch { this.#numberFormat = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 }); }
  }

  #renderClock() {
    const now = Date.now();
    const t = this.#timeFormat.format(now);
    setText(this.#ui.time, t);
    this.#ui.time.dateTime = t;
    setText(this.#ui.date, this.#dateFormat.format(now));
  }

  #renderWeather(entity) {
    const state = entity?.state;
    const ok = !!state && state !== 'unknown' && state !== 'unavailable';
    const [label, icon] = WEATHER.get(state) ?? (ok ? ['Drau\u00dfen', 'cloud'] : ['Keine Wetterdaten', 'none']);
    const temp = entity?.attributes?.temperature;
    const unit = entity?.attributes?.temperature_unit || '\u00b0C';
    const valid = ok && Number.isFinite(Number(temp));
    setText(this.#ui.temp, valid ? `${this.#numberFormat.format(Number(temp))} ${unit}` : '--');
    setText(this.#ui.condition, label);
    if (this.#icon !== icon) {
      this.#ui['weather-icon'].innerHTML = ICONS[icon];
      this.#icon = icon;
    }
  }

  #renderSecurity(states) {
    const list = Array.isArray(this.#config.doors_windows) ? this.#config.doors_windows : [];
    const openItems = [];
    for (const item of list) {
      const id = typeof item === 'string' ? item : item?.entity;
      if (!id) continue;
      const st = states?.[id];
      if (st?.state === 'on' || st?.state === 'open' || st?.state === 'unlocked') {
        openItems.push((typeof item === 'object' && item.name) || st?.attributes?.friendly_name || id);
      }
    }
    const hasAlert = openItems.length > 0;
    this.#ui.frame.toggleAttribute('data-alert', hasAlert);
    this.#ui['sec-icon'].innerHTML = svg(hasAlert ? ICONS.shieldAlert : ICONS.shieldOk);
    setText(
      this.#ui['sec-status'],
      hasAlert ? `${openItems.length} ${openItems.length === 1 ? 'Kontakt' : 'Kontakte'} offen` : 'Alles geschlossen',
    );
    const chips = this.#ui['sec-chips'];
    chips.replaceChildren();
    if (!hasAlert) {
      const chip = document.createElement('span');
      chip.className = 'chip';
      chip.innerHTML = '<span class="dot"></span>';
      chip.append(document.createTextNode(`${list.length || 0} Sensoren gepr\u00fcft`));
      chips.append(chip);
      return;
    }
    for (const name of openItems) {
      const chip = document.createElement('span');
      chip.className = 'chip open';
      chip.innerHTML = '<span class="dot"></span>';
      chip.append(document.createTextNode(name));
      chips.append(chip);
    }
  }

  #renderToday(states) {
    const cal = this.#config.calendar_entity ? states?.[this.#config.calendar_entity] : undefined;
    const msg = cal?.attributes?.message;
    const start = cal?.attributes?.start_time;
    if (msg) {
      const timePart = typeof start === 'string' && start.includes(' ') ? start.split(' ')[1].slice(0, 5) : '';
      setText(this.#ui['cal-text'], timePart ? `${timePart} \u00b7 ${msg}` : msg);
      this.#ui['cal-text'].classList.remove('muted');
    } else {
      setText(this.#ui['cal-text'], 'Keine anstehenden Termine');
      this.#ui['cal-text'].classList.add('muted');
    }

    const rem = this.#config.reminder_entity ? states?.[this.#config.reminder_entity] : undefined;
    const remState = rem?.state;
    if (remState && remState !== 'unknown' && remState !== 'unavailable' && remState !== 'none') {
      setText(this.#ui['rem-text'], `${this.#config.reminder_label}: ${remState}`);
      this.#ui['rem-text'].classList.remove('muted');
    } else {
      setText(this.#ui['rem-text'], 'Keine Hinweise');
      this.#ui['rem-text'].classList.add('muted');
    }
  }

  #renderPresence(states) {
    const container = this.#ui.presence;
    container.replaceChildren();
    const persons = Array.isArray(this.#config.persons) ? this.#config.persons : [];
    for (const item of persons) {
      const id = typeof item === 'string' ? item : item?.entity;
      if (!id) continue;
      const st = states?.[id];
      const name = (typeof item === 'object' && item.name) || st?.attributes?.friendly_name || id;
      const home = st?.state === 'home';
      const chip = document.createElement('span');
      chip.className = home ? 'chip' : 'chip away';
      chip.innerHTML = '<span class="dot"></span>';
      chip.append(document.createTextNode(`${name} \u00b7 ${home ? 'Zuhause' : 'Unterwegs'}`));
      container.append(chip);
    }
  }
}

if (!customElements.get('entrance-tablet-card')) {
  customElements.define('entrance-tablet-card', EntranceTabletCard);
}
