'use strict';

// Versión de la app (se ve en Información). Arreglos y ajustes: 0.x.y; novedades: 0.x.0.
const APP_VERSION = '0.29.0';
const APP_NAME = 'Mi comunidad';
// Uso de la app en Vercel Analytics: cada sección cuenta como una página virtual (nunca datos).
const track = (path) => { try { window.va?.('pageview', { path }); } catch (_) { /* sin analítica */ } };
const SESSION_KEY = 'micomunidad:v1';
const DISPLAY_KEY = 'micomunidad:display';
const API = '/api/comunidad';
const STATE_EVERY_MS = 20e3;   // pantalla principal: se actualiza cada 20 s con la app a la vista
const CHAT_EVERY_MS = 3000;    // chat abierto: cada 3 s
const DM_EVERY_MS = 5000;      // conversación con la presidencia abierta: cada 5 s
const GROUP_GAP_MS = 5 * 60e3;

const ICONS = {
  help: '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.6"/><circle cx="12" cy="16.6" r=".9" fill="currentColor" stroke="none"/>',
  briefcase: '<rect x="3.5" y="7.5" width="17" height="12" rx="2"/><path d="M9 7.5V6a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 6v1.5M3.5 12.5h17"/>',
  lift: '<rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M12 3.5v17M8.5 10l1.5-2 1.5 2M12.5 14l1.5 2 1.5-2"/>',
  wrench: '<path d="M14.5 6.5a4 4 0 0 0 5 5l-8.8 8.8a2.1 2.1 0 0 1-3-3l8.8-8.8a4 4 0 0 1-2-2z"/>',
  alert: '<path d="M12 4l9 15.5H3z"/><path d="M12 10v4.5"/><circle cx="12" cy="17.2" r=".9" fill="currentColor" stroke="none"/>',
  contacts: '<rect x="5" y="3.5" width="14" height="17" rx="2"/><circle cx="12" cy="10" r="2.6"/><path d="M8 16.5c.6-1.8 2.2-2.8 4-2.8s3.4 1 4 2.8M3.5 7.5H5M3.5 12H5M3.5 16.5H5"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.3 3.5 5.2 3.5 8.5s-1.1 6.2-3.5 8.5c-2.4-2.3-3.5-5.2-3.5-8.5s1.1-6.2 3.5-8.5z"/>',
  up: '<path d="M6.5 14.5L12 9l5.5 5.5"/>',
  reply: '<path d="M10 8.5L5 13l5 4.5"/><path d="M5.5 13H14a5 5 0 0 1 5 5v.5"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5"/><circle cx="12" cy="7.8" r=".9" fill="currentColor" stroke="none"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  swap: '<path d="M4 8h13l-3.5-3.5M20 16H7l3.5 3.5"/>',
  palette: '<path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.6-.9 1.2-1.8-.5-1-.1-2.2 1.1-2.2H17a4 4 0 0 0 4-4c0-5.5-4-10-9-10z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10" cy="7" r="1.2"/><circle cx="15" cy="7.5" r="1.2"/>',
  board: '<rect x="3.5" y="4.5" width="17" height="12" rx="1.5"/><path d="M7 8.5h6M7 12h10"/><path d="M8.5 16.5l-1.5 3.5M15.5 16.5l1.5 3.5"/><circle cx="17" cy="8.3" r=".9" fill="currentColor" stroke="none"/>',
  mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M4 7l8 6 8-6"/>',
  lockMail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M4 7l8 6 8-6"/>',
  chat: '<path d="M5 5h14a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 19 17h-8l-4.5 3.5V17H5a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 5 5z"/><path d="M8 10h8M8 13h5"/>',
  poll: '<rect x="4" y="13" width="3.5" height="7" rx="1"/><rect x="10.25" y="8" width="3.5" height="12" rx="1"/><rect x="16.5" y="4" width="3.5" height="16" rx="1"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6L18 18M6 18l1.4-1.4M16.6 7.4L18 6"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l8.5-8.5M16 7l2.5 2.5M14 9l2 2"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  unlock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 7.7-1.5"/>',
  ban: '<circle cx="12" cy="12" r="8.5"/><path d="M6 6l12 12"/>',
  trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/><path d="M10 11v5.5M14 11v5.5"/>',
  pin: '<path d="M9 4h6l-1 6 3.5 3.5h-11L10 10z"/><path d="M12 13.5V20"/>',
  chev: '<path d="M9 5l7 7-7 7"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/>',
  share: '<path d="M12 3.5v11M8 7.5l4-4 4 4"/><path d="M7 10.5H6a1.5 1.5 0 0 0-1.5 1.5v7A1.5 1.5 0 0 0 6 20.5h12a1.5 1.5 0 0 0 1.5-1.5v-7a1.5 1.5 0 0 0-1.5-1.5h-1"/>',
  print: '<path d="M7 9V3.5h10V9"/><rect x="3.5" y="9" width="17" height="8" rx="1.5"/><path d="M7 14h10v6.5H7z"/>',
  logout: '<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="M10 16l-4-4 4-4M6 12h10"/>',
  crown: '<path d="M4 17.5L3 8l5 4 4-6.5 4 6.5 5-4-1 9.5z"/><path d="M4 20.5h16"/>',
  home: '<path d="M4 11l8-6.5 8 6.5"/><path d="M6 9.5v10h12v-10"/><path d="M10 19.5v-5h4v5"/>',
  inbox: '<path d="M4 13.5l2.5-8h11l2.5 8v5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5z"/><path d="M4 13.5h4.5l1 2h5l1-2H20"/>',
  users: '<circle cx="9" cy="9" r="3.3"/><path d="M3 19.5a6 6 0 0 1 12 0"/><path d="M15.5 5.9a3.3 3.3 0 0 1 0 6.3M17.5 14.2a6 6 0 0 1 3.5 5.3"/>',
  send: '<path d="M5 12h13M12.5 6l6 6-6 6"/>',
  shield: '<path d="M12 3.5l7 2.5v6c0 4.5-3 7.5-7 8.5-4-1-7-4-7-8.5V6z"/><path d="M9 12l2 2 4-4"/>',
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>',
  clip: '<path d="M19 11.5l-7.4 7.4a4.6 4.6 0 0 1-6.5-6.5l7.8-7.8a3.1 3.1 0 0 1 4.4 4.4l-7.6 7.6a1.5 1.5 0 0 1-2.2-2.2l7-7"/>',
  download: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5"/><path d="M4 17v1.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V17"/>',
  phone: '<path d="M6.5 3.5h3l1.5 4.5-2 1.5a12 12 0 0 0 5.5 5.5l1.5-2 4.5 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2z"/>',
  video: '<rect x="3" y="6" width="13" height="12" rx="2.5"/><path d="M16 10.5l5-3v9l-5-3"/>',
  videoOff: '<path d="M8 6h5.5A2.5 2.5 0 0 1 16 8.5V13M16 16a2.5 2.5 0 0 1-2.5 2H5.5A2.5 2.5 0 0 1 3 15.5V8.5C3 7.5 3.5 6.7 4.3 6.3"/><path d="M16 10.5l5-3v9l-2.5-1.5"/><path d="M3 3l18 18"/>',
  flip: '<path d="M4 8.5A2 2 0 0 1 6 6.5h2l1.5-2h5l1.5 2h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M8.5 13a3.5 3.5 0 0 1 6-2.4l1 1M15.5 13a3.5 3.5 0 0 1-6 2.4l-1-1"/><path d="M15.5 9.5v2h-2M8.5 16.5v-2h2"/>',
  hangup: '<path d="M3 14.5c0-1 .3-1.8 1-2.4 4.5-3.8 11.5-3.8 16 0 .7.6 1 1.4 1 2.4v1.7a1.3 1.3 0 0 1-1.7 1.2l-3-1a1.3 1.3 0 0 1-.9-1.2v-1.9a11 11 0 0 0-6.8 0v1.9c0 .6-.4 1.1-.9 1.2l-3 1A1.3 1.3 0 0 1 3 16.2z"/>',
  mic: '<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5"/>',
  micOff: '<path d="M9 9v2.5a3 3 0 0 0 5 2.2M15 10.5V6.5a3 3 0 0 0-5.6-1.5"/><path d="M5.5 11.5a6.5 6.5 0 0 0 10.6 5M18.5 11.5c0 .7-.1 1.4-.3 2M12 18v2.5"/><path d="M4 4l16 16"/>',
  grip: '<path d="M5 8h14M5 12h14M5 16h14"/>',
  archive: '<rect x="3.5" y="4.5" width="17" height="4.5" rx="1"/><path d="M5 9v9.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V9"/><path d="M10 13h4"/>',
  zoom: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5l5 5M8 10.5h5M10.5 8v5"/>',
  image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="M4 17l5-4.5 4 3.5 2.5-2 4.5 4"/>',
  bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  bellOff: '<path d="M8.5 5.2A6 6 0 0 1 18 11v4M6 11v5.5l-1.5 2h13"/><path d="M10 20.5a2 2 0 0 0 4 0"/><path d="M4 4l16 16"/>',
  dots: '<circle cx="12" cy="5.5" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="18.5" r="1.5" fill="currentColor"/>',
  pdf: '<path d="M14 3.5H7A1.5 1.5 0 0 0 5.5 5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8z"/><path d="M14 3.5V8h4.5"/><path d="M9 13h6M9 16.5h4"/>',
};
const icon = (name, size = 22, sw = 1.4) =>
  `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;

// Logo: anillo fino, anillo discontinuo, arco y un edificio de viviendas de líneas finas
let logoCount = 0;
// Icono 2.0 (estilo Apple): edificio blanco sobre un cuadrado azul con degradado, como el icono de la app
function logoSVG(size) {
  const id = `mc-g${logoCount++}`;
  return `
    <svg class="logo-mark logo-tile" viewBox="0 0 120 120" width="${size}" height="${size}" aria-hidden="true">
      <defs>
        <linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5ac8fa"/><stop offset=".5" stop-color="#0a84ff"/><stop offset="1" stop-color="#0040dd"/></linearGradient>
        <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/></linearGradient>
      </defs>
      <rect class="lg-tile" width="120" height="120" rx="27" fill="url(#${id})"/>
      <rect width="120" height="120" rx="27" fill="url(#${id}s)"/>
      ${LOGO_GLYPH}
    </svg>`;
}
// Edificio de viviendas: ventanas encendidas y puerta (mismas coordenadas en icons/icon.svg)
const LOGO_GLYPH = `<g fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round">
        <path class="lg-house" d="M36 91V40a6 6 0 0 1 6-6h36a6 6 0 0 1 6 6v51" stroke-width="6"/>
        <path d="M26 91h68" stroke-width="6"/>
        <path d="M53 91V78a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v13" stroke-width="5"/>
      </g>
      <g fill="#fff">
        <rect class="lg-win" x="45" y="44" width="10" height="9" rx="2.5"/><rect class="lg-win" x="65" y="44" width="10" height="9" rx="2.5" opacity=".55"/>
        <rect class="lg-win" x="45" y="60" width="10" height="9" rx="2.5" opacity=".55"/><rect class="lg-win" x="65" y="60" width="10" height="9" rx="2.5"/>
      </g>`;
document.querySelectorAll('[data-logo]').forEach((el) => { el.innerHTML = logoSVG(Number(el.dataset.logo)); });

// ---------- Utilidades ----------

const $ = (id) => document.getElementById(id);
const pad = (n) => String(n).padStart(2, '0');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const WEEKDAYS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const ROLE_NAME = { pres: 'Presidente', vice: 'Vicepresidente', admin: 'Administrador', auto: 'Automático' };
const ROLE_BOARD = { pres: 'Presidencia', vice: 'Vicepresidencia', admin: 'Administración de la app', auto: 'Aviso automático' };

function load(key, fallback) {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch (_) { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (_) { return false; }
}
// Enlaces en el texto, sin HTML del usuario
const linkify = (s) => esc(s).replace(/\bhttps?:\/\/[^\s<]+[^\s<.,;:!?)»"']/g, (u) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`);

function toast(text) {
  document.querySelector('.toast')?.remove();
  const el = document.createElement('div');
  el.className = 'toast';
  el.setAttribute('role', 'status');
  el.textContent = text;
  document.body.append(el);
  setTimeout(() => el.remove(), 2800);
}

const hhmm = (t) => { const d = new Date(t); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const dayKey = (t) => { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`; };
function dayLabel(t) {
  const d = new Date(t);
  const today = new Date();
  const yest = new Date(); yest.setDate(yest.getDate() - 1);
  if (dayKey(t) === dayKey(today)) return 'Hoy';
  if (dayKey(t) === dayKey(yest)) return 'Ayer';
  const base = `${WEEKDAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
  return d.getFullYear() === today.getFullYear() ? base : `${base} ${d.getFullYear()}`;
}
const when = (t) => `${dayLabel(t)}, ${hhmm(t)}`;
function shortWhen(t) {
  if (dayKey(t) === dayKey(Date.now())) return hhmm(t);
  const d = new Date(t);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

async function copyText(text, done = 'Copiado') {
  try { await navigator.clipboard.writeText(text); toast(done); } catch (_) { toast('No se ha podido copiar'); }
}

// ---------- Servidor ----------

class ApiError extends Error {
  constructor(status, code) { super(code || `http ${status}`); this.status = status; this.code = code; }
}
async function api(action, body = {}) {
  let res;
  try {
    res = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, ...body }) });
  } catch (_) {
    throw new ApiError(0, 'offline');
  }
  let json = {};
  try { json = await res.json(); } catch (_) { /* sin cuerpo */ }
  if (!res.ok) throw new ApiError(res.status, json.error);
  return json;
}
// Llamada con el código de esta vivienda. Si el código deja de valer (se generó otro), se sale.
async function call(action, body = {}) {
  try {
    return await api(action, { code: sess.code, ...body });
  } catch (e) {
    if (e.status === 401 && sess.code) {
      logout(true);
      openNotice('Tu código ya no es válido', 'La presidencia ha generado un código nuevo para tu vivienda. Si no lo tienes, pídelo de nuevo y lo recibirás en tu buzón.');
    }
    throw e;
  }
}
function errorText(e) {
  const map = {
    offline: 'Sin conexión. Inténtalo de nuevo.',
    'too-many': 'Demasiados intentos. Espera un rato y vuelve a probar.',
    'no-community': 'No existe ninguna comunidad con ese código.',
    'bad-code': 'Ese código no es válido. Revisa que esté bien escrito.',
    forbidden: 'Solo el presidente o el vicepresidente pueden hacer esto.',
    blocked: 'La presidencia te ha bloqueado en el chat.',
    closed: 'Ya está cerrado.',
    'is-admin': 'No se puede hacer con el presidente ni el vicepresidente.',
    'too-many-units': 'Se ha llegado al máximo de viviendas.',
    past: 'La fecha de cierre debe ser futura.',
    gone: 'Ya no existe.',
    'not-configured': 'El servidor aún no tiene base de datos configurada.',
    'bad-clave': 'El código de la comunidad o la clave no son correctos.',
    weak: 'La clave debe tener al menos 8 caracteres.',
    full: 'La llamada está llena (máximo 6 personas).',
    'too-many-rooms': 'Se ha llegado al máximo de chats.',
    'label-taken': 'Ya hay una vivienda o local con ese nombre.',
    'file-missing': 'Un archivo no terminó de subirse. Inténtalo de nuevo.',
  };
  return map[e.code] || 'Algo ha fallado. Inténtalo de nuevo.';
}

// ---------- Sesión (código de la vivienda en este dispositivo) ----------

const emptySeen = () => ({ board: 0, rooms: {}, dm: 0, threads: {} });
let sess = { code: '', seen: emptySeen(), cache: null, ...load(SESSION_KEY, {}) };
sess.seen = { ...emptySeen(), ...(sess.seen || {}) };
let st = sess.cache; // último estado recibido (se muestra al momento, aunque no haya conexión)
let offline = false;
const persist = () => save(SESSION_KEY, sess);
const isAdmin = () => !!st?.me?.role;

// Doble perfil: el vecino que además es administrador de la app guarda las dos sesiones en el
// dispositivo (su vivienda y la de administrador) y cambia de una a otra. La que no se ve queda aparcada.
const PARKED_KEY = 'micomunidad:parked';
let parked = load(PARKED_KEY, null); // la otra sesión { code, seen, cache } o null
const saveParked = () => save(PARKED_KEY, parked);
const profileName = (s) => (s?.cache?.me?.role === 'admin' ? 'Administrador' : s?.cache?.me ? `Vivienda ${s.cache.me.label}` : 'Otro perfil');
const isAdminSess = (s) => s?.cache?.me?.role === 'admin';
// Los avisos van siempre con el perfil de vecino (el administrador no recibe avisos)
const pushCode = () => (isAdminSess(sess) && parked?.code ? parked.code : sess.code);
function switchProfile(quiet) {
  if (!parked?.code) return;
  sess.cache = st;
  [sess, parked] = [{ ...parked, seen: { ...emptySeen(), ...(parked.seen || {}) } }, sess];
  st = sess.cache;
  persist();
  saveParked();
  closeView(true);
  closeSheet();
  renderHome();
  window.scrollTo(0, 0);
  refresh();
  track('/cambiar-perfil');
  if (!quiet) toast(`Perfil: ${profileName(sess)}`);
}

// keep: entrar con un segundo perfil sin perder el actual (queda aparcado para cambiar después)
function login(code, firstState, keep = false) {
  if (keep && sess.code) { sess.cache = st; parked = sess; saveParked(); }
  sess = { code, seen: emptySeen(), cache: firstState || null };
  st = sess.cache;
  persist();
  track('/entrar');
}
function logout(silent) {
  // Con dos perfiles solo se sale del que se ve; los avisos se quitan si eran de este perfil
  if ((pushPref.on || pushPref.device) && !(parked?.code && isAdminSess(sess))) disablePush(true);
  if (parked?.code) {
    sess = { code: '', seen: emptySeen(), cache: null };
    switchProfile(true);
    parked = null;
    saveParked();
    renderHome();
    if (!silent) toast('Has salido de ese perfil en este dispositivo');
    return;
  }
  comIcon = null;
  save(ICON_KEY, null);
  sess = { code: '', seen: emptySeen(), cache: null };
  st = null;
  persist();
  closeView();
  closeSheet();
  renderHome();
  if (!silent) toast('Has salido de la comunidad en este dispositivo');
}

// Código de la comunidad recibido en un enlace (?c=XXXXXX): sirve para pedir el código propio
const params = new URLSearchParams(location.search);
const linkPub = (params.get('c') || '').toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 6);
let linkGo = params.get('go') || ''; // sección que abrir al tocar un aviso
if (location.search) history.replaceState(null, '', location.pathname);
let linkName = '';

// ---------- Pantalla principal ----------

function setBrand() {
  const name = st?.community?.name || (sess.code ? '' : linkName) || APP_NAME;
  $('brand').textContent = name;
  document.title = name;
  // Vivienda (o administrador) a la derecha del nombre, en lugar del antiguo cuadro «¡Hola, vecino!»
  const me = sess.code && st?.me;
  const pill = $('unit-pill');
  pill.hidden = !me;
  if (me) {
    pill.innerHTML = me.role === 'admin' ? `${icon('key', 13, 2)} Admin` : `${me.role ? icon('crown', 13, 2) : ''}${esc(me.label)}`;
    pill.classList.toggle('cargo', !!me.role);
    pill.title = me.role === 'admin' ? 'Administrador de la app' : `Vivienda ${me.label}${me.role ? ` · ${ROLE_NAME[me.role]}` : ''}`;
  }
  // Icono de la comunidad (si lo hay) en lugar del logo de la app
  const slot = document.querySelector('.topbar .logo-slot');
  const want = sess.code && comIcon?.data ? `i${comIcon.v}` : 'logo';
  if (slot.dataset.shown !== want) {
    slot.dataset.shown = want;
    slot.innerHTML = want === 'logo' ? logoSVG(30) : `<img class="com-icon" src="${comIcon.data}" alt="" width="30" height="30" />`;
  }
}

function renderHome() {
  setBrand();
  const home = $('home');
  if (!sess.code) return renderWelcome(home);
  if (!st) {
    home.innerHTML = `<div class="empty">${offline ? `<p class="offline">${icon('info', 16)} Sin conexión</p>` : '<p>Cargando…</p>'}</div>`;
    return;
  }
  const me = st.me;
  const admin = !!me.role;
  const appAdmin = me.role === 'admin'; // sin chats ni conversaciones con la presidencia
  const newPosts = st.board.filter((p) => p.t > sess.seen.board && p.by !== me.mid).length;
  const openPolls = st.polls.filter((p) => !p.closed);
  const pendingVotes = me.role === 'admin' ? 0 : openPolls.filter((p) => p.mine === null).length; // el administrador no vota
  const rooms = st.rooms || [];
  const chatNew = rooms.filter(roomUnread).length;
  const dmNew = !admin && st.dm && st.dm.from === 'junta' && st.dm.t > sess.seen.dm;
  const threadsNew = admin ? (st.threads || []).filter((t) => t.from === 'vecino' && t.t > (sess.seen.threads[t.mid] || 0)).length : 0;
  const reqs = admin ? (st.requests || []).length : 0;
  // Tarjetas de anuncios: los fijados (se desplazan a los lados si hay varios) o, si no hay, el último
  const pinned = st.board.filter((p) => p.pin).sort((a, b) => b.t - a.t);
  const cards = pinned.length ? pinned : st.board.slice(0, 1);
  const badge = (n) => (n ? `<span class="badge">${n === true ? '•' : n}</span>` : '');

  home.innerHTML = `
    ${offline ? `<p class="offline">${icon('info', 16)} Sin conexión: datos de la última visita</p>` : ''}
    ${parked?.code ? `<div class="seg profile-switch" role="tablist" aria-label="Perfil">
      ${[[sess, true], [parked, false]].sort((a, b) => isAdminSess(a[0]) - isAdminSess(b[0])).map(([s, on]) =>
        `<button type="button" role="tab" class="${on ? 'on' : ''}" aria-selected="${on}" ${on ? '' : 'data-switch'}>${icon(isAdminSess(s) ? 'key' : 'home', 16, 1.7)} ${esc(profileName(s))}</button>`).join('')}
    </div>` : ''}
    ${cards.length ? `
    <section class="hero-wrap" aria-label="${pinned.length ? 'Anuncios fijados' : 'Último anuncio'}">
      <div class="hero-track">${cards.map((p, i) => heroCardHTML(p, i, cards.length)).join('')}</div>
      ${cards.length > 1 ? `<div class="hero-dots">${cards.map((_, i) => `<button type="button" class="${i ? '' : 'on'}" data-dot="${i}" aria-label="Anuncio ${i + 1} de ${cards.length}"></button>`).join('')}</div>` : ''}
    </section>` : ''}
    ${pushBannerHTML()}
    ${myPendingSigs().length ? `<section class="card push-banner sign-banner"><span class="tile-ico">${icon('edit', 22)}</span><span class="tile-text"><b>${myPendingSigs().length === 1 ? 'Tienes un documento pendiente de firmar' : `Tienes ${myPendingSigs().length} documentos pendientes de firmar`}</b><small>${esc(myPendingSigs()[0].title)}</small></span><button class="done-btn" type="button" data-signreq>Firmar</button></section>` : ''}
    <section class="tiles">
      <button class="tile ${newPosts ? 'hot' : ''}" type="button" data-go="board">
        <span class="tile-ico">${icon('board', 24)}</span>
        <span class="tile-text"><b>Tablón de anuncios</b><small>${newPosts ? plural(newPosts, 'anuncio nuevo', 'anuncios nuevos') : 'Noticias de la comunidad'}</small></span>
        ${badge(newPosts)}
      </button>
      ${appAdmin ? '' : admin ? `
      <button class="tile ${threadsNew ? 'hot' : ''}" type="button" data-go="threads">
        <span class="tile-ico">${icon('inbox', 24)}</span>
        <span class="tile-text"><b>Mensajes de vecinos</b><small>${threadsNew ? plural(threadsNew, 'conversación sin leer', 'conversaciones sin leer') : 'Privados para la presidencia'}</small></span>
        ${badge(threadsNew)}
      </button>` : `
      <button class="tile ${dmNew ? 'hot' : ''}" type="button" data-go="contact">
        <span class="tile-ico">${icon('mail', 24)}</span>
        <span class="tile-text"><b>Contacta con la presidencia</b><small>${dmNew ? 'Tienes respuesta' : 'Solo lo leen el presidente y el vicepresidente'}</small></span>
        ${badge(dmNew)}
      </button>`}
      ${appAdmin ? '' : `<button class="tile ${chatNew ? 'hot' : ''}" type="button" data-go="chat">
        <span class="tile-ico">${icon('chat', 24)}</span>
        <span class="tile-text"><b>Chats de vecinos</b><small>${me.blocked ? 'Estás bloqueado en los chats' : chatNew ? plural(chatNew, 'chat con mensajes nuevos', 'chats con mensajes nuevos') : rooms.length ? plural(rooms.length, 'chat', 'chats') : admin ? 'Crea el primer chat' : 'Aún no hay chats'}</small></span>
        ${badge(chatNew)}
      </button>`}
      <button class="tile ${pendingVotes ? 'hot' : ''}" type="button" data-go="polls">
        <span class="tile-ico">${icon('poll', 24)}</span>
        <span class="tile-text"><b>Encuestas</b><small>${pendingVotes ? `${plural(pendingVotes, 'pendiente', 'pendientes')} de votar` : openPolls.length ? plural(openPolls.length, 'abierta', 'abiertas') : 'Vota las propuestas'}</small></span>
        ${badge(pendingVotes)}
      </button>
      <button class="tile" type="button" data-go="archive">
        <span class="tile-ico">${icon('archive', 24)}</span>
        <span class="tile-text"><b>Archivo</b><small>Actas, presupuestos y documentos</small></span>
      </button>
      <button class="tile" type="button" data-go="contacts">
        <span class="tile-ico">${icon('contacts', 24)}</span>
        <span class="tile-text"><b>Contactos</b><small>${contactsOf().length ? 'Administrador, seguro y más' : admin ? 'Añade el administrador y otros' : 'Administrador, seguro y más'}</small></span>
      </button>
      ${admin ? `
      <button class="tile wide ${reqs ? 'hot' : ''}" type="button" data-go="admin">
        <span class="tile-ico">${icon('gear', 24)}</span>
        <span class="tile-text"><b>Gestión de la comunidad</b><small>${reqs ? plural(reqs, 'solicitud de código', 'solicitudes de código') : 'Viviendas, códigos y cargos'}</small></span>
        ${badge(reqs)}
      </button>` : ''}
    </section>`;
  setupHeroTrack(home);
}
// Tarjeta de color con un anuncio (como el próximo plan de BingAPP o el resumen de DocCTRL)
function heroCardHTML(p, i, n) {
  const files = (p.files || []).length;
  return `
    <button class="hero-card" type="button" data-post="${p.id}" style="animation-delay:${Math.min(i, 3) * 60}ms">
      <span class="hc-shine" aria-hidden="true"></span>
      <span class="hc-top">
        <span class="hc-pill">${icon(p.pin ? 'pin' : 'board', 13, 2)} ${p.pin ? 'Fijado' : 'Último anuncio'}</span>
        ${n > 1 ? `<span class="hc-count"><b>${i + 1}</b><small>de ${n}</small></span>` : ''}
      </span>
      <span class="hc-body">
        <span class="hc-emoji">${icon(p.kind === 'result' ? 'poll' : 'board', 32, 1.8)}</span>
        <span class="hc-text">
          <span class="hc-title">${esc(p.title || 'Anuncio')}</span>
          ${p.text ? `<span class="hc-sub">${esc(p.text)}</span>` : ''}
        </span>
      </span>
      <span class="hc-foot">
        <span>${esc(ROLE_BOARD[p.role] || '')} · ${when(p.t)}${files ? ` · ${icon('clip', 13, 2)} ${files}` : ''}</span>
        <span class="hc-tap">Ver aviso ${icon('chev', 14, 2.2)}</span>
      </span>
    </button>`;
}
// Emergente con el aviso completo (como el resumen del próximo plan o viaje en otras apps); desde ahí, al tablón
function openPostPop(p) {
  if (!p) return;
  track('/aviso');
  const files = p.files || [];
  const s = openCenter(`
    <div class="pp-hero">
      <span class="pp-pill">${icon(p.pin ? 'pin' : 'board', 13, 2)} ${p.pin ? 'Aviso fijado' : 'Último anuncio'}</span>
      <span class="pp-emoji">${icon(p.kind === 'result' ? 'poll' : 'board', 38, 1.8)}</span>
      <button class="pp-close" type="button" data-close aria-label="Cerrar">${icon('close', 18, 2)}</button>
    </div>
    <h2 class="pp-title">${esc(p.title || 'Anuncio')}</h2>
    <p class="pp-meta">${esc(ROLE_BOARD[p.role] || '')} · ${when(p.t)}${p.edited ? ' · editado' : ''}</p>
    ${p.text ? `<p class="pp-text">${linkify(p.text)}</p>` : ''}
    ${files.length ? `<div class="files pp-files">${files.map((f, i) => `<button class="file-chip" type="button" data-file="${i}">${icon(/pdf/.test(f.type) ? 'pdf' : 'clip', 18)}<span><b>${esc(f.name)}</b><small>${fmtSize(f.size)}</small></span>${icon('download', 16)}</button>`).join('')}</div>` : ''}
    <div class="pp-actions">
      <button class="ghost-btn" type="button" data-close>Cerrar</button>
      <button class="done-btn" type="button" data-board>${icon('board', 18, 1.8)} Ir al tablón</button>
    </div>`);
  s.classList.add('post-pop');
  s.setAttribute('aria-label', p.title || 'Anuncio');
  s.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', closeSheet));
  s.querySelector('[data-board]').addEventListener('click', () => { closeSheet(); openView('board'); });
  s.querySelectorAll('[data-file]').forEach((b) => b.addEventListener('click', () => openFileViewer(files[Number(b.dataset.file)])));
}
// Puntos del carrusel: siguen al desplazamiento y llevan a cada tarjeta
function setupHeroTrack(root) {
  const track = root.querySelector('.hero-track');
  const dots = [...root.querySelectorAll('.hero-dots button')];
  if (!track || !dots.length) return;
  const cur = () => Math.round(track.scrollLeft / Math.max(1, track.firstElementChild.offsetWidth + 32));
  track.addEventListener('scroll', () => { const i = cur(); dots.forEach((d, k) => d.classList.toggle('on', k === i)); }, { passive: true });
  dots.forEach((d, k) => d.addEventListener('click', () => track.children[k].scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })));
}

$('home').addEventListener('click', (e) => {
  if (e.target.closest('[data-switch]')) return switchProfile();
  const card = e.target.closest('[data-post]');
  if (card) return openPostPop(st.board.find((p) => p.id === card.dataset.post));
  if (e.target.closest('[data-push]')) return enablePush();
  if (e.target.closest('[data-signreq]')) return openSignRequest(myPendingSigs()[0]);
  const go = e.target.closest('[data-go]');
  if (go) { if (go.dataset.go === 'chat') openChats(); else openView(go.dataset.go); }
});

// ---------- Bienvenida: sin código en este dispositivo ----------

function renderWelcome(home) {
  home.innerHTML = `
    <section class="welcome-hero">
      ${logoSVG(84)}
      <h1>${esc(linkName || APP_NAME)}</h1>
      <p>La app de tu comunidad de vecinos: tablón de anuncios, chat, encuestas y contacto directo con la presidencia. Sin nombres ni datos personales: cada vivienda entra con su propio código, que pueden usar todas las personas que viven en ella.</p>
    </section>
    <section class="card request-card">
      <h2>Pide tu código</h2>
      <ol class="step-list">
        <li><span class="step-num">1</span><span>Confirma que solicitas el código de tu vivienda.</span></li>
        <li><span class="step-num">2</span><span>La presidencia lo dejará en tu buzón.</span></li>
        <li><span class="step-num">3</span><span>Escríbelo aquí abajo y listo.</span></li>
      </ol>
      <button class="done-btn big" type="button" id="req-btn">${icon('mail', 20, 1.6)} Solicitar mi código</button>
    </section>
    <section class="card">
      <h2>Ya tengo mi código</h2>
      <div class="stack">
        <input class="title-input code-input" id="code-input" maxlength="16" placeholder="XXXX-XXXX-XXXX" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Tu código" />
        <p class="form-error" id="code-err" role="alert"></p>
        <button class="done-btn" type="button" id="code-ok" disabled>Entrar</button>
      </div>
    </section>
    <div class="footer-links stack" style="align-items:center;gap:2px"><button class="link-btn" type="button" id="create-btn">¿Eres el presidente? Crea una comunidad nueva</button>
      <button class="link-btn muted-link" type="button" id="admin-btn">Acceso de administrador</button></div>`;
  $('req-btn').addEventListener('click', openRequestSheet);
  $('create-btn').addEventListener('click', openCreateSheet);
  $('admin-btn').addEventListener('click', openAdminLogin);
  const input = $('code-input');
  const ok = $('code-ok');
  input.addEventListener('input', () => {
    const raw = input.value.toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 12);
    const nice = raw.match(/.{1,4}/g)?.join('-') || '';
    if (input.value !== nice) input.value = nice;
    ok.disabled = raw.length !== 12;
    $('code-err').textContent = '';
  });
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !ok.disabled) ok.click(); });
  ok.addEventListener('click', async () => {
    ok.disabled = true;
    try {
      const state = await api('state', { code: input.value });
      login(input.value, state);
      offline = false;
      renderHome();
      startPolling();
      toast(`Bienvenido a ${state.community.name}`);
      setTimeout(maybeAskPush, 1200);
    } catch (e) {
      $('code-err').textContent = errorText(e);
      ok.disabled = false;
    }
  });
}

// Pantalla de solicitud: el vecino confirma que pide su código y la app le dice que lo recibirá
// en su buzón. La solicitud (solo la vivienda) le aparece a la presidencia en Gestión.
function openRequestSheet() {
  track('/solicitar');
  const sheet = openSheet('Solicitar mi código');
  sheet.innerHTML = `
    <div class="sheet-head"><h2 class="sheet-title">Solicitar mi código</h2>
      <button class="icon-btn sm" type="button" data-close aria-label="Cerrar">${icon('close', 18)}</button></div>
    <p class="small muted">No hace falta ningún dato personal: solo tu vivienda, para que la presidencia sepa en qué buzón dejarte el código.</p>
    <p class="field-label">Código de la comunidad</p>
    <input class="title-input code-input" id="rq-pub" maxlength="6" placeholder="6 letras" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(linkPub)}" />
    <p class="small muted" id="rq-name">&nbsp;</p>
    <p class="field-label">Tu vivienda (piso y puerta)</p>
    <input class="title-input" id="rq-label" maxlength="24" placeholder="Por ejemplo: 3º B" autocomplete="off" />
    <label class="check-row"><input type="checkbox" id="rq-confirm" /> <span>Confirmo que solicito el código de acceso de mi vivienda a la presidencia de la comunidad.</span></label>
    <p class="form-error" id="rq-err" role="alert"></p>
    <button class="done-btn big" type="button" id="rq-ok" disabled>Confirmar solicitud</button>`;
  sheet.querySelector('[data-close]').addEventListener('click', closeSheet);
  const pub = sheet.querySelector('#rq-pub');
  const label = sheet.querySelector('#rq-label');
  const conf = sheet.querySelector('#rq-confirm');
  const ok = sheet.querySelector('#rq-ok');
  const err = sheet.querySelector('#rq-err');
  const nameEl = sheet.querySelector('#rq-name');
  let lookup = 0;
  const check = () => { ok.disabled = !(pub.value.length === 6 && label.value.trim() && conf.checked); err.textContent = ''; };
  const findName = async () => {
    const n = ++lookup;
    if (pub.value.length !== 6) { nameEl.innerHTML = '&nbsp;'; return; }
    try {
      const { name } = await api('community', { pub: pub.value });
      if (n === lookup) nameEl.textContent = `Comunidad: ${name}`;
    } catch (e) { if (n === lookup) nameEl.textContent = errorText(e); }
  };
  pub.addEventListener('input', () => { pub.value = pub.value.toUpperCase().replace(/[^0-9A-Z]/g, ''); check(); findName(); });
  label.addEventListener('input', check);
  conf.addEventListener('change', check);
  if (pub.value) findName();
  ok.addEventListener('click', async () => {
    ok.disabled = true;
    try {
      await api('request', { pub: pub.value, label: label.value });
      sheet.innerHTML = `
        <div class="done-panel">
          <span class="big-ico">${icon('mail', 38, 1.3)}</span>
          <h2>Solicitud enviada</h2>
          <p>Recibirás tu código en tu buzón en los próximos días.</p>
          <p class="small muted">Cuando lo tengas, escríbelo en «Ya tengo mi código».</p>
          <button class="done-btn" type="button" data-close>Entendido</button>
        </div>`;
      sheet.querySelector('[data-close]').addEventListener('click', closeSheet);
    } catch (e) {
      err.textContent = errorText(e);
      ok.disabled = false;
    }
  });
  setTimeout(() => (pub.value ? label : pub).focus(), 60);
}

// ---------- Administrador de la app ----------
// No es una vivienda: entra con el código de la comunidad y una clave que configura la presidencia.
function openAdminLogin() {
  track('/acceso-administrador');
  const sheet = openSheet('Acceso de administrador');
  sheet.innerHTML = `
    <div class="sheet-head"><h2 class="sheet-title">Acceso de administrador</h2>
      <button class="icon-btn sm" type="button" data-close aria-label="Cerrar">${icon('close', 18)}</button></div>
    <p class="small muted">Para quien mantiene la app de una comunidad con la clave que le ha configurado la presidencia.</p>
    <p class="field-label">Código de la comunidad</p>
    <input class="title-input code-input" id="al-pub" maxlength="6" placeholder="6 letras" autocomplete="off" autocapitalize="characters" spellcheck="false" />
    <p class="field-label">Clave de administrador</p>
    <input class="title-input" id="al-clave" type="password" maxlength="128" autocomplete="current-password" />
    <p class="form-error" id="al-err" role="alert"></p>
    <button class="done-btn big" type="button" id="al-ok">Entrar</button>`;
  sheet.querySelector('[data-close]').addEventListener('click', closeSheet);
  const pub = sheet.querySelector('#al-pub');
  pub.addEventListener('input', () => { pub.value = pub.value.toUpperCase().replace(/[^0-9A-Z]/g, ''); });
  sheet.querySelector('#al-ok').addEventListener('click', async () => {
    const ok = sheet.querySelector('#al-ok');
    ok.disabled = true;
    try {
      const { code } = await api('admin-login', { pub: pub.value, clave: sheet.querySelector('#al-clave').value });
      const state = await api('state', { code });
      const keep = !!sess.code && !isAdminSess(sess); // ya hay una vivienda: se guarda como segundo perfil
      login(code, state, keep);
      offline = false;
      closeSheet();
      renderHome();
      startPolling();
      toast(keep ? 'Perfil de administrador añadido. Cambia de perfil desde arriba.' : `Has entrado como administrador de ${state.community.name}`);
    } catch (e) { sheet.querySelector('#al-err').textContent = errorText(e); ok.disabled = false; }
  });
  setTimeout(() => pub.focus(), 60);
}
// El administrador añade su vivienda como segundo perfil (con el código que le dio la presidencia)
function openAddUnitProfile() {
  const sheet = openSheet('Añadir mi vivienda');
  sheet.innerHTML = `
    <div class="sheet-head"><h2 class="sheet-title">Añadir mi vivienda</h2>
      <button class="icon-btn sm" type="button" data-close aria-label="Cerrar">${icon('close', 18)}</button></div>
    <p class="small muted">Si además eres vecino, escribe el código de tu vivienda. Tendrás los dos perfiles en este dispositivo y podrás pasar de uno a otro desde arriba de la pantalla principal.</p>
    <input class="title-input code-input" id="au-code" maxlength="16" placeholder="XXXX-XXXX-XXXX" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Código de tu vivienda" />
    <p class="form-error" id="au-err" role="alert"></p>
    <button class="done-btn big" type="button" id="au-ok" disabled>Añadir</button>`;
  sheet.querySelector('[data-close]').addEventListener('click', closeSheet);
  const input = sheet.querySelector('#au-code');
  const ok = sheet.querySelector('#au-ok');
  input.addEventListener('input', () => {
    const raw = input.value.toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 12);
    const nice = raw.match(/.{1,4}/g)?.join('-') || '';
    if (input.value !== nice) input.value = nice;
    ok.disabled = raw.length !== 12;
    sheet.querySelector('#au-err').textContent = '';
  });
  ok.addEventListener('click', async () => {
    ok.disabled = true;
    try {
      const state = await api('state', { code: input.value });
      login(input.value, state, true); // el de administrador queda aparcado
      closeSheet();
      renderHome();
      refreshPush();
      toast(`Vivienda ${state.me.label} añadida. Cambia de perfil desde arriba.`);
    } catch (e) { sheet.querySelector('#au-err').textContent = errorText(e); ok.disabled = false; }
  });
  setTimeout(() => input.focus(), 60);
}
function openAdminSet() {
  const self = st.me.role === 'admin';
  const sheet = openSheet('Clave de administrador');
  sheet.innerHTML = `
    <div class="sheet-head"><h2 class="sheet-title">${self ? 'Cambiar mi clave' : st.adminApp ? 'Nueva clave del administrador' : 'Configurar administrador'}</h2>
      <button class="icon-btn sm" type="button" data-close aria-label="Cerrar">${icon('close', 18)}</button></div>
    ${self ? '' : '<p class="small muted">Escribe la clave que te indique la persona que va a mantener la app (puede cambiarla después). Entrará desde «Acceso de administrador», en la pantalla de inicio, con el código de la comunidad y esta clave.</p>'}
    <p class="field-label">Clave (al menos 8 caracteres)</p>
    <input class="title-input" id="as-1" type="password" maxlength="128" autocomplete="new-password" />
    <p class="field-label">Repite la clave</p>
    <input class="title-input" id="as-2" type="password" maxlength="128" autocomplete="new-password" />
    <p class="form-error" id="as-err" role="alert"></p>
    <div class="editor-actions"><span></span><button class="done-btn" type="button" id="as-ok">Guardar</button></div>`;
  sheet.querySelector('[data-close]').addEventListener('click', closeSheet);
  sheet.querySelector('#as-ok').addEventListener('click', async () => {
    const a = sheet.querySelector('#as-1').value;
    const err = sheet.querySelector('#as-err');
    if (a.length < 8) { err.textContent = 'La clave debe tener al menos 8 caracteres.'; return; }
    if (a !== sheet.querySelector('#as-2').value) { err.textContent = 'Las dos claves no coinciden.'; return; }
    try {
      await call('admin-set', { clave: a });
      closeSheet();
      await refresh();
      toast(self ? 'Clave cambiada' : 'Administrador configurado');
    } catch (e) { err.textContent = errorText(e); }
  });
  setTimeout(() => sheet.querySelector('#as-1').focus(), 60);
}

function openCreateSheet() {
  track('/crear-comunidad');
  const sheet = openSheet('Crear una comunidad');
  sheet.innerHTML = `
    <div class="sheet-head"><h2 class="sheet-title">Crear una comunidad</h2>
      <button class="icon-btn sm" type="button" data-close aria-label="Cerrar">${icon('close', 18)}</button></div>
    <p class="small muted">Quien crea la comunidad queda como presidente. Después podrás dar de alta las viviendas, imprimir sus códigos y nombrar al vicepresidente.</p>
    <p class="field-label">Nombre de la comunidad</p>
    <input class="title-input" id="cr-name" maxlength="60" value="${esc(APP_NAME)}" autocomplete="off" />
    <p class="field-label">Tu vivienda (piso y puerta)</p>
    <input class="title-input" id="cr-label" maxlength="24" placeholder="Por ejemplo: 1º A" autocomplete="off" />
    <label class="check-row"><input type="checkbox" id="cr-confirm" /> <span>Soy el presidente de esta comunidad.</span></label>
    <p class="form-error" id="cr-err" role="alert"></p>
    <button class="done-btn big" type="button" id="cr-ok" disabled>Crear comunidad</button>`;
  sheet.querySelector('[data-close]').addEventListener('click', closeSheet);
  const name = sheet.querySelector('#cr-name');
  const label = sheet.querySelector('#cr-label');
  const conf = sheet.querySelector('#cr-confirm');
  const ok = sheet.querySelector('#cr-ok');
  const check = () => { ok.disabled = !(name.value.trim() && label.value.trim() && conf.checked); };
  [name, label].forEach((i) => i.addEventListener('input', check));
  conf.addEventListener('change', check);
  ok.addEventListener('click', async () => {
    ok.disabled = true;
    try {
      const r = await api('create', { name: name.value, label: label.value });
      sheet.innerHTML = `
        <div class="done-panel">
          <span class="big-ico">${icon('key', 36, 1.3)}</span>
          <h2>${esc(r.name)}</h2>
          <p>Este es el código de tu vivienda (${esc(label.value.trim())}), con el que entras como presidente:</p>
          <div class="pub-code"><small>Tu código</small><b>${esc(r.code)}</b></div>
          <p class="small muted">Anótalo en un lugar seguro: por seguridad no se puede volver a ver. Si lo pierdes, el vicepresidente puede generarte otro.</p>
          <div class="center-actions">
            <button class="ghost-btn" type="button" data-copy>${icon('copy', 18)} Copiar</button>
            <button class="done-btn" type="button" data-go>Entrar</button>
          </div>
        </div>`;
      sheet.querySelector('[data-copy]').addEventListener('click', () => copyText(r.code));
      sheet.querySelector('[data-go]').addEventListener('click', async () => {
        login(r.code, null);
        closeSheet();
        await refresh();
        startPolling();
        openNotice('Siguiente paso', 'Entra en «Gestión de la comunidad» para dar de alta las viviendas e imprimir sus códigos. El código de la comunidad sirve para que los vecinos pidan el suyo desde la app.');
      });
    } catch (e) {
      sheet.querySelector('#cr-err').textContent = errorText(e);
      ok.disabled = false;
    }
  });
  setTimeout(() => label.focus(), 60);
}

// ---------- Actualización periódica ----------

let stateTimer = 0;
let refreshing = null;
async function refresh() {
  if (!sess.code) return;
  if (refreshing) return refreshing;
  refreshing = (async () => {
    try {
      st = await call('state');
      offline = false;
      sess.cache = st;
      persist();
      syncIcon();
    } catch (e) {
      if (e.status === 0) offline = true;
    } finally {
      refreshing = null;
    }
    if (!sess.code) return;
    renderHome();
    if (view && ['board', 'polls', 'threads', 'admin', 'rooms'].includes(view.name)) renderView();
    if (view?.name === 'acta' && applySignedReqs() && !document.activeElement?.matches('input, textarea, select')) { const b = $('view-body'); const top = b.scrollTop; renderActa(b); b.scrollTop = top; }
    if (view?.name === 'chat' && curRoom && (roomById(curRoom.id)?.call || 0) !== curRoom.shownCall) { curRoom.shownCall = roomById(curRoom.id)?.call || 0; renderChat(); }
    checkRings();
    if (st && linkGo) { const g = linkGo; linkGo = ''; goTo(g); }
    if (st && !offline) setTimeout(maybeAskPush, 900);
  })();
  return refreshing;
}
function startPolling() {
  clearInterval(stateTimer);
  if (!sess.code) return;
  stateTimer = setInterval(() => { if (document.visibilityState === 'visible') refresh(); }, STATE_EVERY_MS);
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  refresh();
  clearNotifications();
  resumePush();
  if (view?.tick) view.tick();
});

// ---------- Secciones a pantalla completa ----------

let view = null; // { name, arg, tick?, timer? }
const VIEW_TITLES = { contacts: 'Contactos de la comunidad', help: 'Instrucciones de uso', acta: 'Acta de reunión', archive: 'Archivo', board: 'Tablón de anuncios', contact: 'Contacta con la presidencia', threads: 'Mensajes de vecinos', thread: '', rooms: 'Chats de vecinos', chat: 'Chat de vecinos', polls: 'Encuestas', admin: 'Gestión de la comunidad' };

function openView(name, arg) {
  if (!st && name !== 'help') return;
  closeView(true);
  view = { name, arg };
  track(`/${name}`);
  document.body.classList.add('in-view');
  $('view').hidden = false;
  $('view').classList.toggle('chatty', ['chat', 'contact', 'thread'].includes(name));
  $('view-title').textContent = VIEW_TITLES[name] || '';
  $('view-sub').textContent = '';
  $('view-actions').innerHTML = '';
  $('view-body').innerHTML = '';
  $('composer').hidden = true;
  $('composer-note').hidden = true;
  setReply(null);
  if (name === 'chat') startChat(arg);
  else if (name === 'contact' || name === 'thread') startDM(name === 'thread' ? arg : null);
  else renderView();
  if (name === 'archive') loadArchive();
  $('view-body').scrollTop = 0;
}
function closeView(quiet) {
  if (view?.timer) clearInterval(view.timer);
  view = null;
  $('view').hidden = true;
  document.body.classList.remove('in-view');
  $('msg-input').value = '';
  if (!quiet) renderHome();
}
$('view-back').addEventListener('click', () => {
  if (view?.name === 'thread') return openView('threads');
  if (view?.name === 'chat') return openView('rooms');
  closeView();
});

function renderView() {
  if (!view || (!st && view.name !== 'help')) return;
  const body = $('view-body');
  const top = body.scrollTop;
  if (view.name === 'help') renderHelp(body);
  else if (view.name === 'contacts') renderContacts(body);
  else if (view.name === 'board') renderBoard(body);
  else if (view.name === 'polls') renderPolls(body);
  else if (view.name === 'rooms') renderRooms(body);
  else if (view.name === 'archive') renderArchive(body);
  else if (view.name === 'acta') renderActa(body);
  else if (view.name === 'threads') renderThreads(body);
  else if (view.name === 'admin') renderAdmin(body);
  body.scrollTop = top;
}

// ----- Tablón -----

function renderBoard(body) {
  const admin = isAdmin();
  $('view-sub').textContent = st.community.name;
  const posts = [...st.board].sort((a, b) => (b.pin - a.pin) || (b.t - a.t));
  const seenBefore = sess.seen.board;
  sess.seen.board = Math.max(sess.seen.board, ...st.board.map((p) => p.t), 0);
  persist();
  body.innerHTML = `
    ${admin ? `<div class="add-row"><button class="done-btn" type="button" data-new>${icon('plus', 18, 1.8)} Nuevo anuncio</button></div>` : ''}
    ${posts.length ? posts.map((p) => `
      <article class="card post ${p.pin ? 'pinned' : ''} ${p.kind === 'result' ? 'result' : ''}">
        <div class="post-top">
          ${p.pin ? `<span class="chip gold">${icon('pin', 12, 1.6)} Fijado</span>` : ''}
          ${p.kind === 'result' ? `<span class="chip">${icon('poll', 12, 1.6)} Encuesta</span>` : ''}
          ${p.t > seenBefore && p.by !== st.me.mid ? '<span class="chip ok">Nuevo</span>' : ''}
          <time>${esc(ROLE_BOARD[p.role] || '')} · ${when(p.t)}</time>${p.edited ? `<span class="chip" title="Editado: ${esc(when(p.edited))}">${icon('edit', 12, 1.6)} Editado</span>` : ''}
        </div>
        ${p.title ? `<h3>${esc(p.title)}</h3>` : ''}
        ${p.text ? `<p class="post-text">${linkify(p.text)}</p>` : ''}
        ${(p.files || []).length ? `<div class="files">${p.files.map((f, i) => `<button class="file-chip" type="button" data-file="${p.id}:${i}">${icon(/pdf/.test(f.type) ? 'pdf' : 'clip', 18)}<span><b>${esc(f.name)}</b><small>${fmtSize(f.size)}</small></span>${icon('download', 16)}</button>`).join('')}</div>` : ''}
        ${admin ? `<div class="post-actions">
          ${p.kind === 'result' ? '' : `<button class="ghost-btn sm-btn" type="button" data-edit-post="${p.id}">${icon('edit', 15)} Editar</button>`}
          <button class="ghost-btn sm-btn" type="button" data-pin="${p.id}" data-on="${p.pin ? 0 : 1}">${icon('pin', 15)} ${p.pin ? 'Quitar de fijados' : 'Fijar arriba'}</button>
          <button class="ghost-btn sm-btn danger" type="button" data-del="${p.id}">${icon('trash', 15)} Eliminar</button>
        </div>` : ''}
      </article>`).join('') : `<div class="empty"><span class="tile-ico">${icon('board', 28)}</span><h3>Sin anuncios</h3><p>Aquí aparecerán las noticias de la comunidad.</p></div>`}`;
  body.querySelector('[data-new]')?.addEventListener('click', () => openPostSheet());
  body.querySelectorAll('[data-edit-post]').forEach((b) => b.addEventListener('click', () => openPostSheet(st.board.find((p) => p.id === b.dataset.editPost))));
  body.querySelectorAll('[data-pin]').forEach((b) => b.addEventListener('click', async () => {
    try { await call('post-pin', { id: b.dataset.pin, pin: b.dataset.on === '1' }); await refresh(); } catch (e) { toast(errorText(e)); }
  }));
  body.querySelectorAll('[data-file]').forEach((b) => b.addEventListener('click', async () => {
    const [pid, i] = b.dataset.file.split(':');
    const f = st.board.find((p) => p.id === pid)?.files?.[i];
    if (!f || b.classList.contains('loading')) return;
    b.classList.add('loading');
    openFileViewer(f); // se ve dentro de la app; desde el visor se comparte o descarga
    b.classList.remove('loading');
  }));
  body.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => confirmSheet({
    title: '¿Eliminar este anuncio?', text: 'Desaparecerá del tablón para todos los vecinos.', ok: 'Eliminar', danger: true,
    run: async () => { await call('post-del', { id: b.dataset.del }); await refresh(); toast('Anuncio eliminado'); },
  })));
}

// edit: anuncio ya publicado que se corrige (título, texto y archivos). Al guardarlo no se avisa a nadie.
function openPostSheet(edit = null) {
  const sheet = openSheet(edit ? 'Editar anuncio' : 'Nuevo anuncio');
  const files = (edit?.files || []).map((f) => ({ name: f.name, type: f.type, size: f.size, old: f })); // old: ya subido
  sheet.innerHTML = `
    <div class="sheet-head"><h2 class="sheet-title">${edit ? 'Editar anuncio' : 'Nuevo anuncio'}</h2>
      <button class="icon-btn sm" type="button" data-close aria-label="Cerrar">${icon('close', 18)}</button></div>
    <input class="title-input" id="po-title" maxlength="140" placeholder="Título" autocomplete="off" value="${esc(edit?.title || '')}" />
    <textarea class="text-input" id="po-text" maxlength="6000" rows="6" placeholder="Escribe el anuncio para todos los vecinos">${esc(edit?.text || '')}</textarea>
    <div class="files" id="po-files"></div>
    <button class="ghost-btn" type="button" id="po-attach">${icon('clip', 18)} Adjuntar archivos (actas, circulares…)</button>
    <input type="file" id="po-input" multiple hidden />
    <div id="po-catbox" class="stack" hidden>
      <p class="field-label">Tipo de documento para el Archivo</p>
      <input class="title-input" id="po-cat" list="po-cats" maxlength="40" placeholder="Por ejemplo: Actas" autocomplete="off" />
      ${catDatalist('po-cats')}
      <div class="row-btns">${catList().slice(0, 6).map((c) => `<button class="ghost-btn sm-btn" type="button" data-pick-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div>
    </div>
    ${edit ? '<p class="small muted">Los cambios se verán en el tablón sin enviar ningún aviso a los vecinos. El anuncio mantiene su fecha y se marca como editado.</p>' : '<label class="check-row"><input type="checkbox" id="po-pin" /> <span>Fijarlo arriba del tablón</span></label>'}
    <p class="form-error" id="po-err" role="alert"></p>
    <div class="editor-actions"><span class="small muted">${edit ? `Publicado por ${esc(ROLE_BOARD[edit.role] || '')}` : `Firmado como ${ROLE_BOARD[st.me.role]}`}</span><button class="done-btn" type="button" id="po-ok" disabled>${edit ? 'Guardar cambios' : 'Publicar'}</button></div>`;
  sheet.querySelector('[data-close]').addEventListener('click', closeSheet);
  const title = sheet.querySelector('#po-title');
  const text = sheet.querySelector('#po-text');
  const ok = sheet.querySelector('#po-ok');
  const err = sheet.querySelector('#po-err');
  const input = sheet.querySelector('#po-input');
  const check = () => { ok.disabled = !(title.value.trim() || text.value.trim() || files.length); };
  const drawFiles = () => {
    sheet.querySelector('#po-files').innerHTML = files.map((f, i) => `<div class="file-chip">${icon(/pdf/.test(f.type) ? 'pdf' : 'clip', 18)}<span><b>${esc(f.name)}</b><small>${fmtSize(f.size)}</small></span>
      <button class="icon-btn sm" type="button" data-rm="${i}" aria-label="Quitar">${icon('close', 15)}</button></div>`).join('');
    sheet.querySelectorAll('[data-rm]').forEach((b) => b.addEventListener('click', () => { files.splice(Number(b.dataset.rm), 1); drawFiles(); }));
    sheet.querySelector('#po-attach').hidden = files.length >= 5;
    sheet.querySelector('#po-catbox').hidden = !files.some((f) => !f.old); // el tipo solo hace falta para los nuevos
    check();
  };
  [title, text].forEach((i) => i.addEventListener('input', check));
  sheet.querySelector('#po-attach').addEventListener('click', () => input.click());
  input.addEventListener('change', () => {
    err.textContent = '';
    for (const f of input.files) {
      if (files.length >= 5) { err.textContent = 'Como máximo 5 archivos por anuncio.'; break; }
      if (f.size > MAX_FILE_BYTES) { err.textContent = `«${f.name}» ocupa más de 10 MB.`; continue; }
      files.push(f);
    }
    input.value = '';
    drawFiles();
  });
  sheet.querySelectorAll('[data-pick-cat]').forEach((b) => b.addEventListener('click', () => { sheet.querySelector('#po-cat').value = b.dataset.pickCat; err.textContent = ''; }));
  ok.addEventListener('click', async () => {
    const cat = sheet.querySelector('#po-cat').value.trim();
    // Los documentos se guardan también en el Archivo: se avisa si falta el tipo
    if (files.some((f) => !f.old) && !cat && !ok.dataset.sure) {
      err.textContent = 'Los documentos se guardarán también en el Archivo. Indica su tipo (Actas, Presupuestos…) o pulsa otra vez para publicar sin tipo.';
      ok.dataset.sure = '1';
      ok.textContent = 'Publicar sin tipo';
      sheet.querySelector('#po-cat').focus();
      return;
    }
    ok.disabled = true;
    err.textContent = '';
    try {
      const metas = [];
      const fresh = files.filter((f) => !f.old);
      for (const [i, f] of fresh.entries()) {
        ok.textContent = `Subiendo ${i + 1} de ${fresh.length}…`;
        metas.push(await uploadFile(f.name, f.type, new Uint8Array(await f.arrayBuffer())));
      }
      ok.textContent = edit ? 'Guardando…' : 'Publicando…';
      if (edit) await call('post-edit', { id: edit.id, title: title.value, text: text.value, keep: files.filter((f) => f.old).map((f) => f.old.fid), files: metas, archCat: cat });
      else await call('post', { title: title.value, text: text.value, pin: sheet.querySelector('#po-pin').checked, files: metas, archCat: cat });
      archDocs = null;
      closeSheet();
      await refresh();
      toast(edit ? 'Anuncio actualizado, sin enviar aviso' : 'Anuncio publicado');
    } catch (e) { err.textContent = errorText(e); ok.disabled = false; ok.textContent = edit ? 'Guardar cambios' : 'Publicar'; }
  });
  drawFiles();
  setTimeout(() => title.focus(), 60);
}

// ----- Mensajes (chat de vecinos y conversaciones con la presidencia) -----

const composerState = { send: null, reply: null }; // reply: { s, who, text } al responder a un mensaje
function setReply(r) {
  composerState.reply = r;
  const bar = $('reply-bar');
  bar.hidden = !r;
  bar.innerHTML = r ? `<span class="reply-q"><b>Respondiendo a ${esc(r.who)}</b><span>${esc(r.text)}</span></span><button class="icon-btn sm" type="button" data-reply-x aria-label="No responder">${icon('close', 16)}</button>` : '';
  bar.querySelector('[data-reply-x]')?.addEventListener('click', () => setReply(null));
  if (r) $('msg-input').focus();
}
$('msg-input').addEventListener('input', () => {
  const t = $('msg-input');
  t.style.height = 'auto';
  t.style.height = `${Math.min(140, t.scrollHeight)}px`;
  $('send-btn').disabled = !t.value.trim();
});
$('msg-input').addEventListener('keydown', (e) => {
  // En el ordenador, Intro envía y Mayúsculas+Intro hace salto de línea
  if (e.key === 'Enter' && !e.shiftKey && !('ontouchstart' in window)) { e.preventDefault(); $('composer').requestSubmit(); }
});
$('composer').addEventListener('submit', async (e) => {
  e.preventDefault();
  const t = $('msg-input');
  const text = t.value.trim();
  if (!text || !composerState.send) return;
  t.value = '';
  t.style.height = 'auto';
  $('send-btn').disabled = true;
  try {
    await composerState.send(text);
  } catch (err) {
    t.value = text;
    $('send-btn').disabled = false;
    toast(errorText(err));
  }
});
function showComposer(on, note = '', placeholder = 'Escribe un mensaje') {
  $('composer').hidden = !on;
  if (!on && composerState.reply) setReply(null);
  $('composer-note').hidden = on || !note;
  $('composer-note').textContent = note;
  $('msg-input').placeholder = placeholder;
}
const nearBottom = (el) => el.scrollHeight - el.scrollTop - el.clientHeight < 120;

// Pinta una lista de mensajes: { key, t, mine, who, role, text, deleted, board }
function messagesHTML(list, intro = '') {
  let html = intro;
  let lastDay = '';
  let prev = null;
  for (const m of list) {
    const day = dayKey(m.t);
    if (day !== lastDay) { html += `<div class="day"><span>${dayLabel(m.t)}</span></div>`; lastDay = day; prev = null; }
    const grouped = prev && prev.who === m.who && prev.mine === m.mine && m.t - prev.t < GROUP_GAP_MS;
    html += `
      <div class="msg ${m.mine ? 'me' : 'other'} ${grouped ? 'grouped' : ''} ${m.board ? 'board' : ''}" data-key="${esc(m.key)}">
        <div class="bubble ${m.deleted ? 'deleted' : ''}">
          ${!grouped && m.who ? `<span class="who">${esc(m.who)}${m.role ? ` <span class="role-chip">${ROLE_NAME[m.role]}</span>` : ''}</span>` : ''}
          ${!m.deleted && m.re ? `<button class="quote" type="button" data-jump="${esc(m.re.key)}"><b>${esc(m.re.who)}</b><span>${m.re.del ? '<i>Mensaje eliminado</i>' : esc(m.re.text)}</span></button>` : ''}
          ${m.deleted ? '' : attachmentsHTML(m.files)}
          <span class="text">${m.deleted ? 'Mensaje eliminado por la presidencia' : linkify(m.text)}</span><span class="meta">${hhmm(m.t)}</span>
        </div>
      </div>`;
    prev = m;
  }
  return html;
}

// Chats de vecinos: no hay ninguno por defecto; los crean los cargos, para todas las viviendas o para algunas
// viviendas (p. ej. la comisión de obras). El presidente y el vicepresidente están en todos y los moderan.
const roomsOf = () => st?.rooms || [];
const roomById = (id) => roomsOf().find((r) => r.id === id);
const roomUnread = (r) => r.last.s > (sess.seen.rooms[r.id] || 0) && !r.last.mine;
const membersLabel = (r) => (r.junta ? 'Solo el presidente y el vicepresidente' : r.members ? `${plural(r.members.length, 'vivienda', 'viviendas')} y la presidencia` : 'Todas las viviendas');
function openChats() {
  openView('rooms'); // siempre la lista de chats primero, también para los vecinos
}
function renderRooms(body) {
  const admin = isAdmin();
  $('view-sub').textContent = st.community.name;
  body.innerHTML = `
    ${admin ? `<div class="add-row"><button class="done-btn" type="button" data-new-room>${icon('plus', 18, 1.8)} Nuevo chat</button></div>
    <p class="note banner">${icon('users', 16)} <span>Crea chats para todas las viviendas o solo para algunas, por ejemplo la comisión de obras. El presidente y el vicepresidente estáis en todos y los moderáis.</span></p>` : ''}
    ${roomsOf().length ? '' : `<div class="empty"><span class="tile-ico">${icon('chat', 28)}</span><h3>Aún no hay chats</h3><p>${admin ? 'Pulsa «Nuevo chat» para crear el primero.' : 'Cuando la presidencia cree un chat en el que estés, aparecerá aquí.'}</p></div>`}
    <div class="rows">${roomsOf().map((r) => `
      <button class="row ${roomUnread(r) ? 'unread' : ''}" type="button" data-room="${r.id}">
        <span class="tile-ico ${r.junta ? 'gold-ico' : ''}">${icon(r.junta ? 'crown' : r.open ? (r.members ? 'users' : 'chat') : 'lock', 20)}</span>
        <span class="row-main">
          <span class="row-top"><b>${esc(r.name)}</b>${r.last.t ? `<small>${shortWhen(r.last.t)}</small>` : ''}</span>
          <span class="row-sub">${r.call ? `📞 Llamada en grupo en curso · ${plural(r.call, 'persona', 'personas')}` : r.open ? membersLabel(r) : 'Cerrado por la presidencia'}</span>
        </span>
        ${roomUnread(r) ? '<span class="badge">•</span>' : ''}
      </button>`).join('')}</div>`;
  body.querySelectorAll('[data-room]').forEach((b) => b.addEventListener('click', () => openView('chat', b.dataset.room)));
  body.querySelector('[data-new-room]')?.addEventListener('click', () => openRoomEditor(null));
}

let chatMsgs = [];
let chatAfter = 0;
let curRoom = null; // { id, name, members, open }
function startChat(id) {
  chatMsgs = [];
  chatAfter = 0;
  setReply(null);
  const r = roomById(id);
  if (!r) { setTimeout(openChats, 0); return; }
  curRoom = { ...r };
  $('view-title').textContent = curRoom.name;
  $('view-sub').textContent = membersLabel(curRoom);
  view.tick = pollChat;
  view.timer = setInterval(() => { if (document.visibilityState === 'visible') pollChat(); }, CHAT_EVERY_MS);
  composerState.send = async (text) => {
    const re = composerState.reply?.s;
    await call('chat-send', { room: curRoom.id, text, re });
    if (composerState.reply?.s === re) setReply(null);
    await pollChat(true);
  };
  composerState.attach = async (files, text) => {
    const re = composerState.reply?.s;
    await call('chat-send', { room: curRoom.id, text, files, re });
    if (composerState.reply?.s === re) setReply(null);
    await pollChat(true);
  };
  renderChat(true);
  pollChat(true);
}
async function pollChat(scroll) {
  if (view?.name !== 'chat') return;
  const room = curRoom.id;
  let r;
  try { r = await call('chat-poll', { room, after: chatAfter }); } catch (e) {
    if (e.code === 'gone' && view?.name === 'chat') { toast('Ya no estás en este chat'); openChats(); }
    return;
  }
  if (view?.name !== 'chat' || curRoom.id !== room) return;
  const fresh = r.msgs.filter((m) => !chatMsgs.some((x) => x.s === m.s));
  const delSet = new Set(r.dels);
  let changed = fresh.length > 0;
  chatMsgs.forEach((m) => { if (delSet.has(m.s) && !m.del) { m.del = 1; changed = true; } });
  chatMsgs.push(...fresh);
  chatMsgs = chatMsgs.slice(-500);
  if (chatMsgs.length) chatAfter = chatMsgs[chatMsgs.length - 1].s;
  const was = { open: curRoom.open, blocked: st.me.blocked };
  curRoom.open = r.open;
  curRoom.name = r.name || curRoom.name;
  st.me.blocked = r.blocked;
  if (changed || was.open !== r.open || was.blocked !== r.blocked || scroll) renderChat(scroll);
  if (chatAfter > (sess.seen.rooms[room] || 0)) { sess.seen.rooms[room] = chatAfter; persist(); }
}
function renderChat(scroll) {
  const body = $('view-body');
  const stick = scroll || nearBottom(body);
  const admin = isAdmin();
  const me = st.me;
  const general = !curRoom.members;
  const live = roomById(curRoom.id)?.call || 0;
  const intro = (curRoom.junta
    ? `<p class="note banner">${icon('crown', 16)} <span>Chat privado del presidente y el vicepresidente. Ningún vecino puede verlo. Cuando cambien los cargos, se borrará y los nuevos lo empezarán vacío.</span></p>`
    : `<p class="note banner">${icon('users', 16)} <span>${general ? 'Chat de todas las viviendas.' : `Chat de ${membersLabel(curRoom).toLowerCase()}: solo lo veis quienes estáis en él.`} ${admin ? 'Toca un mensaje para responder, borrarlo o bloquear a esa vivienda.' : 'Toca un mensaje para responder. La presidencia modera el chat.'}</span></p>`)
    + (live && gcall?.room !== curRoom.id ? `<div class="gc-banner">${icon('phone', 18)}<span>Llamada en grupo en curso · ${plural(live, 'persona', 'personas')}</span><button class="done-btn sm-done" type="button" data-gc-join>Unirse</button></div>` : '');
  body.innerHTML = chatMsgs.length || !curRoom.open
    ? messagesHTML(chatMsgs.map((m) => ({
      key: m.s, t: m.t, mine: m.mid === me.mid, who: m.mid === me.mid ? '' : m.label, role: m.role, text: m.text, files: m.files, deleted: !!m.del, board: !!m.role,
      re: m.re && { key: m.re.s, who: m.re.mid === me.mid ? 'Tú' : m.re.label, text: m.re.text, del: m.re.del || chatMsgs.some((x) => x.s === m.re.s && x.del) },
    })), intro) + (!curRoom.open ? `<p class="sys">${icon('lock', 13)} La presidencia ha cerrado el chat</p>` : '')
    : `${intro}<div class="empty"><span class="tile-ico">${icon('chat', 28)}</span><h3>Aún no hay mensajes</h3><p>${general ? 'Saluda a tus vecinos.' : 'Escribe el primer mensaje.'}</p></div>`;
  if (stick) body.scrollTop = body.scrollHeight;
  loadAttImages(body);
  body.querySelector('[data-gc-join]')?.addEventListener('click', () => chooseGroupCall(curRoom.id));
  const canGroup = canCall() && (!me.blocked || admin);
  $('view-actions').innerHTML = (canGroup ? `<button class="icon-btn sm" type="button" id="chat-call" aria-label="Llamada de voz en grupo" title="Llamada de voz en grupo">${icon('phone', 18)}</button><button class="icon-btn sm" type="button" id="chat-vcall" aria-label="Videollamada en grupo" title="Videollamada en grupo">${icon('video', 19)}</button>` : '') + (admin && !curRoom.junta
    ? `<button class="icon-btn sm" type="button" id="chat-edit" aria-label="Editar el chat" title="Editar el chat">${icon('gear', 18)}</button>
       <button class="icon-btn sm" type="button" id="chat-lock" aria-label="${curRoom.open ? 'Cerrar el chat' : 'Abrir el chat'}" title="${curRoom.open ? 'Cerrar el chat' : 'Abrir el chat'}">${icon(curRoom.open ? 'unlock' : 'lock', 18)}</button>`
    : '');
  $('chat-call')?.addEventListener('click', () => chooseGroupCall(curRoom.id, 'voice'));
  $('chat-vcall')?.addEventListener('click', () => chooseGroupCall(curRoom.id, 'video'));
  $('chat-lock')?.addEventListener('click', toggleChatOpen);
  $('chat-edit')?.addEventListener('click', () => openRoomEditor(roomById(curRoom.id) || curRoom));
  const to = `Escribe en «${curRoom.name}»`;
  if (me.blocked) showComposer(false, 'La presidencia te ha bloqueado en los chats. Puedes leerlos, pero no escribir.');
  else if (!curRoom.open && !admin) showComposer(false, 'El chat está cerrado por la presidencia.');
  else showComposer(true, '', curRoom.open ? to : 'Chat cerrado: solo escribe la presidencia');
}
function toggleChatOpen() {
  const open = !curRoom.open;
  confirmSheet({
    title: open ? '¿Abrir el chat?' : '¿Cerrar el chat?',
    text: open ? 'Sus miembros podrán volver a escribir.' : 'Se podrán leer los mensajes, pero no escribir. El presidente y el vicepresidente sí podréis.',
    ok: open ? 'Abrir' : 'Cerrar el chat',
    run: async () => {
      await call('chat-open', { room: curRoom.id, open });
      curRoom.open = open;
      const r = roomById(curRoom.id);
      if (r) r.open = open;
      renderChat();
      toast(open ? 'Chat abierto' : 'Chat cerrado');
    },
  });
}
// Crear o editar un chat con algunas viviendas
function openRoomEditor(room) {
  const units = (st.units || []).filter((u) => !u.role);
  const chosen = new Set(room?.members || []);
  let all = room ? !room.members : true;
  const sheet = openSheet(room ? 'Editar el chat' : 'Nuevo chat');
  const draw = () => {
    const name = sheet.querySelector('#rm-name')?.value ?? room?.name ?? '';
    sheet.innerHTML = `
      <div class="sheet-head"><h2 class="sheet-title">${room ? 'Editar el chat' : 'Nuevo chat'}</h2>
        <button class="icon-btn sm" type="button" data-close aria-label="Cerrar">${icon('close', 18)}</button></div>
      <input class="title-input" id="rm-name" maxlength="40" placeholder="Nombre, p. ej. Vecinos o Comisión de obras" value="${esc(name)}" autocomplete="off" />
      <p class="opt-label">¿Quién está en el chat?</p>
      <div class="seg" role="group">
        <button type="button" data-who="all" class="${all ? 'on' : ''}">Todas las viviendas</button>
        <button type="button" data-who="some" class="${all ? '' : 'on'}">Solo algunas</button>
      </div>
      <p class="small muted">${all ? 'Incluye también las viviendas que se den de alta más adelante.' : `Elegidas: ${chosen.size}.`} El presidente y el vicepresidente están siempre.</p>
      ${all ? '' : `<div class="row-btns"><button class="ghost-btn sm-btn" type="button" data-all>Marcar todas</button><button class="ghost-btn sm-btn" type="button" data-none>Ninguna</button></div>
      <div class="pick-list">${units.map((u) => `<label class="check-row pick"><input type="checkbox" data-mid="${u.mid}" ${chosen.has(u.mid) ? 'checked' : ''} /> <span>${esc(u.label)}</span></label>`).join('') || '<p class="small muted">Aún no hay viviendas dadas de alta.</p>'}</div>`}
      <p class="form-error" id="rm-err" role="alert"></p>
      <div class="editor-actions">${room ? `<button class="ghost-btn danger" type="button" data-del>${icon('trash', 16)} Eliminar</button>` : '<span></span>'}<button class="done-btn" type="button" data-save>${room ? 'Guardar' : 'Crear chat'}</button></div>`;
    sheet.querySelector('[data-close]').addEventListener('click', closeSheet);
    sheet.querySelectorAll('[data-who]').forEach((b) => b.addEventListener('click', () => { all = b.dataset.who === 'all'; draw(); }));
    sheet.querySelectorAll('[data-mid]').forEach((c) => c.addEventListener('change', () => { if (c.checked) chosen.add(c.dataset.mid); else chosen.delete(c.dataset.mid); }));
    sheet.querySelector('[data-all]')?.addEventListener('click', () => { units.forEach((u) => chosen.add(u.mid)); draw(); });
    sheet.querySelector('[data-none]')?.addEventListener('click', () => { chosen.clear(); draw(); });
    sheet.querySelector('[data-save]').addEventListener('click', async () => {
      const n = sheet.querySelector('#rm-name').value.trim();
      const err = sheet.querySelector('#rm-err');
      if (!n) { err.textContent = 'Ponle un nombre al chat.'; return; }
      if (!all && !chosen.size) { err.textContent = 'Elige al menos una vivienda.'; return; }
      try {
        const r = await call(room ? 'room-edit' : 'room-create', { room: room?.id, name: n, all, members: [...chosen] });
        closeSheet();
        await refresh();
        toast(room ? 'Chat guardado' : 'Chat creado');
        openView('chat', r.id);
      } catch (e) { err.textContent = errorText(e); }
    });
    sheet.querySelector('[data-del]')?.addEventListener('click', () => confirmSheet({
      title: `¿Eliminar «${room.name}»?`, text: 'Se borrarán el chat y todos sus mensajes para todos sus miembros.', ok: 'Eliminar', danger: true,
      run: async () => { await call('room-del', { room: room.id }); await refresh(); openView('rooms'); toast('Chat eliminado'); },
    }));
  };
  draw();
}
// Tocar un mensaje del chat: responder (todos), copiar y, para los cargos, moderar.
// Tocar la cita de una respuesta lleva al mensaje original.
$('view-body').addEventListener('click', (e) => {
  if (!['chat', 'contact', 'thread'].includes(view?.name)) return;
  const q = e.target.closest('[data-jump]');
  if (q) {
    const el = $('view-body').querySelector(`.msg[data-key="${CSS.escape(q.dataset.jump)}"]`);
    if (el) { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); } else toast('El mensaje original ya no está en el chat');
    return;
  }
  if (e.target.closest('a, [data-att]') || String(getSelection?.() || '').trim()) return;
  const el = e.target.closest('.msg');
  if (!el) return;
  if (view.name !== 'chat') {
    const d = dmMsgs.find((x) => x.id === el.dataset.key);
    if (d) openDmMsgActions(d);
    return;
  }
  const m = chatMsgs.find((x) => String(x.s) === el.dataset.key);
  if (!m) return;
  openChatMsgActions(m);
});
// Conversación con la presidencia: responder o copiar
function openDmMsgActions(m) {
  const who = dmWho(m.by, m.byRole, m.byLabel);
  const sheet = openSheet('Mensaje');
  sheet.innerHTML = `
    <div class="sheet-head"><h2 class="sheet-title">${who === 'Tú' ? 'Tu mensaje' : esc(who === 'Presidencia' ? 'Presidencia' : `Vivienda ${who}`)}</h2>
      <button class="icon-btn sm" type="button" data-close aria-label="Cerrar">${icon('close', 18)}</button></div>
    <p class="small muted" style="white-space:pre-wrap">«${esc(msgExcerpt(m).slice(0, 200))}${msgExcerpt(m).length > 200 ? '…' : ''}»</p>
    <div class="stack">
      <button class="ghost-btn" type="button" data-reply>${icon('reply', 18)} Responder</button>
      ${m.text ? `<button class="ghost-btn" type="button" data-copy>${icon('copy', 18)} Copiar el texto</button>` : ''}
    </div>`;
  sheet.querySelector('[data-close]').addEventListener('click', closeSheet);
  sheet.querySelector('[data-reply]').addEventListener('click', () => {
    closeSheet();
    setReply({ s: m.id, who: who === 'Tú' ? 'ti' : who === 'Presidencia' ? 'la presidencia' : who, text: msgExcerpt(m).slice(0, 160) });
  });
  sheet.querySelector('[data-copy]')?.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(m.text); toast('Texto copiado'); } catch (_) { toast('No se ha podido copiar'); }
    closeSheet();
  });
}
const msgExcerpt = (m) => m.text || (m.files?.length ? (m.files.every((f) => /^image\//.test(f.type)) ? '📷 Foto' : `📎 ${m.files[0].name}`) : '');
function openChatMsgActions(m) {
  const admin = isAdmin();
  const mine = m.mid === st.me.mid;
  const canWrite = !$('composer').hidden;
  if (m.del && !admin) return;
  const sheet = openSheet('Mensaje');
  const unit = (st.units || []).find((u) => u.mid === m.mid);
  const canBlock = admin && unit && !unit.role;
  sheet.innerHTML = `
    <div class="sheet-head"><h2 class="sheet-title">${mine ? 'Tu mensaje' : `Vivienda ${esc(m.label)}`}</h2>
      <button class="icon-btn sm" type="button" data-close aria-label="Cerrar">${icon('close', 18)}</button></div>
    ${m.del ? '<p class="small muted">Este mensaje ya está eliminado.</p>' : `<p class="small muted" style="white-space:pre-wrap">«${esc(msgExcerpt(m).slice(0, 200))}${msgExcerpt(m).length > 200 ? '…' : ''}»</p>`}
    <div class="stack">
      ${!m.del && canWrite ? `<button class="ghost-btn" type="button" data-reply>${icon('reply', 18)} Responder</button>` : ''}
      ${!m.del && m.text ? `<button class="ghost-btn" type="button" data-copy>${icon('copy', 18)} Copiar el texto</button>` : ''}
      ${admin && !m.del ? `<button class="ghost-btn danger" type="button" data-del>${icon('trash', 18)} Borrar el mensaje</button>` : ''}
      ${canBlock ? `<button class="ghost-btn ${unit.blocked ? '' : 'danger'}" type="button" data-block>${icon('ban', 18)} ${unit.blocked ? 'Desbloquear' : 'Bloquear'} a la vivienda ${esc(m.label)} en los chats</button>` : ''}
    </div>`;
  sheet.querySelector('[data-close]').addEventListener('click', closeSheet);
  sheet.querySelector('[data-reply]')?.addEventListener('click', () => {
    closeSheet();
    setReply({ s: m.s, who: mine ? 'ti' : m.label, text: msgExcerpt(m).slice(0, 160) });
  });
  sheet.querySelector('[data-copy]')?.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(m.text); toast('Texto copiado'); } catch (_) { toast('No se ha podido copiar'); }
    closeSheet();
  });
  sheet.querySelector('[data-del]')?.addEventListener('click', async () => {
    try { await call('chat-del', { room: curRoom.id, s: m.s }); m.del = 1; closeSheet(); renderChat(); toast('Mensaje borrado'); } catch (e) { toast(errorText(e)); }
  });
  sheet.querySelector('[data-block]')?.addEventListener('click', async () => {
    try {
      await call('block', { mid: m.mid, blocked: !unit.blocked });
      unit.blocked = !unit.blocked;
      closeSheet();
      toast(unit.blocked ? `Vivienda ${m.label} bloqueada en los chats` : `Vivienda ${m.label} desbloqueada`);
      refresh();
    } catch (e) { toast(errorText(e)); }
  });
}

// ----- Llamadas con la presidencia (como en ChatCTRL) -----
// La voz y el vídeo van directos entre los móviles (WebRTC, siempre cifrado). Para conectarlos se pasan
// por el servidor unas señales: ring → accept → offer → answer (una sola señal por lado: se esperan las
// rutas de red antes de mandarla). Un vecino llama a la presidencia (suena al presidente y al
// vicepresidente) y la presidencia llama a una vivienda (suena en todos sus móviles); habla quien conteste.
const CALL_POLL_MS = 800;
const CALL_CONNECT_MS = 20e3;
const ICE_WAIT_MS = 4000;
const CALL_RING_MS = 45e3;
const DEV_KEY = 'micomunidad:dev';
const myDev = load(DEV_KEY, '') || (() => {
  const d = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');
  save(DEV_KEY, d);
  return d;
})();
let callNow = null; // { thread, cid, dir, state, peer, name, video, pc, dc, stream, seen, … }
const deadCalls = new Set();
const canCall = () => !!(window.RTCPeerConnection && navigator.mediaDevices?.getUserMedia);
const CAMERA = { width: { ideal: 960 }, height: { ideal: 540 }, frameRate: { ideal: 24 } };
const getMedia = (video) => navigator.mediaDevices.getUserMedia({
  audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
  video: video ? { ...CAMERA, facingMode: 'user' } : false,
});
const fmtDur = (sec) => { const s = Math.max(0, Math.round(sec)); return `${Math.floor(s / 60)}:${pad(s % 60)}`; };
const callSig = (c, fields) => call('call-send', { mid: isAdmin() ? c.thread : undefined, device: myDev, sig: { cid: c.cid, ...fields } });

function onSignal(c, m) {
  if (m.dev === myDev || callNow !== c || m.cid !== c.cid) return;
  if (m.k === 'end') finishCall(c.state === 'live' ? 'Llamada finalizada' : 'La llamada ha terminado');
  else if (m.k === 'accept') {
    if (c.dir === 'out' && c.state === 'calling') { c.peer = m.dev; connecting(c); makeOffer(c).catch(() => finishCall('No se ha podido conectar')); }
    else if (c.dir === 'in' && c.state === 'incoming') { c.quiet = true; finishCall(''); } // ha contestado otro móvil de este lado
  } else if ((m.k === 'reject' || m.k === 'busy') && c.dir === 'out' && c.state === 'calling') {
    sayEnd(c);
    finishCall(m.k === 'busy' ? 'Está en otra llamada' : 'No puede contestar ahora');
  } else if (m.k === 'offer') {
    if (m.to !== myDev) { c.quiet = true; finishCall(''); return; }
    makeAnswer(c, m.sdp).catch(() => finishCall('No se ha podido conectar'));
  } else if (m.k === 'answer' && m.to === myDev && c.pc) {
    c.pc.setRemoteDescription({ type: 'answer', sdp: m.sdp }).catch(() => finishCall('No se ha podido conectar'));
  }
}
async function pollCall(c) {
  if (callNow !== c || c.state === 'live') return;
  try {
    const { signals } = await call('call-poll', { mid: isAdmin() ? c.thread : undefined, after: c.seen || 0 });
    for (const m of signals || []) { c.seen = Math.max(c.seen || 0, m.s); onSignal(c, m); }
  } catch (_) { /* se reintenta */ }
  if (callNow === c && c.state !== 'live') setTimeout(() => pollCall(c), CALL_POLL_MS);
}
function connecting(c) {
  clearTimeout(c.timer);
  stopTone();
  c.state = 'connecting';
  c.timer = setTimeout(() => { if (callNow === c && c.state === 'connecting') { sayEnd(c); finishCall('No se ha podido conectar'); } }, CALL_CONNECT_MS);
  paintCall();
}
// Llamar: un vecino a la presidencia o la presidencia a la vivienda de la conversación abierta
async function startCall(video = false) {
  if (callNow || !st) return;
  if (!canCall()) { toast('Este navegador no permite llamadas'); return; }
  const admin = isAdmin();
  const thread = admin ? view?.arg : st.me.mid;
  if (!thread) return;
  const u = (st.units || []).find((x) => x.mid === thread);
  track(video ? '/videollamada' : '/llamada');
  const c = (callNow = { thread, cid: randomHex(8), dir: 'out', state: 'calling', name: admin ? `Vivienda ${u ? u.label : ''}` : 'Presidencia', label: admin && u ? u.label : '', video, facing: 'user' });
  unlockTone(); // dentro del toque, o el iPhone deja el sonido en silencio
  paintCall();
  try { c.stream = await getMedia(video); } catch (_) {
    finishCall(video ? 'Hace falta permiso para usar la cámara y el micrófono' : 'Hace falta permiso para usar el micrófono');
    return;
  }
  if (callNow !== c) return dropMic(c);
  paintCall();
  try {
    const { s } = await callSig(c, { k: 'ring', video });
    c.seen = s;
  } catch (_) { finishCall('Sin conexión'); return; }
  if (callNow !== c) return;
  playTone('back');
  c.timer = setTimeout(() => { if (callNow === c) { sayEnd(c); finishCall('No contesta'); } }, CALL_RING_MS);
  pollCall(c);
}
// Llamadas que suenan para este móvil (las trae el estado; los avisos push lo actualizan al momento)
function checkRings() {
  if (callNow || !st?.rings?.length) return;
  const r = st.rings.find((x) => !deadCalls.has(x.cid) && x.dev !== myDev);
  if (!r) return;
  const admin = isAdmin();
  const c = (callNow = { thread: r.thread, cid: r.cid, dir: 'in', state: 'incoming', peer: r.dev, name: admin ? `Vivienda ${r.label}` : 'Presidencia', label: admin ? r.label : '', video: !!r.video, facing: 'user', seen: 0 });
  playTone('ring');
  c.timer = setTimeout(() => { if (callNow === c) finishCall(''); }, CALL_RING_MS);
  paintCall();
  pollCall(c);
}
async function acceptCall() {
  const c = callNow;
  if (!c || c.state !== 'incoming') return;
  unlockTone();
  connecting(c);
  try {
    // Sin cámara o sin permiso para usarla se contesta solo con voz, viendo al otro
    c.stream = await getMedia(c.video).catch(() => (c.video ? getMedia(false) : Promise.reject(new Error('mic'))));
    if (callNow !== c) return dropMic(c);
    paintCall();
    await callSig(c, { k: 'accept' });
  } catch (err) {
    callSig(c, { k: 'reject', to: c.peer }).catch(() => {});
    finishCall(err.status ? 'Sin conexión' : 'Hace falta permiso para usar el micrófono');
  }
}
async function makePeer(c) {
  const { iceServers } = await call('ice').catch(() => ({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] }));
  const pc = (c.pc = new RTCPeerConnection({ iceServers }));
  c.stream.getTracks().forEach((t) => pc.addTrack(t, c.stream));
  pc.ontrack = (e) => {
    const el = $(c.video ? 'call-remote' : 'call-audio');
    el.srcObject = e.streams[0];
    el.play().catch(() => {});
  };
  pc.onconnectionstatechange = () => {
    if (callNow !== c) return;
    if (pc.connectionState === 'connected' && c.state !== 'live') goLive(c);
    if (pc.connectionState === 'failed') { sayEnd(c); finishCall(c.state === 'live' ? 'Se ha cortado la llamada' : 'No se ha podido conectar'); }
  };
  return pc;
}
function watchChannel(c, dc) {
  c.dc = dc;
  dc.onmessage = (e) => { if (callNow === c && e.data === 'end') finishCall('Llamada finalizada'); };
}
const iceReady = (pc) => new Promise((resolve) => {
  if (pc.iceGatheringState === 'complete') return resolve();
  setTimeout(resolve, ICE_WAIT_MS);
  pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') resolve(); });
});
async function makeOffer(c) {
  const pc = await makePeer(c);
  watchChannel(c, pc.createDataChannel('ctrl'));
  await pc.setLocalDescription(await pc.createOffer());
  await iceReady(pc);
  if (callNow === c) await callSig(c, { k: 'offer', to: c.peer, sdp: pc.localDescription.sdp });
}
async function makeAnswer(c, sdp) {
  const pc = await makePeer(c);
  pc.ondatachannel = (e) => watchChannel(c, e.channel);
  await pc.setRemoteDescription({ type: 'offer', sdp });
  await pc.setLocalDescription(await pc.createAnswer());
  await iceReady(pc);
  if (callNow === c) await callSig(c, { k: 'answer', to: c.peer, sdp: pc.localDescription.sdp });
}
function goLive(c) {
  clearTimeout(c.timer);
  stopTone();
  c.state = 'live';
  c.startedAt = Date.now();
  c.tick = setInterval(paintCall, 1000);
  navigator.wakeLock?.request('screen').then((l) => { c.wake = l; }).catch(() => {});
  paintCall();
}
function sayEnd(c) {
  try { if (c.dc?.readyState === 'open') c.dc.send('end'); } catch (_) { /* ya cerrado */ }
  callSig(c, { k: 'end', to: c.peer }).catch(() => {});
}
function hangUp() {
  const c = callNow;
  if (!c) return;
  deadCalls.add(c.cid);
  if (c.state === 'incoming') { callSig(c, { k: 'reject', to: c.peer }).catch(() => {}); finishCall(''); return; }
  sayEnd(c);
  finishCall('Llamada finalizada');
}
const dropMic = (c) => c.stream?.getTracks().forEach((t) => t.stop());
function finishCall(note) {
  const c = callNow;
  if (!c) return;
  callNow = null;
  deadCalls.add(c.cid);
  clearTimeout(c.timer);
  clearInterval(c.tick);
  stopTone();
  dropMic(c);
  c.wake?.release().catch(() => {});
  try { c.pc?.close(); } catch (_) { /* ya cerrada */ }
  ['call-audio', 'call-remote', 'call-self'].forEach((id) => { $(id).srcObject = null; });
  $('call').hidden = true;
  if (note) toast(note);
  // Quien llama deja constancia en la conversación: duración, o llamada perdida si nadie contestó
  if (c.dir === 'out' && !c.quiet && c.stream && (c.startedAt || c.state === 'calling')) {
    const what = c.video ? 'Videollamada' : 'Llamada';
    const text = c.startedAt ? `📞 ${what} (${fmtDur((Date.now() - c.startedAt) / 1000)})` : `📞 ${what} perdida`;
    call('dm-send', { mid: isAdmin() ? c.thread : undefined, text, quiet: !!c.startedAt }).then(() => { if (view?.name === 'contact' || view?.name === 'thread') pollDM(true); }).catch(() => {});
  }
}
function toggleCallMute() {
  if (!callNow?.stream) return;
  callNow.mutedMic = !callNow.mutedMic;
  callNow.stream.getAudioTracks().forEach((t) => { t.enabled = !callNow.mutedMic; });
  paintCall();
}
function toggleCamera() {
  if (!callNow?.stream) return;
  callNow.camOff = !callNow.camOff;
  callNow.stream.getVideoTracks().forEach((t) => { t.enabled = !callNow.camOff; });
  paintCall();
}
async function flipCamera() {
  const c = callNow;
  const old = c?.stream?.getVideoTracks()[0];
  if (!old) return;
  const facing = c.facing === 'user' ? 'environment' : 'user';
  old.stop(); // el iPhone no deja usar dos cámaras a la vez
  try {
    const fresh = await navigator.mediaDevices.getUserMedia({ video: { ...CAMERA, facingMode: facing } });
    const track = fresh.getVideoTracks()[0];
    if (callNow !== c) return track.stop();
    await c.pc?.getSenders().find((x) => x.track?.kind === 'video')?.replaceTrack(track);
    c.stream.removeTrack(old);
    c.stream.addTrack(track);
    track.enabled = !c.camOff;
    c.facing = facing;
    $('call-self').srcObject = c.stream;
    paintCall();
  } catch (_) { toast('No se ha podido cambiar de cámara'); }
}
function paintCall() {
  const c = callNow;
  if (!c) return;
  const hasCam = !!c.stream?.getVideoTracks().length;
  $('call').hidden = false;
  $('call').classList.toggle('video', !!c.video);
  $('call').classList.toggle('live', c.state === 'live');
  $('call-remote').hidden = !c.video || c.state !== 'live';
  $('call-self').hidden = !hasCam || !!c.camOff;
  $('call-self').classList.toggle('mirror', c.facing === 'user');
  if (hasCam && !$('call-self').srcObject) $('call-self').srcObject = c.stream;
  $('call-avatar').innerHTML = c.label ? esc(c.label) : (comIcon?.data ? `<img src="${comIcon.data}" alt="" />` : icon('crown', 40, 1.3));
  $('call-name').textContent = c.name;
  $('call-status').textContent = c.state === 'live' ? fmtDur((Date.now() - c.startedAt) / 1000)
    : c.state === 'incoming' ? (c.video ? 'Videollamada' : 'Llamada de voz') : c.state === 'calling' ? 'Llamando…' : 'Conectando…';
  const end = `<button class="call-end" type="button" data-call="end" aria-label="Colgar">${icon('hangup', 28, 1.5)}</button>`;
  $('call-btns').innerHTML = c.state === 'incoming'
    ? `${end}<button class="call-ok" type="button" data-call="ok" aria-label="Contestar">${icon('phone', 28, 1.6)}</button>`
    : `<button class="call-opt ${c.mutedMic ? 'on' : ''}" type="button" data-call="mute" aria-label="${c.mutedMic ? 'Activar el micrófono' : 'Silenciar el micrófono'}">${icon(c.mutedMic ? 'micOff' : 'mic', 26, 1.5)}</button>${hasCam ? `<button class="call-opt ${c.camOff ? 'on' : ''}" type="button" data-call="cam" aria-label="${c.camOff ? 'Activar la cámara' : 'Apagar la cámara'}">${icon(c.camOff ? 'videoOff' : 'video', 26, 1.5)}</button><button class="call-opt" type="button" data-call="flip" aria-label="Cambiar de cámara">${icon('flip', 26, 1.5)}</button>` : ''}${end}`;
}
// Tonos: de llamada para quien llama y timbre para quien recibe
let toneCtx = null;
let toneTimer = null;
function unlockTone() {
  try { toneCtx = toneCtx || new (window.AudioContext || window.webkitAudioContext)(); toneCtx.resume().catch(() => {}); } catch (_) { /* sin sonido */ }
}
function beep(freq, at, len, vol) {
  const osc = toneCtx.createOscillator();
  const gain = toneCtx.createGain();
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(vol, toneCtx.currentTime + at);
  gain.gain.setValueAtTime(0, toneCtx.currentTime + at + len);
  osc.connect(gain).connect(toneCtx.destination);
  osc.start(toneCtx.currentTime + at);
  osc.stop(toneCtx.currentTime + at + len + 0.02);
}
function playTone(kind) {
  stopTone();
  unlockTone();
  if (!toneCtx) return;
  const once = kind === 'ring'
    ? () => { [0, 0.3, 0.6].forEach((at, i) => beep(i % 2 ? 660 : 880, at, 0.26, 0.16)); navigator.vibrate?.(600); }
    : () => beep(425, 0, 1.5, 0.05);
  try { once(); } catch (_) { return; }
  toneTimer = setInterval(() => { try { once(); } catch (_) { /* sin sonido */ } }, kind === 'ring' ? 2200 : 4500);
}
function stopTone() { clearInterval(toneTimer); toneTimer = null; }
$('call-btns').addEventListener('click', (e) => {
  const act = e.target.closest('[data-call]')?.dataset.call;
  if (act === 'end') hangUp();
  if (act === 'ok') acceptCall();
  if (act === 'mute') toggleCallMute();
  if (act === 'cam') toggleCamera();
  if (act === 'flip') flipCamera();
});
$('call').addEventListener('click', () => {
  unlockTone();
  ['call-audio', 'call-remote'].forEach((id) => { if ($(id).srcObject) $(id).play().catch(() => {}); });
});

// ----- Adjuntos en chats y conversaciones -----
// Fotos (se comprimen antes de subirlas) y archivos de hasta 10 MB. Se ven dentro de la app al tocarlos.
const attIndex = new Map(); // fid -> datos del archivo (para el visor)
const attUrls = new Map();  // fid -> URL de la foto ya descargada
function attachmentsHTML(files) {
  if (!files?.length) return '';
  files.forEach((f) => attIndex.set(f.fid, f));
  const imgs = files.filter(isImageFile);
  const docs = files.filter((f) => !isImageFile(f));
  return `<span class="atts">${imgs.map((f) => `<button class="att-img" type="button" data-att="${f.fid}" aria-label="Ver la foto"><img data-fid="${f.fid}" alt="" ${attUrls.has(f.fid) ? `src="${attUrls.get(f.fid)}"` : ''} /></button>`).join('')}${docs.map((f) => `<button class="file-chip" type="button" data-att="${f.fid}">${icon(/pdf/.test(f.type) ? 'pdf' : 'clip', 18)}<span><b>${esc(f.name)}</b><small>${fmtSize(f.size)}</small></span></button>`).join('')}</span>`;
}
// Descarga las fotos que se ven en pantalla (una vez; luego quedan en memoria)
function loadAttImages(root) {
  root.querySelectorAll('img[data-fid]:not([src])').forEach(async (img) => {
    const f = attIndex.get(img.dataset.fid);
    if (!f || img.dataset.loading) return;
    img.dataset.loading = '1';
    try {
      if (!attUrls.has(f.fid)) attUrls.set(f.fid, URL.createObjectURL(new Blob([await fetchFile(f)], { type: f.type || 'image/jpeg' })));
      img.src = attUrls.get(f.fid);
    } catch (_) { const b = img.closest('.att-img'); if (b) { b.classList.add('broken'); b.innerHTML = '<span class="att-gone">Esta foto ya no está disponible (los adjuntos se guardan un mes)</span>'; } }
  });
}
$('view-body').addEventListener('click', (e) => {
  const b = e.target.closest('[data-att]');
  if (!b) return;
  e.stopPropagation();
  const f = attIndex.get(b.dataset.att);
  if (f) openFileViewer(f);
}, true);
// Fotos: como mucho 1600 px y JPEG; así ocupan poco y se ven bien en el móvil
function compressImage(file) {
  return new Promise((resolve) => {
    if (!/^image\/(jpeg|png|webp|heic|heif)$/i.test(file.type) && !/\.(jpe?g|png|webp|heic)$/i.test(file.name)) { resolve(null); return; }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * k);
      c.height = Math.round(img.naturalHeight * k);
      const g = c.getContext('2d');
      g.fillStyle = '#fff';
      g.fillRect(0, 0, c.width, c.height);
      g.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      c.toBlob(async (blob) => {
        if (!blob) { resolve(null); return; }
        resolve({ name: `${file.name.replace(/\.[^.]+$/, '') || 'foto'}.jpg`, type: 'image/jpeg', bytes: new Uint8Array(await blob.arrayBuffer()) });
      }, 'image/jpeg', 0.82);
    };
    img.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
    img.src = url;
  });
}
$('attach-btn').addEventListener('click', () => $('attach-input').click());
$('attach-input').addEventListener('change', () => {
  const list = [...$('attach-input').files];
  $('attach-input').value = '';
  if (list.length) openAttachSheet(list);
});
function openAttachSheet(list) {
  const files = list.slice(0, 5);
  const big = files.filter((f) => f.size > MAX_FILE_BYTES && !/^image\//.test(f.type));
  const sheet = openSheet('Enviar archivos');
  const previews = files.map((f) => (/^image\//.test(f.type) ? URL.createObjectURL(f) : ''));
  sheet.innerHTML = `
    <div class="sheet-head"><h2 class="sheet-title">${files.length === 1 ? 'Enviar' : `Enviar ${files.length}`}</h2>
      <button class="icon-btn sm" type="button" data-close aria-label="Cerrar">${icon('close', 18)}</button></div>
    <div class="att-preview">${files.map((f, i) => (previews[i] ? `<img src="${previews[i]}" alt="" />` : `<div class="file-chip">${icon(/pdf/i.test(f.type) ? 'pdf' : 'clip', 18)}<span><b>${esc(f.name)}</b><small>${fmtSize(f.size)}</small></span></div>`)).join('')}</div>
    ${list.length > 5 ? '<p class="small muted">Se envían los 5 primeros.</p>' : ''}
    ${big.length ? `<p class="form-error">${esc(big.map((f) => f.name).join(', '))}: más de 10 MB, no se puede enviar.</p>` : ''}
    <input class="title-input" id="att-text" maxlength="2000" placeholder="Añade un mensaje (opcional)" autocomplete="off" />
    <p class="form-error" id="att-err" role="alert"></p>
    <div class="editor-actions"><span></span><button class="done-btn" type="button" id="att-ok" ${big.length === files.length ? 'disabled' : ''}>${icon('send', 18, 1.7)} Enviar</button></div>`;
  const cleanup = () => previews.forEach((u) => u && URL.revokeObjectURL(u));
  sheet.querySelector('[data-close]').addEventListener('click', () => { cleanup(); closeSheet(); });
  sheet.querySelector('#att-ok').addEventListener('click', async () => {
    const ok = sheet.querySelector('#att-ok');
    ok.disabled = true;
    try {
      const metas = [];
      const sendable = files.filter((f) => !big.includes(f));
      for (const [i, f] of sendable.entries()) {
        ok.textContent = `Subiendo ${i + 1} de ${sendable.length}…`;
        const small = /^image\//.test(f.type) ? await compressImage(f) : null;
        const bytes = small ? small.bytes : new Uint8Array(await f.arrayBuffer());
        if (bytes.length > MAX_FILE_BYTES) continue;
        metas.push(await uploadFile(small ? small.name : f.name, small ? small.type : f.type, bytes));
      }
      if (!metas.length) throw Object.assign(new Error('x'), { code: 'file-missing' });
      ok.textContent = 'Enviando…';
      await composerState.attach(metas, sheet.querySelector('#att-text').value.trim());
      cleanup();
      closeSheet();
    } catch (e) {
      sheet.querySelector('#att-err').textContent = errorText(e);
      ok.disabled = false;
      ok.innerHTML = `${icon('send', 18, 1.7)} Enviar`;
    }
  });
}

// ----- Llamadas de grupo en los chats (como en MeetCTRL) -----
// Cada participante se conecta directamente con cada uno de los demás (hasta 6). Cada conexión lleva
// voz y cámara, y un canal de datos para avisar si el micrófono o la cámara están encendidos.
const GC_BUSY_MS = 1000;
const GC_IDLE_MS = 2500;
const GC_RETRIES = 2;
let gcall = null;  // { room, name, pid, ice, peers: Map, listed: Set, info: Map, started, timer }
const gLocal = { mic: true, cam: false, facing: 'user', micTrack: null, camTrack: null };
const isTouchDev = matchMedia('(pointer: coarse)').matches;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// mode: 'voice' | 'video' (botones de la cabecera) o nada (banner «Unirse»: se elige)
function chooseGroupCall(roomId, mode) {
  const r = roomById(roomId);
  if (!r) return;
  if (!canCall()) { toast('Este navegador no permite llamadas'); return; }
  const live = r.call > 0;
  if (live && mode) { joinGroupCall(roomId, mode === 'video'); return; } // ya hay llamada: se entra directamente
  const what = mode === 'video' ? 'Videollamada en grupo' : mode === 'voice' ? 'Llamada de voz en grupo' : 'Unirte a la llamada';
  const s = openCenter(`
    <span class="big-ico-sm">${icon(mode === 'video' ? 'video' : mode === 'voice' ? 'phone' : 'users', 30, 1.4)}</span>
    <h2 class="sheet-title">${what}</h2>
    <p class="small">${live ? `Hay ${plural(r.call, 'persona', 'personas')} en la llamada de «${esc(r.name)}».` : `Se avisará a los miembros de «${esc(r.name)}» para que se unan. Caben hasta 6 personas.`}</p>
    <div class="center-actions">${mode
    ? `<button class="ghost-btn" type="button" data-no>Cancelar</button><button class="done-btn" type="button" data-${mode}>${icon(mode === 'video' ? 'video' : 'phone', 18)} Llamar</button>`
    : `<button class="ghost-btn" type="button" data-voice>${icon('phone', 18)} Solo voz</button><button class="done-btn" type="button" data-video>${icon('video', 18)} Con vídeo</button>`}</div>`);
  s.querySelector('[data-no]')?.addEventListener('click', closeSheet);
  s.querySelector('[data-voice]')?.addEventListener('click', () => { closeSheet(); joinGroupCall(roomId, false); });
  s.querySelector('[data-video]')?.addEventListener('click', () => { closeSheet(); joinGroupCall(roomId, true); });
}
async function gGrab(video) {
  const md = navigator.mediaDevices;
  const want = async (c) => { try { return await md.getUserMedia(c); } catch (_) { return null; } };
  const VIDEO = { width: { ideal: 960 }, height: { ideal: 540 }, frameRate: { ideal: 24 }, facingMode: gLocal.facing };
  const stream = (video && await want({ audio: { echoCancellation: true, noiseSuppression: true }, video: VIDEO })) || await want({ audio: { echoCancellation: true, noiseSuppression: true } });
  if (!stream) return false;
  gLocal.micTrack = stream.getAudioTracks()[0] || null;
  gLocal.camTrack = stream.getVideoTracks()[0] || null;
  gLocal.mic = true;
  gLocal.cam = !!gLocal.camTrack;
  return !!gLocal.micTrack;
}
function gDrop() { ['micTrack', 'camTrack'].forEach((k) => { gLocal[k]?.stop(); gLocal[k] = null; }); }
async function joinGroupCall(roomId, video) {
  if (gcall || callNow) { toast('Ya estás en una llamada'); return; }
  const r = roomById(roomId);
  unlockTone();
  if (!(await gGrab(video))) { toast('Hace falta permiso para usar el micrófono'); return; }
  const pid = randomHex(16);
  try {
    const { iceServers } = await call('ice').catch(() => ({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] }));
    const { peers } = await call('gc-join', { room: roomId, pid, video });
    gcall = { room: roomId, name: r?.name || 'Llamada', pid, ice: iceServers, peers: new Map(), listed: new Set(peers.map((p) => p.pid)), info: new Map(peers.map((p) => [p.pid, p])), started: 0 };
  } catch (e) {
    gDrop();
    toast(e.code === 'full' ? 'La llamada está llena (máximo 6 personas)' : errorText(e));
    return;
  }
  track(video ? '/videollamada-grupo' : '/llamada-grupo');
  const g = gcall;
  $('gcall').hidden = false;
  document.body.classList.add('in-call');
  for (const id of g.listed) gOffer(id);
  gRender();
  g.timer = setInterval(gStatus, 1000);
  navigator.wakeLock?.request('screen').then((l) => { g.wake = l; }).catch(() => {});
  gPollLoop(g);
}
async function leaveGroupCall() {
  const g = gcall;
  if (!g) return;
  gcall = null;
  clearInterval(g.timer);
  for (const p of g.peers.values()) {
    try { if (p.dc.readyState === 'open') p.dc.send(JSON.stringify({ bye: true })); } catch (_) { /* ya cerrado */ }
    p.pc.close();
  }
  gDrop();
  g.wake?.release().catch(() => {});
  $('gcall').hidden = true;
  $('gc-stage').replaceChildren();
  document.body.classList.remove('in-call');
  call('gc-leave', { room: g.room, pid: g.pid }).catch(() => {});
  setTimeout(refresh, 400);
}
window.addEventListener('pagehide', () => {
  if (gcall) navigator.sendBeacon?.(API, new Blob([JSON.stringify({ action: 'gc-leave', code: sess.code, room: gcall.room, pid: gcall.pid })], { type: 'application/json' }));
});
async function gPollLoop(g) {
  while (gcall === g) {
    try {
      const { peers, inbox } = await call('gc-poll', { room: g.room, pid: g.pid });
      if (gcall !== g) return;
      g.listed = new Set(peers.map((p) => p.pid));
      peers.forEach((p) => g.info.set(p.pid, p));
      for (const m of inbox) await gOnSignal(g, m);
      for (const p of [...g.peers.values()]) if (!g.listed.has(p.id) && p.dc.readyState !== 'open') gDropPeer(p);
      gRender();
    } catch (_) { /* sin conexión: se reintenta */ }
    const allUp = g.peers.size > 0 && [...g.peers.values()].every((p) => p.state === 'up');
    await sleep(allUp ? GC_IDLE_MS : GC_BUSY_MS);
  }
}
function gNewPeer(id, offerer, tries = 0) {
  const pc = new RTCPeerConnection({ iceServers: gcall.ice });
  const dc = pc.createDataChannel('state', { negotiated: true, id: 0 });
  const p = { id, pc, dc, offerer, tries, mic: true, cam: false, state: 'connecting', senders: [], stream: null };
  gcall.peers.set(id, p);
  dc.onopen = () => { gSendState(p); gRender(); };
  dc.onmessage = (e) => {
    let s;
    try { s = JSON.parse(e.data); } catch (_) { return; }
    if (s.bye) { gDropPeer(p); return; }
    p.mic = !!s.mic;
    p.cam = !!s.cam;
    gRender();
  };
  pc.onconnectionstatechange = () => {
    if (gcall?.peers.get(id) !== p) return;
    const st2 = pc.connectionState;
    if (st2 === 'connected') { p.state = 'up'; p.tries = 0; if (!gcall.started) gcall.started = Date.now(); }
    else if (st2 === 'disconnected') p.state = 'connecting';
    else if (st2 === 'failed') {
      p.state = 'failed';
      if (offerer && p.tries < GC_RETRIES && gcall.listed.has(id)) { const n = p.tries + 1; pc.close(); gOffer(id, n); } else if (!gcall.listed.has(id)) gDropPeer(p);
    }
    gRender();
  };
  return p;
}
function gBind(p) {
  const [audio, cam] = p.pc.getTransceivers();
  [audio, cam].forEach((t) => { t.direction = 'sendrecv'; });
  p.senders = [audio.sender, cam.sender];
  p.stream = new MediaStream([audio.receiver.track, cam.receiver.track]);
  gSendTracks(p);
}
function gSendTracks(p) {
  if (p.senders.length < 2) return;
  const tracks = [gLocal.micTrack, gLocal.camTrack];
  p.senders.forEach((s, i) => { if (s.track !== tracks[i]) s.replaceTrack(tracks[i]).catch(() => {}); });
}
const gState = () => ({ mic: gLocal.mic && !!gLocal.micTrack, cam: !!gLocal.camTrack });
function gSendState(p) { if (p.dc.readyState === 'open') p.dc.send(JSON.stringify(gState())); }
function gSyncAll() { if (!gcall) return; for (const p of gcall.peers.values()) { gSendTracks(p); gSendState(p); } gRender(); }
async function gOffer(id, tries = 0) {
  const g = gcall;
  const p = gNewPeer(id, true, tries);
  try {
    p.pc.addTransceiver('audio', { direction: 'sendrecv' });
    p.pc.addTransceiver('video', { direction: 'sendrecv' });
    gBind(p);
    await p.pc.setLocalDescription(await p.pc.createOffer());
    await iceReady(p.pc);
    if (gcall === g && g.peers.get(id) === p) await call('gc-send', { room: g.room, pid: g.pid, to: id, sig: { t: 'offer', sdp: p.pc.localDescription.sdp } });
  } catch (_) { p.state = 'failed'; }
  gRender();
}
async function gOnSignal(g, { from, sig }) {
  let p = g.peers.get(from);
  if (sig.t === 'offer') {
    // Si dos se ofrecen a la vez, gana la oferta del identificador menor
    if (p?.pc.signalingState === 'have-local-offer' && g.pid < from) return;
    if (p) { p.pc.close(); g.peers.delete(from); }
    p = gNewPeer(from, false);
    try {
      await p.pc.setRemoteDescription({ type: 'offer', sdp: sig.sdp });
      gBind(p);
      await p.pc.setLocalDescription(await p.pc.createAnswer());
      await iceReady(p.pc);
      await call('gc-send', { room: g.room, pid: g.pid, to: from, sig: { t: 'answer', sdp: p.pc.localDescription.sdp } });
    } catch (_) { p.state = 'failed'; }
  } else if (sig.t === 'answer' && p?.pc.signalingState === 'have-local-offer') {
    await p.pc.setRemoteDescription({ type: 'answer', sdp: sig.sdp }).catch(() => { p.state = 'failed'; });
  }
  gRender();
}
function gDropPeer(p) {
  if (gcall?.peers.get(p.id) !== p) return;
  p.pc.close();
  gcall.peers.delete(p.id);
  gRender();
}
// Pantalla de la llamada de grupo: una casilla por persona (con su vivienda)
function gTile({ name, role, stream, self, nocam, muted, wait }) {
  const el = document.createElement('div');
  el.className = `gtile${self ? ' self' : ''}${nocam ? ' nocam' : ''}${self && gLocal.facing === 'user' ? ' mirror' : ''}`;
  const v = document.createElement('video');
  v.autoplay = true;
  v.playsInline = true;
  v.setAttribute('playsinline', '');
  v.muted = !!self;
  el.append(v);
  el.insertAdjacentHTML('beforeend', `<span class="gtile-avatar">${esc(name)}</span><span class="gtile-name">${muted ? icon('micOff', 14) : ''}${esc(name)}${role ? ` · ${ROLE_NAME[role]}` : ''}</span>${wait ? `<span class="gtile-wait">${wait}</span>` : ''}`);
  if (stream) v.srcObject = stream;
  return el;
}
function gRender() {
  const g = gcall;
  if (!g) return;
  const tiles = [];
  for (const p of g.peers.values()) {
    const inf = g.info.get(p.id) || {};
    tiles.push({ name: inf.label || 'Vecino', role: inf.role, stream: p.stream, nocam: !p.cam, muted: !p.mic, wait: p.state === 'up' ? '' : p.state === 'failed' ? 'No se ha podido conectar' : 'Conectando…' });
  }
  tiles.push({ name: st.me.label, role: st.me.role, stream: gLocal.camTrack ? new MediaStream([gLocal.camTrack]) : null, self: true, nocam: !gLocal.camTrack, muted: !(gLocal.mic && gLocal.micTrack) });
  const stage = $('gc-stage');
  stage.replaceChildren(...tiles.map(gTile));
  const wide = innerWidth > innerHeight;
  stage.style.setProperty('--cols', tiles.length <= 2 ? (wide ? 2 : 1) : tiles.length <= 4 ? 2 : (wide ? 3 : 2));
  if (tiles.length === 1) stage.insertAdjacentHTML('beforeend', '<p class="gc-empty">Esperando a los demás… Se ha avisado a los miembros del chat.</p>');
  stage.querySelectorAll('video').forEach((v) => { if (v.srcObject) v.play().catch(() => {}); });
  gStatus();
  const micOn = gLocal.mic && !!gLocal.micTrack;
  $('gc-bar').innerHTML = `
    <button class="gc-round ${micOn ? '' : 'off'}" data-g="mic" type="button" aria-label="${micOn ? 'Silenciar el micrófono' : 'Activar el micrófono'}">${icon(micOn ? 'mic' : 'micOff', 24, 1.5)}</button>
    <button class="gc-round ${gLocal.camTrack ? '' : 'off'}" data-g="cam" type="button" aria-label="${gLocal.camTrack ? 'Apagar la cámara' : 'Encender la cámara'}">${icon(gLocal.camTrack ? 'video' : 'videoOff', 24, 1.5)}</button>
    ${isTouchDev && gLocal.camTrack ? `<button class="gc-round" data-g="flip" type="button" aria-label="Cambiar de cámara">${icon('flip', 24, 1.5)}</button>` : ''}
    <button class="gc-round end" data-g="end" type="button" aria-label="Salir de la llamada">${icon('hangup', 26, 1.5)}</button>`;
}
function gStatus() {
  const g = gcall;
  if (!g) return;
  const up = [...g.peers.values()].filter((p) => p.state === 'up').length;
  const time = g.started ? ` · ${fmtDur((Date.now() - g.started) / 1000)}` : '';
  $('gc-title').textContent = g.name;
  $('gc-status').textContent = up ? `${plural(up + 1, 'persona', 'personas')}${time}` : g.peers.size ? 'Conectando…' : 'Esperando a los demás';
}
$('gc-bar').addEventListener('click', async (e) => {
  const a = e.target.closest('[data-g]')?.dataset.g;
  if (!a) return;
  if (a === 'end') return leaveGroupCall();
  if (a === 'mic') { gLocal.mic = !(gLocal.mic && gLocal.micTrack); if (gLocal.micTrack) gLocal.micTrack.enabled = gLocal.mic; }
  if (a === 'cam') {
    if (gLocal.camTrack) { gLocal.camTrack.stop(); gLocal.camTrack = null; } else {
      try { gLocal.camTrack = (await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 960 }, height: { ideal: 540 }, facingMode: gLocal.facing } })).getVideoTracks()[0]; } catch (_) { toast('No se puede usar la cámara: revisa los permisos'); }
    }
  }
  if (a === 'flip') {
    gLocal.facing = gLocal.facing === 'user' ? 'environment' : 'user';
    gLocal.camTrack?.stop();
    try { gLocal.camTrack = (await navigator.mediaDevices.getUserMedia({ video: { facingMode: gLocal.facing } })).getVideoTracks()[0]; } catch (_) { gLocal.camTrack = null; }
  }
  gSyncAll();
});
window.addEventListener('resize', () => { if (gcall) gRender(); });
$('gcall').addEventListener('click', () => $('gc-stage').querySelectorAll('video').forEach((v) => { if (v.srcObject) v.play().catch(() => {}); }));

// Conversación privada con la presidencia (vecino) o con una vivienda (cargos)
let dmMsgs = [];
function startDM(mid) {
  dmMsgs = [];
  const admin = isAdmin();
  if (view.name === 'thread') {
    const u = (st.units || []).find((x) => x.mid === mid);
    $('view-title').textContent = `Vivienda ${u ? u.label : ''}`;
    $('view-sub').textContent = 'Conversación privada con la presidencia';
  } else {
    $('view-sub').textContent = 'Presidente y vicepresidente';
  }
  view.tick = () => pollDM(false);
  view.timer = setInterval(() => { if (document.visibilityState === 'visible') pollDM(false); }, DM_EVERY_MS);
  composerState.send = async (text) => {
    const re = composerState.reply?.s;
    await call('dm-send', { text, mid: admin ? mid : undefined, re });
    if (composerState.reply?.s === re) setReply(null);
    await pollDM(true);
  };
  composerState.attach = async (files, text) => {
    const re = composerState.reply?.s;
    await call('dm-send', { text, files, mid: admin ? mid : undefined, re });
    if (composerState.reply?.s === re) setReply(null);
    await pollDM(true);
  };
  showComposer(true, '', admin ? 'Responde a esta vivienda' : 'Escribe a la presidencia');
  if (canCall()) {
    $('view-actions').innerHTML = `<button class="icon-btn sm" type="button" data-callv aria-label="Videollamada" title="Videollamada">${icon('video', 19)}</button>
      <button class="icon-btn sm" type="button" data-calla aria-label="Llamar" title="Llamar">${icon('phone', 18)}</button>`;
    $('view-actions').querySelector('[data-calla]').addEventListener('click', () => startCall(false));
    $('view-actions').querySelector('[data-callv]').addEventListener('click', () => startCall(true));
  }
  renderDM(true);
  pollDM(true);
}
async function pollDM(scroll) {
  if (!view || (view.name !== 'contact' && view.name !== 'thread')) return;
  const mid = view.name === 'thread' ? view.arg : undefined;
  let r;
  try { r = await call('dm-get', { mid }); } catch (_) { return; }
  if (!view || (view.name !== 'contact' && view.name !== 'thread')) return;
  const changed = r.msgs.length !== dmMsgs.length;
  dmMsgs = r.msgs;
  const lastT = dmMsgs.length ? dmMsgs[dmMsgs.length - 1].t : 0;
  if (mid) sess.seen.threads[mid] = Math.max(sess.seen.threads[mid] || 0, lastT);
  else sess.seen.dm = Math.max(sess.seen.dm, lastT);
  persist();
  if (changed || scroll) renderDM(scroll);
}
// Nombre de quien escribió un mensaje de la conversación, para citas y respuestas
function dmWho(by, role, label) {
  if (by === st.me.mid) return 'Tú';
  return isAdmin() ? label : role ? 'Presidencia' : label;
}
function renderDM(scroll) {
  const body = $('view-body');
  const stick = scroll || nearBottom(body);
  const admin = isAdmin();
  const me = st.me;
  const intro = `<p class="note banner">${icon('shield', 16)} <span>${admin
    ? 'Solo el presidente y el vicepresidente ven esta conversación. Tus respuestas llegan firmadas con tu cargo. Cuando cambien los cargos, se borrará.'
    : 'Esta conversación es privada: solo la leen el presidente y el vicepresidente. El resto de vecinos no puede verla. Si cambian los cargos, empezará de nuevo con la nueva presidencia.'}</span></p>`;
  const list = dmMsgs.map((m) => {
    const fromBoard = !!m.byRole;
    const mine = admin ? fromBoard : m.by === me.mid;
    let who = '';
    if (admin) who = fromBoard ? (m.by === me.mid ? '' : `${m.byLabel}`) : m.byLabel;
    else who = fromBoard ? 'Presidencia' : '';
    const re = m.re && { key: m.re.id, who: dmWho(m.re.by, m.re.role, m.re.byLabel), text: m.re.text };
    return { key: m.id, t: m.t, mine, who, role: fromBoard && (admin ? m.by !== me.mid : true) ? m.byRole : '', text: m.text, files: m.files, board: fromBoard && !mine, re };
  });
  body.innerHTML = list.length ? messagesHTML(list, intro)
    : `${intro}<div class="empty"><span class="tile-ico">${icon('mail', 28)}</span><h3>${admin ? 'Sin mensajes' : 'Escribe tu consulta'}</h3><p>${admin ? 'Escribe el primero a esta vivienda.' : 'Avisos, quejas o propuestas: llegarán al presidente y al vicepresidente.'}</p></div>`;
  if (stick) body.scrollTop = body.scrollHeight;
  loadAttImages(body);
}

// ----- Conversaciones (cargos) -----

function renderThreads(body) {
  const threads = st.threads || [];
  body.innerHTML = `
    <p class="note banner">${icon('shield', 16)} <span>Mensajes privados de los vecinos a la presidencia. Solo los veis el presidente y el vicepresidente.</span></p>
    <div class="add-row"><button class="ghost-btn" type="button" data-new>${icon('edit', 18)} Escribir a una vivienda</button></div>
    ${threads.length ? `<div class="rows">${threads.map((t) => {
      const unread = t.from === 'vecino' && t.t > (sess.seen.threads[t.mid] || 0);
      return `<button class="row ${unread ? 'unread' : ''}" type="button" data-mid="${t.mid}">
        <span class="avatar">${esc(t.label)}</span>
        <span class="row-main">
          <span class="row-top"><b>Vivienda ${esc(t.label)}</b><small>${shortWhen(t.t)}</small></span>
          <span class="row-sub">${t.from === 'junta' ? 'Presidencia: ' : ''}${esc(t.text)}</span>
        </span>
        ${unread ? '<span class="badge">•</span>' : ''}
      </button>`;
    }).join('')}</div>` : `<div class="empty"><span class="tile-ico">${icon('inbox', 28)}</span><h3>Sin mensajes</h3><p>Cuando un vecino escriba a la presidencia, aparecerá aquí.</p></div>`}`;
  body.querySelectorAll('[data-mid]').forEach((b) => b.addEventListener('click', () => openView('thread', b.dataset.mid)));
  body.querySelector('[data-new]').addEventListener('click', () => pickUnit('Escribir a una vivienda', (st.units || []).filter((u) => u.mid !== st.me.mid), (u) => { closeSheet(); openView('thread', u.mid); }));
}

function pickUnit(title, units, then) {
  const sheet = openSheet(title);
  sheet.innerHTML = `
    <div class="sheet-head"><h2 class="sheet-title">${esc(title)}</h2>
      <button class="icon-btn sm" type="button" data-close aria-label="Cerrar">${icon('close', 18)}</button></div>
    ${units.length ? `<div class="rows">${units.map((u) => `<button class="row" type="button" data-mid="${u.mid}"><span class="avatar">${esc(u.label)}</span><span class="row-main"><span class="row-top"><b>Vivienda ${esc(u.label)}</b></span></span></button>`).join('')}</div>`
    : '<p class="small muted">No hay más viviendas dadas de alta.</p>'}`;
  sheet.querySelector('[data-close]').addEventListener('click', closeSheet);
  sheet.querySelectorAll('[data-mid]').forEach((b) => b.addEventListener('click', () => then(units.find((u) => u.mid === b.dataset.mid))));
}

// ----- Encuestas -----

function renderPolls(body) {
  const admin = isAdmin();
  const open = st.polls.filter((p) => !p.closed);
  const closed = st.polls.filter((p) => p.closed);
  const card = (p) => {
    const r = p.result;
    const max = r ? Math.max(...r.counts) : 0;
    // Se aprueba la opción que vota más de la mitad de TODAS las viviendas (29 → 15)
    const need = Math.floor(p.units / 2) + 1;
    const verdict = !p.closed || !r?.rule ? ''
      : r.approved ? `<p class="poll-verdict ok">${icon('check', 16, 1.8)} Aprobada: «${esc(r.approved)}»</p>`
      : `<p class="poll-verdict no">${icon('close', 16, 1.8)} No se aprueba: ${!r.total ? 'no ha votado nadie' : r.rule === 2 ? `ninguna opción llegó a ${r.need} votos` : r.quorum ? 'ninguna opción superó el 50 % de los votos' : 'no hubo quórum'}</p>`;
    return `
      <article class="card poll" data-poll="${p.id}">
        <div class="poll-meta">
          ${p.closed ? '<span class="chip">Cerrada</span>' : '<span class="chip ok">Abierta</span>'}
          ${!p.closed && p.mine === null ? '<span class="chip warn">Pendiente de votar</span>' : ''}
          <span>${p.closed ? `Cerrada: ${when(p.closed)}` : p.closes ? `${icon('clock', 13)} Cierra ${when(p.closes)}` : 'Sin fecha de cierre'}</span>
        </div>
        <h3>${esc(p.q)}</h3>
        ${p.desc ? `<p class="poll-desc">${linkify(p.desc)}</p>` : ''}
        <div class="opts">
          ${p.opts.map((o, i) => {
            const n = r ? r.counts[i] : 0;
            const pct = r && r.total ? Math.round((n / r.total) * 100) : 0;
            const win = p.closed && r && (r.rule ? r.approved === o : r.total && n === max);
            return `<button class="opt ${p.mine === i ? 'on' : ''} ${win ? 'win' : ''}" type="button" data-opt="${i}" ${p.closed || st.me.role === 'admin' ? 'disabled' : ''} style="--w:${r ? pct : 0}%">
              ${r ? '<span class="bar"></span>' : ''}
              ${p.closed ? '' : '<span class="radio"></span>'}<span class="opt-text">${esc(o)}</span>
              ${r ? `<span class="opt-count">${n} · ${pct} %</span>` : ''}
            </button>`;
          }).join('')}
        </div>
        ${verdict}
        <p class="small muted">${p.closed ? `Han votado ${r.total} de ${r.units} viviendas${r.rule === 2 ? `; hacían falta ${r.need} votos para aprobar` : ''}.` : `${plural(p.voters, 'vivienda ha', 'viviendas han')} votado de ${p.units}. Se aprueba en cuanto una opción llegue a ${need} votos (más de la mitad de todas las viviendas) y entonces se cierra sola.${p.mine !== null ? ' Puedes cambiar tu voto mientras esté abierta.' : ''}${admin ? ' El recuento solo lo veis los cargos hasta que se cierre.' : ' El resultado se publicará en el tablón al cerrarse.'}`}</p>
        ${admin ? `<div class="post-actions">
          ${p.closed ? '' : `<button class="ghost-btn sm-btn" type="button" data-close-poll="${p.id}">${icon('lock', 15)} Cerrar y publicar resultado</button>`}
          <button class="ghost-btn sm-btn danger" type="button" data-del-poll="${p.id}">${icon('trash', 15)} Eliminar</button>
        </div>` : ''}
      </article>`;
  };
  body.innerHTML = `
    ${admin ? `<div class="add-row"><button class="done-btn" type="button" data-new>${icon('plus', 18, 1.8)} Nueva encuesta</button></div>` : ''}
    ${!st.polls.length ? `<div class="empty"><span class="tile-ico">${icon('poll', 28)}</span><h3>No hay encuestas</h3><p>Cuando la presidencia proponga una votación, aparecerá aquí.</p></div>` : ''}
    ${open.length ? `<p class="section-title">Abiertas</p>${open.map(card).join('')}` : ''}
    ${closed.length ? `<p class="section-title">Cerradas</p>${closed.map(card).join('')}` : ''}`;
  body.querySelector('[data-new]')?.addEventListener('click', openPollSheet);
  body.querySelectorAll('.opt:not(:disabled)').forEach((b) => b.addEventListener('click', async () => {
    const id = b.closest('[data-poll]').dataset.poll;
    const p = st.polls.find((x) => x.id === id);
    const opt = Number(b.dataset.opt);
    if (p.mine === opt) return;
    const before = p.mine;
    p.mine = opt;
    if (before === null) p.voters++;
    renderPolls(body);
    try { const r = await call('poll-vote', { id, opt }); toast(r.approved ? `Voto registrado: «${r.approved}» queda aprobada` : 'Voto registrado'); refresh(); } catch (e) { p.mine = before; if (before === null) p.voters--; renderPolls(body); toast(errorText(e)); }
  }));
  body.querySelectorAll('[data-close-poll]').forEach((b) => b.addEventListener('click', () => confirmSheet({
    title: '¿Cerrar la encuesta?', text: 'Ya no se podrá votar y el resultado se publicará automáticamente en el tablón de anuncios.', ok: 'Cerrar y publicar',
    run: async () => { await call('poll-close', { id: b.dataset.closePoll }); await refresh(); toast('Resultado publicado en el tablón'); },
  })));
  body.querySelectorAll('[data-del-poll]').forEach((b) => b.addEventListener('click', () => confirmSheet({
    title: '¿Eliminar la encuesta?', text: 'Se borrarán la encuesta y sus votos. Si ya se publicó el resultado, el anuncio sigue en el tablón.', ok: 'Eliminar', danger: true,
    run: async () => { await call('poll-del', { id: b.dataset.delPoll }); await refresh(); toast('Encuesta eliminada'); },
  })));
}

function openPollSheet() {
  const sheet = openSheet('Nueva encuesta');
  const opts = ['A favor', 'En contra'];
  const draw = () => {
    const q = sheet.querySelector('#pl-q')?.value ?? '';
    const desc = sheet.querySelector('#pl-desc')?.value ?? '';
    const closes = sheet.querySelector('#pl-closes')?.value ?? '';
    sheet.innerHTML = `
      <div class="sheet-head"><h2 class="sheet-title">Nueva encuesta</h2>
        <button class="icon-btn sm" type="button" data-close aria-label="Cerrar">${icon('close', 18)}</button></div>
      <input class="title-input" id="pl-q" maxlength="200" placeholder="Pregunta o propuesta" autocomplete="off" value="${esc(q)}" />
      <textarea class="text-input" id="pl-desc" maxlength="1500" rows="3" placeholder="Explicación (opcional)">${esc(desc)}</textarea>
      <p class="opt-label">Opciones</p>
      ${opts.map((o, i) => `<div class="opt-edit"><input class="title-input" data-o="${i}" maxlength="120" placeholder="Opción ${i + 1}" value="${esc(o)}" autocomplete="off" />
        <button class="icon-btn sm" type="button" data-rm="${i}" aria-label="Quitar opción" ${opts.length <= 2 ? 'disabled' : ''}>${icon('close', 16)}</button></div>`).join('')}
      ${opts.length < 10 ? `<button class="ghost-btn" type="button" data-add>${icon('plus', 16)} Añadir opción</button>` : ''}
      <p class="opt-label">Cierre automático (opcional)</p>
      <input class="title-input" id="pl-closes" type="datetime-local" value="${esc(closes)}" />
      <p class="small muted">Al cerrarse (en esa fecha o cuando la cierres tú) el resultado se publica en el tablón. Cada vivienda tiene un voto y el voto es secreto. Una opción se aprueba cuando la vota más de la mitad de todas las viviendas de la comunidad (no solo de las que votan): con 29 viviendas, al llegar a 15 votos. En ese momento la encuesta se cierra sola.</p>
      <p class="form-error" id="pl-err" role="alert"></p>
      <div class="editor-actions"><span></span><button class="done-btn" type="button" id="pl-ok">Publicar encuesta</button></div>`;
    sheet.querySelector('[data-close]').addEventListener('click', closeSheet);
    sheet.querySelectorAll('[data-o]').forEach((i) => i.addEventListener('input', () => { opts[i.dataset.o] = i.value; }));
    sheet.querySelectorAll('[data-rm]').forEach((b) => b.addEventListener('click', () => { opts.splice(Number(b.dataset.rm), 1); draw(); }));
    sheet.querySelector('[data-add]')?.addEventListener('click', () => { opts.push(''); draw(); sheet.querySelector(`[data-o="${opts.length - 1}"]`).focus(); });
    sheet.querySelector('#pl-ok').addEventListener('click', async () => {
      const err = sheet.querySelector('#pl-err');
      const clean = opts.map((o) => o.trim()).filter(Boolean);
      const question = sheet.querySelector('#pl-q').value.trim();
      const closeVal = sheet.querySelector('#pl-closes').value;
      const closesAt = closeVal ? new Date(closeVal).getTime() : 0;
      if (!question) { err.textContent = 'Escribe la pregunta.'; return; }
      if (clean.length < 2) { err.textContent = 'Hacen falta al menos dos opciones.'; return; }
      if (new Set(clean.map((o) => o.toLowerCase())).size !== clean.length) { err.textContent = 'Hay opciones repetidas.'; return; }
      if (closesAt && closesAt < Date.now() + 60e3) { err.textContent = 'La fecha de cierre debe ser futura.'; return; }
      const ok = sheet.querySelector('#pl-ok');
      ok.disabled = true;
      try {
        await call('poll-create', { q: question, desc: sheet.querySelector('#pl-desc').value, opts: clean, closes: closesAt });
        closeSheet();
        await refresh();
        toast('Encuesta publicada');
      } catch (e) { err.textContent = errorText(e); ok.disabled = false; }
    });
  };
  draw();
  setTimeout(() => sheet.querySelector('#pl-q').focus(), 60);
}

// ----- Gestión (cargos) -----

const shareLink = () => `${location.origin}${location.pathname}?c=${st.community.pub}`;

function renderAdmin(body) {
  const pres = isAdmin(); // el vicepresidente tiene los mismos permisos que el presidente
  const units = st.units || [];
  const reqs = st.requests || [];
  const presU = units.find((u) => u.role === 'pres');
  const viceU = units.find((u) => u.role === 'vice');
  body.innerHTML = `
    <section class="card stack">
      <p class="label">Nombre e icono</p>
      <div class="identity">
        <span class="icon-preview">${comIcon?.data ? `<img src="${comIcon.data}" alt="" />` : logoSVG(56)}</span>
        <span class="tile-text"><b class="com-name">${esc(st.community.name)}</b>
          <small>${comIcon?.data ? 'El nombre y el icono salen arriba en la app y en todos los documentos PDF.' : 'El nombre sale arriba en la app y en los PDF. Elige un icono de tu galería para que salga junto a él.'}</small></span>
      </div>
      ${pres ? `<div class="row-btns">
        <button class="ghost-btn sm-btn" type="button" data-rename>${icon('edit', 15)} Cambiar nombre</button>
        <button class="ghost-btn sm-btn" type="button" data-icon>${icon('image', 15)} ${comIcon?.data ? 'Cambiar icono' : 'Elegir icono'}</button>
        ${comIcon?.data ? `<button class="ghost-btn sm-btn danger" type="button" data-icon-del>${icon('trash', 15)} Quitar icono</button>` : ''}
      </div>` : ''}
    </section>

    <section class="card stack">
      <p class="label">Código de la comunidad</p>
      <div class="pub-code"><small>Código de la comunidad</small><b>${esc(st.community.pub)}</b></div>
      <p class="small muted">Compártelo con los vecinos: con él, cada uno pide su código desde la app sin dar datos personales. Las solicitudes te llegan aquí y el código se le deja en su buzón.</p>
      <div class="row-btns">
        <button class="ghost-btn sm-btn" type="button" data-copy-pub>${icon('copy', 15)} Copiar código</button>
        <button class="ghost-btn sm-btn" type="button" data-share>${icon('share', 15)} Compartir enlace</button>
      </div>
    </section>

    <button class="row docs-row" type="button" data-docs>
      <span class="tile-ico">${icon('pdf', 22)}</span>
      <span class="row-main"><span class="row-top"><b>Documentos</b></span><span class="row-sub wrap">Convocatorias de junta, comisión de obras, listado de asistencia, comunicados y aviso de la app, en PDF o en el tablón.</span></span>
    </button>

    <p class="section-title">Solicitudes de código ${reqs.length ? `(${reqs.length})` : ''}</p>
    ${reqs.length ? `<div class="rows">${reqs.map((r) => {
      const exists = units.find((u) => sameLabel(u.label, r.label));
      return `<div class="row">
        <span class="avatar">${esc(r.label)}</span>
        <span class="row-main"><span class="row-top"><b>${esc(r.label)}</b><small>${shortWhen(r.t)}</small></span>
          <span class="row-sub wrap ${exists?.rented ? 'rent-warn' : ''}">${exists?.rented ? 'Alquilada: el código, al propietario' : exists ? 'Ya dada de alta: código nuevo' : 'Vivienda nueva'}</span></span>
        <button class="ghost-btn sm-btn" type="button" data-req-ok="${r.id}">Generar</button>
        <button class="icon-btn sm" type="button" data-req-del="${r.id}" aria-label="Descartar">${icon('close', 16)}</button>
      </div>`;
    }).join('')}</div>` : '<p class="small muted" style="margin:0 2px">No hay solicitudes pendientes.</p>'}

    <p class="section-title">Viviendas (${units.length})</p>
    <div class="row-btns"><button class="done-btn" type="button" data-add-units>${icon('plus', 18, 1.8)} Añadir viviendas o locales</button></div>
    <div class="rows">${units.map((u) => `
      <button class="row" type="button" data-unit="${u.mid}">
        <span class="avatar ${u.role ? 'gold' : ''}">${esc(u.label)}</span>
        <span class="row-main">
          <span class="row-top"><b>Vivienda ${esc(u.label)}</b>${u.role ? `<span class="chip gold">${ROLE_NAME[u.role]}</span>` : ''}${u.rented ? '<span class="chip warn">Alquilada</span>' : ''}${u.blocked ? '<span class="chip danger">Bloqueada</span>' : ''}</span>
          <span class="row-sub">${u.seen ? `Último acceso: ${shortWhen(u.seen)}` : 'Aún no ha entrado'}</span>
        </span>
      </button>`).join('')}</div>

    <p class="section-title">Cargos</p>
    <section class="card stack">
      <div class="row-top"><span class="muted small" style="flex:1">Presidente</span><b style="flex:0 0 auto">${presU ? `Vivienda ${esc(presU.label)}` : '—'}</b></div>
      <div class="row-top"><span class="muted small" style="flex:1">Vicepresidente</span><b style="flex:0 0 auto">${viceU ? `Vivienda ${esc(viceU.label)}` : 'Sin nombrar'}</b></div>
      <p class="small muted">El presidente y el vicepresidente tienen los mismos permisos. Al terminar el mandato, asigna los cargos a las viviendas nuevas: si tu vivienda no queda en ningún cargo, dejarás de tener permisos en cuanto lo confirmes.</p>
      <button class="ghost-btn" type="button" data-handover>${icon('crown', 18)} Modificar presidente y vicepresidente</button>
    </section>

    <p class="section-title">Administrador de la app</p>
    <section class="card stack">
      ${st.me.role === 'admin'
    ? `<p class="small">Has entrado como administrador de la app. Puedes mantener la app (gestión de viviendas y códigos, tablón, encuestas, archivo, contactos y documentos), firmando como «Administración de la app». No votas ni entras en los chats de vecinos ni en las conversaciones con la presidencia.</p>
      <button class="ghost-btn" type="button" data-admin-set>${icon('key', 18)} Cambiar mi clave</button>`
    : st.adminApp
      ? `<p class="small">Hay un administrador configurado${st.adminApp.seen ? ` · último acceso: ${when(st.adminApp.seen)}` : ' · aún no ha entrado'}. Entra con el código de la comunidad (${esc(st.community.pub)}) y su clave desde «Acceso de administrador», en la pantalla de inicio.</p>
      <div class="row-btns"><button class="ghost-btn sm-btn" type="button" data-admin-set>${icon('key', 15)} Cambiar la clave</button><button class="ghost-btn sm-btn danger" type="button" data-admin-off>${icon('trash', 15)} Quitar el administrador</button></div>`
      : `<p class="small muted">Un vecino de confianza puede mantener la app con una clave propia, por ejemplo si el presidente y el vicepresidente pierden sus códigos. Puede publicar y gestionar (tablón, archivo, contactos, documentos, viviendas y códigos), pero firma como «Administración de la app», no vota ni entra en los chats de vecinos ni en las conversaciones con la presidencia.</p>
      <button class="ghost-btn" type="button" data-admin-set>${icon('key', 18)} Configurar administrador</button>`}
    </section>`;

  body.querySelector('[data-rename]')?.addEventListener('click', openRenameSheet);
  body.querySelector('[data-icon]')?.addEventListener('click', pickIcon);
  body.querySelector('[data-docs]').addEventListener('click', openDocsSheet);
  body.querySelector('[data-icon-del]')?.addEventListener('click', () => confirmSheet({
    title: '¿Quitar el icono?', text: 'Volverá a salir el logo de la app.', ok: 'Quitar', danger: true,
    run: async () => { const r = await call('icon-set', { data: '' }); st.community.iconV = r.v; comIcon = null; save(ICON_KEY, null); setBrand(); renderView(); },
  }));
  body.querySelector('[data-copy-pub]').addEventListener('click', () => copyText(st.community.pub, 'Código copiado'));
  body.querySelector('[data-share]').addEventListener('click', async () => {
    const text = `App de ${st.community.name}: pide aquí el código de tu vivienda (código de la comunidad: ${st.community.pub})`;
    if (navigator.share) { try { await navigator.share({ title: st.community.name, text, url: shareLink() }); } catch (_) { /* cancelado */ } }
    else copyText(`${text}\n${shareLink()}`, 'Enlace copiado');
  });
  body.querySelectorAll('[data-req-ok]').forEach((b) => b.addEventListener('click', async () => {
    const r = reqs.find((x) => x.id === b.dataset.reqOk);
    const exists = units.find((u) => sameLabel(u.label, r.label));
    const go = async () => {
    b.disabled = true;
    try {
      if (exists) {
        const { code, label } = await call('unit-code', { mid: exists.mid, device: pushPref.device });
        showCodes([{ mid: exists.mid, label, code }]);
      } else {
        const { codes } = await call('units-add', { labels: [r.label] });
        showCodes(codes);
      }
      refresh();
    } catch (e) { toast(errorText(e)); b.disabled = false; }
    };
    // Vivienda alquilada: la solicitud puede venir de los inquilinos; se avisa antes de generar el código
    if (exists?.rented) confirmSheet({ title: `La vivienda ${exists.label} está alquilada`, text: `La solicitud puede venir de los inquilinos. Entrega el código al propietario, no lo dejes en el buzón.`, ok: 'Generar el código', run: async () => { closeSheet(); await go(); } });
    else go();
  }));
  body.querySelectorAll('[data-req-del]').forEach((b) => b.addEventListener('click', async () => {
    try { await call('req-del', { id: b.dataset.reqDel }); await refresh(); toast('Solicitud descartada'); } catch (e) { toast(errorText(e)); }
  }));
  body.querySelector('[data-add-units]').addEventListener('click', openUnitsSheet);
  body.querySelectorAll('[data-unit]').forEach((b) => b.addEventListener('click', () => openUnitSheet(units.find((u) => u.mid === b.dataset.unit))));
  body.querySelector('[data-handover]')?.addEventListener('click', openHandoverSheet);
  body.querySelector('[data-admin-set]')?.addEventListener('click', openAdminSet);
  body.querySelector('[data-admin-off]')?.addEventListener('click', () => confirmSheet({
    title: '¿Quitar el administrador?', text: 'Su clave dejará de funcionar y, si tiene la app abierta, saldrá.', ok: 'Quitar', danger: true,
    run: async () => { await call('admin-off'); await refresh(); toast('Administrador quitado'); },
  }));
}
const sameLabel = (a, b) => a.toLowerCase().replace(/[\s.ºª°-]/g, '') === b.toLowerCase().replace(/[\s.ºª°-]/g, '');

function openRenameSheet() {
  const sheet = openSheet('Nombre de la comunidad');
  sheet.innerHTML = `
    <div class="sheet-head"><h2 class="sheet-title">Nombre de la comunidad</h2>
      <button class="icon-btn sm" type="button" data-close aria-label="Cerrar">${icon('close', 18)}</button></div>
    <input class="title-input" id="rn-name" maxlength="60" value="${esc(st.community.name)}" autocomplete="off" />
    <p class="small muted">Es el nombre que verán todos los vecinos arriba de la app.</p>
    <p class="form-error" id="rn-err" role="alert"></p>
    <div class="editor-actions"><span></span><button class="done-btn" type="button" id="rn-ok">Guardar</button></div>`;
  sheet.querySelector('[data-close]').addEventListener('click', closeSheet);
  const input = sheet.querySelector('#rn-name');
  sheet.querySelector('#rn-ok').addEventListener('click', async () => {
    if (!input.value.trim()) return;
    try { await call('rename', { name: input.value }); closeSheet(); await refresh(); toast('Nombre cambiado'); } catch (e) { sheet.querySelector('#rn-err').textContent = errorText(e); }
  });
  setTimeout(() => input.select(), 60);
}

// Alta de viviendas y locales: generadas por plantas y puertas, o escritas una por línea
const DOOR_PRESETS = ['A, B, C, D', 'A, B', 'Izquierda, Derecha', 'Izquierda, Centro, Derecha'];
function openUnitsSheet() {
  const sheet = openSheet('Añadir viviendas');
  let mode = 'gen';
  const draw = () => {
    sheet.innerHTML = `
      <div class="sheet-head"><h2 class="sheet-title">Añadir viviendas y locales</h2>
        <button class="icon-btn sm" type="button" data-close aria-label="Cerrar">${icon('close', 18)}</button></div>
      <div class="seg" role="group">
        <button type="button" data-mode="gen" class="${mode === 'gen' ? 'on' : ''}">Por plantas</button>
        <button type="button" data-mode="list" class="${mode === 'list' ? 'on' : ''}">Escribirlas</button>
      </div>
      ${mode === 'gen' ? `
      <div class="gen-grid">
        <div class="stack"><p class="field-label">Desde la planta</p><input class="title-input" id="g-from" type="number" inputmode="numeric" min="0" max="60" value="1" /></div>
        <div class="stack"><p class="field-label">Hasta la planta</p><input class="title-input" id="g-to" type="number" inputmode="numeric" min="0" max="60" value="4" /></div>
      </div>
      <p class="field-label">Puertas de cada planta (separadas por comas)</p>
      <input class="title-input" id="g-doors" value="A, B, C, D" autocomplete="off" />
      <div class="row-btns">${DOOR_PRESETS.map((d) => `<button class="ghost-btn sm-btn" type="button" data-doors="${esc(d)}">${esc(d)}</button>`).join('')}</div>
      <label class="check-row"><input type="checkbox" id="g-bajo" /> <span>Añadir también los bajos (Bajo A, Bajo Izquierda…)</span></label>
      <div class="gen-grid">
        <div class="stack"><p class="field-label">Locales</p><input class="title-input" id="g-locals" type="number" inputmode="numeric" min="0" max="50" value="0" /></div>
        <p class="small muted" style="align-self:end;padding-bottom:12px">Se llamarán Local 1, Local 2…</p>
      </div>`
      : `<p class="field-label">Una vivienda por línea</p>
      <textarea class="text-input" id="g-list" rows="7" placeholder="1º Izquierda&#10;1º Derecha&#10;Ático&#10;Local 1"></textarea>`}
      <p class="small muted" id="g-preview"></p>
      <p class="form-error" id="g-err" role="alert"></p>
      <div class="editor-actions"><span></span><button class="done-btn" type="button" id="g-ok" disabled>Generar códigos</button></div>`;
    sheet.querySelector('[data-close]').addEventListener('click', closeSheet);
    sheet.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => { mode = b.dataset.mode; draw(); }));
    const labels = () => {
      if (mode === 'list') return sheet.querySelector('#g-list').value.split('\n').map((s) => s.trim()).filter(Boolean);
      const from = Math.max(0, Math.min(60, Number(sheet.querySelector('#g-from').value) || 0));
      const to = Math.max(0, Math.min(60, Number(sheet.querySelector('#g-to').value) || 0));
      const doors = sheet.querySelector('#g-doors').value.split(',').map((s) => s.trim()).filter(Boolean);
      const locals = Math.max(0, Math.min(50, Number(sheet.querySelector('#g-locals').value) || 0));
      const out = [];
      if (sheet.querySelector('#g-bajo').checked) doors.forEach((d) => out.push(`Bajo ${d}`));
      for (let f = Math.min(from, to); f <= Math.max(from, to); f++) if (f > 0) doors.forEach((d) => out.push(`${f}º ${d}`));
      for (let l = 1; l <= locals; l++) out.push(`Local ${l}`);
      return out;
    };
    const update = () => {
      const ls = labels();
      const existing = (st.units || []).map((u) => u.label);
      const fresh = ls.filter((l) => !existing.some((e) => sameLabel(e, l)));
      sheet.querySelector('#g-preview').textContent = ls.length
        ? `${plural(fresh.length, 'vivienda nueva', 'viviendas nuevas')}${fresh.length ? `: ${fresh.slice(0, 8).join(', ')}${fresh.length > 8 ? '…' : ''}` : ''}${ls.length - fresh.length ? ` (${ls.length - fresh.length} ya existían)` : ''}`
        : '';
      sheet.querySelector('#g-ok').disabled = !fresh.length || fresh.length > 100;
      if (fresh.length > 100) sheet.querySelector('#g-err').textContent = 'Máximo 100 viviendas de cada vez.';
      else sheet.querySelector('#g-err').textContent = '';
    };
    sheet.querySelectorAll('input, textarea').forEach((i) => i.addEventListener('input', update));
    sheet.querySelectorAll('[data-doors]').forEach((b) => b.addEventListener('click', () => { sheet.querySelector('#g-doors').value = b.dataset.doors; update(); }));
    update();
    sheet.querySelector('#g-ok').addEventListener('click', async () => {
      const ok = sheet.querySelector('#g-ok');
      ok.disabled = true;
      try {
        const { codes } = await call('units-add', { labels: labels() });
        await refresh();
        showCodes(codes);
      } catch (e) { sheet.querySelector('#g-err').textContent = errorText(e); ok.disabled = false; }
    });
  };
  draw();
}

// ¿Está alquilada la vivienda de este código? (entonces se entrega al propietario, no en el buzón)
const codeRented = (c) => !!(c.rented ?? (st?.units || []).find((u) => u.mid === c.mid)?.rented);
// Códigos recién generados
function showCodes(codes) {
  const sheet = openSheet('Códigos generados');
  sheet.innerHTML = `
    <div class="sheet-head"><h2 class="sheet-title">${codes.length === 1 ? 'Código generado' : `${codes.length} códigos generados`}</h2></div>
    <p class="note banner">${icon('info', 16)} <span>Descarga las tarjetas en PDF para dejarlas en los buzones. Puedes volver a sacarlas cuando quieras desde Documentos.</span></p>
    ${codes.some(codeRented) ? `<p class="note banner rent-note">${icon('key', 16)} <span>Alquiladas: ${esc(codes.filter(codeRented).map((c) => c.label).join(', '))}. Entrega su código al propietario, no lo dejes en el buzón (lo recogerían los inquilinos). En su tarjeta lo pone.</span></p>` : ''}
    <div class="code-list">${codes.map((c) => `<div class="code-item ${codeRented(c) ? 'rented' : ''}"><b>${esc(c.label)}${codeRented(c) ? '<small>Alquilada</small>' : ''}</b><code>${esc(c.code)}</code>
      <button class="icon-btn sm" type="button" data-copy="${esc(c.code)}" aria-label="Copiar">${icon('copy', 16)}</button></div>`).join('')}</div>
    <div class="row-btns end">
      <button class="ghost-btn" type="button" data-copy-all>${icon('copy', 18)} Copiar todos</button>
      <button class="ghost-btn" type="button" data-print>${icon('pdf', 18)} Tarjetas en PDF</button>
      <button class="done-btn" type="button" data-done>Hecho</button>
    </div>`;
  sheet.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', () => copyText(b.dataset.copy, 'Código copiado')));
  sheet.querySelector('[data-copy-all]').addEventListener('click', () => copyText(codes.map((c) => `${c.label}: ${c.code}`).join('\n'), 'Códigos copiados'));
  sheet.querySelector('[data-print]').addEventListener('click', () => downloadCards(codes));
  // Para no perderlos por un toque fuera, solo se cierra con «Hecho»
  sheet.parentElement.onclick = null;
  sheet.querySelector('[data-done]').addEventListener('click', () => confirmSheet({
    title: '¿Has guardado los códigos?', text: 'Al cerrar ya no se podrán volver a ver.', ok: 'Sí, cerrar', cancel: 'Volver',
    run: async () => {}, back: () => showCodes(codes),
  }));
}
function openUnitSheet(u) {
  const sheet = openSheet(`Vivienda ${u.label}`);
  sheet.innerHTML = `
    <div class="sheet-head"><h2 class="sheet-title">Vivienda ${esc(u.label)}</h2>
      <button class="icon-btn sm" type="button" data-close aria-label="Cerrar">${icon('close', 18)}</button></div>
    <p class="small muted">${u.role ? `${ROLE_NAME[u.role]} de la comunidad. ` : ''}${u.seen ? `Último acceso: ${when(u.seen)}.` : 'Aún no ha entrado en la app.'}</p>
    ${u.rented ? `<p class="note banner rent-note">${icon('key', 16)} <span>Está alquilada: entrega el código al propietario, no lo dejes en el buzón (lo recogerían los inquilinos).</span></p>` : ''}
    <div class="stack">
      <button class="ghost-btn" type="button" data-rent>${icon('home', 18)} ${u.rented ? 'Ya no está alquilada' : 'Marcar como alquilada'}</button>
      <button class="ghost-btn" type="button" data-rename-unit>${icon('edit', 18)} Cambiar el nombre</button>
      <button class="ghost-btn" type="button" data-code>${icon('key', 18)} Generar un código nuevo</button>
      ${u.mid !== st.me.mid && st.me.role !== 'admin' ? `<button class="ghost-btn" type="button" data-write>${icon('mail', 18)} Escribir a esta vivienda</button>` : ''}
      ${u.role ? '' : `<button class="ghost-btn ${u.blocked ? '' : 'danger'}" type="button" data-block>${icon('ban', 18)} ${u.blocked ? 'Desbloquear en el chat' : 'Bloquear en el chat'}</button>
      <button class="ghost-btn danger" type="button" data-del>${icon('trash', 18)} Eliminar la vivienda</button>`}
    </div>`;
  sheet.querySelector('[data-close]').addEventListener('click', closeSheet);
  sheet.querySelector('[data-code]').addEventListener('click', () => confirmSheet({
    title: '¿Generar un código nuevo?', text: `El código actual de la vivienda ${u.label} dejará de funcionar en todos los móviles que lo usen${u.mid === st.me.mid ? '; este seguirá dentro con el nuevo' : ''}.${u.rented ? ' Está alquilada: entrega el código nuevo al propietario, no lo dejes en el buzón.' : ''}`, ok: 'Generar',
    run: async () => {
      const { code, label } = await call('unit-code', { mid: u.mid, device: pushPref.device });
      if (u.mid === st.me.mid) { sess.code = code; persist(); }
      showCodes([{ mid: u.mid, label, code }]);
      refresh();
    },
  }));
  sheet.querySelector('[data-write]')?.addEventListener('click', () => { closeSheet(); openView('thread', u.mid); });
  sheet.querySelector('[data-rename-unit]').addEventListener('click', () => openUnitRename(u));
  sheet.querySelector('[data-rent]').addEventListener('click', async () => {
    try {
      await call('unit-rent', { mid: u.mid, rented: !u.rented });
      u.rented = !u.rented;
      await refresh();
      openUnitSheet((st.units || []).find((x) => x.mid === u.mid) || u);
      toast(u.rented ? `Vivienda ${u.label} marcada como alquilada` : `Vivienda ${u.label} ya no figura como alquilada`);
    } catch (e) { toast(errorText(e)); }
  });
  sheet.querySelector('[data-block]')?.addEventListener('click', async () => {
    try { await call('block', { mid: u.mid, blocked: !u.blocked }); closeSheet(); await refresh(); toast(u.blocked ? 'Desbloqueada' : 'Bloqueada en el chat'); } catch (e) { toast(errorText(e)); }
  });
  sheet.querySelector('[data-del]')?.addEventListener('click', () => confirmSheet({
    title: `¿Eliminar la vivienda ${u.label}?`, text: 'Su código dejará de funcionar y se borrará su conversación con la presidencia. Sus votos en encuestas abiertas dejarán de contar.', ok: 'Eliminar', danger: true,
    run: async () => { await call('unit-del', { mid: u.mid }); await refresh(); toast('Vivienda eliminada'); },
  }));
}

// Nombre de una vivienda o local (p. ej. «Local 1» → «Local izquierda»). El código no cambia.
function openUnitRename(u) {
  const sheet = openSheet('Cambiar el nombre');
  sheet.innerHTML = `
    <div class="sheet-head"><h2 class="sheet-title">Cambiar el nombre</h2>
      <button class="icon-btn sm" type="button" data-close aria-label="Cerrar">${icon('close', 18)}</button></div>
    <input class="title-input" id="ur-label" maxlength="24" value="${esc(u.label)}" autocomplete="off" />
    <p class="small muted">Es el nombre con el que se ve esta vivienda o local en el chat, en los mensajes y en los documentos. Su código sigue siendo el mismo.</p>
    <p class="form-error" id="ur-err" role="alert"></p>
    <div class="editor-actions"><button class="ghost-btn" type="button" data-back>Volver</button><button class="done-btn" type="button" id="ur-ok">Guardar</button></div>`;
  const input = sheet.querySelector('#ur-label');
  const err = sheet.querySelector('#ur-err');
  sheet.querySelector('[data-close]').addEventListener('click', closeSheet);
  sheet.querySelector('[data-back]').addEventListener('click', () => openUnitSheet(u));
  input.addEventListener('input', () => { err.textContent = ''; });
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') sheet.querySelector('#ur-ok').click(); });
  sheet.querySelector('#ur-ok').addEventListener('click', async () => {
    const label = input.value.trim();
    if (!label) { err.textContent = 'Escribe un nombre.'; return; }
    if (label === u.label) { closeSheet(); return; }
    try {
      await call('unit-rename', { mid: u.mid, label });
      closeSheet();
      await refresh();
      toast(`Ahora se llama «${label}»`);
    } catch (e) { err.textContent = errorText(e); }
  });
  setTimeout(() => input.select(), 60);
}

// Cambio de cargos: lo lanza el presidente al terminar su mandato
function openHandoverSheet() {
  const units = st.units || [];
  const cur = { pres: units.find((u) => u.role === 'pres')?.mid || '', vice: units.find((u) => u.role === 'vice')?.mid || '' };
  const sheet = openSheet('Modificar presidente');
  const options = (sel, none) => `${none ? `<option value="">${none}</option>` : ''}${units.map((u) => `<option value="${u.mid}" ${u.mid === sel ? 'selected' : ''}>Vivienda ${esc(u.label)}</option>`).join('')}`;
  sheet.innerHTML = `
    <div class="sheet-head"><h2 class="sheet-title">Nuevos cargos</h2>
      <button class="icon-btn sm" type="button" data-close aria-label="Cerrar">${icon('close', 18)}</button></div>
    <p class="small muted">Elige las viviendas que ocuparán los cargos. Si la vivienda aún no está dada de alta, añádela antes en «Viviendas».</p>
    <p class="field-label">Presidente</p>
    <select class="select" id="ho-pres">${options(cur.pres)}</select>
    <p class="field-label">Vicepresidente</p>
    <select class="select" id="ho-vice">${options(cur.vice, 'Sin vicepresidente')}</select>
    <p class="small muted">Se publicará un aviso en el tablón con los nuevos cargos. Si entra alguien nuevo en los cargos, se borrarán las conversaciones privadas con los vecinos y el chat «Presidencia»; si solo os intercambiáis los cargos, se conservan.</p>
    <p class="form-error" id="ho-err" role="alert"></p>
    <div class="editor-actions"><span></span><button class="done-btn" type="button" id="ho-ok">Confirmar cambio</button></div>`;
  sheet.querySelector('[data-close]').addEventListener('click', closeSheet);
  sheet.querySelector('#ho-ok').addEventListener('click', () => {
    const pres = sheet.querySelector('#ho-pres').value;
    const vice = sheet.querySelector('#ho-vice').value;
    const err = sheet.querySelector('#ho-err');
    if (vice && vice === pres) { err.textContent = 'El presidente y el vicepresidente deben ser viviendas distintas.'; return; }
    if (pres === cur.pres && vice === cur.vice) { err.textContent = 'No has cambiado nada.'; return; }
    const pl = units.find((u) => u.mid === pres).label;
    const vl = vice ? units.find((u) => u.mid === vice).label : '';
    const myNew = pres === st.me.mid ? 'pres' : vice === st.me.mid ? 'vice' : '';
    const change = myNew === st.me.role ? '' : myNew ? ` Tú pasarás a ser ${myNew === 'pres' ? 'presidente' : 'vicepresidente'}.` : ' Tu vivienda dejará de tener cargo y perderás los permisos de gestión.';
    confirmSheet({
      title: '¿Confirmar los nuevos cargos?',
      text: `Presidente: vivienda ${pl}. ${vice ? `Vicepresidente: vivienda ${vl}.` : 'Sin vicepresidente.'}${change}`,
      ok: 'Confirmar',
      run: async () => {
        await call('handover', { pres, vice });
        await refresh();
        if (!isAdmin()) closeView();
        else renderView();
        toast('Cargos actualizados');
      },
    });
  });
}

// ---------- Hojas (ventanas inferiores) ----------

function openSheet(label) {
  closeSheet();
  const back = document.createElement('div');
  back.className = 'sheet-backdrop';
  back.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(label)}"></div>`;
  document.body.append(back);
  back.onclick = (e) => { if (e.target === back) closeSheet(); };
  return back.firstElementChild;
}
function closeSheet() {
  document.querySelector('.sheet-backdrop')?.remove();
}
function openCenter(html) {
  closeSheet();
  const back = document.createElement('div');
  back.className = 'sheet-backdrop center';
  back.innerHTML = `<div class="sheet center-sheet" role="dialog" aria-modal="true">${html}</div>`;
  document.body.append(back);
  back.onclick = (e) => { if (e.target === back) closeSheet(); };
  return back.firstElementChild;
}
function openNotice(title, text) {
  const s = openCenter(`<span class="logo-slot">${logoSVG(56)}</span><h2 class="sheet-title">${esc(title)}</h2><p class="small">${esc(text)}</p>
    <div class="center-actions"><button class="done-btn" type="button" data-close>Entendido</button></div>`);
  s.querySelector('[data-close]').addEventListener('click', closeSheet);
}
function confirmSheet({ title, text, ok = 'Aceptar', cancel = 'Cancelar', danger = false, run, back }) {
  const s = openCenter(`<h2 class="sheet-title">${esc(title)}</h2>${text ? `<p class="small muted">${esc(text)}</p>` : ''}
    <p class="form-error" data-err role="alert"></p>
    <div class="center-actions"><button class="ghost-btn" type="button" data-no>${esc(cancel)}</button><button class="done-btn ${danger ? 'danger' : ''}" type="button" data-yes>${esc(ok)}</button></div>`);
  if (back) s.parentElement.onclick = null;
  s.querySelector('[data-no]').addEventListener('click', () => (back ? back() : closeSheet()));
  s.querySelector('[data-yes]').addEventListener('click', async (e) => {
    e.currentTarget.disabled = true;
    try {
      // `run` puede abrir otra hoja (p. ej. los códigos): solo se cierra esta si sigue abierta
      await run();
      if (s.isConnected) closeSheet();
    } catch (err) {
      s.querySelector('[data-err]').textContent = errorText(err);
      e.currentTarget.disabled = false;
    }
  });
}

// ---------- Avisos push ----------
// El servidor deja el texto de cada aviso en el buzón de este dispositivo y manda un push vacío; el
// service worker (sw.js) lo recoge y lo enseña. El identificador del dispositivo se guarda también en
// IndexedDB porque el service worker no puede leer localStorage.

const PUSH_KEY = 'micomunidad:push';
let pushPref = { device: '', on: false, ...load(PUSH_KEY, {}) };
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isAndroid = /Android/i.test(navigator.userAgent);
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const pushSupported = () => window.isSecureContext && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
// 'on' | 'off' | 'denied' | 'install' (iPhone sin instalar: Safari solo da avisos a las apps de la pantalla de inicio) | 'unsupported'
function pushState() {
  if (isIOS && !isStandalone()) return 'install';
  if (!pushSupported()) return 'unsupported';
  if (Notification.permission === 'denied') return 'denied';
  return pushPref.on && Notification.permission === 'granted' ? 'on' : 'off';
}
function kvSet(key, value) {
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open('micomunidad', 1);
      req.onupgradeneeded = () => req.result.createObjectStore('kv');
      req.onsuccess = () => {
        const tx = req.result.transaction('kv', 'readwrite');
        tx.objectStore('kv').put(value, key);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      };
      req.onerror = () => resolve(false);
    } catch (_) { resolve(false); }
  });
}
const randomHex = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map((b) => b.toString(16).padStart(2, '0')).join('');
const unb64u = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));

async function subscribePush() {
  const reg = await navigator.serviceWorker.ready;
  const { publicKey } = await api('push-key');
  let sub = await reg.pushManager.getSubscription();
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: unb64u(publicKey) });
  if (!pushPref.device) { pushPref.device = randomHex(16); save(PUSH_KEY, pushPref); }
  await api('subscribe', { code: pushCode(), device: pushPref.device, sub: sub.toJSON() });
  await kvSet('push', { device: pushPref.device });
}
async function enablePush() {
  const state = pushState();
  if (state === 'install') return openInstallSheet();
  if (state === 'unsupported') return toast('Este navegador no admite avisos');
  if (state === 'denied') return openPushHelp();
  track('/avisos-activar');
  pushPref.wanted = true;
  save(PUSH_KEY, pushPref);
  // Se pide el permiso lo primero, aún dentro del toque (iOS lo exige)
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') {
    renderHome();
    toast(perm === 'denied' ? 'Has bloqueado los avisos' : 'Avisos sin activar');
    return;
  }
  try {
    await subscribePush();
    pushPref.on = true;
    save(PUSH_KEY, pushPref);
    toast('Avisos activados');
  } catch (_) {
    toast('No se han podido activar los avisos. Inténtalo de nuevo.');
  }
  renderHome();
}
async function disablePush(quiet) {
  const device = pushPref.device;
  pushPref.on = false;
  save(PUSH_KEY, pushPref);
  kvSet('push', null);
  try { if (device) await api('unsubscribe', { device }); } catch (_) { /* sin conexión */ }
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    const sub = await reg?.pushManager.getSubscription();
    await sub?.unsubscribe();
  } catch (_) { /* nada que quitar */ }
  if (!quiet) { toast('Avisos desactivados'); renderHome(); }
}
// Al abrir la app se renueva la suscripción (las caducadas fallaban sin avisar en otras apps)
function refreshPush() {
  if (pushState() === 'on') subscribePush().catch(() => {});
}
// Al volver a la app se quitan los avisos que ya se ven dentro
async function clearNotifications() {
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    (await reg?.getNotifications())?.forEach((n) => n.close());
  } catch (_) { /* sin soporte */ }
}

function pushWhat() {
  return isAdmin()
    ? 'Te avisaremos de los mensajes y solicitudes de código de los vecinos, de los mensajes del chat, de las encuestas y del tablón.'
    : 'Te avisaremos de los anuncios del tablón, de las encuestas nuevas y sus resultados, de las respuestas y llamadas de la presidencia y de los mensajes de tus chats.';
}
function pushBannerHTML() {
  const s = pushState();
  if (s === 'on') return '';
  const t = {
    off: ['Los avisos están desactivados', 'Actívalos para enterarte al momento de anuncios, encuestas y respuestas.', 'Activar'],
    install: ['Activa los avisos', `Para recibir avisos, primero añade la app a la pantalla de inicio${isIOS ? ' del iPhone' : ''}.`, 'Cómo'],
    denied: ['Los avisos están bloqueados', 'Permite las notificaciones de esta app en los ajustes para recibir avisos.', 'Ayuda'],
    unsupported: ['Sin avisos en este navegador', 'Para recibir avisos, abre la app en Safari (iPhone) o Chrome (Android).', ''],
  }[s];
  return `
    <section class="card push-banner">
      <span class="tile-ico">${icon('bellOff', 22)}</span>
      <span class="tile-text"><b>${t[0]}</b><small>${t[1]}</small></span>
      ${t[2] ? `<button class="done-btn" type="button" data-push>${t[2]}</button>` : ''}
    </section>`;
}
// Al abrir la app, si no están activados, se piden (una vez por apertura)
let pushAsked = false;
function maybeAskPush() {
  if (pushAsked || !sess.code || !st) return;
  pushAsked = true;
  const s = pushState();
  if (s !== 'off' && s !== 'install') return;
  if (document.querySelector('.sheet-backdrop')) return; // no tapar otra ventana
  openPushAsk();
}
function openPushAsk() {
  const install = pushState() === 'install';
  const s = openCenter(`
    <span class="big-ico-sm">${icon('bell', 30, 1.4)}</span>
    <h2 class="sheet-title">Activa los avisos</h2>
    <p class="small">${pushWhat()}</p>
    ${install ? `<p class="small muted">En ${isIOS ? 'el iPhone' : 'este móvil'} los avisos solo funcionan con la app añadida a la pantalla de inicio.</p>` : ''}
    <div class="center-actions"><button class="ghost-btn" type="button" data-no>Ahora no</button><button class="done-btn" type="button" data-yes>${install ? 'Cómo hacerlo' : 'Activar avisos'}</button></div>`);
  s.querySelector('[data-no]').addEventListener('click', closeSheet);
  s.querySelector('[data-yes]').addEventListener('click', () => { closeSheet(); enablePush(); });
}
function openPushSheet() {
  const s = pushState();
  const sheet = openCenter(`
    <span class="big-ico-sm">${icon(s === 'on' ? 'bell' : 'bellOff', 30, 1.4)}</span>
    <h2 class="sheet-title">Avisos ${s === 'on' ? 'activados' : 'desactivados'}</h2>
    <p class="small">${pushWhat()}</p>
    ${s === 'denied' ? '<p class="small muted">Están bloqueados en los ajustes: permite las notificaciones de esta app para poder activarlos.</p>' : ''}
    ${s === 'install' ? '<p class="small muted">Primero añade la app a la pantalla de inicio y ábrela desde su icono.</p>' : ''}
    ${s === 'unsupported' ? '<p class="small muted">Este navegador no admite avisos.</p>' : ''}
    <div class="center-actions">
      <button class="ghost-btn" type="button" data-close>Cerrar</button>
      ${s === 'on' ? '<button class="done-btn danger" type="button" data-off>Desactivar</button>'
      : s === 'unsupported' ? '' : `<button class="done-btn" type="button" data-on>${s === 'install' ? 'Cómo hacerlo' : s === 'denied' ? 'Ayuda' : 'Activar'}</button>`}
    </div>`);
  sheet.querySelector('[data-close]').addEventListener('click', closeSheet);
  sheet.querySelector('[data-off]')?.addEventListener('click', () => { closeSheet(); disablePush(); });
  sheet.querySelector('[data-on]')?.addEventListener('click', () => { closeSheet(); enablePush(); });
}
// El sistema ya tiene los avisos bloqueados: ninguna web puede volver a preguntar (lo impiden los
// navegadores); solo se cambia en los ajustes. Al volver a la app con el permiso dado, se activan solos.
function openPushHelp() {
  pushPref.wanted = true;
  save(PUSH_KEY, pushPref);
  const steps = isIOS
    ? ['Abre Ajustes del iPhone › Notificaciones.', 'Busca «Mi comunidad» y activa «Permitir notificaciones».', 'Vuelve a la app: los avisos se activarán solos.']
    : isAndroid && isStandalone()
      ? ['Mantén pulsado el icono de la app › «Información de la aplicación» (o Ajustes › Aplicaciones › Mi comunidad).', 'Entra en «Notificaciones» y actívalas.', 'Vuelve a la app: los avisos se activarán solos.']
      : isAndroid
        ? ['En Chrome, toca el icono a la izquierda de la dirección (o ⋮ › Ajustes › Configuración de sitios › Notificaciones).', 'Busca esta web y elige «Permitir».', 'Vuelve a la app: los avisos se activarán solos.']
        : ['Toca el candado o el icono de ajustes junto a la dirección.', 'En «Notificaciones», elige «Permitir».', 'Vuelve a la app: los avisos se activarán solos.'];
  const s = openCenter(`
    <span class="big-ico-sm">${icon('bellOff', 30, 1.4)}</span>
    <h2 class="sheet-title">Avisos bloqueados</h2>
    <p class="small">Este móvil tiene bloqueados los avisos de la app (se bloquean si alguna vez se pulsó «Bloquear» o «No permitir»). Por seguridad, una vez bloqueados la app ya no puede volver a preguntar: hay que permitirlos en los ajustes.</p>
    <ol class="install-steps">${steps.map((t, i) => `<li><span class="step-icon">${i + 1}</span><span>${esc(t)}</span></li>`).join('')}</ol>
    <div class="center-actions"><button class="done-btn" type="button" data-close>Entendido</button></div>`);
  s.querySelector('[data-close]').addEventListener('click', closeSheet);
}
// Si se pidió activar los avisos y el permiso ya está dado (p. ej. tras cambiarlo en los ajustes), se activan
async function resumePush() {
  if (!pushPref.wanted || pushPref.on || !sess.code || !pushSupported() || Notification.permission !== 'granted') return;
  try {
    await subscribePush();
    pushPref.on = true;
    save(PUSH_KEY, pushPref);
    toast('Avisos activados');
    renderHome();
  } catch (_) { /* se intentará la próxima vez */ }
}
// first: aviso al abrir la app en el navegador del móvil (como en las otras apps), con «No mostrar más».
// then: lo que se abre al cerrarlo (por ejemplo, la solicitud del código si llegó con el enlace).
const INSTALL_HINT_KEY = 'micomunidad:installHint';
function openInstallSheet(first = false, then = null) {
  const steps = isIOS
    ? [['share', 'Pulsa el botón <b>Compartir</b> de Safari (abajo en el iPhone, arriba en el iPad).'],
      ['plus', 'Elige <b>Añadir a pantalla de inicio</b> y pulsa <b>Añadir</b>.'],
      ['bell', first ? 'Ábrela desde su icono, junto a tus apps. Así también podrás recibir avisos.' : 'Abre la app desde su icono y pulsa <b>Activar avisos</b>.']]
    : [['dots', 'Pulsa el menú <b>⋮</b> del navegador, arriba a la derecha.'],
      ['plus', 'Elige <b>Instalar aplicación</b> o <b>Añadir a pantalla de inicio</b>.'],
      ['bell', first ? 'Confirma con <b>Instalar</b> y ábrela desde su icono, junto a tus apps.' : 'Abre la app desde su icono y pulsa <b>Activar avisos</b>.']];
  const s = openCenter(`
    <span class="logo-slot">${logoSVG(56)}</span>
    <h2 class="sheet-title">Añade la app a tu pantalla de inicio</h2>
    ${first ? '<p class="small muted">Así la abrirás como una app más, a pantalla completa y con un solo toque.</p>' : ''}
    <ol class="install-steps">${steps.map(([ic, t]) => `<li><span class="step-icon">${icon(ic, 20, 1.5)}</span><span>${t}</span></li>`).join('')}</ol>
    ${first ? '<label class="no-more"><input type="checkbox" data-no-more /> No mostrar más</label>' : ''}
    <div class="center-actions"><button class="done-btn" type="button" data-close>${first ? 'Aceptar' : 'Entendido'}</button></div>`);
  s.querySelector('[data-close]').addEventListener('click', () => {
    if (s.querySelector('[data-no-more]')?.checked) save(INSTALL_HINT_KEY, 'off');
    closeSheet();
    then?.();
  });
}
// Al abrir la app en el navegador de un móvil (sin instalar), se explica cómo añadirla a la pantalla de inicio
function maybeShowInstallHint(then = null) {
  if (!(isIOS || isAndroid) || isStandalone() || load(INSTALL_HINT_KEY, null) === 'off') return then?.();
  pushAsked = true; // el aviso de activar avisos ya lo explica: no se pide además en esta apertura
  openInstallSheet(true, then);
}

// Abrir una sección desde un aviso (?go=… o mensaje del service worker)
function goTo(go) {
  if (!go || !st) return;
  closeSheet();
  if (st.me.role === 'admin' && parked?.code && go !== 'admin') { switchProfile(true); linkGo = go; return; } // los avisos son del perfil de vecino
  if (st.me.role === 'admin' && /^(thread|chat|contact|threads|rooms)/.test(go)) return; // el administrador de la app no entra en chats
  if (go.startsWith('thread:')) { if (isAdmin()) openView('thread', go.slice(7)); return; }
  if (go.startsWith('chat:')) { if (roomById(go.slice(5))) openView('chat', go.slice(5)); else openChats(); return; }
  if (go === 'chat') { openChats(); return; }
  if (go === 'admin' && !isAdmin()) return;
  if (go === 'contact' && isAdmin()) return openView('threads');
  if (go === 'firmas') { openSignRequest(myPendingSigs()[0]); return; }
  if (go === 'acta') { if (isAdmin()) openActa(); return; }
  if (VIEW_TITLES[go] !== undefined) openView(go);
}

// ---------- Archivos (tablón) ----------

const FILE_CHUNK = 1200000;              // trozos de ≈1,2 MB en base64 (lo que acepta la base de datos en una llamada)
const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB por archivo
function bytesToB64(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
function b64ToBytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
const fmtSize = (n) => (n < 1048576 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1048576).toFixed(1).replace('.', ',')} MB`);
const slugify = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
async function uploadFile(name, type, bytes, onProgress) {
  const b64 = bytesToB64(bytes);
  const parts = Math.max(1, Math.ceil(b64.length / FILE_CHUNK));
  const fid = randomHex(16);
  for (let i = 0; i < parts; i++) {
    await call('file-put', { fid, part: i, parts, data: b64.slice(i * FILE_CHUNK, (i + 1) * FILE_CHUNK) });
    onProgress?.((i + 1) / parts);
  }
  return { fid, parts, name, type: type || 'application/octet-stream', size: bytes.length };
}
const fileCache = new Map();
async function fetchFile(f) {
  if (fileCache.has(f.fid)) return fileCache.get(f.fid);
  let b64 = '';
  for (let i = 0; i < f.parts; i++) b64 += (await call('file-get', { fid: f.fid, part: i })).data;
  const bytes = b64ToBytes(b64);
  if (bytes.length < 4e6) fileCache.set(f.fid, bytes);
  return bytes;
}
// Entrega un archivo al usuario: en el móvil, menú Compartir (Guardar en Archivos, Imprimir, abrir…);
// en el ordenador, descarga. Si el móvil exige un toque nuevo (tras descargarlo), se pide con un botón.
async function deliverFile(bytes, name, type) {
  const blob = new Blob([bytes], { type: type || 'application/octet-stream' });
  const file = new File([blob], name, { type: blob.type });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: name }); return; } catch (e) {
      if (e.name === 'AbortError') return;
      if (e.name === 'NotAllowedError') {
        const s = openCenter(`<span class="big-ico-sm">${icon('pdf', 30, 1.4)}</span><h2 class="sheet-title">${esc(name)}</h2><p class="small muted">${fmtSize(bytes.length)}</p>
          <div class="center-actions"><button class="ghost-btn" type="button" data-no>Cerrar</button><button class="done-btn" type="button" data-yes>Abrir o guardar</button></div>`);
        s.querySelector('[data-no]').addEventListener('click', closeSheet);
        s.querySelector('[data-yes]').addEventListener('click', async () => { closeSheet(); try { await navigator.share({ files: [file], title: name }); } catch (_) { /* cancelado */ } });
        return;
      }
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60e3);
}

// ---------- Icono de la comunidad ----------
// Lo elige el presidente de su galería; sale arriba en la app y en todos los PDF junto al nombre.

const ICON_KEY = 'micomunidad:icon';
const ICON_PX = 360;
let comIcon = load(ICON_KEY, null); // { v, data }
async function syncIcon() {
  const v = st?.community?.iconV || 0;
  if (!v) { if (comIcon) { comIcon = null; save(ICON_KEY, null); setBrand(); } return; }
  if (comIcon?.v === v) return;
  try {
    const r = await call('icon-get');
    comIcon = r.data ? { v: r.v, data: r.data } : null;
    save(ICON_KEY, comIcon);
    setBrand();
    if (view?.name === 'admin') renderView();
  } catch (_) { /* se intentará en la próxima actualización */ }
}
// Recorta la imagen al centro en cuadrado, fondo blanco, JPEG pequeño
function imageToIcon(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = c.height = ICON_PX;
      const g = c.getContext('2d');
      g.fillStyle = '#fff';
      g.fillRect(0, 0, ICON_PX, ICON_PX);
      const side = Math.min(img.naturalWidth, img.naturalHeight);
      g.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, ICON_PX, ICON_PX);
      URL.revokeObjectURL(url);
      let q = 0.86;
      let data = c.toDataURL('image/jpeg', q);
      while (data.length > 150000 && q > 0.4) { q -= 0.1; data = c.toDataURL('image/jpeg', q); }
      resolve(data);
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('img')); };
    img.src = url;
  });
}
function pickIcon() {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.addEventListener('change', async () => {
    const f = input.files[0];
    if (!f) return;
    try {
      const data = await imageToIcon(f);
      const r = await call('icon-set', { data });
      comIcon = { v: r.v, data };
      save(ICON_KEY, comIcon);
      st.community.iconV = r.v;
      setBrand();
      renderView();
      toast('Icono de la comunidad guardado');
    } catch (e) { toast(e.status ? errorText(e) : 'No se ha podido leer la imagen'); }
  });
  input.click();
}

// ---------- PDF (sin librerías) ----------
// Se escribe el PDF a mano con las fuentes estándar (Helvetica y Courier) y, si hay, el icono de la
// comunidad como imagen JPEG.

const HELV = [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556,
  278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944,
  667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556,
  500, 722, 500, 500, 500, 334, 260, 334, 584]; // anchos de Helvetica (1/1000 del cuerpo), caracteres 32–126
const HELV_EXTRA = { 'º': 365, 'ª': 370, '«': 556, '»': 556, '¿': 611, '¡': 333, '·': 278, '—': 1000, '–': 556, '€': 556, '…': 1000, '•': 350, '“': 333, '”': 333, '‘': 222, '’': 222, '›': 333 };
const WINANSI = { '€': 0x80, '…': 0x85, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '•': 0x95, '–': 0x96, '—': 0x97, '›': 0x9b };
function charWidth(ch) {
  if (HELV_EXTRA[ch]) return HELV_EXTRA[ch];
  let c = ch.charCodeAt(0);
  if (c > 126) c = ch.normalize('NFD').charCodeAt(0);
  return HELV[c - 32] || 556;
}
const textWidth = (s, size, bold) => [...s].reduce((w, ch) => w + charWidth(ch), 0) * size / 1000 * (bold ? 1.07 : 1);
function pdfStr(s) {
  let out = '';
  for (const ch of s) {
    let c = WINANSI[ch] || ch.charCodeAt(0);
    if (c > 255) c = 63; // ?
    if (c === 40 || c === 41 || c === 92) out += `\\${ch}`;
    else if (c < 32 || c > 126) out += `\\${c.toString(8).padStart(3, '0')}`;
    else out += ch;
  }
  return `(${out})`;
}
function wrapText(s, size, maxW, bold) {
  const lines = [];
  let line = '';
  for (const word of String(s).split(/\s+/).filter(Boolean)) {
    const test = line ? `${line} ${word}` : word;
    if (textWidth(test, size, bold) > maxW && line) { lines.push(line); line = word; } else line = test;
  }
  if (line) lines.push(line);
  return lines.length ? lines : [''];
}
const fx = (n) => String(Math.round(n * 100) / 100);
const BLUE = '0.145 0.388 0.922';
const LIGHT = '0.376 0.647 0.98';
const NAVY = '0.1 0.18 0.36';
const INK = '0.11 0.12 0.15';
const GREY = '0.42 0.45 0.5';
const PAGE_W = 595.28;
const PAGE_H = 841.89;
const circlePath = (cx, cy, r) => {
  const k = 0.5523 * r;
  return `${fx(cx + r)} ${fx(cy)} m ${fx(cx + r)} ${fx(cy + k)} ${fx(cx + k)} ${fx(cy + r)} ${fx(cx)} ${fx(cy + r)} c ${fx(cx - k)} ${fx(cy + r)} ${fx(cx - r)} ${fx(cy + k)} ${fx(cx - r)} ${fx(cy)} c `
    + `${fx(cx - r)} ${fx(cy - k)} ${fx(cx - k)} ${fx(cy - r)} ${fx(cx)} ${fx(cy - r)} c ${fx(cx + k)} ${fx(cy - r)} ${fx(cx + r)} ${fx(cy - k)} ${fx(cx + r)} ${fx(cy)} c`;
};
const textOp = (x, y, s, size, font = 'F1', color = '') => `${color ? `${color} rg ` : ''}BT /${font} ${fx(size)} Tf ${fx(x)} ${fx(y)} Td ${pdfStr(s)} Tj ET`;

class Pdf {
  constructor() { this.pages = []; this.images = []; this.page = null; }
  addPage() { this.page = []; this.pages.push(this.page); }
  op(s) { this.page.push(s); }
  text(x, y, s, size, font, color) { this.op(textOp(x, y, s, size, font, color)); }
  center(cx, y, s, size, font = 'F1', color) { this.text(cx - textWidth(s, size, font === 'F2') / 2, y, s, size, font, color); }
  right(rx, y, s, size, font = 'F1', color) { this.text(rx - textWidth(s, size, font === 'F2'), y, s, size, font, color); }
  addImage(bytes, w, h) { this.images.push({ bytes, w, h }); return `Im${this.images.length}`; }
  build() {
    const enc = new TextEncoder();
    const chunks = [];
    const offs = [];
    let len = 0;
    const push = (x) => { const b = typeof x === 'string' ? enc.encode(x) : x; chunks.push(b); len += b.length; };
    const obj = (id, parts) => { offs[id] = len; push(`${id} 0 obj\n`); [].concat(parts).forEach(push); push('\nendobj\n'); };
    const imgBase = 7;
    const pageBase = imgBase + this.images.length;
    push('%PDF-1.4\n');
    push(new Uint8Array([37, 226, 227, 207, 211, 10]));
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
    obj(2, `<< /Type /Pages /Kids [${this.pages.map((_, i) => `${pageBase + i * 2} 0 R`).join(' ')}] /Count ${this.pages.length} >>`);
    ['Helvetica', 'Helvetica-Bold', 'Courier-Bold', 'Helvetica-Oblique'].forEach((f, i) => obj(3 + i, `<< /Type /Font /Subtype /Type1 /BaseFont /${f} /Encoding /WinAnsiEncoding >>`));
    this.images.forEach((im, i) => obj(imgBase + i, [`<< /Type /XObject /Subtype /Image /Width ${im.w} /Height ${im.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${im.bytes.length} >>\nstream\n`, im.bytes, '\nendstream']));
    const xobj = this.images.length ? `/XObject << ${this.images.map((_, i) => `/Im${i + 1} ${imgBase + i} 0 R`).join(' ')} >>` : '';
    this.pages.forEach((ops, i) => {
      const id = pageBase + i * 2;
      const content = ops.join('\n'); // solo ASCII: longitud = bytes
      obj(id, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R /F4 6 0 R >> ${xobj} >> /Contents ${id + 1} 0 R >>`);
      obj(id + 1, `<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
    });
    const total = pageBase + this.pages.length * 2;
    const xref = len;
    let tail = `xref\n0 ${total}\n0000000000 65535 f \n`;
    for (let i = 1; i < total; i++) tail += `${String(offs[i]).padStart(10, '0')} 00000 n \n`;
    tail += `trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
    push(tail);
    const out = new Uint8Array(len);
    let p = 0;
    chunks.forEach((c) => { out.set(c, p); p += c.length; });
    return out;
  }
}

// Logo de la app (si la comunidad no tiene icono), con la esquina superior izquierda en (x, top)
function pdfLogo(x, top, size) {
  const s = size / 120;
  const arc = [];
  for (let a = -90; a <= 150; a += 4) arc.push(`${fx(60 + 52 * Math.cos(a * Math.PI / 180))} ${fx(60 + 52 * Math.sin(a * Math.PI / 180))} ${arc.length ? 'l' : 'm'}`);
  const rect = (rx, ry) => `${rx} ${ry} 7 6 re`;
  return [
    `q ${fx(s)} 0 0 ${fx(-s)} ${fx(x)} ${fx(top)} cm 1 J 1 j`,
    `${LIGHT} RG 1.2 w ${circlePath(60, 60, 52)} S`,
    `[2 5] 0 d 0.8 w ${circlePath(60, 60, 42)} S [] 0 d`,
    `${BLUE} RG 3 w ${arc.join(' ')} S`,
    `${LIGHT} rg ${circlePath(14.97, 86, 3)} f`,
    `${BLUE} RG 1.8 w 40 84 m 40 44 l 60 32 l 80 44 l 80 84 l S`,
    '1.4 w 32 84 m 88 84 l S 54 84 m 54 73 l 66 73 l 66 84 l S',
    `1.2 w ${rect(46, 49)} ${rect(67, 49)} ${rect(46, 61)} ${rect(56.5, 61)} S`,
    `${LIGHT} rg ${rect(56.5, 49)} f ${BLUE} rg ${rect(67, 61)} f`,
    'Q',
  ].join('\n');
}
// Emblema de la comunidad: su icono en un círculo, o el logo de la app
function pdfEmblem(pdf, x, top, size) {
  if (!comIcon?.data) { pdf.op(pdfLogo(x, top, size)); return; }
  if (!pdf.iconName) pdf.iconName = pdf.addImage(b64ToBytes(comIcon.data.split(',')[1]), ICON_PX, ICON_PX);
  const r = size / 2;
  pdf.op(`q ${circlePath(x + r, top - r, r)} W n q ${fx(size)} 0 0 ${fx(size)} ${fx(x)} ${fx(top - size)} cm /${pdf.iconName} Do Q Q`);
  pdf.op(`${NAVY} RG 0.7 w ${circlePath(x + r, top - r, r)} S`);
}

const WEEKDAYS_FULL = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MONTHS_FULL = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
function parseDay(v) { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
const longDate = (d) => `${WEEKDAYS_FULL[d.getDay()]}, ${d.getDate()} de ${MONTHS_FULL[d.getMonth()]} de ${d.getFullYear()}`;
const plainDate = (d) => `${d.getDate()} de ${MONTHS_FULL[d.getMonth()]} de ${d.getFullYear()}`;
const isoDay = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const appUrl = () => `${location.host}${location.pathname}`.replace(/\/$/, '');

// ----- Tarjetas de los códigos: un A4 con cuatro (A6) para recortar y dejar en cada buzón -----

function pdfCard(pdf, x0, top, w, h, c, info) {
  const cx = x0 + w / 2;
  if (codeRented(c)) {
    // Recordatorio para quien reparte: esta tarjeta no va al buzón
    const t1 = 'VIVIENDA ALQUILADA';
    const t2 = 'Entregar al propietario, no dejar en el buzón';
    pdf.op(`0.86 0.15 0.15 rg ${fx(x0 + 14)} ${fx(top - 34)} ${fx(w - 28)} 24 re f`);
    pdf.center(cx, top - 21, t1, 8, 'F2', '1 1 1');
    pdf.center(cx, top - 30.5, t2, 6.8, 'F1', '1 1 1');
  }
  let y = top - (codeRented(c) ? 40 : 24);
  pdfEmblem(pdf, cx - 24, y, 48);
  y -= 64;
  wrapText(info.name.toUpperCase(), 9.5, w - 50, true).slice(0, 2).forEach((l) => { pdf.center(cx, y, l, 9.5, 'F2', NAVY); y -= 12; });
  y -= 12;
  pdf.center(cx, y, c.label, 22, 'F2', INK);
  y -= 20;
  pdf.center(cx, y, 'CÓDIGO DE ACCESO DE LA VIVIENDA', 7.5, 'F1', GREY);
  y -= 8;
  const bw = w - 70;
  const bh = 30;
  pdf.op(`${BLUE} RG 0.8 w ${fx(cx - bw / 2)} ${fx(y - bh)} ${fx(bw)} ${fx(bh)} re S`);
  const cw = c.code.length * 0.6 * 17;
  pdf.text(cx - cw / 2, y - bh + 10, c.code, 17, 'F3', BLUE);
  y -= bh + 18;
  const left = x0 + 24;
  const maxW = w - 48;
  const para = (title, text) => {
    pdf.text(left, y, title, 9.6, 'F2', INK);
    y -= 12.5;
    wrapText(text, 9.2, maxW).forEach((l) => { pdf.text(left, y, l, 9.2, 'F1', '0.2 0.21 0.24'); y -= 12; });
    y -= 8;
  };
  const rented = codeRented(c);
  if (rented) para('Código del propietario, intransferible', 'Esta vivienda está alquilada: el código es para el propietario, que es quien vota y recibe la información de la comunidad. No lo compartas ni lo publiques.');
  else para('Código de tu vivienda, intransferible', 'Pueden usarlo todas las personas que viven en ella, cada una en su móvil: todo lo que hagáis cuenta como la misma vivienda (un solo voto). No lo compartas fuera de casa ni lo publiques.');
  para('Cómo entrar', `Abre ${info.url} en el móvil, pulsa «Ya tengo mi código» y escríbelo. Puedes añadir la app a la pantalla de inicio para tenerla a mano.`);
  para('¿Lo has perdido o lo has olvidado?', rented
    ? `Pídeselo a la presidencia o solicítalo desde la app con el código de la comunidad ${info.pub}. Te entregaremos uno nuevo y el anterior dejará de funcionar.`
    : `Vuelve a solicitarlo desde la app en «Solicitar mi código», con el código de la comunidad ${info.pub}. Te dejaremos uno nuevo en tu buzón y el anterior dejará de funcionar.`);
  pdf.center(cx, top - h + 14, `Entregado el ${info.date} · La presidencia`, 6.5, 'F1', GREY);
}
function cardsDoc(codes) {
  const W = PAGE_W / 2;
  const H = PAGE_H / 2;
  const info = { name: st.community.name, pub: st.community.pub, url: appUrl(), date: plainDate(new Date()) };
  const pdf = new Pdf();
  for (let i = 0; i < codes.length; i += 4) {
    pdf.addPage();
    pdf.op(`0.6 G 0.5 w [4 3] 0 d ${fx(W)} 0 m ${fx(W)} ${PAGE_H} l S 0 ${fx(H)} m ${PAGE_W} ${fx(H)} l S [] 0 d`);
    codes.slice(i, i + 4).forEach((c, j) => pdfCard(pdf, (j % 2) * W, PAGE_H - Math.floor(j / 2) * H, W, H, c, info));
  }
  return pdf;
}
const cardsPDF = (codes) => cardsDoc(codes).build();
async function downloadCards(codes) {
  track('/tarjetas-pdf');
  const name = `codigos-${slugify(st.community.name) || 'comunidad'}${codes.length === 1 ? `-${slugify(codes[0].label)}` : ''}.pdf`;
  await openPdfViewer(cardsDoc(codes), name);
}

// ----- Documentos formales: cabecera con icono y nombre, letra grande y pie con página -----

const ML = 62;
const CW = PAGE_W - ML * 2;
const TOP = PAGE_H - 54;
const BOTTOM = 74;
const BODY = 12.5;  // cuerpo de texto: legible pegado en el portal
const LEAD = 18.5;

function formalDoc(spec) {
  const pdf = new Pdf();
  const name = st.community.name;
  let y = 0;
  const header = () => {
    pdf.addPage();
    pdfEmblem(pdf, ML, TOP, 50);
    const lines = wrapText(name, 16, CW - 66, true).slice(0, 2);
    let ny = TOP - 30 + (lines.length - 1) * 9.5;
    lines.forEach((l) => { pdf.text(ML + 64, ny, l, 16, 'F2', NAVY); ny -= 19; });
    pdf.op(`${NAVY} RG 1.3 w ${ML} ${fx(TOP - 64)} m ${fx(PAGE_W - ML)} ${fx(TOP - 64)} l S 0.4 w ${ML} ${fx(TOP - 67.5)} m ${fx(PAGE_W - ML)} ${fx(TOP - 67.5)} l S`);
    y = TOP - 104;
  };
  const ensure = (h) => { if (y - h < BOTTOM) header(); };
  const paragraph = (text, { size = BODY, lead = LEAD, font = 'F1', color = INK, x = ML, width = CW, after = 9 } = {}) => {
    for (const par of String(text).split('\n')) {
      if (!par.trim()) { y -= lead * 0.5; continue; }
      for (const l of wrapText(par, size, width, font === 'F2')) { ensure(lead); pdf.text(x, y, l, size, font, color); y -= lead; }
    }
    y -= after;
  };
  header();
  // Título
  const tl = wrapText(spec.title.toUpperCase(), 19, CW - 20, true);
  ensure(tl.length * 25 + 30);
  tl.forEach((l) => { pdf.center(PAGE_W / 2, y, l, 19, 'F2', NAVY); y -= 25; });
  if (spec.subtitle) { wrapText(spec.subtitle, 13, CW - 40).forEach((l) => { pdf.center(PAGE_W / 2, y, l, 13, 'F1', GREY); y -= 18; }); }
  pdf.op(`${LIGHT} RG 1 w ${fx(PAGE_W / 2 - 30)} ${fx(y + 2)} m ${fx(PAGE_W / 2 + 30)} ${fx(y + 2)} l S`);
  y -= 26;

  for (const b of spec.blocks) {
    if (b.t === 'p') paragraph(b.text, b);
    else if (b.t === 'note') paragraph(b.text, { size: 10.5, lead: 15, font: 'F4', color: GREY, after: 8 });
    else if (b.t === 'gap') y -= b.h || 10;
    else if (b.t === 'h') {
      ensure(56);
      y -= 6;
      pdf.text(ML, y, b.text.toUpperCase(), 12.5, 'F2', NAVY);
      pdf.op(`${LIGHT} RG 0.8 w ${ML} ${fx(y - 6)} m ${fx(ML + textWidth(b.text.toUpperCase(), 12.5, true))} ${fx(y - 6)} l S`);
      y -= 26;
    } else if (b.t === 'fields') {
      const LW = 170;
      const rows = b.rows.filter((r) => r[1]).map(([k, v]) => [k, wrapText(v, BODY + 0.5, CW - LW - 14, true)]);
      if (!rows.length) continue;
      const hgt = rows.reduce((h, r) => h + r[1].length * LEAD + 8, 0) + 6;
      ensure(hgt);
      const y0 = y + 14;
      pdf.op(`0.95 0.96 0.98 rg ${ML} ${fx(y0 - hgt)} ${fx(CW)} ${fx(hgt)} re f ${NAVY} rg ${ML} ${fx(y0 - hgt)} 3 ${fx(hgt)} re f`);
      rows.forEach(([k, lines]) => {
        pdf.text(ML + 16, y, k, BODY, 'F1', GREY);
        lines.forEach((l) => { pdf.text(ML + LW, y, l, BODY + 0.5, 'F2', INK); y -= LEAD; });
        y -= 8;
      });
      y -= 16;
    } else if (b.t === 'list') {
      const items = b.items.filter(Boolean);
      items.forEach((it, i) => {
        const ind = b.indent || 0;
        const lines = wrapText(it, BODY, CW - 30 - ind);
        ensure(Math.min(lines.length, 2) * LEAD);
        pdf.text(ML + 4 + ind, y, b.bullets ? '•' : `${i + 1}.`, BODY, 'F2', NAVY);
        lines.forEach((l) => { ensure(LEAD); pdf.text(ML + 30 + ind, y, l, BODY, 'F1', INK); y -= LEAD; });
        y -= 5;
      });
      y -= 8;
    } else if (b.t === 'big') {
      // Recuadro destacado (enlace de la app, código de la comunidad)
      const size = b.size || 22;
      const lines = wrapText(b.text, size, CW - 50, true);
      const hgt = (lines.length - 1) * (size + 8) + size * 0.72 + 30;
      ensure(hgt + 16);
      const top = y + 2;
      pdf.op(`${BLUE} RG 1.4 w 0.94 0.96 1 rg ${fx(ML + 10)} ${fx(top - hgt)} ${fx(CW - 20)} ${fx(hgt)} re B`);
      let by = top - 15 - size * 0.72;
      lines.forEach((l) => { pdf.center(PAGE_W / 2, by, l, size, b.mono ? 'F3' : 'F2', BLUE); by -= size + 8; });
      y = top - hgt - 16;
    } else if (b.t === 'step') {
      const lines = wrapText(b.text, 13.5, CW - 46);
      ensure(lines.length * 20 + 10);
      pdf.op(`${NAVY} rg ${circlePath(ML + 13, y + 4.5, 13)} f`);
      pdf.center(ML + 13, y, String(b.n), 13, 'F2', '1 1 1');
      lines.forEach((l) => { pdf.text(ML + 40, y, l, 13.5, 'F1', INK); y -= 20; });
      y -= 6;
    } else if (b.t === 'point') {
      // Punto del acta: número y título en negrita y, debajo, lo tratado
      ensure(LEAD * 3);
      const tl = wrapText(`${b.n}. ${b.title}`, BODY, CW, true);
      tl.forEach((l) => { ensure(LEAD); pdf.text(ML, y, l, BODY, 'F2', NAVY); y -= LEAD; });
      paragraph(b.text, { x: ML + 16, width: CW - 16, after: 12 });
    } else if (b.t === 'sign2') {
      // Dos firmas: visto bueno del presidente y secretario
      const tall = b.leftImg || b.rightImg;
      if (y - (tall ? 120 : 90) < 44) header();
      y -= tall ? 82 : 56;
      pdfSignature(pdf, b.leftImg, ML + 100, y + 16);
      pdfSignature(pdf, b.rightImg, PAGE_W - ML - 100, y + 16);
      pdf.op(`${GREY} RG 0.6 w ${fx(ML)} ${fx(y + 14)} m ${fx(ML + 200)} ${fx(y + 14)} l S ${fx(PAGE_W - ML - 200)} ${fx(y + 14)} m ${fx(PAGE_W - ML)} ${fx(y + 14)} l S`);
      pdf.center(ML + 100, y, b.left, BODY, 'F2', INK);
      pdf.center(PAGE_W - ML - 100, y, b.right, BODY, 'F2', INK);
      y -= 24;
    } else if (b.t === 'close') {
      if (y - (b.img ? 120 : 72) < 44) header(); // la firma puede bajar algo más que el texto, hasta encima del pie
      y -= 8;
      const when = `${b.place ? `En ${b.place}, a` : 'A'} ${plainDate(new Date())}.`;
      pdf.right(PAGE_W - ML, y, when, BODY, 'F1', INK);
      y -= b.img ? 94 : 46;
      pdfSignature(pdf, b.img, PAGE_W - ML - 100, y + 16);
      pdf.op(`${GREY} RG 0.6 w ${fx(PAGE_W - ML - 200)} ${fx(y + 14)} m ${fx(PAGE_W - ML)} ${fx(y + 14)} l S`);
      pdf.center(PAGE_W - ML - 100, y, b.sign || 'La Presidencia', BODY, 'F2', INK);
      y -= 24;
    } else if (b.t === 'slip') {
      // Autorización de representación para recortar
      if (y - 250 < BOTTOM) header(); else y -= 18;
      pdf.op(`${GREY} RG 0.6 w [5 4] 0 d ${ML} ${fx(y)} m ${fx(PAGE_W - ML)} ${fx(y)} l S [] 0 d`);
      pdf.center(PAGE_W / 2, y - 12, 'recortar por aquí', 8, 'F4', GREY);
      y -= 40;
      pdf.center(PAGE_W / 2, y, 'AUTORIZACIÓN DE REPRESENTACIÓN', 13.5, 'F2', NAVY);
      y -= 28;
      const blank = '______________________________';
      paragraph(`D./D.ª ${blank}, propietario/a de la vivienda __________, autoriza a D./D.ª ${blank} para que le represente en la ${b.meeting} de ${name}${b.date ? ` convocada para el ${b.date}` : ''}, con plenas facultades para deliberar y votar en todos los puntos del orden del día.`, { lead: 21 });
      y -= 6;
      paragraph('En ____________________, a ____ de ____________________ de ________.', { after: 26 });
      pdf.text(ML, y, 'Firma del propietario/a:', BODY, 'F1', INK);
      pdf.text(ML + CW / 2 + 10, y, 'Firma del representante:', BODY, 'F1', INK);
      y -= 40;
    } else if (b.t === 'attend') {
      attendTable(pdf, b, () => y, (v) => { y = v; }, header);
    }
  }
  // Pie en cada página: nombre de la comunidad y número de página
  const n = pdf.pages.length;
  pdf.pages.forEach((ops, i) => {
    ops.push(`${GREY} RG 0.4 w ${ML} 50 m ${fx(PAGE_W - ML)} 50 l S`);
    ops.push(textOp(ML, 36, name, 9, 'F1', GREY));
    const pg = `Página ${i + 1} de ${n}`;
    ops.push(textOp(PAGE_W - ML - textWidth(pg, 9), 36, pg, 9, 'F1', GREY));
  });
  return pdf;
}
const formalPDF = (spec) => formalDoc(spec).build();

// Tabla de asistencia: vivienda, presente, representado, quién le representa y firma
function attendTable(pdf, b, getY, setY, header) {
  const cols = [['Vivienda', 92], ['Presente', 62], ['Representado', 84], ['Representado por', 150], ['Firma', CW - 92 - 62 - 84 - 150]];
  const RH = 27;
  let y = getY();
  const head = () => {
    const top = y + 16;
    pdf.op(`${NAVY} rg ${ML} ${fx(top - 26)} ${fx(CW)} 26 re f`);
    let x = ML;
    cols.forEach(([t, w]) => { pdf.center(x + w / 2, top - 17, t, 10.5, 'F2', '1 1 1'); x += w; });
    y -= 26;
  };
  head();
  b.units.forEach((u, i) => {
    if (y - RH < BOTTOM) { setY(y); header(); y = getY(); head(); }
    const top = y + 16;
    if (i % 2) pdf.op(`0.95 0.96 0.98 rg ${ML} ${fx(top - RH)} ${fx(CW)} ${RH} re f`);
    pdf.op(`0.75 0.78 0.83 RG 0.5 w ${ML} ${fx(top - RH)} m ${fx(ML + CW)} ${fx(top - RH)} l S`);
    pdf.text(ML + 8, top - 18, u, BODY, 'F2', INK);
    let x = ML + cols[0][1];
    [1, 2].forEach((c) => { pdf.op(`${INK} RG 0.9 w ${fx(x + cols[c][1] / 2 - 6.5)} ${fx(top - 20)} 13 13 re S`); x += cols[c][1]; });
    y -= RH;
  });
  // Líneas verticales de la última página no hacen falta: filas alternas y casillas guían la vista
  y -= 26;
  if (y - 70 < BOTTOM) { setY(y); header(); y = getY(); }
  pdf.text(ML, y, `Viviendas presentes: ________     Representadas: ________     Total: ________ de ${b.units.length}`, BODY, 'F1', INK);
  y -= 46;
  pdf.op(`${GREY} RG 0.6 w ${fx(ML)} ${fx(y + 14)} m ${fx(ML + 200)} ${fx(y + 14)} l S ${fx(PAGE_W - ML - 200)} ${fx(y + 14)} m ${fx(PAGE_W - ML)} ${fx(y + 14)} l S`);
  pdf.center(ML + 100, y, 'El Presidente', BODY, 'F2', INK);
  pdf.center(PAGE_W - ML - 100, y, 'El Secretario', BODY, 'F2', INK);
  y -= 30;
  setY(y);
}

// ----- Visor de PDF dentro de la app -----
// Dibuja en <canvas> las mismas órdenes que forman cada página del PDF (solo las que usa esta app:
// trazos, rellenos, texto, recortes e imágenes), así se ve igual que el archivo sin librerías externas.

const WIN_REV = Object.fromEntries(Object.entries(WINANSI).map(([ch, c]) => [c, ch]));
const PDF_FONTS = { F1: ['400', 'normal', 'Helvetica, Arial, sans-serif'], F2: ['700', 'normal', 'Helvetica, Arial, sans-serif'], F3: ['700', 'normal', '"Courier New", Courier, monospace'], F4: ['400', 'italic', 'Helvetica, Arial, sans-serif'] };
function pdfUnescape(raw) {
  return raw.slice(1, -1).replace(/\\([0-7]{3}|.)/g, (_, e) => {
    if (/^[0-7]{3}$/.test(e)) { const c = parseInt(e, 8); return WIN_REV[c] || String.fromCharCode(c); }
    return e;
  });
}
function loadPdfImages(pdf) {
  return Promise.all(pdf.images.map((im) => new Promise((resolve) => {
    const url = URL.createObjectURL(new Blob([im.bytes], { type: 'image/jpeg' }));
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  })));
}
function drawPdfPage(ctx, ops, scale, images) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.setTransform(scale, 0, 0, -scale, 0, PAGE_H * scale); // el PDF cuenta la altura desde abajo
  const g = { fill: '#000', stroke: '#000', font: 'F1', size: 12 };
  const stack = [];
  let args = [];
  let pathOpen = false;
  let clip = false;
  let tx = 0;
  let ty = 0;
  const rgb = (a) => `rgb(${a.map((v) => Math.round(v * 255)).join(',')})`;
  const startPath = () => { if (!pathOpen) { ctx.beginPath(); pathOpen = true; } };
  const endPath = () => { if (clip) { ctx.clip(); clip = false; } pathOpen = false; };
  const re = /\s*(\((?:\\.|[^\\)])*\)|\[[^\]]*\]|\/[A-Za-z0-9]+|-?\d*\.?\d+(?:e-?\d+)?|[A-Za-z*']+)/gy;
  const src = ops.join('\n');
  let m;
  re.lastIndex = 0;
  while ((m = re.exec(src))) {
    const tok = m[1];
    if (tok[0] === '(' || tok[0] === '[' || tok[0] === '/' || /^-?[\d.]/.test(tok)) { args.push(tok); continue; }
    const n = args.map(Number);
    switch (tok) {
      case 'q': ctx.save(); stack.push({ ...g }); break;
      case 'Q': ctx.restore(); Object.assign(g, stack.pop() || {}); break;
      case 'cm': ctx.transform(n[0], n[1], n[2], n[3], n[4], n[5]); break;
      case 'm': startPath(); ctx.moveTo(n[0], n[1]); break;
      case 'l': ctx.lineTo(n[0], n[1]); break;
      case 'c': ctx.bezierCurveTo(n[0], n[1], n[2], n[3], n[4], n[5]); break;
      case 're': startPath(); ctx.rect(n[0], n[1], n[2], n[3]); break;
      case 'h': ctx.closePath(); break;
      case 'S': ctx.strokeStyle = g.stroke; ctx.stroke(); endPath(); break;
      case 'f': ctx.fillStyle = g.fill; ctx.fill(); endPath(); break;
      case 'B': ctx.fillStyle = g.fill; ctx.fill(); ctx.strokeStyle = g.stroke; ctx.stroke(); endPath(); break;
      case 'W': clip = true; break;
      case 'n': endPath(); break;
      case 'rg': g.fill = rgb(n); break;
      case 'RG': g.stroke = rgb(n); break;
      case 'g': g.fill = rgb([n[0], n[0], n[0]]); break;
      case 'G': g.stroke = rgb([n[0], n[0], n[0]]); break;
      case 'w': ctx.lineWidth = n[0]; break;
      case 'J': ctx.lineCap = ['butt', 'round', 'square'][n[0]] || 'butt'; break;
      case 'j': ctx.lineJoin = ['miter', 'round', 'bevel'][n[0]] || 'miter'; break;
      case 'd': ctx.setLineDash(args[0].slice(1, -1).trim().split(/\s+/).filter(Boolean).map(Number)); break;
      case 'BT': tx = 0; ty = 0; break;
      case 'Tf': g.font = args[0].slice(1); g.size = n[1]; break;
      case 'Td': tx += n[0]; ty += n[1]; break;
      case 'Tj': {
        const [weight, style, family] = PDF_FONTS[g.font] || PDF_FONTS.F1;
        ctx.save();
        ctx.translate(tx, ty);
        ctx.scale(1, -1);
        ctx.font = `${style} ${weight} ${g.size}px ${family}`;
        ctx.fillStyle = g.fill;
        ctx.fillText(pdfUnescape(args[0]), 0, 0);
        ctx.restore();
        break;
      }
      case 'Do': {
        const img = images[Number(args[0].slice(3)) - 1];
        if (img) { ctx.save(); ctx.translate(0, 1); ctx.scale(1, -1); ctx.drawImage(img, 0, 0, 1, 1); ctx.restore(); }
        break;
      }
      default: break; // ET y otras sin efecto en pantalla
    }
    args = [];
  }
}
// Abre el visor con las páginas del documento; desde ahí se comparte, guarda o imprime el PDF
async function openPdfViewer(pdf, name) {
  track('/visor-pdf');
  closeSheet();
  const bytes = pdf.build();
  const images = await loadPdfImages(pdf);
  document.querySelector('.pdf-viewer')?.remove();
  const el = document.createElement('section');
  el.className = 'pdf-viewer';
  el.setAttribute('aria-label', 'Vista previa del PDF');
  el.innerHTML = `
    <header class="view-top">
      <button class="icon-btn back-btn" type="button" data-close aria-label="Cerrar">${icon('close', 20, 1.6)}</button>
      <div class="view-head"><b>${esc(name)}</b><small>${plural(pdf.pages.length, 'página', 'páginas')}</small></div>
      <div class="view-actions">
        <button class="icon-btn sm" type="button" data-share aria-label="Compartir, guardar o imprimir">${icon('share', 18)}</button>
      </div>
    </header>
    <div class="pdf-pages"><div class="pz"></div></div>
    ${ZOOM_CTL}`;
  document.body.append(el);
  document.body.classList.add('in-pdf');
  const box = el.querySelector('.pdf-pages');
  const inner = box.firstElementChild;
  const cp = canvasPages(box, inner);
  const zoom = setupDocZoom(el, box, inner, (z) => cp.settle(z));
  zoom.show();
  const close = () => { el.remove(); document.body.classList.remove('in-pdf'); window.removeEventListener('resize', zoom.refit); };
  window.addEventListener('resize', zoom.refit);
  el.querySelector('[data-close]').addEventListener('click', close);
  el.querySelector('[data-share]').addEventListener('click', () => deliverFile(bytes, name, 'application/pdf'));
  for (const ops of pdf.pages) await cp.add({ w: PAGE_W, h: PAGE_H, draw: (c, scale) => drawPdfPage(c.getContext('2d'), ops, scale, images) });
}

// ----- Zoom de los visores (como en PayCTRL) -----
// Pellizco con dos dedos (centrado donde se pellizca), doble toque o doble clic (100 % ↔ 250 %),
// pellizco en el trackpad o Ctrl + rueda, y los botones − / +. Al soltar, las páginas que se ven
// se vuelven a dibujar con más resolución para que el texto salga nítido.
const ZOOM_CTL = `<div class="zoom-ctl" role="group" aria-label="Zoom" hidden>
  <button class="z-out" type="button" aria-label="Reducir" disabled>−</button><span class="z-val">100 %</span><button class="z-in" type="button" aria-label="Ampliar">+</button></div>`;
const viewerBaseW = (box) => Math.max(200, Math.min(820, box.clientWidth - 24));
function setupDocZoom(el, box, inner, onSettle) {
  const MIN = 1, MAX = 5;
  let z = 1, settle = 0;
  const ctl = el.querySelector('.zoom-ctl');
  const label = ctl.querySelector('.z-val');
  const size = () => { inner.style.width = `${Math.round(viewerBaseW(box) * z)}px`; };
  const later = () => { clearTimeout(settle); settle = setTimeout(() => onSettle(z), 220); };
  const apply = (nz, cx = box.clientWidth / 2, cy = box.clientHeight / 2) => {
    nz = Math.min(MAX, Math.max(MIN, nz));
    if (Math.abs(nz - z) < 0.001) return;
    const px = box.scrollLeft + cx - inner.offsetLeft, py = box.scrollTop + cy - inner.offsetTop; // punto bajo el dedo
    const k = nz / z;
    z = nz;
    size();
    box.scrollLeft = px * k + inner.offsetLeft - cx;
    box.scrollTop = py * k + inner.offsetTop - cy;
    label.textContent = `${Math.round(z * 100)} %`;
    ctl.querySelector('.z-out').disabled = z <= MIN;
    ctl.querySelector('.z-in').disabled = z >= MAX;
    later();
  };
  const local = (x, y) => { const r = box.getBoundingClientRect(); return [x - r.left, y - r.top]; };
  size();
  ctl.querySelector('.z-in').addEventListener('click', () => apply(z + 0.5));
  ctl.querySelector('.z-out').addEventListener('click', () => apply(z - 0.5));
  box.addEventListener('dblclick', (e) => apply(z > 1 ? 1 : 2.5, ...local(e.clientX, e.clientY)));
  box.addEventListener('wheel', (e) => {
    if (!e.ctrlKey) return; // pellizco en el trackpad (o Ctrl + rueda)
    e.preventDefault();
    apply(z * Math.exp(-e.deltaY * 0.01), ...local(e.clientX, e.clientY));
  }, { passive: false });
  box.addEventListener('scroll', () => { if (z > 1) later(); }, { passive: true });
  // Safari: que el pellizco no amplíe la página entera
  ['gesturestart', 'gesturechange', 'gestureend'].forEach((ev) => el.addEventListener(ev, (e) => e.preventDefault(), { passive: false }));
  let pinch = null, lastTap = 0, moved = false;
  const dist = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  const mid = (t) => local((t[0].clientX + t[1].clientX) / 2, (t[0].clientY + t[1].clientY) / 2);
  box.addEventListener('touchstart', (e) => {
    moved = false;
    if (e.touches.length === 2) pinch = { d: dist(e.touches), z };
  }, { passive: true });
  box.addEventListener('touchmove', (e) => {
    moved = true;
    if (e.touches.length !== 2 || !pinch) return;
    e.preventDefault();
    apply(pinch.z * dist(e.touches) / pinch.d, ...mid(e.touches));
  }, { passive: false });
  box.addEventListener('touchend', (e) => {
    if (e.touches.length < 2) pinch = null;
    if (e.touches.length || e.changedTouches.length !== 1 || moved) return;
    const now = Date.now();
    if (now - lastTap < 300) {
      e.preventDefault();
      const t = e.changedTouches[0];
      apply(z > 1 ? 1 : 2.5, ...local(t.clientX, t.clientY));
      lastTap = 0;
    } else lastTap = now;
  });
  return { show: () => { ctl.hidden = false; }, refit: () => { size(); later(); } };
}
// Páginas en lienzos: se dibujan aparte y se copian (sin parpadeo) a la resolución del zoom; las que
// quedan lejos de la vista vuelven a la normal para no gastar memoria (el iPhone tiene un tope).
function canvasPages(box, inner) {
  const slots = [];
  let gen = 0;
  const dpr = () => Math.min(window.devicePixelRatio || 1, 2.5);
  const pxFor = (s, z) => Math.round(Math.min(viewerBaseW(box) * z * dpr(), 4096, Math.sqrt(14e6 * s.w / s.h)));
  const paint = async (s, px) => {
    if (s.px === px) return;
    s.px = px;
    const off = document.createElement('canvas');
    off.width = px;
    off.height = Math.round(px * s.h / s.w);
    await s.draw(off, px / s.w);
    if (s.px !== px || !box.isConnected) return;
    s.c.width = off.width;
    s.c.height = off.height;
    s.c.getContext('2d').drawImage(off, 0, 0);
    off.width = off.height = 0;
  };
  const near = (s) => {
    const r = s.c.getBoundingClientRect(), b = box.getBoundingClientRect();
    return r.bottom > b.top - b.height / 2 && r.top < b.bottom + b.height / 2;
  };
  return {
    async add(it) {
      const s = { ...it, c: document.createElement('canvas'), px: 0 };
      s.c.setAttribute('aria-label', `Página ${slots.length + 1}`);
      s.c.width = pxFor(s, 1);
      s.c.height = Math.round(s.c.width * s.h / s.w);
      slots.push(s);
      inner.append(s.c);
      await paint(s, pxFor(s, 1));
    },
    async settle(z) {
      const my = ++gen;
      const drawn = slots.filter((s) => s.px);
      const vis = drawn.filter(near);
      for (const s of vis) { if (my !== gen || !box.isConnected) return; await paint(s, pxFor(s, z)); }
      for (const s of drawn) {
        if (my !== gen || !box.isConnected) return;
        if (!vis.includes(s) && s.px !== pxFor(s, 1)) await paint(s, pxFor(s, 1));
      }
    },
  };
}

// ----- Visor de los archivos del tablón (como en DocCTRL) -----
// PDF página a página con pdf.js (el iPhone solo enseña la primera página de un PDF incrustado),
// imágenes y textos. Los demás tipos se comparten o descargan para abrirlos con otra app.
const PDFJS_SRC = 'vendor/pdf.min.js'; // pdf.js 3.11.174 (Apache 2.0), se carga solo al abrir un PDF
const PDFJS_WORKER = 'vendor/pdf.worker.min.js';
const MAX_PDF_PAGES = 60;
const loadScript = (src) => new Promise((resolve, reject) => {
  const el = document.createElement('script');
  el.src = src;
  el.onload = resolve;
  el.onerror = reject;
  document.head.append(el);
});
async function loadPdfjs() {
  if (!window.pdfjsLib) await loadScript(PDFJS_SRC);
  window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
  return window.pdfjsLib;
}
const isPdfFile = (f) => /pdf/i.test(f.type) || /\.pdf$/i.test(f.name);
const isImageFile = (f) => /^image\//i.test(f.type) || /\.(jpe?g|png|gif|webp|heic)$/i.test(f.name);
const isTextFile = (f) => /^text\//i.test(f.type) || /\.(txt|csv|md)$/i.test(f.name);
async function openFileViewer(f) {
  track('/visor-archivo');
  closeSheet();
  document.querySelector('.pdf-viewer')?.remove();
  const el = document.createElement('section');
  el.className = 'pdf-viewer';
  el.setAttribute('aria-label', 'Archivo');
  el.innerHTML = `
    <header class="view-top">
      <button class="icon-btn back-btn" type="button" data-close aria-label="Cerrar">${icon('close', 20, 1.6)}</button>
      <div class="view-head"><b>${esc(f.name)}</b><small>${fmtSize(f.size)}</small></div>
      <div class="view-actions">
        <button class="icon-btn sm" type="button" data-share aria-label="Compartir, guardar o imprimir" disabled>${icon('share', 18)}</button>
      </div>
    </header>
    <div class="pdf-pages"><p class="v-msg">Cargando…</p></div>
    ${ZOOM_CTL}`;
  document.body.append(el);
  document.body.classList.add('in-pdf');
  const pages = el.querySelector('.pdf-pages');
  // PDF e imágenes van en una capa que se amplía con los dedos
  const zoomable = () => {
    pages.innerHTML = '<div class="pz"></div>';
    const inner = pages.firstElementChild;
    zoom = setupDocZoom(el, pages, inner, (z) => cp?.settle(z));
    zoom.show();
    return inner;
  };
  let zoom = null;
  let cp = null;
  const msg = (t) => { pages.innerHTML = `<p class="v-msg">${esc(t)}</p>`; };
  let alive = true;
  let bytes = null;
  let pdf = null;
  const close = () => { alive = false; el.remove(); document.body.classList.remove('in-pdf'); window.removeEventListener('resize', onResize); };
  el.querySelector('[data-close]').addEventListener('click', close);
  el.querySelector('[data-share]').addEventListener('click', () => { if (bytes) deliverFile(bytes, f.name, f.type); });
  const onResize = () => zoom?.refit();
  window.addEventListener('resize', onResize);
  try { bytes = await fetchFile(f); } catch (e) { if (alive) msg(e.code === 'gone' ? 'Este archivo ya no está disponible: los adjuntos de los chats y las conversaciones se guardan un mes.' : errorText(e)); return; }
  if (!alive) return;
  el.querySelector('[data-share]').disabled = false;
  if (isPdfFile(f)) {
    try {
      // isEvalSupported: false porque la política de seguridad (CSP) no permite eval
      pdf = await (await loadPdfjs()).getDocument({ data: bytes.slice(), isEvalSupported: false }).promise;
      if (!alive) return;
      el.querySelector('.view-head small').textContent = `${plural(pdf.numPages, 'página', 'páginas')} · ${fmtSize(f.size)}`;
      cp = canvasPages(pages, zoomable());
      for (let n = 1; n <= Math.min(pdf.numPages, MAX_PDF_PAGES) && alive; n++) {
        const page = await pdf.getPage(n);
        const vp = page.getViewport({ scale: 1 });
        await cp.add({ w: vp.width, h: vp.height, draw: (c, scale) => page.render({ canvasContext: c.getContext('2d'), viewport: page.getViewport({ scale }) }).promise });
      }
      if (pdf.numPages > MAX_PDF_PAGES && alive) pages.insertAdjacentHTML('beforeend', `<p class="v-msg">Se muestran las primeras ${MAX_PDF_PAGES} páginas de ${pdf.numPages}. Para ver el resto, compártelo o descárgalo.</p>`);
    } catch (err) {
      if (alive) msg('No se ha podido mostrar este PDF aquí (¿tiene contraseña?). Pulsa compartir para abrirlo con otra app.');
    }
  } else if (isImageFile(f)) {
    const url = URL.createObjectURL(new Blob([bytes], { type: f.type || 'image/jpeg' }));
    const img = document.createElement('img');
    img.className = 'v-img';
    img.alt = '';
    zoomable().append(img);
    img.onerror = () => { if (alive) msg('Esta imagen no se puede ver aquí. Pulsa compartir para abrirla con otra app.'); };
    img.src = url;
  } else if (isTextFile(f) && bytes.length < 500000) {
    pages.innerHTML = '<pre class="v-text"></pre>';
    pages.firstElementChild.textContent = new TextDecoder().decode(bytes);
  } else {
    msg('Este tipo de archivo no se puede ver dentro de la app. Pulsa compartir para abrirlo, guardarlo o enviarlo.');
  }
}

// ----- Archivo de la comunidad -----
// Actas, presupuestos, convocatorias… ordenados por tipo. Lo consultan todos; solo el presidente y el
// vicepresidente añaden, clasifican o borran. Los documentos del tablón entran solos.
const ARCH_CATS = ['Actas', 'Presupuestos', 'Convocatorias', 'Cuentas', 'Contratos', 'Facturas', 'Seguros', 'Normas', 'Obras', 'Comunicados', 'Otros'];
const NO_CAT = 'Sin clasificar';
let archDocs = null;  // documentos (se piden al abrir el Archivo)
let archCat = '';     // tipo elegido para filtrar ('' = todos)
let archQuery = '';
const catList = () => [...new Set([...ARCH_CATS, ...(archDocs || []).map((d) => d.cat)])].filter((c) => c && c !== NO_CAT);
const catDatalist = (id) => `<datalist id="${id}">${catList().map((c) => `<option value="${esc(c)}"></option>`).join('')}</datalist>`;
async function loadArchive() {
  try { archDocs = (await call('arch-list')).docs; } catch (_) { archDocs = archDocs || []; }
  if (view?.name === 'archive') renderArchive($('view-body'));
}
function renderArchive(body) {
  const admin = isAdmin();
  $('view-sub').textContent = st.community.name;
  if (!archDocs) { body.innerHTML = '<p class="v-msg" style="text-align:center;color:var(--muted)">Cargando…</p>'; return; }
  const counts = {};
  archDocs.forEach((d) => { counts[d.cat] = (counts[d.cat] || 0) + 1; });
  const cats = Object.keys(counts).sort((a, b) => (a === NO_CAT) - (b === NO_CAT) || a.localeCompare(b, 'es'));
  if (archCat && !counts[archCat]) archCat = '';
  body.innerHTML = `
    ${admin ? `<div class="add-row"><button class="done-btn" type="button" data-arch-add>${icon('plus', 18, 1.8)} Añadir documentos</button></div>` : ''}
    ${archDocs.length ? `
    <input class="title-input arch-search" id="arch-q" type="search" placeholder="Buscar por nombre" value="${esc(archQuery)}" autocomplete="off" />
    <div class="arch-cats">
      <button type="button" class="chip-btn ${archCat ? '' : 'on'}" data-cat="">Todos · ${archDocs.length}</button>
      ${cats.map((c) => `<button type="button" class="chip-btn ${archCat === c ? 'on' : ''} ${c === NO_CAT ? 'warn' : ''}" data-cat="${esc(c)}">${esc(c)} · ${counts[c]}</button>`).join('')}
    </div>
    ${admin && archDocs.length > 1 ? `<p class="small muted arch-hint">${icon('grip', 15)} Para cambiar el orden, mantén pulsado el asa y arrastra el documento.</p>` : ''}
    ${counts[NO_CAT] && admin ? `<p class="note banner rent-note">${icon('info', 16)} <span>Hay ${plural(counts[NO_CAT], 'documento', 'documentos')} sin tipo. Pulsa ⋮ junto a cada uno para indicar su tipo.</span></p>` : ''}
    <div class="rows" id="arch-list"></div>`
    : `<div class="empty"><span class="tile-ico">${icon('archive', 28)}</span><h3>El archivo está vacío</h3><p>${admin ? 'Añade las actas, presupuestos y demás documentos de la comunidad. Los que adjuntes en el tablón entrarán solos.' : 'Aquí estarán las actas, presupuestos y demás documentos de la comunidad.'}</p></div>`}`;
  body.querySelector('[data-arch-add]')?.addEventListener('click', openArchiveAdd);
  body.querySelectorAll('[data-cat]').forEach((b) => b.addEventListener('click', () => { archCat = b.dataset.cat; renderArchive(body); }));
  const q = body.querySelector('#arch-q');
  q?.addEventListener('input', () => { archQuery = q.value; drawArchiveList(); });
  drawArchiveList();
}
function drawArchiveList() {
  const list = $('arch-list');
  if (!list) return;
  const admin = isAdmin();
  const norm = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const q = norm(archQuery.trim());
  const docs = archDocs.filter((d) => (!archCat || d.cat === archCat) && (!q || norm(d.name).includes(q) || norm(d.cat).includes(q)));
  list.innerHTML = docs.length ? docs.map((d) => `
    <div class="arch-doc" data-id="${d.id}">
      ${admin && docs.length > 1 ? `<button class="drag-handle" type="button" data-drag aria-label="Mantén pulsado y arrastra para cambiar el orden" title="Arrastra para ordenar">${icon('grip', 20)}</button>` : ''}
      <button class="file-chip" type="button" data-open="${d.id}">${icon(isPdfFile(d) ? 'pdf' : isImageFile(d) ? 'image' : 'clip', 20)}<span><b>${esc(d.name)}</b><small>${esc(d.cat)} · ${shortWhen(d.t)} · ${fmtSize(d.size)}${d.post ? ' · del tablón' : ''}</small></span></button>
      ${admin ? `<button class="icon-btn sm" type="button" data-doc-menu="${d.id}" aria-label="Opciones del documento">${icon('dots', 18)}</button>` : ''}
    </div>`).join('') : '<p class="small muted" style="text-align:center;margin:20px 0">No hay documentos con ese filtro.</p>';
  list.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => openFileViewer(archDocs.find((d) => d.id === b.dataset.open))));
  list.querySelectorAll('[data-doc-menu]').forEach((b) => b.addEventListener('click', () => openArchiveDoc(archDocs.find((d) => d.id === b.dataset.docMenu))));
  list.querySelectorAll('[data-drag]').forEach((h) => h.addEventListener('pointerdown', (e) => dragArchiveDoc(e, h.closest('.arch-doc'), list)));
}
// Ordenar a mano (cargos): se mantiene pulsada el asa ≡ y se arrastra el documento arriba o abajo.
// Con un filtro puesto se ordenan los que se ven, sin mover los demás de su sitio.
function dragArchiveDoc(e, row, list) {
  e.preventDefault();
  const scroller = $('view-body');
  const rows = [...list.querySelectorAll('.arch-doc')];
  const from = rows.indexOf(row);
  const top0 = scroller.scrollTop;
  const mids = rows.map((r) => { const b = r.getBoundingClientRect(); return b.top + top0 + b.height / 2; });
  const step = rows.length > 1 ? rows[1].getBoundingClientRect().top - rows[0].getBoundingClientRect().top : row.offsetHeight + 8;
  const y0 = e.clientY;
  let lastY = e.clientY;
  let to = from;
  row.classList.add('dragging');
  list.classList.add('sorting');
  navigator.vibrate?.(15);
  const place = () => {
    const dy = lastY - y0 + (scroller.scrollTop - top0);
    row.style.transform = `translateY(${dy}px)`;
    const center = mids[from] + dy;
    to = from;
    mids.forEach((m, i) => { if (i < from && center < m) to = Math.min(to, i); if (i > from && center > m) to = Math.max(to, i); });
    rows.forEach((r, i) => {
      if (r === row) return;
      const shift = from < to && i > from && i <= to ? -step : from > to && i < from && i >= to ? step : 0;
      r.style.transform = shift ? `translateY(${shift}px)` : '';
    });
  };
  // Si se arrastra cerca del borde de arriba o de abajo, la lista se desplaza sola
  const auto = setInterval(() => {
    const b = scroller.getBoundingClientRect();
    const v = lastY < b.top + 70 ? -10 : lastY > b.bottom - 70 ? 10 : 0;
    if (v) { scroller.scrollTop += v; place(); }
  }, 16);
  const move = (ev) => { lastY = ev.clientY; place(); };
  const end = async () => {
    clearInterval(auto);
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', end);
    window.removeEventListener('pointercancel', end);
    rows.forEach((r) => { r.style.transform = ''; });
    row.classList.remove('dragging');
    list.classList.remove('sorting');
    if (to === from) return;
    const shown = rows.map((r) => r.dataset.id);
    shown.splice(to, 0, shown.splice(from, 1)[0]);
    const byId = new Map(archDocs.map((d) => [d.id, d]));
    const slots = archDocs.map((d, i) => (shown.includes(d.id) ? i : -1)).filter((i) => i >= 0);
    const next = archDocs.slice();
    slots.forEach((slot, k) => { next[slot] = byId.get(shown[k]); });
    const before = archDocs;
    archDocs = next;
    drawArchiveList();
    try {
      await call('arch-order', { ids: archDocs.map((d) => d.id) });
      toast('Orden guardado');
    } catch (err) {
      archDocs = before;
      toast(err.code === 'stale' ? 'El archivo ha cambiado: vuelve a intentarlo' : errorText(err));
      loadArchive();
    }
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', end);
  window.addEventListener('pointercancel', end);
}
function openArchiveAdd() {
  const files = [];
  const sheet = openSheet('Añadir al archivo');
  const input = document.createElement('input');
  input.type = 'file';
  input.multiple = true;
  sheet.innerHTML = `
    <div class="sheet-head"><h2 class="sheet-title">Añadir al archivo</h2>
      <button class="icon-btn sm" type="button" data-close aria-label="Cerrar">${icon('close', 18)}</button></div>
    <div class="files" id="ar-files"></div>
    <button class="ghost-btn" type="button" id="ar-pick">${icon('clip', 18)} Elegir documentos</button>
    <p class="field-label">Tipo de documento</p>
    <input class="title-input" id="ar-cat" list="ar-cats" maxlength="40" placeholder="Por ejemplo: Actas" value="${esc(archCat)}" autocomplete="off" />
    ${catDatalist('ar-cats')}
    <div class="row-btns">${catList().slice(0, 8).map((c) => `<button class="ghost-btn sm-btn" type="button" data-pick-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div>
    <p class="form-error" id="ar-err" role="alert"></p>
    <div class="editor-actions"><span></span><button class="done-btn" type="button" id="ar-ok" disabled>Guardar en el archivo</button></div>`;
  const ok = sheet.querySelector('#ar-ok');
  const err = sheet.querySelector('#ar-err');
  const cat = sheet.querySelector('#ar-cat');
  const draw = () => {
    sheet.querySelector('#ar-files').innerHTML = files.map((f, i) => `<div class="file-chip">${icon(/pdf/i.test(f.type) ? 'pdf' : 'clip', 18)}<span><b>${esc(f.name)}</b><small>${fmtSize(f.size)}</small></span>
      <button class="icon-btn sm" type="button" data-rm="${i}" aria-label="Quitar">${icon('close', 15)}</button></div>`).join('');
    sheet.querySelectorAll('[data-rm]').forEach((b) => b.addEventListener('click', () => { files.splice(Number(b.dataset.rm), 1); draw(); }));
    ok.disabled = !files.length;
  };
  sheet.querySelector('[data-close]').addEventListener('click', closeSheet);
  sheet.querySelector('#ar-pick').addEventListener('click', () => input.click());
  sheet.querySelectorAll('[data-pick-cat]').forEach((b) => b.addEventListener('click', () => { cat.value = b.dataset.pickCat; err.textContent = ''; }));
  input.addEventListener('change', () => {
    err.textContent = '';
    for (const f of input.files) {
      if (files.length >= 10) { err.textContent = 'Como máximo 10 documentos de cada vez.'; break; }
      if (f.size > MAX_FILE_BYTES) { err.textContent = `«${f.name}» ocupa más de 10 MB.`; continue; }
      files.push(f);
    }
    input.value = '';
    draw();
  });
  ok.addEventListener('click', async () => {
    if (!cat.value.trim() && !ok.dataset.sure) {
      err.textContent = 'No has indicado el tipo de documento. Elige uno o pulsa otra vez para guardarlos como «Sin clasificar».';
      ok.dataset.sure = '1';
      ok.textContent = 'Guardar sin tipo';
      return;
    }
    ok.disabled = true;
    try {
      const metas = [];
      for (const [i, f] of files.entries()) {
        ok.textContent = `Subiendo ${i + 1} de ${files.length}…`;
        metas.push(await uploadFile(f.name, f.type, new Uint8Array(await f.arrayBuffer())));
      }
      for (let i = 0; i < metas.length; i += 5) await call('arch-add', { files: metas.slice(i, i + 5), cat: cat.value.trim() });
      closeSheet();
      archCat = cat.value.trim() || NO_CAT;
      await loadArchive();
      toast(metas.length === 1 ? 'Documento guardado en el archivo' : `${metas.length} documentos guardados en el archivo`);
    } catch (e) { err.textContent = errorText(e); ok.disabled = false; ok.textContent = 'Guardar en el archivo'; }
  });
}
function openArchiveDoc(d) {
  if (!d) return;
  const sheet = openSheet('Documento');
  sheet.innerHTML = `
    <div class="sheet-head"><h2 class="sheet-title">Documento</h2>
      <button class="icon-btn sm" type="button" data-close aria-label="Cerrar">${icon('close', 18)}</button></div>
    <p class="field-label">Nombre</p>
    <input class="title-input" id="ad-name" maxlength="120" value="${esc(d.name)}" autocomplete="off" />
    <p class="field-label">Tipo de documento</p>
    <input class="title-input" id="ad-cat" list="ad-cats" maxlength="40" value="${d.cat === NO_CAT ? '' : esc(d.cat)}" placeholder="Por ejemplo: Actas" autocomplete="off" />
    ${catDatalist('ad-cats')}
    <div class="row-btns">${catList().slice(0, 8).map((c) => `<button class="ghost-btn sm-btn" type="button" data-pick-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div>
    ${d.post ? '<p class="small muted">Se añadió desde el tablón de anuncios.</p>' : ''}
    <p class="form-error" id="ad-err" role="alert"></p>
    <div class="editor-actions"><button class="ghost-btn danger" type="button" data-del>${icon('trash', 16)} Quitar del archivo</button><button class="done-btn" type="button" data-save>Guardar</button></div>`;
  sheet.querySelector('[data-close]').addEventListener('click', closeSheet);
  sheet.querySelectorAll('[data-pick-cat]').forEach((b) => b.addEventListener('click', () => { sheet.querySelector('#ad-cat').value = b.dataset.pickCat; }));
  sheet.querySelector('[data-save]').addEventListener('click', async () => {
    try {
      await call('arch-edit', { id: d.id, name: sheet.querySelector('#ad-name').value, cat: sheet.querySelector('#ad-cat').value });
      closeSheet();
      await loadArchive();
      toast('Documento actualizado');
    } catch (e) { sheet.querySelector('#ad-err').textContent = errorText(e); }
  });
  sheet.querySelector('[data-del]').addEventListener('click', () => confirmSheet({
    title: '¿Quitar el documento del archivo?', text: d.post ? 'Desaparecerá del archivo, pero seguirá en el anuncio del tablón mientras exista.' : 'Se borrará el documento para todos los vecinos.', ok: 'Quitar', danger: true,
    run: async () => { await call('arch-del', { id: d.id }); await loadArchive(); toast('Documento quitado del archivo'); },
  }));
}

// ----- Plantillas de documentos (parte fija + datos opcionales) -----

const DOCS_KEY = 'micomunidad:docs'; // últimos datos usados en cada plantilla (lugar, localidad, firma…)
const ORDER_ORD = ['Lectura y aprobación, si procede, del acta de la junta anterior.', 'Examen y aprobación, si procede, de las cuentas del ejercicio.', 'Aprobación, si procede, del presupuesto para el próximo ejercicio.', 'Nombramiento o renovación de cargos.', 'Ruegos y preguntas.'].join('\n');
const fmtTime = (t) => (t ? `${t} h` : '');
const lines = (s) => String(s || '').split('\n').map((l) => l.trim().replace(/^[-•\d.)\s]+/, '')).filter(Boolean);
const defaultSign = () => (st?.me?.role === 'vice' ? 'El Vicepresidente' : 'El Presidente');
const F = {
  fecha: { k: 'fecha', label: 'Fecha', type: 'date' },
  hora1: { k: 'hora1', label: 'Hora (primera convocatoria)', type: 'time', def: '19:00' },
  hora2: { k: 'hora2', label: 'Hora (segunda convocatoria)', type: 'time', def: '19:30' },
  hora: { k: 'hora', label: 'Hora', type: 'time', def: '19:00' },
  lugar: { k: 'lugar', label: 'Lugar', type: 'text', ph: 'Portal, local de la comunidad…' },
  obs: { k: 'obs', label: 'Observaciones', type: 'textarea', opt: true },
  localidad: { k: 'localidad', label: 'Localidad (para la fecha de firma)', type: 'text', ph: 'Madrid', opt: true },
  firma: { k: 'firma', label: 'Firma', type: 'text', def: () => defaultSign() },
  deleg: { k: 'deleg', label: 'Incluir la autorización de representación para recortar', type: 'check', def: true },
};
function meetingFields(v) {
  const d = parseDay(v.fecha);
  return [['Fecha', d ? longDate(d) : ''], ['Primera convocatoria', fmtTime(v.hora1)], ['Segunda convocatoria', fmtTime(v.hora2)], ['Lugar', v.lugar]];
}
function boardMeeting(v, extra = []) {
  return meetingFields(v).filter((r) => r[1]).map(([k, val]) => `${k}: ${val}`).concat(extra).join('\n');
}
const LEGAL_NOTE = 'Se ruega la asistencia puntual. Los propietarios que no puedan asistir podrán delegar su representación por escrito en otra persona. Conforme al artículo 15.2 de la Ley de Propiedad Horizontal, los propietarios que no estén al corriente en el pago de las deudas vencidas con la comunidad podrán participar en las deliberaciones, pero no tendrán derecho a voto.';
const TEMPLATES = [
  {
    id: 'app', cat: 'Comunicados', name: 'Aviso: nueva app de la comunidad', desc: 'Para el portal: enlace bien visible e instrucciones sencillas.', icon: 'home',
    fields: [{ k: 'obs', label: 'Texto añadido', type: 'textarea', opt: true }, F.localidad, F.firma],
    build: (v) => ({
      title: 'Nueva app de la comunidad',
      blocks: [
        { t: 'p', text: 'La comunidad estrena una aplicación para el móvil. Con ella podrás leer los anuncios de la presidencia, votar en las encuestas, escribir a la presidencia de forma privada, hablar con tus vecinos y consultar el Archivo con los documentos que deberían tener todos los vecinos (actas, presupuestos, estatutos, seguros…). No hace falta dar ningún dato personal: ni nombre, ni teléfono, ni correo.' },
        { t: 'h', text: 'Cómo empezar' },
        { t: 'step', n: 1, text: 'Abre en el móvil esta dirección:' },
        { t: 'big', text: appUrl(), size: 22 },
        { t: 'step', n: 2, text: 'Pulsa «Solicitar mi código» y escribe el código de la comunidad y tu piso y puerta:' },
        { t: 'big', text: st.community.pub, size: 26, mono: true },
        { t: 'step', n: 3, text: 'En unos días recibirás en tu buzón el código personal de tu vivienda. Escríbelo en «Ya tengo mi código» y listo.' },
        { t: 'step', n: 4, text: 'Consejo: añade la app a la pantalla de inicio y activa los avisos:' },
        { t: 'list', bullets: true, indent: 36, items: ['iPhone (Safari): botón Compartir › Añadir a pantalla de inicio › Añadir.', 'Android (Chrome): menú de los tres puntos, arriba a la derecha › Instalar aplicación (o Añadir a pantalla de inicio) › Instalar.'] },
        ...(v.obs ? [{ t: 'gap', h: 4 }, { t: 'p', text: v.obs }] : []),
        { t: 'note', text: 'Cada vivienda tiene un único código, intransferible, que pueden usar todas las personas que viven en ella, cada una en su móvil. Si lo pierdes, puedes volver a solicitarlo desde la app.' },
        { t: 'close', place: v.localidad, sign: v.firma },
      ],
      board: { title: 'Nueva app de la comunidad', text: `La comunidad ya tiene app: ${location.origin}${location.pathname}\n\nPara entrar, pulsa «Solicitar mi código» con el código de la comunidad ${st.community.pub} y tu piso y puerta. Recibirás tu código personal en el buzón.\n\nEn la app también está el Archivo con los documentos que deberían tener todos los vecinos (actas, presupuestos, estatutos, seguros…).${v.obs ? `\n\n${v.obs}` : ''}` },
    }),
  },
  {
    id: 'ordinaria', cat: 'Convocatorias', name: 'Convocatoria de Junta General Ordinaria', desc: 'Fecha, horas, lugar y orden del día.', icon: 'users',
    fields: [F.fecha, F.hora1, F.hora2, F.lugar, { k: 'orden', label: 'Orden del día (un punto por línea)', type: 'textarea', def: ORDER_ORD, rows: 6 }, F.obs, F.deleg, F.localidad, F.firma],
    build: (v) => {
      const d = parseDay(v.fecha);
      return {
        title: 'Convocatoria de Junta General Ordinaria',
        blocks: [
          { t: 'p', text: 'Por la presente, y de conformidad con lo dispuesto en el artículo 16 de la Ley de Propiedad Horizontal, se convoca a todos los propietarios de la comunidad a la Junta General Ordinaria, que se celebrará en el lugar, fecha y hora que se indican:' },
          { t: 'fields', rows: meetingFields(v) },
          { t: 'h', text: 'Orden del día' },
          { t: 'list', items: lines(v.orden) },
          ...(v.obs ? [{ t: 'p', text: v.obs }] : []),
          { t: 'note', text: LEGAL_NOTE },
          { t: 'close', place: v.localidad, sign: v.firma },
          ...(v.deleg ? [{ t: 'slip', meeting: 'Junta General Ordinaria', date: d ? plainDate(d) : '' }] : []),
        ],
        board: { title: 'Convocatoria de Junta General Ordinaria', text: `${boardMeeting(v)}\n\nOrden del día:\n${lines(v.orden).map((l, i) => `${i + 1}. ${l}`).join('\n')}${v.obs ? `\n\n${v.obs}` : ''}` },
      };
    },
  },
  {
    id: 'extraordinaria', cat: 'Convocatorias', name: 'Convocatoria de Junta General Extraordinaria', desc: 'Con motivo y orden del día.', icon: 'users',
    fields: [F.fecha, F.hora1, F.hora2, F.lugar, { k: 'motivo', label: 'Motivo de la convocatoria', type: 'textarea', opt: true }, { k: 'orden', label: 'Orden del día (un punto por línea)', type: 'textarea', def: 'Ruegos y preguntas.', rows: 5 }, F.obs, F.deleg, F.localidad, F.firma],
    build: (v) => {
      const d = parseDay(v.fecha);
      return {
        title: 'Convocatoria de Junta General Extraordinaria',
        blocks: [
          { t: 'p', text: 'Por la presente, y de conformidad con lo dispuesto en el artículo 16 de la Ley de Propiedad Horizontal, se convoca a todos los propietarios de la comunidad a la Junta General Extraordinaria, que se celebrará en el lugar, fecha y hora que se indican:' },
          { t: 'fields', rows: meetingFields(v) },
          ...(v.motivo ? [{ t: 'h', text: 'Motivo de la convocatoria' }, { t: 'p', text: v.motivo }] : []),
          { t: 'h', text: 'Orden del día' },
          { t: 'list', items: lines(v.orden) },
          ...(v.obs ? [{ t: 'p', text: v.obs }] : []),
          { t: 'note', text: LEGAL_NOTE },
          { t: 'close', place: v.localidad, sign: v.firma },
          ...(v.deleg ? [{ t: 'slip', meeting: 'Junta General Extraordinaria', date: d ? plainDate(d) : '' }] : []),
        ],
        board: { title: 'Convocatoria de Junta General Extraordinaria', text: `${boardMeeting(v)}${v.motivo ? `\n\nMotivo: ${v.motivo}` : ''}\n\nOrden del día:\n${lines(v.orden).map((l, i) => `${i + 1}. ${l}`).join('\n')}${v.obs ? `\n\n${v.obs}` : ''}` },
      };
    },
  },
  {
    id: 'obras', cat: 'Obras', name: 'Reunión de la comisión de obras', desc: 'Convocatoria con los asuntos a tratar.', icon: 'gear',
    fields: [F.fecha, F.hora, F.lugar, { k: 'asuntos', label: 'Asuntos a tratar (uno por línea)', type: 'textarea', rows: 5 }, { k: 'miembros', label: 'Miembros convocados', type: 'textarea', opt: true, ph: 'Viviendas 1º A, 3º B…' }, F.obs, F.localidad, F.firma],
    build: (v) => {
      const d = parseDay(v.fecha);
      const rows = [['Fecha', d ? longDate(d) : ''], ['Hora', fmtTime(v.hora)], ['Lugar', v.lugar]];
      return {
        title: 'Convocatoria de reunión de la comisión de obras',
        blocks: [
          { t: 'p', text: 'Se convoca a los miembros de la comisión de obras de la comunidad a la reunión que se celebrará en el lugar, fecha y hora indicados, con el fin de tratar los asuntos que se relacionan a continuación:' },
          { t: 'fields', rows },
          ...(lines(v.asuntos).length ? [{ t: 'h', text: 'Asuntos a tratar' }, { t: 'list', items: lines(v.asuntos) }] : []),
          ...(v.miembros ? [{ t: 'h', text: 'Miembros convocados' }, { t: 'p', text: v.miembros }] : []),
          ...(v.obs ? [{ t: 'p', text: v.obs }] : []),
          { t: 'note', text: 'La reunión está abierta a cualquier propietario interesado, con voz pero sin voto en los acuerdos de la comisión.' },
          { t: 'close', place: v.localidad, sign: v.firma },
        ],
        board: { title: 'Reunión de la comisión de obras', text: `${rows.filter((r) => r[1]).map(([k, val]) => `${k}: ${val}`).join('\n')}${lines(v.asuntos).length ? `\n\nAsuntos:\n${lines(v.asuntos).map((l, i) => `${i + 1}. ${l}`).join('\n')}` : ''}${v.obs ? `\n\n${v.obs}` : ''}` },
      };
    },
  },
  {
    id: 'asistencia', name: 'Listado de asistencia para la reunión', desc: 'Vivienda, presente, representado y quién le representa.', icon: 'check', noBoard: true,
    fields: [{ k: 'reunion', label: 'Reunión', type: 'select', options: ['Junta General Ordinaria', 'Junta General Extraordinaria', 'Reunión de la comisión de obras', 'Otra'], def: 'Junta General Ordinaria' },
      { k: 'otra', label: 'Nombre de la reunión (si es «Otra»)', type: 'text', opt: true }, F.fecha, F.lugar],
    build: (v) => {
      const d = parseDay(v.fecha);
      const units = (st.units || []).map((u) => u.label);
      return {
        title: 'Listado de asistencia',
        subtitle: [v.reunion === 'Otra' ? (v.otra || 'Reunión') : v.reunion, d ? longDate(d) : '', v.lugar].filter(Boolean).join(' · '),
        blocks: [{ t: 'attend', units }],
      };
    },
  },
  {
    id: 'comunicado', cat: 'Comunicados', name: 'Comunicado de la presidencia', desc: 'Texto libre con formato oficial.', icon: 'board',
    fields: [{ k: 'titulo', label: 'Título', type: 'text', ph: 'Corte de agua el martes' }, { k: 'texto', label: 'Texto', type: 'textarea', rows: 7 }, F.localidad, F.firma],
    build: (v) => ({
      title: v.titulo || 'Comunicado',
      blocks: [{ t: 'p', text: v.texto || '' }, { t: 'close', place: v.localidad, sign: v.firma }],
      board: { title: v.titulo || 'Comunicado', text: v.texto || '' },
    }),
  },
];

function openDocsSheet() {
  track('/documentos');
  const sheet = openSheet('Documentos');
  sheet.innerHTML = `
    <div class="sheet-head"><h2 class="sheet-title">Documentos</h2>
      <button class="icon-btn sm" type="button" data-close aria-label="Cerrar">${icon('close', 18)}</button></div>
    <p class="small muted">Elige un modelo, rellena los datos que necesites (los que dejes en blanco no aparecen) y crea el PDF o publícalo en el tablón con el PDF adjunto.${comIcon ? '' : ' Para que salga el icono de la comunidad, añádelo en Gestión.'}</p>
    <div class="rows">
      <button class="row" type="button" data-cards>
        <span class="tile-ico">${icon('key', 20)}</span>
        <span class="row-main"><span class="row-top"><b class="wrap-b">Tarjetas con los códigos de todas las viviendas</b></span><span class="row-sub wrap">Cuatro por página, para recortar y dejar en cada buzón.</span></span>
      </button>${TEMPLATES.map((t) => `
      <button class="row" type="button" data-tpl="${t.id}">
        <span class="tile-ico">${icon(t.icon, 20)}</span>
        <span class="row-main"><span class="row-top"><b class="wrap-b">${esc(t.name)}</b></span><span class="row-sub wrap">${esc(t.desc)}</span></span>
      </button>`).join('')}</div>`;
  sheet.querySelector('[data-close]').addEventListener('click', closeSheet);
  sheet.querySelectorAll('[data-tpl]').forEach((b) => b.addEventListener('click', () => openDocEditor(TEMPLATES.find((t) => t.id === b.dataset.tpl))));
  sheet.querySelector('[data-cards]').addEventListener('click', openAllCards);
}
// Tarjetas de todas las viviendas. Los códigos se guardan desde la 0.7.0; las viviendas dadas de alta
// antes no tienen el suyo guardado y, para incluirlas, hay que generarles uno nuevo.
function openAllCards() {
  const units = st.units || [];
  const missing = units.filter((u) => !u.hasCode);
  const sheet = openSheet('Tarjetas de códigos');
  sheet.innerHTML = `
    <div class="sheet-head"><h2 class="sheet-title">Tarjetas de códigos</h2>
      <button class="icon-btn sm" type="button" data-close aria-label="Cerrar">${icon('close', 18)}</button></div>
    <p class="small">Se crea un PDF con la tarjeta de cada vivienda y local (${units.length}), cuatro por página, para recortar y dejar en los buzones.</p>
    ${units.some((u) => u.rented) ? `<p class="note banner rent-note">${icon('key', 16)} <span>Alquiladas: ${esc(units.filter((u) => u.rented).map((u) => u.label).join(', '))}. Sus tarjetas llevan «Entregar al propietario, no dejar en el buzón».</span></p>` : ''}
    ${missing.length ? `
    <p class="note banner">${icon('info', 16)} <span>${plural(missing.length, 'vivienda no tiene', 'viviendas no tienen')} su código guardado porque se dio de alta antes de esta versión: ${esc(missing.slice(0, 12).map((u) => u.label).join(', '))}${missing.length > 12 ? '…' : ''}.</span></p>
    <label class="check-row"><input type="checkbox" id="ac-renew" /> <span>Generar un código nuevo para ${missing.length === 1 ? 'ella' : 'ellas'} e incluir${missing.length === 1 ? 'la' : 'las'}. Sus códigos actuales dejarán de funcionar y tendrán que entrar con el de la tarjeta nueva.</span></label>` : ''}
    <p class="form-error" id="ac-err" role="alert"></p>
    <div class="editor-actions"><span></span><button class="done-btn" type="button" id="ac-ok">${icon('pdf', 18, 1.6)} Crear PDF</button></div>`;
  sheet.querySelector('[data-close]').addEventListener('click', closeSheet);
  sheet.querySelector('#ac-ok').addEventListener('click', async () => {
    const ok = sheet.querySelector('#ac-ok');
    const renew = !!sheet.querySelector('#ac-renew')?.checked;
    ok.disabled = true;
    try {
      const { codes } = await call('codes', { renew, device: pushPref.device });
      const mine = codes.find((c) => c.mid === st.me.mid);
      if (mine && renew && missing.some((u) => u.mid === st.me.mid)) { sess.code = mine.code; persist(); } // este móvil sigue dentro
      if (!codes.length) { sheet.querySelector('#ac-err').textContent = 'Ninguna vivienda tiene su código guardado. Marca la casilla para generarlos.'; ok.disabled = false; return; }
      if (renew) refresh();
      track('/tarjetas-todas');
      await openPdfViewer(cardsDoc(codes), `codigos-${slugify(st.community.name) || 'comunidad'}.pdf`);
    } catch (e) { sheet.querySelector('#ac-err').textContent = errorText(e); ok.disabled = false; }
  });
}
function openDocEditor(tpl) {
  const saved = (load(DOCS_KEY, {}) || {})[tpl.id] || {};
  const common = (load(DOCS_KEY, {}) || {})._common || {};
  const val = (f) => {
    if (saved[f.k] !== undefined && (f.k !== 'fecha' || saved.fecha >= isoDay(new Date()))) return saved[f.k];
    if (['lugar', 'localidad', 'firma'].includes(f.k) && common[f.k]) return common[f.k];
    return typeof f.def === 'function' ? f.def() : f.def ?? '';
  };
  const sheet = openSheet(tpl.name);
  const fieldHTML = (f) => {
    const v = val(f);
    const label = `<p class="field-label">${esc(f.label)}${f.opt ? ' <span class="muted">(opcional)</span>' : ''}</p>`;
    if (f.type === 'check') return `<label class="check-row"><input type="checkbox" data-k="${f.k}" ${v ? 'checked' : ''} /> <span>${esc(f.label)}</span></label>`;
    if (f.type === 'textarea') return `${label}<textarea class="text-input" data-k="${f.k}" rows="${f.rows || 3}" placeholder="${esc(f.ph || '')}">${esc(v)}</textarea>`;
    if (f.type === 'select') return `${label}<select class="select" data-k="${f.k}">${f.options.map((o) => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
    return `${label}<input class="title-input" data-k="${f.k}" type="${f.type}" value="${esc(v)}" placeholder="${esc(f.ph || '')}" autocomplete="off" />`;
  };
  sheet.innerHTML = `
    <div class="sheet-head"><h2 class="sheet-title">${esc(tpl.name)}</h2>
      <button class="icon-btn sm" type="button" data-close aria-label="Cerrar">${icon('close', 18)}</button></div>
    ${tpl.fields.map(fieldHTML).join('')}
    ${tpl.noBoard ? '' : (() => {
    const sig = load(SIG_KEY, null);
    const use = (load(DOCS_KEY, {}) || {})._sig !== false;
    return `<p class="field-label">Firma</p>
    <div class="sig-box">${sig ? `${sigThumb(sig)}<label class="check-row"><input type="checkbox" data-usesig ${use ? 'checked' : ''} /> <span>Poner mi firma en el documento</span></label>` : '<p class="small muted">Puedes firmar en pantalla con el dedo; la firma se guarda solo en este móvil.</p>'}
      <button class="ghost-btn sm-btn" type="button" data-sign>${icon('edit', 15)} ${sig ? 'Volver a firmar' : 'Firmar en pantalla'}</button></div>`;
  })()}
    <p class="form-error" data-err role="alert"></p>
    <div class="row-btns end">
      ${tpl.noBoard ? '' : `<button class="ghost-btn" type="button" data-board>${icon('board', 18)} Publicar en el tablón</button>`}
      <button class="done-btn" type="button" data-pdf>${icon('pdf', 18, 1.6)} Crear PDF</button>
    </div>`;
  sheet.querySelector('[data-close]').addEventListener('click', closeSheet);
  const read = () => {
    const v = {};
    sheet.querySelectorAll('[data-k]').forEach((el) => { v[el.dataset.k] = el.type === 'checkbox' ? el.checked : el.value.trim(); });
    const all = load(DOCS_KEY, {}) || {};
    all[tpl.id] = v;
    all._common = { ...(all._common || {}), ...Object.fromEntries(['lugar', 'localidad', 'firma'].filter((k) => v[k]).map((k) => [k, v[k]])) };
    save(DOCS_KEY, all);
    return v;
  };
  const fileName = () => `${slugify(tpl.name)}-${isoDay(new Date())}.pdf`;
  sheet.querySelector('[data-sign]')?.addEventListener('click', () => {
    read(); // los datos escritos se guardan antes de abrir el recuadro
    openSignaturePad('Tu firma', (sig) => { save(SIG_KEY, sig); const all = load(DOCS_KEY, {}) || {}; all._sig = true; save(DOCS_KEY, all); openDocEditor(tpl); }, () => openDocEditor(tpl));
  });
  sheet.querySelector('[data-usesig]')?.addEventListener('change', (e) => { const all = load(DOCS_KEY, {}) || {}; all._sig = e.target.checked; save(DOCS_KEY, all); });
  // Firma guardada en este móvil, si se ha elegido ponerla
  const withSig = (spec) => {
    const sig = load(SIG_KEY, null);
    if (sig && sheet.querySelector('[data-usesig]')?.checked) spec.blocks.forEach((b) => { if (b.t === 'close') b.img = sig; });
    return spec;
  };
  sheet.querySelector('[data-pdf]').addEventListener('click', async () => {
    const spec = withSig(tpl.build(read()));
    track(`/documento/${tpl.id}`);
    try { await openPdfViewer(formalDoc(spec), fileName()); } catch (e) { sheet.querySelector('[data-err]').textContent = 'No se ha podido crear el PDF.'; }
  });
  sheet.querySelector('[data-board]')?.addEventListener('click', () => {
    const v = read();
    const spec = withSig(tpl.build(v));
    if (!spec.board.title && !spec.board.text) { sheet.querySelector('[data-err]').textContent = 'Escribe el contenido.'; return; }
    confirmSheet({
      title: '¿Publicar en el tablón?',
      text: `Se publicará «${spec.board.title}» para todos los vecinos, con el PDF adjunto, y les llegará un aviso. El PDF se guardará también en el Archivo, en «${tpl.cat || NO_CAT}».`,
      ok: 'Publicar',
      back: () => openDocEditor(tpl),
      run: async () => {
        const bytes = formalPDF(spec);
        const meta = await uploadFile(fileName(), 'application/pdf', bytes);
        await call('post', { title: spec.board.title, text: spec.board.text, files: [meta], archCat: tpl.cat || '', meta: { tpl: tpl.id, v } });
        archDocs = null;
        closeSheet();
        await refresh();
        toast('Publicado en el tablón');
      },
    });
  });
}

// ---------- Firma en pantalla ----------
// Recuadro para firmar con el dedo. Se recorta a lo dibujado y se guarda como JPEG sobre blanco
// ({ d: dataURL, w, h }) para poder ponerla en los PDF.
const SIG_KEY = 'micomunidad:firma'; // la firma de quien usa este móvil (solo aquí)
function openSignaturePad(title, done, back) {
  const s = openCenter(`
    <h2 class="sheet-title">${esc(title)}</h2>
    <p class="small muted">Firma con el dedo dentro del recuadro.</p>
    <canvas class="sig-pad" width="900" height="380" aria-label="Recuadro para firmar"></canvas>
    <div class="center-actions"><button class="ghost-btn" type="button" data-clear>${icon('trash', 16)} Borrar</button><button class="ghost-btn" type="button" data-no>Cancelar</button><button class="done-btn" type="button" data-ok disabled>Usar esta firma</button></div>`);
  s.parentElement.onclick = null; // un toque fuera no cierra mientras se firma
  const c = s.querySelector('canvas');
  const g = c.getContext('2d');
  const blank = () => { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = '#d0d5dd'; g.lineWidth = 2; g.beginPath(); g.moveTo(40, c.height - 70); g.lineTo(c.width - 40, c.height - 70); g.stroke(); };
  blank();
  let box = null;
  let last = null;
  const pt = (e) => { const r = c.getBoundingClientRect(); return { x: (e.clientX - r.left) * (c.width / r.width), y: (e.clientY - r.top) * (c.height / r.height) }; };
  const grow = (p) => { box = box ? { x0: Math.min(box.x0, p.x), y0: Math.min(box.y0, p.y), x1: Math.max(box.x1, p.x), y1: Math.max(box.y1, p.y) } : { x0: p.x, y0: p.y, x1: p.x, y1: p.y }; };
  c.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    try { c.setPointerCapture(e.pointerId); } catch (_) { /* sin captura */ }
    last = pt(e);
    grow(last);
    g.fillStyle = '#0b1730';
    g.beginPath(); g.arc(last.x, last.y, 2.6, 0, Math.PI * 2); g.fill();
  });
  c.addEventListener('pointermove', (e) => {
    if (!last) return;
    const p = pt(e);
    g.strokeStyle = '#0b1730';
    g.lineWidth = 5.5;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(last.x, last.y);
    g.quadraticCurveTo(last.x, last.y, (last.x + p.x) / 2, (last.y + p.y) / 2);
    g.lineTo(p.x, p.y);
    g.stroke();
    last = p;
    grow(p);
    s.querySelector('[data-ok]').disabled = false;
  });
  const up = () => { last = null; };
  c.addEventListener('pointerup', up);
  c.addEventListener('pointercancel', up);
  s.querySelector('[data-clear]').addEventListener('click', () => { blank(); box = null; s.querySelector('[data-ok]').disabled = true; });
  s.querySelector('[data-no]').addEventListener('click', () => { closeSheet(); back?.(); });
  s.querySelector('[data-ok]').addEventListener('click', () => {
    // Recorte a lo firmado, con un margen, sobre fondo blanco (sin la línea guía)
    const pad = 14;
    const x0 = Math.max(0, Math.floor(box.x0 - pad)); const y0 = Math.max(0, Math.floor(box.y0 - pad));
    const x1 = Math.min(c.width, Math.ceil(box.x1 + pad)); const y1 = Math.min(c.height, Math.ceil(box.y1 + pad));
    const out = document.createElement('canvas');
    out.width = x1 - x0;
    out.height = y1 - y0;
    const o = out.getContext('2d');
    o.drawImage(c, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
    // la línea guía es gris clara: se limpia a blanco
    const img = o.getImageData(0, 0, out.width, out.height);
    for (let i = 0; i < img.data.length; i += 4) if (img.data[i] > 180 && img.data[i + 1] > 180) { img.data[i] = img.data[i + 1] = img.data[i + 2] = 255; }
    o.putImageData(img, 0, 0);
    closeSheet();
    done({ d: out.toDataURL('image/jpeg', 0.9), w: out.width, h: out.height });
  });
}
// Firma dibujada en un PDF: encajada en una caja, con su base sobre la línea de la firma
function pdfSignature(pdf, sig, cx, baseY, maxW = 170, maxH = 58) {
  if (!sig?.d) return;
  const k = Math.min(maxW / sig.w, maxH / sig.h);
  const w = sig.w * k;
  const h = sig.h * k;
  const name = pdf.addImage(b64ToBytes(sig.d.split(',')[1]), sig.w, sig.h);
  pdf.op(`q ${fx(w)} 0 0 ${fx(h)} ${fx(cx - w / 2)} ${fx(baseY)} cm /${name} Do Q`);
}
const sigThumb = (sig) => (sig?.d ? `<img class="sig-thumb" src="${sig.d}" alt="Firma" />` : '');

// ---------- Acta de reunión (cargos) ----------
// Formulario a pantalla completa: tipo de junta, fecha, hora, lugar, asistentes (presente / representado),
// orden del día con textos tipo, texto libre y cierre. Toma los datos de la última convocatoria del
// tablón y guarda el borrador en este dispositivo mientras se rellena. Crea un PDF formal y lo puede
// publicar en el tablón (y de ahí al Archivo, en «Actas»).
const ACTA_KEY = 'micomunidad:acta';
const ACTA_TIPOS = { ordinaria: 'Junta General Ordinaria', extraordinaria: 'Junta General Extraordinaria', otra: 'Reunión' };
const TEXTOS_TIPO = [
  ['Aprobado por unanimidad', 'Sometido a votación, se aprueba por unanimidad de los propietarios presentes y representados.'],
  ['Aprobado por mayoría', 'Sometido a votación, se aprueba por mayoría, con [X] votos a favor, [X] en contra y [X] abstenciones.'],
  ['No aprobado', 'Sometido a votación, no se alcanza la mayoría necesaria y la propuesta queda rechazada.'],
  ['Acta anterior aprobada', 'Se da lectura al acta de la junta anterior, que queda aprobada sin modificaciones.'],
  ['Cuentas aprobadas', 'Se presentan las cuentas del ejercicio, con unos ingresos de [X] € y unos gastos de [X] €, que quedan aprobadas.'],
  ['Presupuesto aprobado', 'Se presenta el presupuesto para el próximo ejercicio, por importe de [X] €, que queda aprobado. Las cuotas se mantienen sin cambios.'],
  ['Derrama', 'Se acuerda una derrama de [X] €, a repartir según el coeficiente de participación de cada vivienda, pagadera en [X] plazos a partir de [mes].'],
  ['Presupuestos de obra', 'Se presentan [X] presupuestos para la obra. Se acuerda contratar a la empresa [X] por un importe de [X] €.'],
  ['Renovación de cargos', 'Se procede a la renovación de cargos, resultando elegidos: presidencia, vivienda [X]; vicepresidencia, vivienda [X].'],
  ['Se informa', 'La presidencia informa a los propietarios sobre este punto, sin que sea necesario adoptar acuerdo.'],
  ['Queda pendiente', 'Tras deliberar, se acuerda dejar este punto pendiente para una próxima junta, a la espera de [X].'],
  ['Morosidad', 'Se informa de las deudas pendientes con la comunidad y se acuerda reclamarlas, incluso por vía judicial, conforme al artículo 21 de la Ley de Propiedad Horizontal, facultando a la presidencia para ello.'],
  ['Ruegos y preguntas: ninguno', 'No se formulan ruegos ni preguntas.'],
  ['Ruegos y preguntas', 'Se formulan los siguientes ruegos y preguntas: [X].'],
];
const newActa = () => ({ tipo: 'ordinaria', otra: '', fecha: isoDay(new Date()), hora: '19:00', conv: 'segunda', lugar: '', localidad: '', secretario: '', asist: {}, puntos: [], libre: '', fin: '', from: '' });
let acta = null;
const saveActa = () => save(ACTA_KEY, acta);

// Última convocatoria de junta publicada en el tablón: datos guardados al publicarla desde Documentos o,
// si es antigua, leídos de su texto
const MONTHS_IDX = Object.fromEntries(MONTHS_FULL.map((m, i) => [m, i]));
function lastConvocatoria() {
  const posts = (st.board || []).filter((p) => p.meta?.tpl === 'ordinaria' || p.meta?.tpl === 'extraordinaria' || /^convocatoria de junta general/i.test(p.title || ''));
  const p = posts.sort((a, b) => b.t - a.t)[0];
  if (!p) return null;
  if (p.meta?.v) {
    const v = p.meta.v;
    return { tipo: p.meta.tpl, fecha: v.fecha || '', hora: v.hora1 || '', lugar: v.lugar || '', localidad: v.localidad || '', puntos: lines(v.orden), title: p.title, t: p.t };
  }
  const txt = p.text || '';
  const fm = /Fecha:\s*(?:\w+,\s*)?(\d{1,2}) de (\w+) de (\d{4})/i.exec(txt);
  const fecha = fm && MONTHS_IDX[fm[2].toLowerCase()] !== undefined ? isoDay(new Date(+fm[3], MONTHS_IDX[fm[2].toLowerCase()], +fm[1])) : '';
  const hora = (/Primera convocatoria:\s*(\d{1,2}:\d{2})/i.exec(txt) || [])[1] || '';
  const lugar = ((/Lugar:\s*(.+)/i.exec(txt) || [])[1] || '').trim();
  const orden = txt.split(/Orden del día:/i)[1] || '';
  const puntos = orden.split('\n').map((l) => l.trim()).filter((l) => /^\d+[.)]\s+/.test(l)).map((l) => l.replace(/^\d+[.)]\s+/, ''));
  return { tipo: /extraordinaria/i.test(p.title) ? 'extraordinaria' : 'ordinaria', fecha, hora, lugar, localidad: '', puntos, title: p.title, t: p.t };
}
function fillFromConvocatoria(c) {
  acta.tipo = c.tipo;
  if (c.fecha) acta.fecha = c.fecha;
  if (c.hora) acta.hora = c.hora;
  if (c.lugar) acta.lugar = c.lugar;
  if (c.localidad) acta.localidad = c.localidad;
  if (c.puntos.length) acta.puntos = c.puntos.map((t) => ({ titulo: t, texto: '' }));
  acta.from = `${c.title} (${shortWhen(c.t)})`;
  saveActa();
}
// ----- Firmas pedidas a otra vivienda -----
const actaReq = (slot) => (st?.sigReqs || []).filter((r) => r.ref === acta?.id && r.slot === slot).sort((a, b) => b.t - a.t)[0];
// Las firmas que ya han llegado se ponen en el acta (una sola vez cada una)
function applySignedReqs() {
  if (!acta?.id) return false;
  let changed = false;
  for (const r of st?.sigReqs || []) {
    if (r.ref !== acta.id || r.status !== 'signed' || !r.sig || (acta.used || []).includes(r.id)) continue;
    acta[r.slot] = r.sig;
    acta.used = (acta.used || []).concat(r.id);
    changed = true;
    toast(`Ha llegado la firma de la vivienda ${r.toLabel}`);
  }
  if (changed) saveActa();
  return changed;
}
function askActaSignature(slot) {
  const units = (st.units || []).filter((u) => u.mid !== st.me.mid);
  const who = slot === 'sigP' ? 'Vº Bº El Presidente' : 'El Secretario';
  pickUnit(`¿Quién firma «${who}»?`, units, (u) => confirmSheet({
    title: `¿Pedir la firma a la vivienda ${u.label}?`,
    text: 'Le llegará un aviso; podrá ver el acta y firmarla con el dedo en su móvil. Su firma aparecerá aquí sola.',
    ok: 'Pedir la firma',
    run: async () => {
      const spec = actaSpec();
      const d = parseDay(acta.fecha);
      const meta = await uploadFile(actaFile(), 'application/pdf', formalDoc(spec).build());
      await call('sig-ask', { to: u.mid, slot, label: who, title: `${spec.title}${d ? ` del ${plainDate(d)}` : ''}`, ref: acta.id, files: [meta] });
      await refresh();
      if (view?.name === 'acta') renderActa($('view-body'));
      toast(`Petición enviada a la vivienda ${u.label}`);
    },
  }));
}
// Vecino al que se le pide una firma: ve el documento y firma con el dedo
const myPendingSigs = () => (st?.sigReqs || []).filter((r) => r.to === st.me.mid && r.status === 'pending');
function openSignRequest(r) {
  if (!r) return;
  const s = openCenter(`
    <span class="big-ico-sm">${icon('edit', 30, 1.4)}</span>
    <h2 class="sheet-title">Te piden tu firma</h2>
    <p class="small"><b>${esc(r.title)}</b></p>
    <p class="small muted">Firma como «${esc(r.label)}». Antes de firmar, revisa el documento.</p>
    <div class="center-actions"><button class="ghost-btn" type="button" data-view>${icon('pdf', 18)} Ver el documento</button><button class="done-btn" type="button" data-sign>${icon('edit', 18)} Firmar</button></div>`);
  s.querySelector('[data-view]').addEventListener('click', () => openFileViewer(r.file));
  s.querySelector('[data-sign]').addEventListener('click', () => openSignaturePad(`Firma: ${r.label}`, async (sig) => {
    try {
      await call('sig-sign', { id: r.id, sig });
      await refresh();
      toast('Firma enviada a la presidencia');
    } catch (e) { toast(errorText(e)); }
  }, () => openSignRequest(r)));
}

function openActa() {
  track('/acta');
  acta = load(ACTA_KEY, null);
  if (!acta) {
    acta = newActa();
    const c = lastConvocatoria();
    if (c) fillFromConvocatoria(c);
    else acta.puntos = [{ titulo: 'Lectura y aprobación, si procede, del acta anterior.', texto: '' }, { titulo: 'Ruegos y preguntas.', texto: '' }];
    saveActa();
  }
  if (!acta.id) { acta.id = randomHex(8); saveActa(); }
  applySignedReqs();
  openView('acta');
}
const actaUnits = () => (st.units || []).slice().sort((a, b) => a.label.localeCompare(b.label, 'es', { numeric: true }));
function actaCounts() {
  const units = actaUnits();
  const p = units.filter((u) => acta.asist[u.mid]?.s === 'p').length;
  const r = units.filter((u) => acta.asist[u.mid]?.s === 'r').length;
  return { p, r, n: units.length };
}
function renderActa(body) {
  const c = lastConvocatoria();
  const k = actaCounts();
  const units = actaUnits();
  const opt = (v, cur, label) => `<option value="${v}" ${v === cur ? 'selected' : ''}>${esc(label)}</option>`;
  $('view-sub').textContent = acta.from ? `Datos de: ${acta.from}` : 'Borrador guardado en este móvil';
  body.innerHTML = `
    <section class="card stack">
      <p class="label">Reunión</p>
      ${c ? `<button class="ghost-btn sm-btn" type="button" data-load-conv>${icon('board', 15)} Cargar la última convocatoria del tablón</button>` : '<p class="small muted">No hay ninguna convocatoria de junta publicada en el tablón: rellena los datos a mano.</p>'}
      <p class="field-label">Tipo</p>
      <select class="select" data-f="tipo">${opt('ordinaria', acta.tipo, 'Junta General Ordinaria')}${opt('extraordinaria', acta.tipo, 'Junta General Extraordinaria')}${opt('otra', acta.tipo, 'Otra reunión')}</select>
      ${acta.tipo === 'otra' ? `<input class="title-input" data-f="otra" maxlength="80" placeholder="Nombre de la reunión" value="${esc(acta.otra)}" />` : ''}
      <div class="gen-grid">
        <div class="stack"><p class="field-label">Fecha</p><input class="title-input" type="date" data-f="fecha" value="${esc(acta.fecha)}" /></div>
        <div class="stack"><p class="field-label">Hora de inicio</p><input class="title-input" type="time" data-f="hora" value="${esc(acta.hora)}" /></div>
      </div>
      <p class="field-label">Convocatoria</p>
      <div class="seg" role="group">
        <button type="button" data-conv="primera" class="${acta.conv === 'primera' ? 'on' : ''}">Primera</button>
        <button type="button" data-conv="segunda" class="${acta.conv === 'segunda' ? 'on' : ''}">Segunda</button>
      </div>
      <p class="field-label">Lugar</p>
      <input class="title-input" data-f="lugar" maxlength="120" placeholder="Portal, local de la comunidad…" value="${esc(acta.lugar)}" />
      <p class="field-label">Localidad (para el encabezado) <span class="muted">(opcional)</span></p>
      <input class="title-input" data-f="localidad" maxlength="60" placeholder="Madrid" value="${esc(acta.localidad)}" />
      <p class="field-label">Secretario/a de la reunión <span class="muted">(opcional)</span></p>
      <input class="title-input" data-f="secretario" maxlength="80" placeholder="Por defecto, el propio presidente" value="${esc(acta.secretario)}" />
    </section>

    <section class="card stack">
      <p class="label">Asistentes · ${plural(k.p, 'presente', 'presentes')} · ${plural(k.r, 'representada', 'representadas')} · de ${k.n}</p>
      <div class="row-btns"><button class="ghost-btn sm-btn" type="button" data-all-p>Todas presentes</button><button class="ghost-btn sm-btn" type="button" data-all-a>Ninguna</button></div>
      <div class="asist-list">${units.map((u) => {
        const a = acta.asist[u.mid] || { s: 'a', by: '' };
        return `<div class="asist-row ${a.s}" data-mid="${u.mid}">
          <b>${esc(u.label)}${u.role ? ` <small>${ROLE_NAME[u.role]}</small>` : ''}</b>
          <div class="seg asist-seg">
            <button type="button" data-st="a" class="${a.s === 'a' ? 'on' : ''}">Ausente</button>
            <button type="button" data-st="p" class="${a.s === 'p' ? 'on' : ''}">${icon('check', 14, 2)} Presente</button>
            <button type="button" data-st="r" class="${a.s === 'r' ? 'on' : ''}">Representada</button>
          </div>
          ${a.s === 'r' ? `<input class="title-input asist-by" data-by="${u.mid}" maxlength="80" placeholder="Representada por (vivienda o nombre)" value="${esc(a.by)}" />` : ''}
        </div>`;
      }).join('')}</div>
    </section>

    <section class="card stack">
      <p class="label">Orden del día y acuerdos</p>
      ${acta.puntos.map((p, i) => `
        <div class="acta-punto" data-i="${i}">
          <div class="opt-edit"><span class="punto-n">${i + 1}.</span><input class="title-input" data-pt="${i}" maxlength="200" placeholder="Punto del orden del día" value="${esc(p.titulo)}" />
            <button class="icon-btn sm" type="button" data-rm-pt="${i}" aria-label="Quitar el punto">${icon('close', 15)}</button></div>
          <select class="select tipo-sel" data-tipo="${i}"><option value="">Añadir un texto tipo…</option>${TEXTOS_TIPO.map(([n], j) => `<option value="${j}">${esc(n)}</option>`).join('')}</select>
          <textarea class="text-input" data-tx="${i}" rows="3" placeholder="Deliberación y acuerdo adoptado">${esc(p.texto)}</textarea>
        </div>`).join('')}
      <button class="ghost-btn" type="button" data-add-pt>${icon('plus', 16)} Añadir punto</button>
      <p class="small muted">Los textos tipo se añaden al final del punto; cambia lo que va entre corchetes [X].</p>
    </section>

    <section class="card stack">
      <p class="label">Otros asuntos y observaciones</p>
      <textarea class="text-input" data-f="libre" rows="5" placeholder="Texto libre: cualquier cosa que deba constar en el acta">${esc(acta.libre)}</textarea>
      <p class="field-label">Hora de cierre</p>
      <input class="title-input" type="time" data-f="fin" value="${esc(acta.fin)}" />
    </section>

    <section class="card stack">
      <p class="label">Firmas</p>
      <p class="small muted">Se pueden firmar en pantalla con el dedo al terminar la reunión. Se guardan con este borrador.</p>
      <div class="sig-pair">${[['sigP', 'Vº Bº El Presidente'], ['sigS', acta.secretario.trim() ? 'El/La Secretario/a' : 'El Secretario']].map(([k, name]) => {
        const req = actaReq(k);
        const waiting = req && req.status === 'pending' && !acta[k];
        return `<div class="sig-box">${sigThumb(acta[k]) || (waiting ? `<span class="small sig-wait">${icon('clock', 14)} Pendiente de la vivienda ${esc(req.toLabel)}</span>` : '<span class="small muted">Sin firmar</span>')}<b class="small">${name}</b>
          <div class="row-btns">${waiting
            ? `<button class="ghost-btn sm-btn danger" type="button" data-unask="${req.id}">${icon('close', 15)} Cancelar la petición</button>`
            : `<button class="ghost-btn sm-btn" type="button" data-sig="${k}">${icon('edit', 15)} ${acta[k] ? 'Repetir' : 'Firmar aquí'}</button>${acta[k] ? `<button class="icon-btn sm" type="button" data-unsig="${k}" aria-label="Quitar la firma">${icon('close', 15)}</button>` : `<button class="ghost-btn sm-btn" type="button" data-ask="${k}">${icon('send', 15)} Pedir a otra vivienda</button>`}`}</div></div>`;
      }).join('')}
      </div>
    </section>

    <p class="form-error" id="acta-err" role="alert"></p>
    <div class="row-btns end">
      <button class="ghost-btn danger" type="button" data-reset>${icon('trash', 16)} Empezar de nuevo</button>
      <button class="ghost-btn" type="button" data-pub>${icon('board', 18)} Publicar en el tablón</button>
      <button class="done-btn" type="button" data-pdf>${icon('pdf', 18, 1.6)} Ver PDF</button>
    </div>`;
  // Campos: se guardan al escribir
  body.querySelectorAll('[data-f]').forEach((el) => el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', () => {
    acta[el.dataset.f] = el.value;
    saveActa();
    if (el.dataset.f === 'tipo') renderActa(body);
  }));
  body.querySelectorAll('[data-conv]').forEach((b) => b.addEventListener('click', () => { acta.conv = b.dataset.conv; saveActa(); renderActa(body); }));
  body.querySelector('[data-load-conv]')?.addEventListener('click', () => confirmSheet({
    title: '¿Cargar la última convocatoria?', text: `${c.title}. Se rellenarán el tipo, la fecha, la hora, el lugar y el orden del día (se sustituyen los puntos actuales).`, ok: 'Cargar',
    run: async () => { fillFromConvocatoria(c); renderActa(body); },
  }));
  const setSt = (mid, s) => { acta.asist[mid] = { s, by: acta.asist[mid]?.by || '' }; saveActa(); };
  body.querySelectorAll('.asist-row [data-st]').forEach((b) => b.addEventListener('click', () => { setSt(b.closest('.asist-row').dataset.mid, b.dataset.st); const top = body.scrollTop; renderActa(body); body.scrollTop = top; }));
  body.querySelectorAll('[data-by]').forEach((el) => el.addEventListener('input', () => { acta.asist[el.dataset.by].by = el.value; saveActa(); }));
  body.querySelector('[data-all-p]').addEventListener('click', () => { units.forEach((u) => setSt(u.mid, 'p')); const top = body.scrollTop; renderActa(body); body.scrollTop = top; });
  body.querySelector('[data-all-a]').addEventListener('click', () => { units.forEach((u) => setSt(u.mid, 'a')); const top = body.scrollTop; renderActa(body); body.scrollTop = top; });
  body.querySelectorAll('[data-pt]').forEach((el) => el.addEventListener('input', () => { acta.puntos[el.dataset.pt].titulo = el.value; saveActa(); }));
  body.querySelectorAll('[data-tx]').forEach((el) => el.addEventListener('input', () => { acta.puntos[el.dataset.tx].texto = el.value; saveActa(); }));
  body.querySelectorAll('[data-tipo]').forEach((el) => el.addEventListener('change', () => {
    if (el.value === '') return;
    const i = Number(el.dataset.tipo);
    const add = TEXTOS_TIPO[Number(el.value)][1];
    acta.puntos[i].texto = acta.puntos[i].texto.trim() ? `${acta.puntos[i].texto.trim()}\n${add}` : add;
    saveActa();
    const ta = body.querySelector(`[data-tx="${i}"]`);
    ta.value = acta.puntos[i].texto;
    el.value = '';
    ta.focus();
  }));
  body.querySelectorAll('[data-rm-pt]').forEach((b) => b.addEventListener('click', () => { acta.puntos.splice(Number(b.dataset.rmPt), 1); saveActa(); const top = body.scrollTop; renderActa(body); body.scrollTop = top; }));
  body.querySelector('[data-add-pt]').addEventListener('click', () => { acta.puntos.push({ titulo: '', texto: '' }); saveActa(); const top = body.scrollTop; renderActa(body); body.scrollTop = top; body.querySelector(`[data-pt="${acta.puntos.length - 1}"]`)?.focus(); });
  body.querySelectorAll('[data-sig]').forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.sig;
    openSignaturePad(k === 'sigP' ? 'Firma del Presidente' : 'Firma del Secretario', (sig) => { acta[k] = sig; saveActa(); const top = body.scrollTop; renderActa(body); body.scrollTop = top; });
  }));
  body.querySelectorAll('[data-unsig]').forEach((b) => b.addEventListener('click', () => { acta[b.dataset.unsig] = null; acta.used = (acta.used || []).concat(actaReq(b.dataset.unsig)?.id || []); saveActa(); const top = body.scrollTop; renderActa(body); body.scrollTop = top; }));
  body.querySelectorAll('[data-ask]').forEach((b) => b.addEventListener('click', () => askActaSignature(b.dataset.ask)));
  body.querySelectorAll('[data-unask]').forEach((b) => b.addEventListener('click', async () => {
    try { await call('sig-del', { id: b.dataset.unask }); await refresh(); const top = body.scrollTop; renderActa(body); body.scrollTop = top; toast('Petición de firma cancelada'); } catch (e) { toast(errorText(e)); }
  }));
  body.querySelector('[data-reset]').addEventListener('click', () => confirmSheet({
    title: '¿Empezar un acta nueva?', text: 'Se borrará el borrador de este móvil.', ok: 'Empezar de nuevo', danger: true,
    run: async () => { save(ACTA_KEY, null); acta = null; openActa(); },
  }));
  body.querySelector('[data-pdf]').addEventListener('click', async () => {
    try { await openPdfViewer(formalDoc(actaSpec()), actaFile()); } catch (_) { $('acta-err').textContent = 'No se ha podido crear el PDF.'; }
  });
  body.querySelector('[data-pub]').addEventListener('click', () => {
    const spec = actaSpec();
    confirmSheet({
      title: '¿Publicar el acta en el tablón?', text: 'Se publicará para todos los vecinos con el PDF adjunto, les llegará un aviso y se guardará en el Archivo, en «Actas».', ok: 'Publicar',
      run: async () => {
        const meta = await uploadFile(actaFile(), 'application/pdf', formalDoc(spec).build());
        await call('post', { title: `${spec.title}${actaDateText() ? ` del ${actaDateText()}` : ''}`, text: `Se adjunta el acta de la reunión del ${actaDateText()}.`, files: [meta], archCat: 'Actas' });
        // las peticiones de firma de esta acta ya no hacen falta
        for (const r of (st.sigReqs || []).filter((x) => x.ref === acta.id)) await call('sig-del', { id: r.id }).catch(() => {});
        archDocs = null;
        await refresh();
        toast('Acta publicada en el tablón y guardada en el Archivo');
      },
    });
  });
}
const actaTipoName = () => (acta.tipo === 'otra' ? (acta.otra.trim() || 'Reunión') : ACTA_TIPOS[acta.tipo]);
const actaDateText = () => { const d = parseDay(acta.fecha); return d ? plainDate(d) : ''; };
const actaFile = () => { const d = parseDay(acta.fecha) || new Date(); return `Acta ${actaTipoName()} ${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()}.pdf`.replace(/[\\/:*?"<>|]/g, '-'); };
function actaSpec() {
  const d = parseDay(acta.fecha);
  const units = actaUnits();
  const pres = units.find((u) => u.role === 'pres');
  const present = units.filter((u) => acta.asist[u.mid]?.s === 'p');
  const repr = units.filter((u) => acta.asist[u.mid]?.s === 'r');
  const tipo = actaTipoName();
  const junta = acta.tipo !== 'otra';
  const intro = `${acta.localidad ? `En ${acta.localidad}, ` : ''}${acta.lugar ? `en ${acta.lugar}, ` : ''}siendo las ${acta.hora || '[hora]'} horas del ${d ? longDate(d) : '[fecha]'}, se reúnen${junta ? ` en ${acta.conv} convocatoria` : ''} los propietarios de la comunidad ${st.community.name}${junta ? ', previamente convocados en tiempo y forma,' : ''} para celebrar ${junta ? 'la ' : ''}${tipo}, con el siguiente orden del día:`;
  const blocks = [
    { t: 'p', text: intro.charAt(0).toUpperCase() + intro.slice(1) },
    { t: 'list', items: acta.puntos.map((p) => p.titulo.trim()).filter(Boolean) },
    { t: 'h', text: 'Asistentes' },
    { t: 'p', text: present.length ? `Presentes (${present.length}): ${present.map((u) => u.label).join(', ')}.` : 'No hay propietarios presentes.' },
    ...(repr.length ? [{ t: 'p', text: `Representadas (${repr.length}): ${repr.map((u) => `${u.label}${acta.asist[u.mid].by.trim() ? ` (por ${acta.asist[u.mid].by.trim()})` : ''}`).join(', ')}.` }] : []),
    { t: 'p', text: `En total asisten ${present.length + repr.length} de las ${units.length} viviendas y locales de la comunidad.` },
    { t: 'p', text: `Preside la reunión el Presidente${pres ? ` (vivienda ${pres.label})` : ''}${acta.secretario.trim() ? ` y actúa como secretario/a ${acta.secretario.trim()}` : ', que actúa también como secretario'}.` },
    { t: 'h', text: 'Desarrollo de la sesión' },
    ...acta.puntos.filter((p) => p.titulo.trim() || p.texto.trim()).map((p, i) => ({ t: 'point', n: i + 1, title: p.titulo.trim() || 'Punto sin título', text: p.texto.trim() || 'Sin acuerdos que hacer constar.' })),
    ...(acta.libre.trim() ? [{ t: 'h', text: 'Otros asuntos y observaciones' }, { t: 'p', text: acta.libre.trim() }] : []),
    { t: 'p', text: `Y no habiendo más asuntos que tratar, se levanta la sesión${acta.fin ? ` siendo las ${acta.fin} horas` : ''}, de lo que como secretario/a doy fe, con el visto bueno del Presidente.` },
    { t: 'sign2', left: 'Vº Bº El Presidente', right: acta.secretario.trim() ? 'El/La Secretario/a' : 'El Secretario', leftImg: acta.sigP, rightImg: acta.sigS },
  ];
  return { title: `Acta de la ${tipo}`, subtitle: d ? plainDate(d) : '', blocks };
}

// ---------- Menú ⋯ ----------
// Con más de 6 opciones (los cargos) se agrupan en bloques desplegables; con menos, lista simple.
const MENU_MAX_FLAT = 6;
const MENU_GROUPS = {
  docs: { label: 'Documentos y actas', icon: 'pdf' },
  ajustes: { label: 'Ajustes', icon: 'gear' },
  ayuda: { label: 'Ayuda', icon: 'help' },
};
const MENU_ORDER = ['docs', 'perfil', 'ajustes', 'ayuda', 'salir'];

function menuItems() {
  const items = [{ g: 'ajustes', icon: 'palette', label: 'Opciones de visualización', run: openDisplaySheet }];
  if (!sess.code) items.push({ icon: 'mail', label: 'Solicitar mi código', run: openRequestSheet });
  if (sess.code && st && isAdmin()) items.push({ g: 'docs', icon: 'pdf', label: 'Documentos', run: openDocsSheet });
  if (sess.code && st && isAdmin()) items.push({ g: 'docs', icon: 'edit', label: 'Acta de reunión', run: openActa });
  if (sess.code && st) items.push({ g: 'ajustes', icon: pushState() === 'on' ? 'bell' : 'bellOff', label: `Avisos: ${pushState() === 'on' ? 'activados' : 'desactivados'}`, run: openPushSheet });
  if (sess.code && st && parked?.code) items.push({ g: 'perfil', icon: 'swap', label: `Cambiar a ${profileName(parked)}`, run: () => switchProfile() });
  else if (sess.code && st && st.me.role === 'admin') items.push({ g: 'perfil', icon: 'home', label: 'Añadir mi vivienda', run: openAddUnitProfile });
  else if (sess.code && st && st.community.hasAdmin) items.push({ g: 'perfil', icon: 'key', label: 'Acceso de administrador', run: openAdminLogin });
  items.push({ g: 'ayuda', icon: 'help', label: 'Instrucciones de uso', run: () => openView('help') });
  if (sess.code && st) items.push({ g: 'salir', icon: 'logout', label: parked?.code ? `Salir del perfil ${profileName(sess)}` : 'Salir de esta comunidad', danger: true, run: () => confirmSheet({
    title: parked?.code ? `¿Salir del perfil ${profileName(sess)}?` : '¿Salir de la comunidad?',
    text: parked?.code ? `Se quitará este perfil del dispositivo y seguirás con ${profileName(parked)}.` : 'Se quitará tu código de este dispositivo. Para volver a entrar necesitarás escribirlo de nuevo.', ok: 'Salir', danger: true,
    run: async () => logout(),
  }) });
  items.push({ g: 'ayuda', icon: 'info', label: 'Información', run: openInfoSheet });
  return items;
}
// Las opciones tal y como se ven: agrupadas si son muchas (un bloque de una sola opción va suelto).
function menuEntries() {
  const items = menuItems();
  if (items.length <= MENU_MAX_FLAT) return items;
  return MENU_ORDER.flatMap((g) => {
    const list = items.filter((m) => m.g === g);
    return MENU_GROUPS[g] && list.length > 1 ? [{ ...MENU_GROUPS[g], items: list }] : list;
  });
}
function openMenu() {
  const menu = $('menu');
  const entries = menuEntries();
  menu.innerHTML = entries.map((m, i) => m.items ? `
    <button class="menu-item menu-group" role="menuitem" aria-expanded="false">${icon(m.icon, 20)}<span>${m.label}</span><i class="menu-chev">${icon('chev', 16)}</i></button>
    <div class="menu-sub" role="group" aria-label="${m.label}" inert><div>
      ${m.items.map((x, j) => `<button class="menu-item" role="menuitem" data-i="${i}" data-j="${j}"><span>${x.label}</span></button>`).join('')}
    </div></div>`
    : `<button class="menu-item ${m.danger ? 'danger' : ''}" role="menuitem" data-i="${i}">${icon(m.icon, 20)}<span>${m.label}</span></button>`).join('');
  const groups = [...menu.querySelectorAll('.menu-group')];
  groups.forEach((g) => g.addEventListener('click', () => {
    const open = g.getAttribute('aria-expanded') !== 'true';
    groups.forEach((x) => {
      const on = x === g && open;
      x.setAttribute('aria-expanded', String(on));
      x.nextElementSibling.inert = !on;
    });
  }));
  menu.querySelectorAll('.menu-item[data-i]').forEach((b) => b.addEventListener('click', () => {
    const m = entries[b.dataset.i];
    closeMenu();
    (b.dataset.j === undefined ? m : m.items[b.dataset.j]).run();
  }));
  const r = $('menu-btn').getBoundingClientRect();
  menu.style.top = `${r.bottom + 6}px`;
  menu.style.right = `${Math.max(8, window.innerWidth - r.right)}px`;
  menu.style.maxHeight = `${Math.max(160, window.innerHeight - r.bottom - 18)}px`;
  menu.hidden = false;
  menu.scrollTop = 0;
  $('menu-btn').setAttribute('aria-expanded', 'true');
}
function closeMenu() {
  $('menu').hidden = true;
  $('menu-btn').setAttribute('aria-expanded', 'false');
}
$('menu-btn').addEventListener('click', (e) => { e.stopPropagation(); if ($('menu').hidden) openMenu(); else closeMenu(); });
document.addEventListener('click', (e) => { if (!$('menu').hidden && !e.target.closest('#menu')) closeMenu(); });
window.addEventListener('resize', closeMenu);

function openInfoSheet() {
  track('/informacion');
  const name = st?.community?.name || APP_NAME;
  const s = openCenter(`
    <span class="logo-slot">${logoSVG(56)}</span>
    <h2 class="sheet-title">${esc(name)}</h2>
    <p class="small muted">Versión ${APP_VERSION}</p>
    <p class="small">La app de tu comunidad de vecinos: tablón de anuncios de la presidencia, chat con todos los vecinos, encuestas y un buzón privado para escribir al presidente y al vicepresidente.</p>
    <p class="small muted">Nadie da su nombre ni su teléfono: cada vivienda se identifica con el código que deja la presidencia en su buzón, y pueden usarlo todas las personas que viven en ella, cada una en su móvil. Las conversaciones con la presidencia solo las leen el presidente y el vicepresidente, y el voto en las encuestas es secreto.</p>
    <div class="center-actions"><button type="button" class="done-btn" data-close>Cerrar</button></div>`);
  s.querySelector('[data-close]').addEventListener('click', closeSheet);
}

// ----- Contactos de la comunidad -----
// Administrador de fincas, seguro, videovigilancia, ascensor…: los ven todos; los editan los cargos.

const CONTACT_CATS = [
  ['Administrador de fincas', 'briefcase'],
  ['Seguro de la comunidad', 'shield'],
  ['Videovigilancia', 'video'],
  ['Ascensor', 'lift'],
  ['Mantenimiento', 'wrench'],
  ['Limpieza', 'home'],
  ['Urgencias', 'alert'],
  ['Otros', 'contacts'],
];
const contactIcon = (cat) => (CONTACT_CATS.find((c) => c[0] === cat) || [0, 'contacts'])[1];
const contactsOf = () => st?.contacts || [];
const telHref = (p) => `tel:${p.replace(/[^\d+]/g, '')}`;

function renderContacts(body) {
  const admin = isAdmin();
  const list = contactsOf();
  $('view-sub').textContent = st.community.name;
  body.innerHTML = `
    ${admin ? `<div class="add-row"><button class="done-btn" type="button" data-new-contact>${icon('plus', 18, 1.8)} Nuevo contacto</button></div>` : ''}
    ${list.length ? '' : `<div class="empty"><span class="tile-ico">${icon('contacts', 28)}</span><h3>Aún no hay contactos</h3><p>${admin ? 'Añade el administrador de fincas, el seguro, la videovigilancia, el ascensor…' : 'Aquí aparecerán el administrador de fincas, el seguro y otros contactos de la comunidad.'}</p></div>`}
    ${list.map((c, i) => `
      <article class="card contact" data-id="${c.id}">
        <div class="contact-top">
          <span class="tile-ico">${icon(contactIcon(c.cat), 22)}</span>
          <span class="contact-name"><small>${esc(c.cat)}</small><b>${esc(c.name)}</b></span>
          ${admin ? `<span class="contact-tools">
            ${list.length > 1 ? `<button class="icon-btn sm" type="button" data-up="${i}" ${i ? '' : 'disabled style="visibility:hidden"'} aria-label="Subir en la lista">${icon('up', 16)}</button>` : ''}
            <button class="icon-btn sm" type="button" data-edit="${c.id}" aria-label="Editar">${icon('edit', 16)}</button>
          </span>` : ''}
        </div>
        <div class="contact-links">
          ${[c.phone, c.phone2].filter(Boolean).map((p) => `<a class="link-chip" href="${esc(telHref(p))}">${icon('phone', 16)} ${esc(p)}</a>`).join('')}
          ${c.email ? `<a class="link-chip" href="mailto:${esc(c.email)}">${icon('mail', 16)} <span>${esc(c.email)}</span></a>` : ''}
          ${c.web ? `<a class="link-chip" href="${esc(c.web)}" target="_blank" rel="noopener noreferrer">${icon('globe', 16)} <span>${esc(c.web.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))}</span></a>` : ''}
        </div>
        ${c.notes ? `<p class="contact-notes">${linkify(c.notes)}</p>` : ''}
      </article>`).join('')}`;
  body.querySelector('[data-new-contact]')?.addEventListener('click', () => openContactEditor(null));
  body.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => openContactEditor(list.find((c) => c.id === b.dataset.edit))));
  body.querySelectorAll('[data-up]').forEach((b) => b.addEventListener('click', async () => {
    const i = Number(b.dataset.up);
    const ids = list.map((c) => c.id);
    [ids[i - 1], ids[i]] = [ids[i], ids[i - 1]];
    st.contacts = ids.map((id) => list.find((c) => c.id === id));
    renderContacts(body);
    try { await call('contact-order', { ids }); } catch (e) { toast(errorText(e)); refresh(); }
  }));
}

function openContactEditor(c) {
  const sheet = openSheet(c ? 'Editar contacto' : 'Nuevo contacto');
  const known = CONTACT_CATS.some((x) => x[0] === c?.cat);
  sheet.innerHTML = `
    <div class="sheet-head"><h2 class="sheet-title">${c ? 'Editar contacto' : 'Nuevo contacto'}</h2>
      <button class="icon-btn sm" type="button" data-close aria-label="Cerrar">${icon('close', 18)}</button></div>
    <p class="field-label">Tipo</p>
      <select class="select" id="ct-cat">${CONTACT_CATS.map(([n]) => `<option ${(c ? (known ? c.cat === n : n === 'Otros') : n === 'Administrador de fincas') ? 'selected' : ''}>${n}</option>`).join('')}</select>
    <div class="stack" id="ct-other-wrap" hidden><p class="field-label">¿Qué es?</p><input class="title-input" id="ct-other" maxlength="40" placeholder="Por ejemplo: Fontanero, Jardinería, Gas…" value="${c && !known ? esc(c.cat) : ''}" /></div>
    <p class="field-label">Nombre o empresa</p><input class="title-input" id="ct-name" maxlength="80" placeholder="Por ejemplo: Fincas García" value="${esc(c?.name || '')}" />
    <p class="field-label">Teléfono</p><input class="title-input" id="ct-phone" type="tel" maxlength="30" value="${esc(c?.phone || '')}" />
    <p class="field-label">Otro teléfono (opcional)</p><input class="title-input" id="ct-phone2" type="tel" maxlength="30" placeholder="Urgencias, móvil…" value="${esc(c?.phone2 || '')}" />
    <p class="field-label">Correo (opcional)</p><input class="title-input" id="ct-email" type="email" maxlength="120" value="${esc(c?.email || '')}" />
    <p class="field-label">Web (opcional)</p><input class="title-input" id="ct-web" type="url" maxlength="200" placeholder="www.ejemplo.es" value="${esc(c?.web || '')}" />
    <p class="field-label">Notas (opcional)</p><textarea class="text-input" id="ct-notes" maxlength="600" rows="3" placeholder="Horario, nº de póliza, persona de contacto, cómo dar un parte…">${esc(c?.notes || '')}</textarea>
    <p class="form-error" id="ct-err" role="alert"></p>
    <div class="stack">
      <button class="done-btn" type="button" data-save>Guardar</button>
      ${c ? `<button class="ghost-btn danger" type="button" data-del>${icon('trash', 18)} Eliminar el contacto</button>` : ''}
    </div>`;
  const q = (s) => sheet.querySelector(s);
  const syncOther = () => { q('#ct-other-wrap').hidden = q('#ct-cat').value !== 'Otros'; };
  q('#ct-cat').addEventListener('change', syncOther);
  syncOther();
  q('[data-close]').addEventListener('click', closeSheet);
  q('[data-save]').addEventListener('click', async () => {
    const err = q('#ct-err');
    const cat = q('#ct-cat').value === 'Otros' ? (q('#ct-other').value.trim() || 'Otros') : q('#ct-cat').value;
    const data = { id: c?.id, cat, name: q('#ct-name').value.trim(), phone: q('#ct-phone').value.trim(), phone2: q('#ct-phone2').value.trim(), email: q('#ct-email').value.trim(), web: q('#ct-web').value.trim(), notes: q('#ct-notes').value.trim() };
    const badPhone = [data.phone, data.phone2].find((p) => p && !/^\+?\d[\d\s().-]{2,28}$/.test(p));
    if (!data.name) { err.textContent = 'Escribe el nombre o la empresa.'; return; }
    if (badPhone) { err.textContent = `El teléfono «${badPhone}» no es válido.`; return; }
    if (data.email && !/^[^\s@<>"]{1,64}@[^\s@<>"]+\.[a-z]{2,}$/i.test(data.email)) { err.textContent = 'El correo no es válido.'; return; }
    if (!(data.phone || data.phone2 || data.email || data.web || data.notes)) { err.textContent = 'Añade al menos un teléfono, un correo, una web o una nota.'; return; }
    try { await call('contact-save', data); closeSheet(); await refresh(); toast(c ? 'Contacto guardado' : 'Contacto añadido'); } catch (e) { err.textContent = errorText(e); }
  });
  q('[data-del]')?.addEventListener('click', () => confirmSheet({
    title: '¿Eliminar el contacto?', text: `Se quitará «${c.name}» de los contactos de la comunidad.`, ok: 'Eliminar', danger: true,
    run: async () => { await call('contact-del', { id: c.id }); await refresh(); toast('Contacto eliminado'); },
  }));
  if (!c) setTimeout(() => q('#ct-name').focus(), 60);
}

// ---------- Instrucciones de uso ----------
// Textos fijos (sin datos de usuario). Cada apartado se abre y se cierra tocándolo.

const HELP_ALL = [
  { icon: 'key', title: 'Primeros pasos', items: [
    'Cada vivienda y local tiene un <b>código propio</b> de 12 caracteres que la presidencia deja en el buzón. Al abrir la app por primera vez se escribe ese código y ya no hay que volver a hacerlo en ese móvil.',
    'Pueden usarlo <b>todas las personas de la vivienda</b>, cada una en su móvil: todo lo que hagan cuenta como la misma vivienda.',
    'Si no tienes código o lo has perdido, entra en el menú <b>⋯ › Solicitar mi código</b>: indicas el código de la comunidad y tu vivienda, y la presidencia te dejará uno nuevo en el buzón. El anterior deja de valer.',
    '<b>Instálala en el móvil</b> para abrirla como una app más (y, en el iPhone, para recibir avisos): en el iPhone, desde Safari, botón Compartir › <b>Añadir a pantalla de inicio</b>; en Android, desde Chrome, menú de los tres puntos › <b>Instalar aplicación</b>.',
    'Para dejar de usarla en un móvil: menú <b>⋯ › Salir de esta comunidad</b>. Para volver a entrar hará falta escribir el código otra vez.',
  ] },
  { icon: 'home', title: 'Pantalla principal', items: [
    'Muestra el nombre y el icono de la comunidad y un botón para cada sección. Cuando hay algo nuevo, el botón se resalta y lo indica (anuncios nuevos, mensajes sin leer, encuestas pendientes de votar…).',
    'Arriba pueden aparecer avisos: activar las notificaciones o un documento pendiente de firmar.',
    'Desde cualquier sección, la flecha de arriba a la izquierda vuelve a esta pantalla.',
  ] },
  { icon: 'board', title: 'Tablón de anuncios', items: [
    'Las noticias de la comunidad, publicadas por el presidente o el vicepresidente. Los anuncios fijados salen siempre arriba y los nuevos llevan la marca «Nuevo».',
    'Los anuncios pueden llevar <b>archivos</b> (actas, convocatorias, circulares, fotos): al tocarlos se ven dentro de la app y, desde el visor, se pueden ampliar, compartir o guardar.',
    'Los resultados de las encuestas se publican aquí automáticamente al cerrarse.',
  ] },
  { icon: 'mail', title: 'Contacta con la presidencia', items: [
    'Una conversación <b>privada</b> entre tu vivienda y la presidencia: solo la leen el presidente y el vicepresidente. Sirve para avisos, quejas, consultas o propuestas.',
    'Puedes adjuntar <b>fotos y archivos</b> con el clip (hasta 10 MB). Los adjuntos se guardan un mes.',
    'Con los botones de arriba puedes <b>llamar</b> a la presidencia por voz o por videollamada.',
    'Para <b>responder a un mensaje concreto</b>, tócalo y elige «Responder», igual que en los chats.',
    'Cuando entra una persona nueva en los cargos, las conversaciones anteriores se borran.',
  ] },
  { icon: 'chat', title: 'Chats de vecinos', items: [
    'Al entrar verás la lista de chats en los que está tu vivienda. Los crea la presidencia: pueden ser para toda la comunidad o solo para algunas viviendas (por ejemplo, la comisión de obras).',
    'Se pueden enviar mensajes, <b>fotos y archivos</b> (duran un mes).',
    '<b>Responder a un mensaje concreto</b>: tócalo y elige «Responder». Tu mensaje saldrá con la cita del original; al tocar la cita, el chat te lleva a él. También se puede copiar el texto.',
    '<b>Llamadas en grupo</b>: dentro de un chat, el botón del teléfono empieza una llamada de solo voz y el de la cámara una videollamada (hasta 6 personas). Los demás reciben un aviso y ven el botón «Unirse».',
    'La presidencia modera los chats: puede cerrarlos, borrar mensajes y bloquear a una vivienda que no respete las normas.',
  ] },
  { icon: 'poll', title: 'Encuestas', items: [
    'La presidencia propone una pregunta con varias opciones. Cada vivienda tiene <b>un voto</b> y es <b>secreto</b>: nadie puede ver qué ha votado cada vivienda.',
    'Una opción se <b>aprueba</b> cuando la vota <b>más de la mitad de todas las viviendas</b> de la comunidad, no solo de las que votan (con 29 viviendas, 15 votos). En cuanto llega, la encuesta se cierra sola y el resultado sale en el tablón. Si se cierra antes sin llegar, queda como «No se aprueba».',
    'Algunas encuestas tienen fecha de cierre. Al cerrarse, el resultado se publica en el tablón.',
  ] },
  { icon: 'archive', title: 'Archivo', items: [
    'En el cuadro <b>Archivo</b> de la pantalla principal están los documentos importantes de la comunidad (actas, presupuestos, convocatorias…), clasificados por tipo.',
    'Se pueden filtrar por tipo o buscar por nombre, y se ven dentro de la app. Los documentos del archivo no caducan.',
  ] },
  { icon: 'contacts', title: 'Contactos', items: [
    'En el cuadro <b>Contactos</b> están los datos del <b>administrador de fincas</b> y de otros servicios de la comunidad: seguro, videovigilancia, ascensor, mantenimiento, urgencias…',
    'Toca un teléfono para llamar, un correo para escribir o una web para abrirla. En las notas puede venir el horario, el número de póliza o cómo dar un parte.',
  ] },
  { icon: 'edit', title: 'Firmar un documento', items: [
    'Si la presidencia te pide que firmes un acta, recibirás un aviso y aparecerá en la pantalla principal: <b>«Tienes un documento pendiente de firmar»</b>.',
    'Pulsa <b>Firmar</b>: puedes ver el documento antes y luego firmar con el dedo en la pantalla. La firma vuelve sola al acta.',
  ] },
  { icon: 'bell', title: 'Avisos (notificaciones)', items: [
    'La app avisa de anuncios nuevos, encuestas y resultados, mensajes en los chats, respuestas de la presidencia, llamadas y peticiones de firma.',
    'Se activan o desactivan en el menú <b>⋯ › Avisos</b>. Se activan en cada móvil por separado.',
    'En el <b>iPhone</b> solo funcionan con la app añadida a la pantalla de inicio. En <b>Android</b>, si aparecen como bloqueadas, hay que permitirlas en los ajustes del navegador o del móvil (Notificaciones).',
  ] },
  { icon: 'palette', title: 'Apariencia', items: [
    'En el menú <b>⋯ › Opciones de visualización</b> se elige el modo claro u oscuro, el <b>tamaño de la letra</b> (Normal, Grande o Muy grande, para toda la app) y el color del fondo.',
  ] },
  { icon: 'shield', title: 'Privacidad', items: [
    'Nadie da su nombre ni su teléfono: los vecinos se ven solo por su vivienda (por ejemplo, «3º B»).',
    'El código es <b>personal</b> de tu vivienda: no lo compartas con personas que no vivan en ella.',
    'Si hay alguien de confianza que mantiene la app («Administrador de la app»), puede gestionarla, pero no vota ni entra en los chats ni en las conversaciones con la presidencia.',
  ] },
];

const HELP_JUNTA = [
  { icon: 'board', title: 'Publicar en el tablón', items: [
    'En el tablón, <b>Nuevo anuncio</b>: título, texto y hasta 5 archivos de 10 MB. Todos los vecinos reciben un aviso.',
    'Cada anuncio se puede <b>editar</b> (título, texto y archivos; se marca como «Editado» y <b>no se envía ningún aviso</b>), <b>fijar arriba</b> o eliminar. Los archivos adjuntos entran solos en el Archivo (con su tipo) y se conservan aunque se borre el anuncio.',
  ] },
  { icon: 'inbox', title: 'Mensajes de vecinos', items: [
    'Todas las conversaciones privadas de las viviendas con la presidencia. Las sin leer salen resaltadas.',
    'Desde cada conversación se puede responder, adjuntar archivos y llamar a esa vivienda por voz o vídeo.',
  ] },
  { icon: 'chat', title: 'Crear y moderar chats', items: [
    'En Chats de vecinos, <b>Nuevo chat</b>: para todas las viviendas (también las que se den de alta después) o solo para algunas. No hay ningún chat por defecto.',
    'Los cargos están en todos los chats y pueden cambiarles el nombre, cerrarlos o abrirlos, borrar mensajes, bloquear viviendas y eliminarlos.',
    'El chat fijo <b>«Presidencia»</b> es solo para el presidente y el vicepresidente. Se vacía cuando entra alguien nuevo en los cargos.',
  ] },
  { icon: 'poll', title: 'Crear encuestas', items: [
    'En Encuestas, <b>Nueva encuesta</b>: pregunta, opciones y, si se quiere, fecha de cierre. Se puede cerrar antes a mano.',
    'Al cerrarse, el resultado se publica solo en el tablón.',
  ] },
  { icon: 'gear', title: 'Gestión de la comunidad', items: [
    '<b>Nombre e icono</b> de la comunidad: salen en la app y en todos los PDF.',
    '<b>Código de la comunidad</b>: el que usan los vecinos para pedir su código. Las <b>solicitudes de código</b> aparecen aquí para atenderlas.',
    '<b>Viviendas y locales</b>: alta por plantas (puertas A/B/C/D, Izquierda/Derecha…), bajos y locales, o una por línea. De cada una se puede cambiar el nombre, marcarla como alquilada (su código se entrega al propietario), generar un código nuevo, bloquearla o darla de baja.',
    '<b>Tarjetas de códigos</b> en PDF para dejar en los buzones (4 por hoja).',
    '<b>Cambio de presidente y vicepresidente</b>: ambos tienen los mismos permisos. Si entra una vivienda nueva en los cargos, se borran las conversaciones privadas y el chat «Presidencia»; si solo se intercambian los cargos, no.',
    '<b>Administrador de la app</b> (opcional): una persona de confianza que entra con el código de la comunidad y una clave, desde «Acceso de administrador». Tiene los permisos de gestión (viviendas y códigos, tablón, encuestas, archivo, contactos, documentos y acta), pero no es una vivienda: no vota ni entra en los chats de vecinos ni en las conversaciones con la presidencia.',
    'Si el administrador también es vecino, puede tener <b>los dos perfiles</b> en el mismo móvil: desde su vivienda, <b>⋯ › Acceso de administrador</b>; o desde el perfil de administrador, <b>⋯ › Añadir mi vivienda</b>. Arriba de la pantalla principal aparece un selector para pasar de uno a otro (también en <b>⋯ › Cambiar a…</b>). Los avisos llegan siempre al perfil de vecino.',
  ] },
  { icon: 'pdf', title: 'Documentos', items: [
    'En el menú <b>⋯ › Documentos y actas › Documentos</b> se crean PDF formales con el icono de la comunidad: aviso de la app (con el enlace y el código), convocatorias de junta ordinaria y extraordinaria (con autorización de representación), reunión de la comisión de obras, listado de asistencia, comunicado libre y las tarjetas de todos los códigos.',
    'Se pueden ver dentro de la app (y compartir, guardar o imprimir) o publicar directamente en el tablón. Se puede añadir tu firma dibujada en la pantalla.',
  ] },
  { icon: 'edit', title: 'Acta de reunión', items: [
    'En el menú <b>⋯ › Documentos y actas › Acta de reunión</b>: tipo de junta, fecha, hora, lugar, asistentes (presente, representada y por quién), orden del día con textos tipo, observaciones y hora de cierre. Se rellena sola con la última convocatoria del tablón y el borrador se guarda en el móvil.',
    '<b>Firmas</b>: el presidente y el secretario pueden firmar con el dedo en ese móvil, o pulsar <b>«Pedir a otra vivienda»</b> para que firme desde su propio móvil. Mientras tanto se ve «Pendiente de la vivienda…» y la firma llega sola.',
    'Al terminar, <b>Ver PDF</b> o <b>Publicar en el tablón</b> (también entra en el Archivo como «Actas»).',
  ] },
  { icon: 'contacts', title: 'Contactos', items: [
    'En Contactos, <b>Nuevo contacto</b>: tipo (administrador de fincas, seguro, videovigilancia, ascensor…, u otro que escribas), nombre, teléfonos, correo, web y notas. Con el lápiz se editan o eliminan y con la flecha se suben en la lista.',
  ] },
  { icon: 'archive', title: 'Ordenar el Archivo', items: [
    'Los cargos pueden añadir documentos, cambiar su tipo o nombre, quitarlos y <b>ordenarlos arrastrándolos</b> por su asa. Los nuevos entran arriba.',
  ] },
];

function renderHelp(body) {
  // En el menú agrupado (cargos) estas dos opciones están dentro de «Ajustes».
  const grouped = menuItems().length > MENU_MAX_FLAT;
  const path = (t) => grouped ? t.replace(/⋯ › (Avisos|Opciones de visualización)/g, '⋯ › Ajustes › $1') : t;
  const sec = (h, i) => `
    <details class="card help-sec">
      <summary><span class="tile-ico">${icon(h.icon, 20)}</span><b>${h.title}</b><span class="help-chev">${icon('plus', 18, 1.8)}</span></summary>
      <ul>${h.items.map((t) => `<li>${path(t)}</li>`).join('')}</ul>
    </details>`;
  const junta = st && isAdmin();
  $('view-sub').textContent = st?.community?.name || APP_NAME;
  body.innerHTML = `
    <p class="help-intro">Toca cada apartado para ver cómo funciona.</p>
    ${junta ? '<h3 class="section-title">Para todos los vecinos</h3>' : ''}
    ${HELP_ALL.map(sec).join('')}
    ${junta ? `<h3 class="section-title">Para la presidencia</h3>${HELP_JUNTA.map(sec).join('')}` : ''}`;
}

// ---------- Opciones de visualización (modo, tamaño de la letra y fondo) ----------

const WALLS = {
  cielo: { name: 'Cielo', c: ['96 165 250', '191 219 254', '37 99 235', '56 189 248'] },
  jardin: { name: 'Jardín', c: ['74 222 128', '187 247 208', '22 163 74', '45 212 191'] },
  teja: { name: 'Teja', c: ['251 146 60', '254 215 170', '234 88 12', '225 29 72'] },
  lavanda: { name: 'Lavanda', c: ['167 139 250', '221 214 254', '139 92 246', '236 72 153'] },
};
const lightQuery = matchMedia('(prefers-color-scheme: light)');
let display = { theme: 'auto', wall: 'cielo', text: 'normal', ui: 'apple', ...load(DISPLAY_KEY, {}) };
const TEXT_SIZES = [['normal', 'Normal'], ['grande', 'Grande'], ['muy-grande', 'Muy grande']];
if (!WALLS[display.wall]) display.wall = 'cielo';
function applyDisplay() {
  const light = display.theme === 'light' || (display.theme === 'auto' && lightQuery.matches);
  document.documentElement.dataset.theme = light ? 'light' : 'dark';
  document.documentElement.dataset.wall = display.wall;
  const apple = display.ui !== 'clasico'; // estilo Apple por defecto (como el resto de apps 2.0); «Clásico» es el de siempre
  document.documentElement.dataset.ui = apple ? 'apple' : 'clasico';
  document.documentElement.dataset.text = TEXT_SIZES.some(([k]) => k === display.text) ? display.text : 'normal';
  document.querySelector('meta[name="theme-color"]').setAttribute('content', apple ? (light ? '#f2f2f7' : '#000000') : light ? '#f3f7fd' : '#070b14');
}
lightQuery.addEventListener('change', () => { if (display.theme === 'auto') applyDisplay(); });
function wallPreview(key) {
  const [c1, c2, c3, c4] = WALLS[key].c;
  const light = document.documentElement.dataset.theme === 'light';
  const a = light ? 0.4 : 0.5;
  const base = light ? '#f3f7fd' : '#070b14';
  return `radial-gradient(70% 60% at 15% 10%, rgb(${c1} / ${a}), transparent 70%), radial-gradient(60% 55% at 90% 25%, rgb(${c2} / ${a * 0.8}), transparent 72%),
    radial-gradient(70% 60% at 75% 95%, rgb(${c3} / ${a * 0.85}), transparent 70%), radial-gradient(60% 55% at 5% 85%, rgb(${c4} / ${a * 0.8}), transparent 72%), ${base}`;
}
function openDisplaySheet() {
  track('/visualizacion');
  const sheet = openSheet('Opciones de visualización');
  const draw = () => {
    sheet.innerHTML = `
      <h2 class="sheet-title">Opciones de visualización</h2>
      <p class="opt-label">Estilo</p>
      <div class="seg" role="group" aria-label="Estilo">
        ${[['apple', 'Apple'], ['clasico', 'Clásico']].map(([v, l]) => {
          const on = (display.ui === 'clasico' ? 'clasico' : 'apple') === v;
          return `<button type="button" data-ui-opt="${v}" class="${on ? 'on' : ''}" aria-pressed="${on}">${l}</button>`;
        }).join('')}
      </div>
      <p class="muted small">${display.ui === 'clasico' ? 'El estilo de siempre, con fondos de color.' : 'Como las apps de Apple: fondo liso, iconos de colores y tarjetas.'}</p>
      <p class="opt-label">Modo</p>
      <div class="seg" role="group" aria-label="Modo">
        ${[['dark', 'Oscuro'], ['light', 'Claro'], ['auto', 'Automático']].map(([v, l]) =>
          `<button type="button" data-theme-opt="${v}" class="${display.theme === v ? 'on' : ''}" aria-pressed="${display.theme === v}">${l}</button>`).join('')}
      </div>
      <p class="muted small">${display.theme === 'auto' ? 'Sigue el modo claro u oscuro del sistema.' : '&nbsp;'}</p>
      <p class="opt-label">Tamaño de la letra</p>
      <div class="seg" role="group" aria-label="Tamaño de la letra">
        ${TEXT_SIZES.map(([v, l]) => `<button type="button" data-text-opt="${v}" class="${display.text === v ? 'on' : ''}" aria-pressed="${display.text === v}">${l}</button>`).join('')}
      </div>
      ${display.ui === 'clasico' ? `<p class="opt-label">Fondo</p>
      <div class="walls">
        ${Object.entries(WALLS).map(([k, w]) =>
          `<button type="button" class="wall ${display.wall === k ? 'on' : ''}" data-wall-opt="${k}" style="background:${wallPreview(k)}" aria-pressed="${display.wall === k}">${w.name}</button>`).join('')}
      </div>` : ''}
      <div class="body-actions"><button class="done-btn" type="button" data-done>Listo</button></div>`;
    sheet.querySelectorAll('[data-theme-opt]').forEach((b) => b.addEventListener('click', () => { display.theme = b.dataset.themeOpt; save(DISPLAY_KEY, display); applyDisplay(); draw(); }));
    sheet.querySelectorAll('[data-ui-opt]').forEach((b) => b.addEventListener('click', () => { display.ui = b.dataset.uiOpt; save(DISPLAY_KEY, display); applyDisplay(); draw(); }));
    sheet.querySelectorAll('[data-text-opt]').forEach((b) => b.addEventListener('click', () => { display.text = b.dataset.textOpt; save(DISPLAY_KEY, display); applyDisplay(); draw(); }));
    sheet.querySelectorAll('[data-wall-opt]').forEach((b) => b.addEventListener('click', () => { display.wall = b.dataset.wallOpt; save(DISPLAY_KEY, display); applyDisplay(); draw(); }));
    sheet.querySelector('[data-done]').addEventListener('click', closeSheet);
  };
  draw();
}

// ---------- Arranque: directamente a la pantalla principal (sin pantalla de entrada) ----------

applyDisplay();
renderHome();
if (sess.code) { refresh(); startPolling(); setTimeout(() => { if (!document.querySelector('.sheet-backdrop')) maybeShowInstallHint(); }, 400); }
else if (linkPub) {
  // Llegó con el enlace de la comunidad: se muestra su nombre y se abre la solicitud (tras el aviso de instalar)
  api('community', { pub: linkPub }).then(({ name }) => { linkName = name; renderHome(); }).catch(() => {});
  setTimeout(() => maybeShowInstallHint(openRequestSheet), 300);
} else setTimeout(() => maybeShowInstallHint(), 300);
if ('serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker.register('sw.js').then(() => { refreshPush(); resumePush(); }).catch(() => {});
  navigator.serviceWorker.addEventListener('message', (e) => {
    if (e.data?.type === 'refresh') refresh();
    if (e.data?.type === 'go') { if (st) goTo(e.data.go); else linkGo = e.data.go; }
  });
  clearNotifications();
}
