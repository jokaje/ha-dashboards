const DEFAULT_CONFIG = Object.freeze({
  room_name: 'Küche',
  assistant_name: 'Assist',
  weather_entity: 'weather.home',
  timers_count_entity: 'sensor.kitchen_satellite_timers',
  next_timer_entity: 'sensor.kitchen_satellite_next_timer',
  assist_entity: 'assist_satellite.kitchen_satellite',
  shopping_list_path: '/kitchen-satellite/shopping',
  shopping_list_label: 'Einkaufsliste',
  locale: 'de-DE',
  hints: [],
});

// Exactly /dashboard/subview; no URL syntax, dot segments, encoding, or whitespace.
const LOCAL_ROUTE = /^\/[a-z0-9][a-z0-9_-]*\/[a-z0-9][a-z0-9_-]*$(?![\s\S])/;
const TIMESTAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})$/i;

const WEATHER = new Map(Object.entries({
  'clear-night': ['Klar', 'night'],
  cloudy: ['Bewölkt', 'cloud'],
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
  exceptional: ['Außergewöhnlich', 'cloud'],
}));

const VOICE = new Map([
  ['listening', ['Hört zu', 'listen']],
  ['processing', ['Denkt nach', 'think']],
  ['responding', ['Spricht', 'speak']],
]);

const clockIcon = '<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.5 1.5M9 2h6m-3 0v3m5.4 2.2 1.5-1.5"/>';
const bagIcon = '<path d="M5 8h14l1.5 12h-17L5 8Zm4 1V6a3 3 0 0 1 6 0v3"/>';
const cloud = '<path d="M7 17h11a4 4 0 0 0 .4-8A6 6 0 0 0 7 11a3 3 0 0 0 0 6Z"/>';
const weatherIcons = {
  cloud,
  partly: cloud + '<path d="M8 3v1m-4 1 1 1M2 9h1m8-3 1-1M4.6 9a3 3 0 0 1 5.2-2"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>',
  night: '<path d="M20.5 15A8.5 8.5 0 0 1 9 3.5 8.6 8.6 0 1 0 20.5 15Z"/>',
  rain: cloud + '<path d="m9 19-1 2m5-2-1 2m5-2-1 2"/>',
  snow: cloud + '<path d="M8 20h.1m3 1h.1m3-1h.1m3 1h.1"/>',
  storm: '<path d="M8 16H7a3 3 0 0 1 0-6 6 6 0 0 1 11.4-1.9A4 4 0 0 1 18 16h-1m-4-4-3 5h4l-3 5"/>',
  fog: '<path d="M3 8h13a2.5 2.5 0 1 0-2.5-2.5M3 12h17M6 16h9a2 2 0 1 1-2 2"/>',
  none: '<path d="M6 12h12"/>',
};
const svg = (body, id = '') => `<svg ${id ? `id="${id}"` : ''} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

const template = document.createElement('template');
template.innerHTML = `
<style>
  :host { display:block; min-inline-size:0; color-scheme:dark; font-family:system-ui,-apple-system,"Segoe UI",sans-serif; }
  *, *::before, *::after { box-sizing:border-box; }
  [hidden] { display:none !important; }
  .frame {
    --ink:#f2f1e9; --muted:#a9bfba; --mint:#bce6d5; --amber:#f6cb94;
    min-block-size:calc(100vh - var(--kitchen-satellite-top-offset,var(--header-height,0px)));
    min-block-size:calc(100dvh - var(--kitchen-satellite-top-offset,var(--header-height,0px)));
    padding:clamp(16px,4vmin,40px) clamp(18px,5vw,64px);
    padding-block-start:max(clamp(16px,4vmin,40px),env(safe-area-inset-top));
    padding-block-end:max(clamp(16px,4vmin,40px),env(safe-area-inset-bottom));
    padding-inline-start:max(clamp(18px,5vw,64px),env(safe-area-inset-left));
    padding-inline-end:max(clamp(18px,5vw,64px),env(safe-area-inset-right));
    display:grid; grid-template-rows:auto 1fr auto; gap:clamp(8px,2vmin,22px);
    color:var(--ink); background:radial-gradient(ellipse at 50% 46%,#243937 0%,#172526 53%,#10191b 100%);
    text-align:start; container-type:inline-size;
  }
  .frame[data-timer] { background:radial-gradient(ellipse at 50% 46%,#3b3127 0%,#232422 53%,#10191b 100%); }
  header, footer { display:flex; align-items:center; justify-content:space-between; gap:10px 20px; flex-wrap:wrap; }
  .identity, .weather, a, .timer-tag { display:flex; align-items:center; gap:10px; }
  .room, .timer-tag { font-size:12px; font-weight:700; letter-spacing:.16em; text-transform:uppercase; }
  .room { color:var(--ink); }
  #assistant-status, #condition { color:var(--muted); font-size:12px; line-height:1.3; }
  #orb {
    flex:0 0 27px; inline-size:27px; block-size:27px; border-radius:50%;
    background:radial-gradient(circle at 37% 29%,#d1f1dc 0%,#75bca8 24%,#356c63 53%,#132729 82%);
    box-shadow:inset 0 0 0 1px #b4e9cf55, 0 0 12px #80cfb22a;
    transition:box-shadow .3s ease,filter .3s ease;
  }
  #orb[data-voice="listen"], #orb[data-voice="speak"] { filter:brightness(1.25); box-shadow:inset 0 0 0 1px #d2f7e5a0,0 0 17px #96e5c670; }
  #orb[data-voice="think"] { box-shadow:inset 0 0 0 1px #d2f7e580,0 0 12px #96e5c64d; }
  svg { inline-size:22px; block-size:22px; flex:none; }
  .weather svg { color:var(--mint); }
  #temp { font-size:clamp(17px,2.4vmin,24px); font-weight:600; line-height:1.16; }
  .center { display:grid; place-items:center; text-align:center; min-inline-size:0; }
  .face { min-inline-size:0; max-inline-size:100%; display:grid; justify-items:center; gap:clamp(4px,1.3vmin,14px); }
  .digits {
    display:block; font-variant-numeric:tabular-nums; white-space:nowrap; letter-spacing:-.065em;
    font-weight:520; line-height:1; padding-inline-end:.065em;
    font-size:clamp(58px,min(22vw,26vh),208px);
    font-size:clamp(58px,min(24cqi,26dvh),208px);
  }
  #remaining {
    color:var(--amber); font-size:clamp(48px,min(20vw,24vh),184px);
    font-size:min(184px,24dvh,calc(155cqi / var(--digits,5)));
  }
  #date { margin:0; color:var(--muted); font-size:clamp(17px,3.8vmin,27px); line-height:1.25; }
  .timer-tag { color:var(--amber); }
  .timer-tag svg { inline-size:18px; block-size:18px; }
  #timer-note { margin:0; color:var(--muted); font-size:clamp(14px,2.5vmin,19px); line-height:1.25; }
  .hints { display:flex; flex-wrap:wrap; gap:3px 18px; color:var(--muted); font-size:14px; line-height:1.35; }
  .hints b { color:var(--ink); font-weight:600; }
  a {
    min-inline-size:48px; min-block-size:48px; max-inline-size:100%; justify-content:center;
    padding:8px 17px; color:var(--mint); background:#263c38; border:1px solid #6b978769;
    border-radius:24px; text-decoration:none; font-size:15px; font-weight:650; -webkit-tap-highlight-color:transparent;
  }
  a:hover { background:#344c46; }
  a:focus-visible { outline:2px solid var(--mint); outline-offset:3px; }
  .sr-only { position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }
  @media (max-width:520px) {
    footer { flex-direction:column; align-items:center; gap:12px; }
    .hints { justify-content:center; text-align:center; }
  }
  @media (max-height:420px) and (orientation:landscape) {
    .frame { padding-block-start:max(10px,env(safe-area-inset-top)); padding-block-end:max(10px,env(safe-area-inset-bottom)); gap:6px; }
  }
  @media (prefers-reduced-motion:reduce) { #orb { animation:none; transition:none; } }
</style>
<article class="frame" aria-label="Kitchen Display">
  <header>
    <div class="identity"><span id="orb" aria-hidden="true"></span><div><div id="room" class="room">Küche</div><div id="assistant-status">Assist</div></div></div>
    <div id="weather" class="weather" aria-label="Wetter draußen">${svg(weatherIcons.none, 'weather-icon')}<div><div id="temp" hidden></div><div id="condition">Keine Wetterdaten</div></div></div>
  </header>
  <div class="center">
    <section id="clock" class="face" aria-label="Uhr und Datum"><time id="time" class="digits"></time><p id="date"></p></section>
    <section id="timer" class="face" aria-labelledby="timer-label" hidden>
      <div class="timer-tag">${svg(clockIcon)}<span id="timer-label">Küchentimer</span></div>
      <div id="remaining" class="digits" role="timer" aria-live="off"></div>
      <p id="timer-note"></p>
    </section>
    <span id="announcement" class="sr-only" role="status"></span>
  </div>
  <footer>
    <div id="hints" class="hints"></div>
    <a id="shopping" href="${DEFAULT_CONFIG.shopping_list_path}">${svg(bagIcon)}<span id="shopping-label">${DEFAULT_CONFIG.shopping_list_label}</span></a>
  </footer>
</article>`;

function readTimers(states, countEntity, nextEntity) {
  const raw = states?.[countEntity]?.state;
  const count = /^\d+(?:\.0+)?$/.test(raw ?? '') ? Number(raw) : 0;
  if (!Number.isSafeInteger(count) || count < 1) return { count: 0, end: NaN };
  const next = states?.[nextEntity];
  const rawEnd = next?.state;
  const attrs = next?.attributes;
  const paused = attrs?.paused === true || attrs?.status === 'paused' || attrs?.timer_state === 'paused';
  return { count, end: !paused && TIMESTAMP.test(rawEnd ?? '') ? Date.parse(rawEnd) : NaN };
}

function duration(seconds) {
  const two = n => String(n).padStart(2, '0');
  const hours = Math.floor(seconds / 3600);
  const minSec = `${two(Math.floor(seconds / 60) % 60)}:${two(seconds % 60)}`;
  if (hours >= 100) return `${Math.floor(hours / 24)} T ${two(hours % 24)}:${minSec}`;
  return hours ? `${two(hours)}:${minSec}` : minSec;
}

function setText(node, value) {
  if (node.textContent !== value) node.textContent = value;
}

export class KitchenSatelliteCard extends HTMLElement {
  #ui;
  #config = { ...DEFAULT_CONFIG };
  #tickHandle;
  #count = 0;
  #end = NaN;
  #zone;
  #minute;
  #timeFormat;
  #dateFormat;
  #numberFormat;
  #icon;

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.append(template.content.cloneNode(true));
    this.#ui = Object.fromEntries([...root.querySelectorAll('[id]')].map(node => [node.id, node]));
    this.#ui.frame = root.querySelector('.frame');
    this.#ui.shopping.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      const path = this.#ui.shopping.getAttribute('href');
      if (location.pathname === path && !location.search && !location.hash) return;
      history.pushState(null, '', path);
      window.dispatchEvent(new CustomEvent('location-changed', { detail: { replace: false } }));
    });
    this.#setFormatters();
    this.#renderTime();
  }

  setConfig(config) {
    const cfg = { ...DEFAULT_CONFIG, ...(config || {}) };
    this.#config = cfg;
    setText(this.#ui.room, String(cfg.room_name || DEFAULT_CONFIG.room_name));
    setText(this.#ui['assistant-status'], String(cfg.assistant_name || DEFAULT_CONFIG.assistant_name));
    setText(this.#ui['shopping-label'], String(cfg.shopping_list_label || DEFAULT_CONFIG.shopping_list_label));
    const path = cfg.shopping_list_path;
    this.#ui.shopping.setAttribute('href', typeof path === 'string' && LOCAL_ROUTE.test(path) ? path : DEFAULT_CONFIG.shopping_list_path);
    this.#renderHints(cfg.hints);
    this.#setFormatters(this.#zone);
    this.#renderTime();
  }

  getCardSize() { return 7; }

  set hass(hass) {
    const states = hass?.connected === false ? undefined : hass?.states;
    const cfg = this.#config;
    ({ count: this.#count, end: this.#end } = readTimers(states, cfg.timers_count_entity, cfg.next_timer_entity));
    this.#setFormatters(hass?.config?.time_zone);
    this.#renderWeather(states?.[cfg.weather_entity]);
    const [label, mode] = VOICE.get(states?.[cfg.assist_entity]?.state) ?? [cfg.assistant_name, 'idle'];
    setText(this.#ui['assistant-status'], label);
    this.#ui.orb.dataset.voice = mode;
    this.#renderTime();
  }

  connectedCallback() {
    this.#renderTime();
    this.#tickHandle = window.setInterval(this.#renderTime, 250);
    document.addEventListener('visibilitychange', this.#renderTime);
    window.addEventListener('pageshow', this.#renderTime);
  }

  disconnectedCallback() {
    window.clearInterval(this.#tickHandle);
    document.removeEventListener('visibilitychange', this.#renderTime);
    window.removeEventListener('pageshow', this.#renderTime);
  }

  #renderHints(hints) {
    const container = this.#ui.hints;
    container.replaceChildren();
    if (!Array.isArray(hints)) return;
    for (const item of hints) {
      if (!item || typeof item !== 'object') continue;
      const span = document.createElement('span');
      if (item.wake_word) {
        const b = document.createElement('b');
        b.textContent = String(item.wake_word);
        span.append(b);
      }
      if (item.label) {
        span.append(document.createTextNode((item.wake_word ? ' ' : '') + String(item.label)));
      }
      if (span.childNodes.length) container.append(span);
    }
  }

  #setFormatters(zone) {
    const locale = this.#config.locale || DEFAULT_CONFIG.locale;
    if (zone === this.#zone && this.#timeFormat && this.#numberFormat) return;
    this.#zone = zone;
    const formatter = options => {
      try { return new Intl.DateTimeFormat(locale, { ...options, timeZone: zone }); }
      catch { return new Intl.DateTimeFormat(locale, options); }
    };
    this.#timeFormat = formatter({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    this.#dateFormat = formatter({ weekday: 'long', day: 'numeric', month: 'long' });
    try { this.#numberFormat = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }); }
    catch { this.#numberFormat = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 }); }
    this.#minute = undefined;
  }

  #renderWeather(entity) {
    const state = entity?.state;
    const available = !!state && state !== 'unknown' && state !== 'unavailable';
    const [label, icon] = WEATHER.get(state) ?? (available ? ['Draußen', 'cloud'] : ['Keine Wetterdaten', 'none']);
    const temp = entity?.attributes?.temperature;
    const unit = entity?.attributes?.temperature_unit;
    const valid = available && (typeof temp === 'number' || (typeof temp === 'string' && temp.trim() !== '')) && Number.isFinite(Number(temp));
    const suffix = ['°C', '°F', 'K', '°'].includes(unit) ? ` ${unit}` : '';
    this.#ui.temp.hidden = !valid;
    setText(this.#ui.temp, valid ? this.#numberFormat.format(Number(temp)) + suffix : '');
    setText(this.#ui.condition, label);
    if (this.#icon !== icon) {
      this.#ui['weather-icon'].innerHTML = weatherIcons[icon];
      this.#icon = icon;
    }
  }

  #renderTime = () => {
    const now = Date.now();
    const minute = Math.floor(now / 60000);
    const ui = this.#ui;
    if (minute !== this.#minute) {
      this.#minute = minute;
      const time = this.#timeFormat.format(now);
      setText(ui.time, time);
      ui.time.dateTime = time;
      setText(ui.date, this.#dateFormat.format(now));
    }
    const running = this.#end > now;
    const wasRunning = !ui.timer.hidden;
    if (running !== wasRunning) {
      ui.timer.hidden = !running;
      ui.clock.hidden = running;
      ui.frame.toggleAttribute('data-timer', running);
      setText(ui.announcement, running ? 'Küchentimer läuft' : 'Kein laufender Küchentimer angezeigt');
    }
    if (!running) return;
    const value = duration(Math.ceil((this.#end - now) / 1000));
    if (ui.remaining.textContent !== value) {
      ui.remaining.style.setProperty('--digits', value.length);
      setText(ui.remaining, value);
    }
    setText(ui['timer-label'], this.#count > 1 ? 'Nächster Timer' : 'Küchentimer');
    setText(ui['timer-note'], this.#count > 1 ? `${this.#count} Timer · ${ui.time.textContent} Uhr` : `${ui.time.textContent} Uhr · ${ui.date.textContent}`);
  };
}

if (!customElements.get('kitchen-satellite-card')) {
  customElements.define('kitchen-satellite-card', KitchenSatelliteCard);
}
