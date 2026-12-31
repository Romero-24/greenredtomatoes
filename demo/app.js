// Green & Red Tomatoes · Operación — app conectada a Supabase
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm';
import * as CFG from './config.js';
const { SUPABASE_URL, SUPABASE_KEY } = CFG;
const DEMO = !!CFG.DEMO;   // solo la demo pública muestra la etiqueta "Demo"

const sb = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: true, storageKey: 'grt-auth', autoRefreshToken: true } });

/* =================== utilidades =================== */
const $ = id => document.getElementById(id);
const h = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const dec4 = v => (+v || 0).toFixed(4).replace(/(\.\d\d\d*?)0+$/, '$1'); // hasta 4 decimales, mínimo 2
const money = v => (v < 0 ? '−' : '') + '$' + dec4(Math.abs(v || 0));
const moneyS = v => v > 0 ? '+' + money(v) : money(v);
const sum = a => a.reduce((x, y) => x + (+y || 0), 0);
const pad2 = n => String(n).padStart(2, '0');
const isoLocal = d => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const hoy = () => isoLocal(new Date());
const addDays = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return isoLocal(d); };
const lunesDe = iso => { const d = new Date(iso + 'T12:00:00'); const w = (d.getDay() + 6) % 7; return addDays(iso, -w); };
const diaSemana = iso => (new Date(iso + 'T12:00:00').getDay() + 6) % 7;
const DAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const DAYN = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const fFecha = iso => { const d = new Date(iso + 'T12:00:00'); return `${DAYN[(d.getDay() + 6) % 7].slice(0, 3)} ${d.getDate()} ${MESES[d.getMonth()]}`; };
const fHora = ts => ts ? new Date(ts).toLocaleTimeString('es-SV', { hour: 'numeric', minute: '2-digit' }).replace(/\s?([ap])\.?\s?m\.?/i, ' $1m') : '';
const fCuando = ts => { if (!ts) return ''; const d = isoLocal(new Date(ts)); return d === hoy() ? fHora(ts) : d === addDays(hoy(), -1) ? 'ayer ' + fHora(ts) : fFecha(d) + ' ' + fHora(ts); };
const fechaLarga = () => { const d = new Date(); return `${DAYN[(d.getDay() + 6) % 7]} ${d.getDate()} de ${['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][d.getMonth()]}`; };
const initials = s => String(s).replace(/[^A-Za-zÁÉÍÓÚÑáéíóúñü ]/g, '').split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const uuid = () => crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); });
const store = {
  get(k, d) { try { const v = localStorage.getItem('grt-' + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('grt-' + k, JSON.stringify(v)); } catch { } },
};
function toast(msg) { const t = $('toast'); t.innerHTML = msg; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => t.hidden = true, 4200); }
const errMsg = e => (e?.message || String(e)).replace(/^.*?ERROR:\s*/, '');
const esRed = e => !navigator.onLine || /fetch|network|Load failed|timeout/i.test(e?.message || String(e));

const TEAM = [
  { id: 'duena', email: 'duena@example.com', name: 'Dueña', tag: 'Ve todo', desc: 'Costos, faltantes, cierre semanal, plan de distribución y equipo.' },
  { id: 'ricardo', email: 'ricardo@example.com', name: 'Ricardo', tag: 'Operaciones', desc: 'Ingresos de proveedor, paquetes e inventario de bodega.' },
  { id: 'rebeca', email: 'rebeca@example.com', name: 'Rebeca', tag: 'Operaciones', desc: 'Despacha y entrega lo que va a cada sucursal.' },
  { id: 'chris', email: 'chris@example.com', name: 'Chris', tag: 'Operaciones', desc: 'Visita una sucursal cada día con el checklist.' },
];
const CARGA = (t = 'Cargando…', chico = false) => `<div class="cargando${chico ? ' chico' : ''}" role="status" aria-live="polite"><div class="burbujas" aria-hidden="true"><i></i><i></i><i></i></div><span>${t}</span></div>`;
const LOGO = `<img src="https://grtomatoes.com/assets/img/logo/logo-verde.png" alt="Green &amp; Red Tomatoes" onerror="this.outerHTML='<span class=wordmark>Green &amp; Red Tomatoes</span>'">`;
const NI = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const ICON = {
  resumen: NI('<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>'),
  distribucion: NI('<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7"/>'),
  envios: NI('<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4 20-7z"/>'),
  supervision: NI('<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="m9 13 2 2 4-4"/>'),
  ingreso: NI('<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5h13L22 12v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6z"/>'),
  paquetes: NI('<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/>'),
  semana: NI('<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 10h18M9 4v17M16 2v4M8 2v4"/>'),
  productos: NI('<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>'),
  equipo: NI('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.5a5 5 0 0 1 5.5 5"/>'),
  asistencia: NI('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  salir: NI('<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 17l-5-5 5-5M5 12h11"/>'),
  scan: NI('<path d="M3 7V4h3M21 7V4h-3M3 17v3h3M21 17v3h-3"/><path d="M7 8v8M10 8v8M13 8v8M17 8v8"/>'),
  mermas: NI('<path d="M4 7h16M10 11v6M14 11v6M9 7V4h6v3M6 7l1 13h10l1-13"/>'),
  invsuc: NI('<path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>'),
  gasto: NI('<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M16 15h2"/><path d="M7 6V4h10v2"/>'),
  merma: NI('<path d="M4 7h16M10 11v6M14 11v6M9 7V4h6v3M6 7l1 13h10l1-13"/>'),
  cierre: NI('<path d="M9 11h6M9 15h4"/><rect x="5" y="3" width="14" height="18" rx="2"/>'),
  cierres: NI('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="m9 12 2 2 4-4"/><path d="M9 17h6"/>'),
  box: NI('<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/>'),
  metricas: NI('<path d="M3 3v18h18"/><path d="M7 15l4-5 3 3 5-7"/>'),
  compras: NI('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>'),
  pagos: NI('<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>'),
  facturas: NI('<path d="M6 2h12v20l-3-2-3 2-3-2-3 2z"/><path d="M9 7h6M9 11h6M9 15h4"/>'),
  armado: NI('<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="m8.5 15.5 2 2 4-4"/>'),
  proveedores: NI('<path d="M3 21h18M5 21V8l7-5 7 5v13"/><path d="M9 21v-6h6v6"/>'),
  qr: NI('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/>'),
};
ICON.miasis = ICON.asistencia;
ICON.metas = NI('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>');
ICON.recetas = NI('<path d="M6 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M8 8h7M8 12h7M8 16h4"/>');
const NAV = {
  duena: [['General', [['resumen', 'Resumen'], ['metricas', 'Métricas'], ['pagos', 'Pagos']]], ['Compras', [['compras', 'Pedidos a proveedor'], ['ingreso', 'Ingreso a bodega'], ['facturas', 'Facturas']]],
  ['Operación', [['distribucion', 'Distribución'], ['armado', 'Armar envíos'], ['envios', 'Envíos'], ['cierres', 'Cierres diarios'], ['mermas', 'Mermas'], ['supervision', 'Supervisión']]],
  ['Personal', [['asistencia', 'Asistencia']]], ['Administración', [['semana', 'Cierre semanal'], ['invsuc', 'Inventario sucursales'], ['productos', 'Productos'], ['proveedores', 'Proveedores'], ['equipo', 'Equipo']]]],
  operaciones: [['Compras', [['compras', 'Pedidos a proveedor'], ['ingreso', 'Ingreso a bodega'], ['facturas', 'Facturas'], ['proveedores', 'Proveedores']]], ['Operación', [['distribucion', 'Distribución'], ['armado', 'Armar envíos'], ['envios', 'Envíos'], ['cierres', 'Cierres diarios'], ['pagos', 'Pagos'], ['mermas', 'Mermas'], ['supervision', 'Supervisión']]], ['Personal', [['miasis', 'Mi asistencia']]]],
};
// Menú según el enfoque (si no está aquí, usa el del rol)
const NAV_ENFOQUE = { distribucion: [['Operación', [['distribucion', 'Distribución'], ['armado', 'Armar envíos'], ['envios', 'Envíos']]], ['Catálogo', [['productos', 'Productos'], ['proveedores', 'Proveedores']]], ['Personal', [['miasis', 'Mi asistencia']]]] };
const VIEW_INICIAL = { inventario: 'ingreso', distribucion: 'armado', supervision: 'supervision' };
const ST = {
  armado: '<span class="pill neutral">Armado, en bodega</span>',
  en_camino: '<span class="pill warn">En camino</span>', entregado: '<span class="pill warn">Entregado, sin recibir</span>',
  recibido: '<span class="pill ok">Recibido completo</span>', con_diferencia: '<span class="pill bad">Recibido con diferencia</span>',
};
const stEnv = e => S.envOk && e.estado === 'recibido' && /^Registrado por /.test(e.recibido_por || '') ? '<span class="pill ok">Enviado</span>' : S.envOk && (e.estado === 'en_camino' || e.estado === 'entregado') ? '<span class="pill warn">Por recibir</span>' : ST[e.estado] || h(e.estado);
const ST_OC = { pedida: '<span class="pill neutral">Pedido</span>', parcial: '<span class="pill warn">Llegó una parte</span>', recibida: '<span class="pill ok">Recibido</span>', cancelada: '<span class="pill neutral" style="opacity:.6">Cancelado</span>' };
// Colores fijos por sucursal (paleta categórica validada; el color sigue a la sucursal, no a su posición en un ranking)
const PAL = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2'];
const colorSuc = id => PAL[Math.max(0, (S.sucTodas || S.suc).findIndex(s => s.id === id)) % PAL.length];

/* =================== estado =================== */
const S = {
  mode: 'boot', perfil: null, view: '', modal: null, loading: false,
  suc: [], cats: [], prods: [], P: {}, provs: [], checklist: [], costos: {}, costLog: {}, plan: {},
  envios: [], paqBodega: [], stock: {}, bitacora: [], cierres: [], visitas: [], ingresos: [], perfiles: [], personal: [],
  netoPrev: null,
  cd: { fecha: null, datos: null, cargando: false, err: '' },
  sem: { lunes: null, suc: 'merliot', modo: 'resumen', rows: null, cargando: false },
  asis: { periodo: 'hoy', suc: 'todas', rows: null, urls: {}, cargando: false, err: '' },
  ing: { prov: null, qty: {}, cat: 'prov' }, pk: { pid: null, n: 1, last: [] }, env: { suc: 'soho', codes: [], scan: '' },
  compras: [], oc: { prov: null, esperada: '', nota: '', qty: {}, provDe: {}, cat: 'beb', buscar: '', sel: null, pbus: '', otros: false }, pp: [], ppOk: false, ppVer: null, ppBuscar: '', ocAbierta: null,
  arm: { fecha: null, abierta: null, qty: {}, chk: {} }, envF: null, pedCargados: {},
  metas: { lunes: null, data: null, cargando: false, err: '', errG: '', busy: false, vals: {} }, metasOk: false,
  met: { dias: 30, cargando: false, data: null, err: '', charts: [] },
  mer: { tab: 'pend', dias: 30, suc: '', pend: null, hist: null, cargando: false, err: '' }, merPend: 0, pag: { per: '7', datos: null, cargando: false, err: '', ver: 'pend' }, ext: { abierto: false, suc: '', buscar: '', qty: {}, motivo: '' }, inv: { suc: null, buscar: '', vals: {}, motivo: '', todos: false },
  planEdit: null, visit: null, dist: { tab: 'pedido', fecha: null, cat: 'coc', suc: null, vista: 'camiones', prod: null, ver: null }, pedidos: {}, recetas: {}, listos: {}, listaOk: false, exist: {}, ultCierre: {}, newItem: '', np: { name: '', cat: 'beb', cost: '', pack: '' }, pf: 'todos',
  login: { user: '', err: '', busy: false },
  t: { view: 'home', envios: [], personal: [], prods: [], cerrado: null, scan: null, cd: null, online: navigator.onLine, queue: store.get('queue', []), syncing: false, msg: '' },
};
const isOwner = () => S.perfil?.rol === 'duena';
const sucNombre = id => (S.sucTodas || S.suc).find(s => s.id === id)?.nombre || (id == null ? 'Bodega' : id);
const activos = () => S.prods.filter(p => p.activo);
// Materia prima (SQL 31): se cuenta aparte, no en el cierre diario de la tablet
const esMP = p => !!S.cats.find(c => c.id === p?.categoria_id)?.materia_prima;
const esLibre = p => !!p?.libre; // solo costo: no se cuenta en sucursales
const hayMP = () => S.cats.some(c => c.materia_prima);

/* =================== arranque y sesión =================== */
// QR con enlace (?envio=ENV-0123): al escanearlo con la cámara normal de la tablet abre la app directo en la recepción.
let envioPendiente = (new URLSearchParams(location.search).get('envio') || '').trim().toUpperCase().match(/^ENV-\d+$/)?.[0] || null;
if (envioPendiente) { const u = new URL(location.href); u.searchParams.delete('envio'); history.replaceState(null, '', u.pathname + u.search + u.hash); }
const urlEnvio = c => { const u = new URL(location.href); u.search = ''; u.hash = ''; u.searchParams.set('envio', c); return u.toString(); };
async function boot() {
  window.addEventListener('online', () => { S.t.online = true; flushQueue(); renderNet(); });
  window.addEventListener('offline', () => { S.t.online = false; renderNet(); });
  const { data: { session } } = await sb.auth.getSession();
  if (!session) { S.mode = 'login'; return render(); }
  await entrar(session.user.id);
}
async function entrar(userId) {
  let perfil = null;
  try {
    const { data, error } = await sb.from('perfiles').select('nombre,rol,enfoque,sucursal_id').eq('user_id', userId).single();
    if (error) throw error; if (!data) throw new Error('Este usuario no tiene perfil. Pida a la dueña que lo configure.'); perfil = data; store.set('perfil', { ...perfil, uid: userId });
  } catch (e) {
    // Sin internet se usa el perfil guardado, pero solo si es del mismo usuario
    const g = store.get('perfil', null); perfil = esRed(e) && g && (g.uid === userId || !g.uid) ? g : null;
    if (!perfil) { if (!esRed(e)) await sb.auth.signOut(); S.mode = 'login'; S.login.err = /0 rows|multiple \(or no\) rows|PGRST116/i.test(errMsg(e)) ? 'Este usuario no tiene perfil. Pida a la dueña que lo configure.' : 'No se pudo cargar el usuario: ' + errMsg(e); return render(); } }
  S.perfil = perfil;
  if (perfil.rol === 'sucursal') {
    // Sucursal desactivada: la tablet ya no puede usarse
    try { const { data: su } = await sb.from('sucursales').select('activa').eq('id', perfil.sucursal_id).maybeSingle(); if (su && su.activa === false) { await sb.auth.signOut(); store.set('perfil', null); S.perfil = null; S.mode = 'login'; S.login.err = 'Esta sucursal ya no está activa. La tablet no se puede usar.'; return render(); } } catch { }
    tabletCambio(perfil.sucursal_id); S.mode = 'tablet'; render(); await cargarTablet(); flushQueue(); if (envioPendiente) { const c = envioPendiente; envioPendiente = null; await abrirRecepcion(c); } return; }
  S.mode = 'office'; S.view = perfil.rol === 'duena' ? 'resumen' : (VIEW_INICIAL[perfil.enfoque] || 'ingreso');
  S.dist.tab = 'pedido';
  const pos = posLeer(userId); if (pos) posAplicar(pos);
  render(); await cargarOficina(); suscribir();
  if (pos?.y && pos.view === S.view) setTimeout(() => window.scrollTo(0, pos.y), 60);
  if (envioPendiente) { envioPendiente = null; toast('Ese QR es para recibir el envío en la tablet de la sucursal.'); }
}
async function salir() { try { sessionStorage.removeItem(POS_K); } catch { } S.uid = null; pararCam(); store.set('perfil', null); await sb.removeAllChannels(); await sb.auth.signOut(); S.perfil = null; S.mode = 'login'; S.login = { user: '', err: '', busy: false }; render(); }

// Usuario: solo el nombre (ej. "rebeca", "tablet.merliot"); se completa con el dominio de config.js. Los correos no tienen que existir.
const aCorreo = u => { u = u.trim().toLowerCase(); return u.includes('@') ? u : u + '@' + (CFG.DOMINIO || 'example.com'); };
async function login() {
  const user = ($('luser')?.value || '').trim(), pass = $('lpass')?.value || '';
  S.login.user = user;
  if (!user || !pass) { S.login.err = 'Escriba su usuario y su contraseña.'; return render(); }
  S.login.busy = true; S.login.err = ''; render();
  const { data, error } = await sb.auth.signInWithPassword({ email: aCorreo(user), password: pass });
  S.login.busy = false;
  if (error) { S.login.err = /invalid/i.test(error.message) ? 'Usuario o contraseña incorrectos.' : errMsg(error); render(); $('lpass')?.focus(); return; }
  S.login.err = ''; await entrar(data.user.id);
}

/* =================== carga de datos (oficina) =================== */
async function q(promise) { const { data, error } = await promise; if (error) throw error; return data; }
async function cargarCatalogo() {
  const [suc, cats, prods, check] = await Promise.all([
    q(sb.from('sucursales').select('*').order('orden')), q(sb.from('categorias').select('*').order('orden')),
    q(sb.from('productos').select('*').order('id')), q(sb.from('checklist_items').select('*').eq('activo', true).order('orden')),
  ]);
  S.sucTodas = suc; S.suc = suc.filter(x => x.activa !== false); S.cats = cats; S.prods = prods; S.P = Object.fromEntries(prods.map(p => [p.id, p])); S.checklist = check;
}
// Supabase devuelve máximo 1000 filas por consulta: pide por páginas hasta traer todo
async function todasFilas(mk, n = 1000) { const out = []; for (let i = 0; ; i += n) { const { data, error } = await mk().range(i, i + n - 1); if (error) throw error; out.push(...(data || [])); if (!data || data.length < n) return out; } }
async function cargarOficina() {
  if (isOwner() && S.recOk == null) sb.from('recetas_venta').select('clave').limit(1).then(r => { S.recOk = !r.error; if (S.recOk && S.mode === 'office') render(); }, () => {});
  try {
    await cargarCatalogo();
    const desde = addDays(hoy(), -14);
    const [provs, dias, items, envios, bodega, stock, bit, cierres, visitas, ingresos, perfiles, futuras, ultIng] = await Promise.all([
      q(sb.from('proveedores').select('*').order('id')),
      q(sb.from('plan_dias').select('*')), q(sb.from('plan_items').select('*')),
      q(sb.from('envios').select('*, paquetes(codigo,producto_id,unidades,estado,indice,de_total,creado_en), envio_items(producto_id,cantidad,recibido)').gte('fecha', desde).order('id', { ascending: false }))
        .catch(() => q(sb.from('envios').select('*, paquetes(codigo,producto_id,unidades,estado,indice,de_total,creado_en)').gte('fecha', desde).order('id', { ascending: false })).then(r => r.map(e => ({ ...e, envio_items: [] })))),
      q(sb.from('paquetes').select('codigo,producto_id,unidades,indice,de_total,creado_en,creado_por').eq('estado', 'bodega').order('codigo')),
      q(sb.from('v_stock_bodega').select('*')),
      q(sb.from('bitacora').select('*').order('en', { ascending: false }).limit(40)),
      q(sb.from('cierres').select('*').gte('fecha', addDays(hoy(), -3)).order('fecha', { ascending: false })),
      q(sb.from('visitas').select('*, visita_respuestas(*), visita_conteos(*)').gte('fecha', addDays(hoy(), -35)).order('fecha', { ascending: false })),
      q(sb.from('ingresos').select('*,proveedores(nombre),ingreso_items(unidades)').order('id', { ascending: false }).limit(10)),
      q(sb.from('perfiles').select('user_id,nombre,rol,enfoque,sucursal_id')).catch(() => q(sb.from('perfiles').select('nombre,rol,enfoque,sucursal_id'))),
      sb.from('distribucion_lista').select('fecha').gte('fecha', hoy()).then(r => r.error ? [] : r.data, () => []),
      sb.from('ingresos').select('id,proveedor_id,ingreso_items(producto_id)').order('id', { ascending: false }).limit(400).then(r => r.error ? [] : r.data || [], () => []),
    ]);
    S.provs = provs; if (!S.ing.prov) S.ing.prov = provs[0]?.id;
    S.plan = Object.fromEntries(S.suc.map(s => [s.id, { days: dias.filter(d => d.sucursal_id === s.id).map(d => d.dia).sort(), items: Object.fromEntries(items.filter(i => i.sucursal_id === s.id).map(i => [i.producto_id, i.paquetes])) }]));
    S.envios = envios; S.paqBodega = bodega; S.stock = Object.fromEntries(stock.map(r => [r.producto_id, r]));
    S.bitacora = bit; S.cierres = cierres; S.visitas = visitas; S.ingresos = ingresos; S.perfiles = perfiles;
    S.ultProv = {}; for (const g of ultIng) for (const it of g.ingreso_items || []) S.ultProv[it.producto_id] ??= g.proveedor_id;
    if (!S.pk.pid) S.pk.pid = activos()[0]?.id;
    if (!S.dist.fecha) S.dist.fecha = hoy(); if (!S.arm.fecha) S.arm.fecha = 'pend'; if (!S.envF) S.envF = hoy();
    const opc = p => p.then(r => r.error ? null : r.data, () => null);
    const fechas = [...new Set([hoy(), manana(), S.dist.fecha, S.arm.fecha, ...futuras.map(x => x.fecha), ...envios.filter(e => e.fecha >= hoy()).map(e => e.fecha)])].filter(esFecha);
    const [pedsF, exis, compras, merP, facts, provProd, gastos, pagUlt, negOk, metOk, envOk, tras] = await Promise.all([
      Promise.all(fechas.map(f => leerPedidos(f))),
      opc(todasFilas(() => sb.rpc('existencias').neq('cantidad', 0)).then(data => ({ data }), error => ({ error }))),
      opc(sb.from('compras').select('*, proveedores(nombre), compra_items(producto_id,cantidad), ingresos(ingreso_items(producto_id,unidades))').order('id', { ascending: false }).limit(80)),
      opc(sb.from('mermas').select('id').eq('estado', 'pendiente')),
      opc(sb.from('facturas').select('*, proveedores(nombre)').order('id', { ascending: false }).limit(400)),
      opc(sb.from('proveedor_productos').select('proveedor_id,producto_id')),
      opc(sb.from('gastos_sucursal').select('*').order('id', { ascending: false }).limit(300)),
      opc(sb.from('cierres').select('sucursal_id,fecha,pago_efectivo,pago_tarjeta,pago_por_cobrar').order('fecha', { ascending: false }).limit(200)),
      opc(sb.rpc('bodega_en_negativo')),
      isOwner() ? opc(sb.from('metas_venta').select('desde').limit(1)) : null,
      opc(sb.rpc('envio_directo')),
      opc(sb.from('traslados').select('*, traslado_items(producto_id,cantidad)').gte('fecha', addDays(hoy(), -60)).order('fecha', { ascending: false }).order('id', { ascending: false })),
    ]);
    S.metasOk = !!metOk; // SQL 45
    S.tras = (tras || []).filter(x => !x.anulado_en); S.trasOk = !!tras; // SQL 49: transferencias entre sucursales
    S.envOk = envOk === true; // SQL 48: Distribución envía directo, sin Armar envíos
    S.negOk = negOk === true; // SQL 44: se despacha aunque la bodega quede en negativo
    S.pagUlt = {}; for (const c of pagUlt || []) S.pagUlt[c.sucursal_id] ??= c;
    S.facturas = facts || []; S.facturasOk = !!facts;
    S.pp = provProd || []; S.ppOk = !!provProd;
    S.gastos = gastos || []; S.gastosOk = !!gastos;
    S.merPend = (merP || []).length;
    S.pedidos = {}; S.recetas = {}; S.listos = {}; S.pedCargados = {}; S.miBorr = {}; S.apartado = {};
    pedsF.forEach((r, i) => { if (r) guardarPedidosLeidos(fechas[i], r); });
    S.exist = {}; S.ultCierre = {}; (exis || []).forEach(r => { (S.exist[r.sucursal_id] ||= {})[r.producto_id] = r.cantidad; if (r.ultimo_cierre) S.ultCierre[r.sucursal_id] = r.ultimo_cierre; });
    S.dist.disponible = !!pedsF[0];
    S.compras = compras || []; S.comprasOk = !!compras;
    if (isOwner()) {
      const [costos, hist, personal] = await Promise.all([
        q(sb.from('producto_costos').select('*')),
        q(sb.from('costo_historial').select('*').order('cambiado_en', { ascending: false }).limit(200)),
        q(sb.from('personal_sucursal').select('*').order('id')),
      ]);
      S.costos = Object.fromEntries(costos.map(c => [c.producto_id, c.costo == null ? null : +c.costo]));
      S.costLog = {}; hist.forEach(x => { if (!S.costLog[x.producto_id]) S.costLog[x.producto_id] = x; });
      S.personal = personal;
      cargarNetoPrev();
    }
    render();
  } catch (e) { toast('No se pudieron cargar los datos: ' + h(errMsg(e))); console.error(e); }
}
// Pedidos del día por fecha (una consulta por fecha para no chocar con el límite de 1000 filas)
async function leerPedidos(f) {
  const [p, r, l, b, o] = await Promise.all([sb.from('pedidos_dia').select('*').eq('fecha', f), sb.from('recetas_dia').select('*').eq('fecha', f), sb.from('distribucion_lista').select('*').eq('fecha', f),
    sb.from('distribucion_borrador').select('sucursal_id,producto_id,unidades').eq('fecha', f), sb.rpc('apartado_otros', { p_fecha: f })]);
  if (p.error) return null; return { peds: p.data, recs: r.data || [], lis: l.error ? null : (l.data || []), borr: b.error ? null : (b.data || []), otros: o.error ? [] : (o.data || []) };
}
function guardarPedidosLeidos(f, r) {
  S.pedidos[f] = {}; S.recetas[f] = {}; S.listos[f] = {}; S.listaOk = r.lis !== null;
  (r.lis || []).forEach(x => { if (!S.envOk || r.peds.some(p => p.sucursal_id === x.sucursal_id && p.unidades > 0)) S.listos[f][x.sucursal_id] = x; });
  S.miBorr ||= {}; S.apartado ||= {}; S.borrOk = r.borr !== null; S.miBorr[f] = {};
  // Con borradores por persona: lo mandado a armar es de todos; lo que no, es solo de quien lo está llenando
  const mandada = su => !S.borrOk || !S.listaOk || (DIST_EDITABLE && envioDe(su, f) ? false : (!!S.listos[f][su] || !!envioDe(su, f)));
  r.peds.forEach(x => { if (mandada(x.sucursal_id)) pedidoDe(f, x.sucursal_id)[x.producto_id] = x.unidades; });
  (r.borr || []).forEach(x => { ((S.miBorr[f][x.sucursal_id] ||= {}))[x.producto_id] = x.unidades; const o = pedidoDe(f, x.sucursal_id);
    if (!mandada(x.sucursal_id)) o[x.producto_id] = x.unidades; else if (S.envOk && !envioDe(x.sucursal_id, f)) o[x.producto_id] = (+o[x.producto_id] || 0) + x.unidades; });
  r.otros.forEach(x => { ((S.apartado[x.fecha] ||= {}))[x.producto_id] = x.unidades; });
  r.recs.forEach(x => { S.recetas[f][x.producto_id] = x.receta; });
  S.pedCargados[f] = true;
}
const pedLeyendo = new Set();
async function releerPedidos(f) { const r = await leerPedidos(f); if (r) { delete S.apartado[f]; guardarPedidosLeidos(f, r); } }
const esFecha = f => /^\d{4}-\d{2}-\d{2}$/.test(f || '');
async function asegurarPedidos(f) {
  if (!esFecha(f) || S.pedCargados[f] || pedLeyendo.has(f)) return; pedLeyendo.add(f);
  try { const r = await leerPedidos(f); if (r) { guardarPedidosLeidos(f, r); render(); } } finally { pedLeyendo.delete(f); }
}
let recargaT = null;
function suscribir() {
  sb.channel('operacion')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'envios' }, recargar)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'cierres' }, recargar)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'traslados' }, recargar)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'visitas' }, recargar)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'mermas' }, () => { if (S.view === 'mermas' || S.view === 'cierres') { S.mer.hist = null; S.cd.datos = null; } recargar(); })
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'bitacora' }, recargar)
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'marcas' }, () => { if (S.view === 'asistencia') { S.asis.rows = null; render(); } })
    .subscribe();
}
function recargar() {
  clearTimeout(recargaT);
  recargaT = setTimeout(async () => {
    const editando = document.activeElement && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName);
    if (editando || S.modal || Object.keys(camGuardar).length) { recargaT = setTimeout(recargar, 4000); return; }
    await cargarOficina();
  }, 700);
}

/* =================== cálculo semanal =================== */
function filaSemana(r) {
  const n = r.dias_cerrados || 0;
  const ent = r.ent.map(x => +x || 0), ven = r.ven.map(x => +x || 0);
  const extra = +r.extra || 0;   // lo que descontó la cinta semanal además de las diarias (SQL 47)
  const entT = sum(ent), venT = sum(ven) + extra, merma = +r.merma || 0;
  const esperado = r.ini + entT - venT - merma;          // lo que debía quedar
  const contado = r.contado ?? esperado;                 // inventario final: incluye los conteos de supervisión y ajustes
  return { ...r, ent, ven, n, extra, entT, venT, entTodo: entT, merma, esperado, contado, dif: contado - esperado };
}
/* ---------- Cinta semanal (SQL 46): se compara con la suma de los cierres diarios. Con el SQL 47 descuenta lo que falte ---------- */
async function cargarCintaSem(suc, lun) {
  S.sem.cie = await sb.rpc('cierre_semana', { p_sucursal: suc, p_lunes: lun }).then(r => r.error ? null : r.data, () => null);
  const C = S.sem.cs = { ok: false, fila: null };
  const { data, error } = await sb.from('cintas_semana').select('*').eq('sucursal_id', suc).eq('lunes', lun);
  if (error) return; C.ok = true; C.fila = (data || [])[0] || null;
}
const m2 = v => (v < 0 ? '−' : '') + '$' + Math.abs(+v || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); // totales: 2 decimales
const semDet = (k, t, sub, cuerpo) => { const ab = S.sem.det?.[k]; return `<section class="panel sem-det" id="det-${k}"><button class="sem-det-b" data-act="semDet" data-v="${k}" aria-expanded="${!!ab}"><b>${t}</b><span class="muted small">${sub}</span><i aria-hidden="true">${ab ? '−' : '+'}</i></button>${ab ? `<div class="stack">${cuerpo()}</div>` : ''}</section>`; };
// Resultado de la semana: cuánto vendió, cuánto faltó y cuánto sobró
function resultadoSemHTML(rows) {
  const C = S.sem.cs, X = S.sem.cie, K = X?.conteo, f = C?.fila, cs = S.sem.cierres || [], O = isOwner(), puedeC = C?.ok && (!X || X.puede), nom = p => h(S.P[p]?.nombre || 'Producto ' + p);
  const F = (K ? K.items.map(x => ({ pid: x.producto_id, debia: x.debia, cont: x.contado })) : rows.filter(r => r.dif).map(r => ({ pid: r.producto_id, debia: r.esperado, cont: r.contado })))
    .map(x => ({ ...x, dif: +(x.cont - x.debia).toFixed(4), nombre: S.P[x.pid]?.nombre || 'Producto ' + x.pid, costo: S.costos[x.pid] })).sort((a, b) => Math.abs(b.dif) - Math.abs(a.dif) || a.nombre.localeCompare(b.nombre));
  const T = { f: F.filter(x => x.dif < 0), s: F.filter(x => x.dif > 0), c: F.filter(x => !x.dif) }, hay = !!(K || F.length), val = l => Math.abs(sum(l.map(x => x.dif * (x.costo || 0)))), uni = l => nTx(Math.abs(sum(l.map(x => x.dif)))), np = l => l.length + (l.length === 1 ? ' producto' : ' productos');
  const dias = sum(cs.map(c => c.cinta_total)), pend = f && X?.descuenta ? X.pendientes || [] : [];
  const V = Object.fromEntries(Object.entries(T).map(([k, l]) => [k, l.filter(x => enGrupo(x.pid))]));
  const tab = S.sem.tab || 'f', kpi = (t, l, cls) => `<div class="kpi ${hay && l.length ? cls : ''}"><span class="muted">${t}</span><b class="num">${!hay ? '—' : O ? (l.length && !val(l) ? 'Sin costo' : m2(val(l))) : uni(l)}</b><span class="muted">${!hay ? 'Falta el conteo' : (O ? '' : 'unidades · ') + np(l)}</span></div>`;
  const fila = x => `<div class="sem-fila"><div><b>${h(x.nombre)}</b><span class="muted">Debía haber ${nTx(x.debia)}, contaron ${nTx(x.cont)}</span></div><div class="r"><b class="${x.dif < 0 ? 'neg' : x.dif ? '' : 'pos'}">${x.dif ? (x.dif < 0 ? (x.dif === -1 ? 'Falta ' : 'Faltan ') : x.dif === 1 ? 'Sobra ' : 'Sobran ') + nTx(Math.abs(x.dif)) : 'Cuadra'}</b>${O && x.dif ? `<span class="muted">${x.costo ? m2(Math.abs(x.dif * x.costo)) : 'Sin costo'}</span>` : ''}</div></div>`;
  const bt = (k, t) => `<button data-act="semTab" data-v="${k}" aria-pressed="${tab === k}">${t} ${V[k].length}</button>`, falta = [puedeC && !f ? '<button class="btn primary" data-act="csAbrir">Agregar cinta semanal</button>' : '', X?.puede && !K ? '<button class="btn primary" data-act="ctAbrir">Agregar conteo</button>' : ''].join('');
  return `${falta ? `<div class="row">${falta}</div>` : ''}
  ${f && X && !X.descuenta ? `<div class="flash warn row" style="justify-content:space-between"><span>Esta cinta todavía no descuenta del inventario.</span>${X.puede ? '<button class="btn primary" data-act="csRecalc">Descontar</button>' : ''}</div>` : ''}
  <div class="kpis sem-kpis"><div class="kpi"><span class="muted">Vendió</span><b class="num">${m2(f?.total ?? dias)}</b>${!f ? '<span class="muted">Suma de los cierres diarios</span>' : puedeC ? '<button class="linkbtn" data-act="csVer">Ver cinta semanal</button>' : '<span class="muted">Cinta semanal</span>'}</div>${kpi('Faltó', T.f, 'bad')}${kpi('Sobró', T.s, '')}</div>
  ${pend.length ? `<div class="stack" style="gap:8px"><button class="sem-aviso" data-act="semPend" aria-expanded="${!!S.sem.pend}">${pend.length === 1 ? 'Falta 1 receta' : `Faltan ${pend.length} recetas`}</button>${S.sem.pend ? `<div class="cie-pend">${pend.map((p, i) => `<span>${h(p.nombre)} <b>${nTx(p.cantidad)}</b>${O && S.recOk ? ` <button class="linkbtn" data-act="csReceta" data-v="${i}">Agregar receta</button>` : ''}</span>`).join('')}${X.puede ? '<button class="btn" data-act="csRecalc">Volver a calcular</button>' : ''}</div>` : ''}</div>` : ''}
  ${(X?.mitad || []).length ? `<div class="flash warn small">Se contaron entre semana, revise su diferencia: <b>${X.mitad.map(nom).join(', ')}</b>.</div>` : ''}
  ${K && !f ? '<div class="flash warn small">Falta la cinta semanal: lo que debía quedar puede salir más alto.</div>' : ''}
  ${semGrupoHTML()}
  ${S.sem.buscar ? semBuscaHTML(rows, hay ? F : [], fila) : semGrupo() === 'com' ? semComidaHTML(rows) : hay ? `<section class="panel stack" id="conteosem"><div class="row" style="justify-content:space-between"><div class="seg2" role="group" aria-label="Resultado por producto">${bt('f', 'Faltó')}${bt('s', 'Sobró')}${K ? bt('c', 'Cuadra') : ''}</div>${K ? `<div class="row"><span class="muted small">Contado el ${fFecha(K.fecha)}</span>${X.puede ? '<button class="btn" data-act="ctAbrir">Ver o corregir</button>' : ''}</div>` : ''}</div><div>${porHoja(V[tab] || [], x => S.P[x.pid] || { nombre: x.nombre }).map(([s, l]) => `<h3 class="sem-sec">${h(s)}</h3>` + l.map(fila).join('')).join('') || '<div class="note">Nada en esta lista.</div>'}</div></section>` : ''}`;
}
function ctAbrir() {
  const K = S.sem.cie?.conteo, L = S.sem.lunes, sab = addDays(L, 5);
  S.modal = { tipo: 'lista', destino: 'sem', suc: S.sem.suc, L, fecha: K?.fecha || (sab <= hoy() ? sab : hoy()), guardado: !!K, leyendo: false, busy: false, err: '', fotos: [], obs: '',
    items: (K?.items || []).map(x => ({ texto: '', detalle: '', pid: x.producto_id, cant: String(x.contado), usar: true })).sort((a, b) => semOrden(S.P[a.pid] || { nombre: '' }, S.P[b.pid] || { nombre: '' })) };
  renderModal();
}
const ctVale = it => !!it.pid && /^\d+$/.test(it.cant);
const ctRepes = m => { const n = {}; m.items.filter(ctVale).forEach(it => { n[it.pid] = (n[it.pid] || 0) + 1; }); return n; };
function ctBoton(m) { const n = m.items.filter(ctVale).length; return m.busy ? 'Guardando…' : n ? `Guardar conteo (${n})` : 'Guardar conteo'; }
function htmlConteoSem(m) {
  const rep = ctRepes(m), dias = DAYS.map((_, i) => addDays(m.L, i)).filter(f => f <= hoy());
  return `<div class="overlay"><div class="modal wide" role="dialog" aria-modal="true" aria-label="Conteo de la sucursal"><h2>Conteo · ${h(sucNombre(m.suc))}</h2>
   <div class="row" style="align-items:flex-end;gap:12px;flex-wrap:wrap"><div class="field"><label for="ctfecha">Contado el</label><select id="ctfecha" data-ct="fecha">${dias.map(f => `<option value="${f}"${f === m.fecha ? ' selected' : ''}>${fFecha(f)}</option>`).join('')}</select></div>
    ${m.leyendo ? '' : `<label class="btn ing-lista-btn" for="ctcam">${CARRO_FOTO} Tomar foto</label><label class="btn ing-lista-btn" for="ctfoto">Subir fotos</label><input type="file" id="ctcam" accept="image/*" capture="environment" hidden><input type="file" id="ctfoto" accept="image/*" multiple hidden>`}</div>
   ${m.fotos.length ? `<div class="thumbs">${m.fotos.map((u, i) => `<div class="th"><img src="${u}" alt="Foto ${i + 1} de la hoja"></div>`).join('')}</div>` : ''}
   ${m.leyendo ? '<div class="flash warn">Leyendo la hoja… ' + (m.van || '') + 'Tarda unos segundos.</div>' : `<input data-ct="add" list="li-prods" placeholder="+ Agregar producto…" autocomplete="off" aria-label="Agregar producto al conteo">
   ${m.items.length ? `<div class="tbl-wrap lista-tbl ct-tbl"><table><thead><tr><th>Producto</th><th class="r">Contado</th><th></th></tr></thead><tbody>${m.items.map((it, i) => `<tr class="${it.pid ? '' : 'lista-sin'}"><td>${it.texto ? `<span class="muted small">${h(it.texto)}${it.detalle ? ' · ' + h(it.detalle) : ''}</span><br>` : ''}${pickHTML('li', i, it, it.pid, null)}${rep[it.pid] > 1 ? ' <span class="pill warn">Repetido</span>' : ''}</td><td class="r"><input class="pack-in" data-li="cant|${i}" inputmode="numeric" value="${h(it.cant)}" placeholder="?" aria-label="Contado de ${h(S.P[it.pid]?.nombre || it.texto)}"></td><td><button class="carro-x" data-act="ctQuitarFila" data-v="${i}" aria-label="Quitar ${h(S.P[it.pid]?.nombre || it.texto)}">×</button></td></tr>`).join('')}</tbody></table></div>` : ''}${datalistProds('li-prods')}${m.obs ? `<p class="muted small" style="margin:0">${notaCorta(m.obs)}</p>` : ''}`}
   ${m.err ? `<div class="err">${h(m.err)}</div>` : ''}
   <div class="row" style="justify-content:flex-end">${m.guardado && !m.leyendo ? `<button class="btn" data-act="ctBorrar" style="margin-right:auto" ${m.busy ? 'disabled' : ''}>Quitar conteo</button>` : ''}<button class="btn" data-act="mCancel" ${m.busy ? 'disabled' : ''}>Cancelar</button>${m.leyendo ? '' : `<button class="btn primary" data-act="ctGuardar" id="listabtn" ${m.items.some(ctVale) && !m.busy ? '' : 'disabled'}>${ctBoton(m)}</button>`}</div></div></div>`;
}
async function ctGuardar(quitar) {
  const m = S.modal; if (m.busy) return;
  if (!quitar) {
    const rep = Object.entries(ctRepes(m)).filter(x => x[1] > 1).map(x => S.P[x[0]]?.nombre);
    if (rep.length) { m.err = 'Repetido: ' + rep.join(', ') + '. Deje una sola fila.'; renderModal(); return; }
    const sin = m.items.filter(it => it.cant !== '' && !it.pid); if (sin.length) { m.err = `Falta elegir el producto en ${sin.length} ${sin.length === 1 ? 'fila' : 'filas'}, o quítela.`; renderModal(); return; }
  }
  m.busy = true; m.err = ''; renderModal();
  try {
    await rpc('guardar_conteo_semana', { p_sucursal: m.suc, p_lunes: m.L, p_fecha: quitar ? null : m.fecha, p_items: quitar ? null : m.items.filter(ctVale).map(it => ({ producto_id: +it.pid, cantidad: +it.cant })) });
    S.modal = null; renderModal(); S.sem.rows = null; render(); toast(quitar ? 'Conteo quitado.' : 'Conteo guardado.'); cargarOficina();
  } catch (e) { m.busy = false; m.err = errMsg(e); if (S.modal === m) renderModal(); }
}
function csAbrir(ver) {
  const f = S.sem.cs?.fila;
  S.modal = { tipo: 'cintaSem', suc: S.sem.suc, L: S.sem.lunes, fotos: [], rutas: ver ? f.lectura.fotos || [] : [], leyendo: false, busy: false, err: '', leida: !!ver, fecha: null,
    total: ver && f.total != null ? String(+f.total) : '', obs: ver ? f.lectura.observaciones || '' : '', items: ver ? f.lectura.items.map(x => ({ ...x, cantidad: x.cantidad == null ? '' : String(x.cantidad) })) : [], guardada: !!ver };
  renderModal();
}
async function csFotos(files) {
  const m = S.modal; if (m?.tipo !== 'cintaSem' || m.leyendo) return;
  if (files.length > 6 - m.fotos.length) toast('Son hasta 6 fotos por cinta.');
  for (const f of files.slice(0, 6 - m.fotos.length)) { try { m.fotos.push(await comprimir(f)); } catch { toast('No se pudo abrir una de las fotos.'); } }
  if (S.modal === m) renderModal();
}
async function csLeer() {
  const m = S.modal; m.leyendo = true; m.err = ''; renderModal();
  try {
    const { data, error } = await sb.functions.invoke('leer-cinta', { body: { fecha: addDays(m.L, 6), imagenes: m.fotos.map(f => ({ data: f.data, media_type: f.media_type })) } });
    if (error) throw error;
    if (data?.error) m.err = data.error;
    else { const L = data.lectura, it = L?.items || [];
      if (!it.length) m.err = 'No se leyeron productos. Tome las fotos más de cerca y con buena luz.';
      else { m.rutas = data.fotos || []; m.total = L.total == null ? '' : String(L.total); m.obs = L.observaciones || ''; m.fecha = esFecha(L.fecha) ? L.fecha : null; m.leida = true;
        m.items = it.map(x => ({ texto: x.texto, cantidad: x.cantidad == null ? '' : String(x.cantidad), monto: x.monto, producto_id: x.producto_id })); } }
  } catch (e) { m.err = esRed(e) ? 'Sin internet no se puede leer la cinta.' : 'No se pudo leer la cinta: ' + errMsg(e); }
  m.leyendo = false; if (S.modal === m) renderModal();
}
async function csGuardar(quitar) {
  const m = S.modal; if (m.busy) return; const total = String(m.total).trim() === '' ? null : numMeta(m.total);
  if (!quitar && Number.isNaN(total)) { m.err = 'Revise el total.'; renderModal(); return; }
  if (!quitar && m.items.some(x => x.cantidad === '')) { m.err = 'Hay productos sin cantidad. Escríbala, o ponga 0.'; renderModal(); return; }
  m.busy = true; m.err = ''; renderModal();
  try {
    await rpc('guardar_cinta_semana', { p_sucursal: m.suc, p_lunes: m.L, p_total: quitar ? null : total, p_lectura: quitar ? null : { items: m.items.map(x => ({ ...x, cantidad: +x.cantidad })), fotos: m.rutas, observaciones: m.obs } });
    S.modal = null; renderModal(); S.sem.rows = null; render(); toast(quitar ? 'Cinta semanal quitada.' : 'Cinta semanal guardada.'); if (S.sem.cie) cargarOficina();
  } catch (e) { m.busy = false; m.err = errMsg(e); if (S.modal === m) renderModal(); }
}
function htmlCintaSem(m) {
  const fin = addDays(m.L, 6), rara = m.fecha && (m.fecha < m.L || m.fecha > addDays(m.L, 8));
  const pie = m.leida ? `${m.guardada ? `<button class="btn" data-act="csQuitar" style="margin-right:auto" ${m.busy ? 'disabled' : ''}>Quitar</button>` : ''}<button class="btn" data-act="mCancel" ${m.busy ? 'disabled' : ''}>Cancelar</button><button class="btn primary" data-act="csGuardar" ${m.busy ? 'disabled' : ''}>${m.busy ? 'Guardando…' : S.sem.cie ? 'Guardar y descontar' : 'Guardar y comparar'}</button>`
    : `<button class="btn" data-act="mCancel">Cancelar</button><button class="btn primary" data-act="csLeer" ${m.fotos.length && !m.leyendo ? '' : 'disabled'}>${m.leyendo ? 'Leyendo…' : 'Leer cinta'}</button>`;
  return `<div class="overlay" ${m.leyendo || m.fotos.length || m.leida ? '' : 'data-act="mCancelBg"'}><div class="modal wide" role="dialog" aria-modal="true" aria-label="Cinta semanal"><h2>Cinta semanal · ${h(sucNombre(m.suc))}</h2><span class="muted">${fFecha(m.L)} al ${fFecha(fin)}</span>
   ${m.fotos.length ? `<div class="thumbs">${m.fotos.map((f, i) => `<div class="th"><img src="${f.url}" alt="Foto ${i + 1}">${m.leida || m.leyendo ? '' : `<button data-act="csFotoDel" data-v="${i}" aria-label="Quitar foto">×</button>`}</div>`).join('')}</div>` : ''}
   ${m.leida ? `${rara ? `<div class="flash warn small">La cinta tiene fecha <b>${fFecha(m.fecha)}</b>. Revise que sea de esta semana.</div>` : ''}
    <div class="field" style="max-width:200px"><label for="cstotal">Total de la cinta ($)</label><input id="cstotal" data-cs="total" inputmode="decimal" value="${h(m.total)}"></div>
    <div class="tbl-wrap lista-tbl"><table><thead><tr><th>En la cinta</th><th class="r">Cantidad</th></tr></thead><tbody>${m.items.map((x, i) => `<tr><td>${h(x.texto)}${S.P[x.producto_id] && norm(S.P[x.producto_id].nombre) !== norm(x.texto) ? `<br><span class="muted small">${h(S.P[x.producto_id].nombre)}</span>` : ''}</td><td class="r"><input class="pack-in" data-cs="${i}" inputmode="decimal" value="${h(x.cantidad)}" placeholder="?" aria-label="Cantidad de ${h(x.texto)}"></td></tr>`).join('')}</tbody></table></div>${m.obs ? `<p class="muted small" style="margin:0">${notaCorta(m.obs)}</p>` : ''}`
    : m.leyendo ? '<div class="flash warn">Leyendo la cinta… puede tardar un minuto.</div>' : `<div class="row"><label class="btn ing-lista-btn" for="csfotocam">${CARRO_FOTO} Tomar foto</label><label class="btn ing-lista-btn" for="csfoto">Subir fotos</label><span class="muted small">${m.fotos.length} de 6</span></div><input type="file" id="csfotocam" accept="image/*" capture="environment" hidden><input type="file" id="csfoto" accept="image/*" multiple hidden>`}
   ${m.err ? `<div class="err">${h(m.err)}</div>` : ''}<div class="row" style="justify-content:flex-end">${pie}</div></div></div>`;
}
async function cargarNetoPrev() {
  try {
    const rows = await q(sb.rpc('reporte_semana', { p_lunes: addDays(lunesDe(hoy()), -7) }));
    const neto = {}; rows.map(filaSemana).forEach(r => { const c = S.costos[r.producto_id] || 0; const o = neto[r.sucursal_id] ||= { f: 0, s: 0 }; if (r.dif < 0) o.f += r.dif * c; else o.s += r.dif * c; });
    S.netoPrev = neto; if (S.view === 'resumen') render();
  } catch (e) { console.error(e); }
}
async function cargarSemana() {
  if (!S.sem.lunes) S.sem.lunes = addDays(lunesDe(hoy()), -7);
  const suc = S.sem.suc, lun = S.sem.lunes;
  S.sem.cargando = true; S.sem.rows = null; render();
  try { S.sem.rows = (await q(sb.rpc('reporte_semana', { p_lunes: lun, p_sucursal: suc }))).map(filaSemana);
    S.sem.cierres = await q(sb.from('cierres').select('*').eq('sucursal_id', suc).gte('fecha', lun).lte('fecha', addDays(lun, 6)).order('fecha')).catch(() => []);
    await cargarCintaSem(suc, lun); }
  catch (e) { toast('No se pudo cargar la semana: ' + h(errMsg(e))); S.sem.rows = []; }
  S.sem.cargando = false; if (S.sem.suc !== suc || S.sem.lunes !== lun) S.sem.rows = null; // cambió de sucursal o semana mientras cargaba
  render();
}

/* =================== piezas de interfaz =================== */
const thumb = p => `<span class="thumb c-${p.categoria_id}">${h(initials(p.nombre))}</span>`;
const prodCell = (p, sub) => `<div class="prod">${thumb(p)}<span><b style="font-weight:600">${h(p.nombre)}</b>${sub ? `<br><span class="muted" style="font-size:13px">${sub}</span>` : ''}</span></div>`;
const stepper = (key, val, cls = '') => `<span class="step ${cls}"><button data-act="dec" data-key="${key}" aria-label="Restar">−</button><input data-key="${key}" inputmode="numeric" value="${val ?? ''}" placeholder="0" aria-label="Cantidad"><button data-act="inc" data-key="${key}" aria-label="Sumar">+</button></span>`;
const getKey = k => k.split('.').reduce((o, x) => o?.[x], S);
function setKey(k, v) { const a = k.split('.'); const last = a.pop(); const o = a.reduce((o, x) => (o[x] ??= {}), S); o[last] = v; }
const head = (eyebrow, title, desc, right = '') => `<div class="head"><div><span class="eyebrow">${eyebrow}</span><h1>${title}</h1></div>${right}</div>`;
const envioHoy = s => S.envios.find(e => e.sucursal_id === s && e.fecha === hoy() && (e.origen === 'plan' || e.origen === 'pedido'));
const tocaHoy = s => (S.plan[s]?.days || []).includes(diaSemana(hoy()));
const ultimaVisita = s => S.visitas.filter(v => v.sucursal_id === s).sort((a, b) => b.fecha.localeCompare(a.fecha))[0];
const diasDesde = iso => Math.round((new Date(hoy() + 'T12:00:00') - new Date(iso + 'T12:00:00')) / 86400000);
const visitOk = v => v.visita_respuestas.filter(r => r.ok).length;

/* =================== vistas de oficina =================== */
/* ---------- Cierres diarios: qué sucursales cerraron un día, lo que vendieron y sus mermas ---------- */
const diaSV = f => [f + 'T00:00:00-06:00', addDays(f, 1) + 'T00:00:00-06:00'];   // El Salvador: UTC−6 todo el año
async function cargarCierresDia() {
  const F = S.cd.fecha; S.cd.cargando = true; S.cd.err = ''; const [a, b] = diaSV(F);
  try {
    const [cs, mer] = await Promise.all([
      q(sb.from('cierres').select('*, cierre_items(vendidos)').eq('fecha', F)),
      sb.from('mermas').select('*').gte('reportado_en', a).lt('reportado_en', b).then(r => r.error ? [] : r.data, () => []),
    ]);
    if (S.cd.fecha !== F) return;
    S.cd.datos = { F, cs, mer };
  } catch (e) { S.cd.err = errMsg(e); S.cd.datos = { F, cs: [], mer: [] }; }
  finally { S.cd.cargando = false; if (S.view === 'cierres') render(); }
}
function vCierres() {
  if (!S.cd.fecha) S.cd.fecha = hoy();
  const F = S.cd.fecha; const D = S.cd.datos?.F === F ? S.cd.datos : null;
  if (!D && !S.cd.cargando) setTimeout(cargarCierresDia, 0);
  const ayer = addDays(hoy(), -1);
  const selector = `<div class="row fecha-sel"><div class="seg2">${[[hoy(), 'Hoy'], [ayer, 'Ayer']].map(([f, l]) => `<button data-act="setFecha" data-k="cd.fecha" data-v="${f}" aria-pressed="${F === f}">${l}</button>`).join('')}</div><input type="date" class="fecha-in" data-fecha="cd.fecha" value="${F}" max="${hoy()}" aria-label="Elegir otra fecha"><b class="fecha-txt">${DAYN[diaSemana(F)]} ${new Date(F + 'T12:00:00').getDate()} ${MESES[new Date(F + 'T12:00:00').getMonth()]}</b></div>`;
  const intro = head('Operación', 'Cierres diarios', 'El cierre que hace cada sucursal al final del día: quién firmó, el total de la cinta, lo que vendió y las mermas que reportó. Toque "Ver cierre" para el detalle por producto y las fotos de la cinta.');
  if (!D) return intro + `<section class="panel stack">${selector}${CARGA('Cargando cierres…', true)}</section>`;
  const own = isOwner(); const cerr = D.cs.length;
  const tCinta = sum(D.cs.map(c => +c.cinta_total || 0));
  const merDe = sid => D.mer.filter(m => m.sucursal_id === sid && m.estado !== 'rechazada');
  const val = ms => sum(ms.map(m => m.cantidad * (S.costos[m.producto_id] || 0)));
  const merTodas = D.mer.filter(m => m.estado !== 'rechazada'); const merPend = D.mer.filter(m => m.estado === 'pendiente').length;
  const pend = S.suc.filter(s => !D.cs.some(c => c.sucursal_id === s.id));
  const filas = S.suc.map(s => {
    const c = D.cs.find(x => x.sucursal_id === s.id); const ms = merDe(s.id);
    const merma = ms.length ? `<button class="linkbtn" data-act="view" data-v="mermas">${sum(ms.map(m => m.cantidad))} u${own ? ' · ' + money(val(ms)) : ''}</button>${ms.some(m => m.estado === 'pendiente') ? ' <span class="pill warn">por aprobar</span>' : ''}` : '<span class="muted">—</span>';
    if (!c) return `<tr><td><b>${h(s.nombre)}</b></td><td><span class="pill neutral">${F === hoy() ? 'Todavía no cierra' : 'No cerró'}</span></td><td class="r muted">—</td><td class="r muted">—</td><td class="r">${merma}</td><td></td></tr>`;
    const L = c.cinta_lectura; const difCinta = L?.total != null && Math.abs(+L.total - +c.cinta_total) > 0.009;
    const fotos = (L?.fotos?.length || (c.foto_cinta ? 1 : 0));
    const estado = `<span class="pill ok">Cerró · ${h(c.firmado_por)} · ${fHora(c.cerrado_en)}</span>${c.corregido ? ' <span class="pill warn">Corregido</span>' : ''}${fotos ? ' <span class="muted small" title="Con foto de la cinta">📷</span>' : ' <span class="muted small">sin foto</span>'}`;
    const cinta = `<b>${money(+c.cinta_total || 0)}</b>${difCinta ? `<br><span class="neg small">la cinta dice ${money(+L.total)}</span>` : ''}`;
    return `<tr><td><b>${h(s.nombre)}</b></td><td>${estado}</td><td class="r">${cinta}</td><td class="r">${sum((c.cierre_items || []).map(i => i.vendidos))} u</td><td class="r">${merma}</td><td class="r"><button class="btn" data-act="verCierre" data-v="${c.id}">Ver cierre</button></td></tr>`;
  }).join('');
  return intro + `<section class="panel stack">${selector}
   ${S.cd.err ? `<div class="err">No se pudieron cargar los cierres: ${h(S.cd.err)}</div>` : ''}
   <div class="kpis">
    <div class="kpi ${pend.length && F < hoy() ? 'bad' : ''}"><span class="muted">Cerraron</span><b class="num">${cerr} / ${S.suc.length}</b><span class="muted">${pend.length ? (F === hoy() ? 'Faltan: ' : 'No cerraron: ') + pend.map(x => h(x.nombre)).join(', ') : 'Todas cerraron'}</span></div>
    <div class="kpi"><span class="muted">Total de cintas</span><b class="num">${money(tCinta)}</b><span class="muted">suma de lo registrado</span></div>
    <div class="kpi ${merPend ? 'warn' : ''}"><span class="muted">Mermas del día</span><b class="num">${own ? money(val(merTodas)) : sum(merTodas.map(m => m.cantidad)) + ' u'}</b><span class="muted">${merPend ? merPend + ' por aprobar' : merTodas.length ? 'todas revisadas' : 'ninguna reportada'}</span></div>
   </div>
   <div class="tbl-wrap"><table><thead><tr><th>Sucursal</th><th>Cierre</th><th class="r">Cinta</th><th class="r">Vendió</th><th class="r">Merma</th><th></th></tr></thead><tbody>${filas}</tbody></table></div>
   
  </section>`;
}
/* ---------- Mermas: lo que reportan las sucursales como vencido, dañado o regalado. Oficina aprueba o rechaza ---------- */
const puedeDistribuir = () => isOwner() || (S.perfil?.rol === 'operaciones' && S.perfil?.enfoque !== 'distribucion');
const puedeRevisarMermas = () => isOwner() || S.perfil?.enfoque === 'inventario';
async function cargarMermas() {
  const M = S.mer; M.cargando = true; M.err = '';
  try {
    const desde = diaSV(addDays(hoy(), -(M.dias - 1)))[0];
    const [pend, hist] = await Promise.all([
      q(sb.from('mermas').select('*').eq('estado', 'pendiente').order('reportado_en')),
      q(sb.from('mermas').select('*').gte('reportado_en', desde).order('reportado_en', { ascending: false })),
    ]);
    M.pend = pend; M.hist = hist; S.merPend = pend.length;
  } catch (e) { M.err = errMsg(e); M.pend = M.pend || []; M.hist = M.hist || []; }
  finally { M.cargando = false; if (S.view === 'mermas') render(); }
}
function vMermas() {
  const M = S.mer; if (!M.hist && !M.cargando) setTimeout(cargarMermas, 0);
  const own = isOwner(); const rev = puedeRevisarMermas();
  const intro = head('Operación', 'Mermas', 'Producto vencido, dañado o regalado que reportan las sucursales con su PIN. Solo las aprobadas se descuentan del inventario de la sucursal; si se rechaza, ese producto sigue contando como que la sucursal lo tiene.');
  const tabs = `<div class="seg2" role="group" aria-label="Vista"><button data-act="merTab" data-v="pend" aria-pressed="${M.tab === 'pend'}">Por revisar${S.merPend ? ` (${S.merPend})` : ''}</button><button data-act="merTab" data-v="hist" aria-pressed="${M.tab === 'hist'}">Historial y reporte</button></div>`;
  if (!M.hist) return intro + `<section class="panel stack">${tabs}${M.err ? `<div class="err">${h(M.err)}</div>` : CARGA('Cargando mermas…', true)}</section>`;
  const val = m => m.cantidad * (S.costos[m.producto_id] || 0);
  const nom = pid => S.P[pid]?.nombre || 'Producto ' + pid;
  const tarjeta = m => `<article class="mer-card">
    <div class="mer-card-h"><span class="suc-dot" style="background:${colorSuc(m.sucursal_id)}"></span><b>${h(sucNombre(m.sucursal_id))}</b><span class="muted small">${fCuando(m.reportado_en)}</span></div>
    <div class="mer-card-p"><span class="mer-cant">${m.cantidad}</span><div><b>${h(nom(m.producto_id))}</b><span class="pill neutral">${MOT_MERMA[m.motivo] || h(m.motivo)}</span></div>${own ? `<span class="mer-val">${money(val(m))}</span>` : ''}</div>
    <blockquote class="mer-nota">${h(m.nota)}</blockquote>
    <div class="mer-card-f"><span class="muted small">Reportó <b>${h(m.reportado_por)}</b></span>
     ${rev ? `<div class="row" style="gap:8px;margin-left:auto"><button class="btn" data-act="merEditar" data-v="${m.id}">Editar</button><button class="btn" data-act="merRechazar" data-v="${m.id}">Rechazar</button><button class="btn primary" data-act="merAprobar" data-v="${m.id}">Aprobar</button></div>` : '<span class="muted small" style="margin-left:auto">La aprueba la dueña o inventario</span>'}</div></article>`;
  if (M.tab === 'pend') return intro + `<section class="panel stack">${tabs}${M.err ? `<div class="err">${h(M.err)}</div>` : ''}
    ${M.pend.length ? `<div class="mer-cards">${M.pend.map(tarjeta).join('')}</div>` : '<div class="note">No hay mermas por revisar.</div>'}</section>`;
  // historial y reporte
  const lista = M.hist.filter(m => !M.suc || m.sucursal_id === M.suc);
  const apr = lista.filter(m => m.estado === 'aprobada'), rech = lista.filter(m => m.estado === 'rechazada'), pen = lista.filter(m => m.estado === 'pendiente');
  const motivos = Object.keys(MOT_MERMA);
  const porSuc = S.suc.map(s => { const ms = apr.filter(m => m.sucursal_id === s.id); return { s, ms, por: Object.fromEntries(motivos.map(k => [k, sum(ms.filter(m => m.motivo === k).map(m => m.cantidad))])) }; }).filter(x => x.ms.length);
  const filtros = `<div class="row" style="gap:10px;flex-wrap:wrap"><div class="seg2" role="group" aria-label="Período">${[7, 30, 90].map(d => `<button data-act="merDias" data-v="${d}" aria-pressed="${M.dias === d}">${d} días</button>`).join('')}</div>
    <select data-key="mer.suc" aria-label="Sucursal" style="min-width:170px"><option value="">Todas las sucursales</option>${S.suc.map(s => `<option value="${s.id}" ${M.suc === s.id ? 'selected' : ''}>${h(s.nombre)}</option>`).join('')}</select></div>`;
  return intro + `<section class="panel stack">${tabs}${filtros}
   <div class="kpis">
    <div class="kpi"><span class="muted">Aprobadas</span><b class="num">${own ? money(sum(apr.map(val))) : sum(apr.map(m => m.cantidad)) + ' u'}</b><span class="muted">${sum(apr.map(m => m.cantidad))} unidades · ${apr.length} reportes</span></div>
    <div class="kpi ${rech.length ? 'bad' : ''}"><span class="muted">Rechazadas</span><b class="num">${rech.length}</b><span class="muted">${own ? money(sum(rech.map(val))) + ' que se cobra a la sucursal' : sum(rech.map(m => m.cantidad)) + ' unidades'}</span></div>
    <div class="kpi"><span class="muted">Por revisar</span><b class="num">${pen.length}</b><span class="muted">${pen.length ? 'pendientes de aprobar' : 'al día'}</span></div>
   </div>
   ${porSuc.length ? `<div class="tbl-wrap"><table><thead><tr><th>Sucursal (aprobadas)</th>${motivos.map(k => `<th class="r">${MOT_MERMA[k]}</th>`).join('')}<th class="r">Total</th>${own ? '<th class="r">Valor</th>' : ''}</tr></thead><tbody>
    ${porSuc.map(x => `<tr><td><span class="suc-dot" style="background:${colorSuc(x.s.id)}"></span> <b>${h(x.s.nombre)}</b></td>${motivos.map(k => `<td class="r">${x.por[k] || '<span class="muted">0</span>'}</td>`).join('')}<td class="r"><b>${sum(x.ms.map(m => m.cantidad))}</b></td>${own ? `<td class="r">${money(sum(x.ms.map(val)))}</td>` : ''}</tr>`).join('')}</tbody></table></div>` : ''}
   <h3 style="margin:6px 0 0">Todos los reportes</h3>
   <div class="tbl-wrap"><table><thead><tr><th>Cuándo</th><th>Sucursal</th><th>Producto</th><th class="r">Cant.</th><th>Motivo y nota</th><th>Reportó</th><th>Estado</th></tr></thead><tbody>
    ${lista.map(m => `<tr><td class="small" style="white-space:nowrap">${fCuando(m.reportado_en)}</td><td>${h(sucNombre(m.sucursal_id))}</td><td>${h(nom(m.producto_id))}</td><td class="r">${m.cantidad}</td><td class="small"><b>${MOT_MERMA[m.motivo] || h(m.motivo)}</b> · ${h(m.nota)}</td><td>${h(m.reportado_por)}</td>
      <td>${PILL_MER[m.estado] || ''}${m.revisado_por ? `<br><span class="muted small">${h(m.revisado_por)}${m.nota_revision ? ': ' + h(m.nota_revision) : ''}</span>` : ''}${m.estado === 'pendiente' && rev ? `<br><button class="linkbtn" data-act="merTab" data-v="pend">Revisar</button>` : ''}${rev ? `<br><button class="linkbtn" data-act="merEditar" data-v="${m.id}">Editar</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="7" class="muted">No hay mermas en este período.</td></tr>'}
   </tbody></table></div></section>`;
}

/* ---------- Inventario de sucursales: lo que el sistema calcula que tiene cada una. La dueña lo ajusta (inventario inicial o corrección) ---------- */
// Orden de las hojas de inventario de la dueña (secciones y productos como en el papel)
const HOJA = [
  ['Bebidas', ['beb'], 'Agua|AMP|Delactomy|Dr Juice|Gatorade variedad|Néctar Petit|Kolashanpan|Mukki|Té Lipton variedad|Salutaris|Sodas variedad|Squiz|Yogurt Vitalité|Yogurt vaso griego|Yogurt líquido|Yogurt proteína|Griego granola|Be Light|Maqui|Electrolite'],
  ['Bimbo', ['bim'], 'Bimbolete|Donitas Bimbo|Galleta Price|Galleta Florentina|Galletas multigrano|Galleta Oreo|Galletas Príncipe|Galletas Sponch|Galleta Quaker|Hojaldritas|Pingüinito|Pingüino minix|Roll de canela|Submarinos|Nature Valley|Nature proteína|Soft & Chewy|Panquecito|Alemana'],
  ['Postres', ['pos'], 'Flan de queso|Cheesecake|Flautas / Delaware|Muffin Price|Tartaleta|Tres leches|Budín|Pan alfajor|Pan brownie|Pastel zanahoria|Pastel de chocolate|Pastel Oreo|Pie de temporada|Overnights'],
  ['Varios', ['var'], 'Bananos|Sushi|Manzana|Antipasto|Ensalada'],
  ['Boquitas y dulces', ['boq'], 'Tostadas plátano|Tostadas yuca|Tostadas papa|Tostada chicharra|Semillas mixtas|Kellogs|Takis|Papas chips|Popcorn|Pringles|Vaso de avena|Barra Hershey|Chocolate nuggets|Cocoa caliente|Welch|Sopa Laky|SBUX'],
  ['Cocina', ['coc'], ''],
  ['Pan y tortilla', ['mpp'], 'Tortilla de harina|English muffin|Pan de caja|Pan panini|Bagels|Croissant|Moyetes (pan chapata)|Pan de hamburguesa|Pan de hot dog|Harina para pancake|Torta yema|Pan francés|Pan con pollo|Pan de agua|Base de pizza'],
  ['Lácteos, huevos y embutidos', ['mpl'], 'Jamón|Embutido|Queso Kraft|Queso mozzarella|Crema / queso porción|Yogurt kilo (parfait)|Quesillo|Huevos|Chicharrón|Frijoles Chula|Tortita de res|Tortita de pollo|Salchicha hot dog|Leche Dos Pinos|Carne molida|Dedos de queso'],
  ['Mercado', ['mpm'], 'Plátanos|Sandía entera|Piña entera|Melón entero|Fruta de temporada (jícama)|Papaya|Aguacates|Gelatina / flan|Vaso gelatina / flan|Vaso de fruta|Vaso para parfait|Vaso chocolate / café|Vaso buster|Vaso bobba'],
  ['Recetas porción', ['mpr'], 'Frijoles (porción)|Hashbrown|Tamal de pollo|Tamal de elote|Pasta con pollo|Chili beans|Picado de verduras|Pollo navideño|Chocolate caliente|Café de hervir|Harina de arroz|Harina de maíz|Arroz procesado'],
  ['Desechables', ['mpd'], 'Plato #6|Plato #7|Plato #9|Topper 7x7|Bandeja pupusa|Servilleta|Tenedor|Cuchillo|Cuchara|Cucharita|Removedores|Pajillas|Bolsa 2 lbs|Bolsa 5 lbs|Bolsa 10 lbs|Bolsa @|Bolsa papel|Cajita de frutas|Sopero 12 oz|Papel film|Guantes|Vaso para fresco|Bolsa basura'],
  ['Abarrotes y limpieza', ['mps'], 'Coditos|Detergente|Lejía|Lavaplatos|Margarina Dany|Consomé de pollo|Consomé de carne|Sal libra|Sal sobre|Azúcar|Azúcar sobre|Ketchup|Mostaza|Atún con vegetales|Salsa ranchera|Polipel|Miel maple|Salsa picante|Vinagre blanco|Vinagre de manzana|Leche|Leche polvo|Maicena|Esencias|Aceite|Manteca|Mayonesa|Crema 1/4|Harina todo uso'],
];
let HOJA_M; const hojaPos = () => HOJA_M ||= (() => { const m = {}; HOJA.forEach(([, , l], i) => l.split('|').filter(Boolean).forEach((n, j) => { m[norm(n)] ??= [i, j]; })); return m; })();
// [sección, posición] de un producto: por nombre en la hoja; si no está, al final de la sección de su categoría
const hojaDe = p => hojaPos()[norm(p.nombre)] || [(i => i < 0 ? HOJA.length : i)(HOJA.findIndex(x => x[1].includes(p.categoria_id))), 999];
const hojaOrden = (a, b) => { const x = hojaDe(a), y = hojaDe(b); return x[0] - y[0] || x[1] - y[1] || a.nombre.localeCompare(b.nombre); };
// Cierre semanal: la materia prima va en el orden del Excel de la semana. El resto, como en Inventario
const HOJA_SEM = {
  mpp: 'Tortilla de harina|English muffin|Pan de caja|Pan panini|Bagels|Croissant|Moyetes (pan chapata)|Pan de hamburguesa|Pan de hot dog|Harina para pancake|Torta yema|Pan francés|Pan con pollo|Pan tortuga|Base de pizza|Pan de agua',
  mpl: 'Jamón|Embutido|Queso Kraft|Queso mozzarella|Crema / queso porción|Yogurt kilo (parfait)|Quesillo|Huevos|Chicharrón|Frijoles Chula|Tortita de res|Tortita de pollo|Salchicha hot dog|Leche Dos Pinos|Carne molida',
  mpm: 'Plátanos|Sandía entera|Piña entera|Melón entero|Mango|Fruta de temporada (jícama)|Papaya|Banano / apio / piña para jugo|Aguacates|Vaso chocolate / café|Gelatina / flan|Vaso gelatina / flan|Caja de fruta|Vaso de fruta|Vaso para parfait|Vaso bobba|Vaso para licuado|Vaso buster',
  mpr: 'Frijoles (porción)|Hashbrown|Tamal de pollo|Tamal de elote|Pasta con pollo|Chili beans|Picado de verduras|Dedos de queso|Chocolate caliente|Café de hervir|Harina de arroz|Harina de maíz|Arroz procesado|Pollo navideño',
  mps: 'Margarina Dany|Consomé de pollo|Consomé de carne|Sal libra|Sal sobre|Azúcar|Azúcar sobre|Ketchup|Mostaza|Atún con vegetales|Salsa ranchera|Polipel|Miel maple|Salsa picante|Vinagre blanco|Vinagre de manzana|Leche|Leche polvo|Maicena|Esencias|Aceite|Manteca|Mayonesa|Crema 1/4|Coditos|Detergente|Lejía|Lavaplatos|Harina todo uso',
};
let SEM_M; const semMP = p => { SEM_M ||= Object.fromEntries(HOJA.flatMap(([, [c]], i) => (HOJA_SEM[c] || '').split('|').filter(Boolean).map((n, j) => [norm(n), [i, j]]))); return SEM_M[norm(p?.nombre || '')]; };
// En qué hoja del Excel va: mp = materia prima (también tamales y pan con pollo), com = comida de la central, ret = retail
const semHoja = p => !p ? 'ret' : esMP(p) || semMP(p) ? 'mp' : p.categoria_id === 'coc' ? 'com' : 'ret';
const semDe = p => { const x = semMP(p) || hojaDe(p), mp = s => !!HOJA[s]?.[1][0].startsWith('mp'); if (!p.categoria_id || mp(x[0]) === (semHoja(p) === 'mp')) return x; const i = HOJA.findIndex(s => s[1].includes(p.categoria_id)); return [i < 0 ? HOJA.length : i, 999]; }; // cada vista solo usa sus secciones
// Comida: orden de la hoja CENTRAL del Excel
const COMIDA = [/pechuga.*plancha/, /pechuga.*salsa/, /pollo 1\/4/, /rosti/, /^(wings|alitas|chunks)/, /filete/, /chorizo/, /deshilada|gui[sz]ada/, /chuleta|costilla/, /lomo|cerdo/, /milanesa/, /lasa|canelon/, /chow|pasta/, /crepa/, /enchilada/, /pescado|lonja/, /relleno|chilaquil/, /albondiga|tortita/, /sopa/, /fajita/, /burrito|chimichanga/, /quesadilla|baleada/, /^torta/, /taco/, /ensalada/, /^pan(es)? con pollo/, /^pan con ajo/, /pincho/, /nidito/, /hamburguesa|burger/, /pizza/, /chicharron/, /mango/, /zanahoria|apio/, /wrap/, /chia/, /pastel de platano/];
const comidaPos = p => { const i = COMIDA.findIndex(x => x.test(norm(p.nombre))); return i < 0 ? COMIDA.length : i; };
const semOrden = (a, b) => { if (semHoja(a) === 'com' && semHoja(b) === 'com') return comidaPos(a) - comidaPos(b) || a.nombre.localeCompare(b.nombre); const x = semDe(a), y = semDe(b); return x[0] - y[0] || x[1] - y[1] || a.nombre.localeCompare(b.nombre); };
// Productos agrupados por sección de la hoja, en su orden: [[sección, productos], …]
const porHoja = (l, de = x => x) => { const m = new Map(); l.slice().sort((a, b) => semOrden(de(a), de(b))).forEach(x => { const s = semDe(de(x))[0]; if (!m.has(s)) m.set(s, []); m.get(s).push(x); }); return [...m].map(([s, v]) => [HOJA[s]?.[0] || 'Otros', v]); };
// Cierre semanal: materia prima, retail y comida, como las hojas del Excel. Abre en retail si no se contó materia prima (la de Soho se lleva en Cascadas)
const semGrupo = () => { if (!hayMP()) return ''; if (S.sem.grupo) return S.sem.grupo; const it = S.sem.cie?.conteo?.items; return S.sem.suc === 'soho' || (it && !it.some(x => semHoja(S.P[x.producto_id]) === 'mp')) ? 'ret' : 'mp'; };
const enGrupo = pid => { const g = semGrupo(); return !g || g === semHoja(S.P[pid]); };
const semGrupoHTML = () => `<div class="row sem-barra">${!semGrupo() ? '' : `<div class="seg2 sem-grupo" role="group" aria-label="Tipo de producto">${[['mp', 'Materia prima'], ['ret', 'Retail'], ...(S.cats.some(c => c.id === 'coc') ? [['com', 'Comida']] : [])].map(([k, t]) => `<button data-act="semGrupo" data-v="${k}" aria-pressed="${!S.sem.buscar && semGrupo() === k}">${t}</button>`).join('')}</div>`}<input id="sembuscar" data-buscar="sem" value="${h(S.sem.buscar || '')}" placeholder="Buscar producto…" autocomplete="off" aria-label="Buscar producto"></div>${S.sem.suc === 'soho' && semGrupo() === 'mp' && !S.sem.buscar ? '<div class="note small">La materia prima de Soho se lleva en <b>Cascadas</b>.</div>' : ''}`;
// Lo que se vendió de un plato: lo descontado o, si la cinta no lo ligó al producto, lo que dice la cinta con ese nombre
const claveCom = t => clavePlato(t).replace(/^panes /, 'pan ');
const vendioCom = r => r.venT || sum((S.sem.cs?.fila?.lectura?.items || []).filter(x => (x.producto_id == null || +x.producto_id === r.producto_id) && claveCom(x.texto) === claveCom(S.P[r.producto_id].nombre)).map(x => +x.cantidad || 0));
const comTxt = r => { const v = vendioCom(r), d = r.entTodo - v; return { v, d, html: `<b class="${d < 0 ? 'neg' : d ? '' : 'pos'}">${d ? (d > 0 ? '+' : '−') + nTx(Math.abs(d)) : 'Cuadra'}</b>` }; };
function semComidaHTML(rows) {
  const L = rows.filter(r => S.P[r.producto_id] && semHoja(S.P[r.producto_id]) === 'com').map(r => ({ r, p: S.P[r.producto_id], ...comTxt(r) })).filter(x => x.r.entTodo || x.v).sort((a, b) => semOrden(a.p, b.p));
  return `<section class="panel" id="semcomida"><div class="tbl-wrap"><table><thead><tr><th>Comida</th><th class="r">Enviado</th><th class="r">Cinta</th><th class="r">Diferencia</th></tr></thead><tbody>${L.map(x => `<tr><td><b>${h(x.p.nombre)}</b></td><td class="r">${nTx(x.r.entTodo)}</td><td class="r">${nTx(x.v)}</td><td class="r">${x.html}</td></tr>`).join('') || '<tr><td colspan="4" class="muted">Sin comida esta semana.</td></tr>'}</tbody></table></div></section>`;
}
// Buscador: busca en las tres hojas y dice en cuál está, aunque no se haya contado
function semBuscaHTML(rows, F, fila) {
  const b = norm(S.sem.buscar), de = Object.fromEntries(F.map(x => [x.pid, x])), N = { mp: 'Materia prima', ret: 'Retail', com: 'Comida' };
  const L = rows.filter(r => { const p = S.P[r.producto_id]; return p && !esLibre(p) && norm(p.nombre).includes(b) && (p.activo || r.entTodo || r.venT || r.ini || r.contado); }).map(r => ({ r, p: S.P[r.producto_id] })).sort((x, y) => x.p.nombre.localeCompare(y.p.nombre)).slice(0, 40);
  const una = ({ r, p }) => { if (de[p.id]) return fila(de[p.id]); const com = semHoja(p) === 'com', c = com ? comTxt(r) : null;
    return `<div class="sem-fila"><div><b>${h(p.nombre)}</b><span class="muted">${com ? `Enviado ${nTx(r.entTodo)}, cinta ${nTx(c.v)}` : `Debía haber ${nTx(r.esperado)}`}</span></div><div class="r">${com ? (r.entTodo || c.v ? c.html : '<span class="muted">Sin movimiento</span>') : '<span class="muted">Sin contar</span>'}</div></div>`; };
  return `<section class="panel" id="sembusca">${['mp', 'ret', 'com'].map(g => { const l = L.filter(x => semHoja(x.p) === g); return l.length ? `<h3 class="sem-sec">${N[g]}</h3>` + l.map(una).join('') : ''; }).join('') || '<div class="note">No hay productos con ese nombre.</div>'}</section>`;
}
// Ventas del último cierre de la sucursal, por forma de pago
function cobradoKpi(suc) {
  const c = S.pagUlt?.[suc]; if (!c) return '';
  const L = [['Efectivo', c.pago_efectivo], ['Tarjeta', c.pago_tarjeta], ['Por cobrar', c.pago_por_cobrar]], hay = c.pago_efectivo != null || c.pago_tarjeta != null;
  return `<div class="kpi"><span class="muted">Ventas · ${fFecha(c.fecha)}</span><b class="num">${hay ? money(sum(L.map(x => +x[1] || 0))) : '—'}</b>${hay ? `<dl class="kpi-det">${L.map(([t, v]) => `<div><dt>${t}</dt><dd class="num">${money(+v || 0)}</dd></div>`).join('')}</dl>` : '<span class="muted">sin pagos en ese cierre</span>'}</div>`;
}
function vInvSuc() {
  const I = S.inv; if (!I.suc) I.suc = S.suc[0]?.id;
  const ex = S.exist[I.suc] || {}; const orden = Object.fromEntries(S.cats.map((c, i) => [c.id, i]));
  const grupo = hayMP() ? (I.grupo || 'todo') : 'todo';
  const sinMP = I.suc === 'soho'; // la materia prima de Soho se lleva en Cascadas
  const prods = S.prods.filter(p => !esLibre(p)).filter(p => grupo === 'todo' || (grupo === 'mp') === esMP(p)).filter(p => !sinMP || !esMP(p) || ex[p.id]).filter(p => !I.neg || ex[p.id] < 0).filter(p => (p.activo || ex[p.id]) && (I.todos || ex[p.id] || I.vals[p.id] !== undefined || I.buscar) && (!I.buscar || norm(p.nombre).includes(norm(I.buscar))))
    .sort(hojaOrden);
  const tot = Object.entries(ex).reduce((a, [pid, n]) => ({ u: a.u + Math.max(0, n), v: a.v + Math.max(0, n) * (S.costos[pid] || 0) }), { u: 0, v: 0 });
  const nCambios = Object.values(I.vals).filter(v => v !== '').length;
  const negativos = Object.values(ex).filter(n => n < 0).length;
  return head('Administración', 'Inventario de sucursales', 'Lo que el sistema calcula que tiene cada sucursal ahora: último conteo + lo que recibió − lo que vendió − las mermas aprobadas. Úselo para cargar el inventario inicial o corregirlo después de contar.') + `
  <div class="chips">${S.suc.map(s => `<button class="chip" data-act="invSuc" data-v="${s.id}" aria-pressed="${I.suc === s.id}">${h(s.nombre)}</button>`).join('')}</div>
  <div class="kpis"><div class="kpi"><span class="muted">Unidades en ${h(sucNombre(I.suc))}</span><b class="num">${tot.u}</b><span class="muted">según el sistema</span></div><div class="kpi"><span class="muted">${isOwner() ? 'Valor al costo' : 'Último cierre'}</span><b class="num">${isOwner() ? money(tot.v) : S.ultCierre[I.suc] ? fFecha(S.ultCierre[I.suc]) : '—'}</b><span class="muted">${!isOwner() ? '' : S.ultCierre[I.suc] ? 'último cierre ' + fFecha(S.ultCierre[I.suc]) : 'sin cierres todavía'}</span></div>
   ${cobradoKpi(I.suc)}
   ${negativos ? `<div class="kpi bad"><span class="muted">En negativo</span><b class="num">${negativos}</b><span class="muted">Revise si faltó registrar un envío.</span><button class="btn" data-act="invNeg" aria-pressed="${!!I.neg}" style="margin-top:6px">${I.neg ? 'Ver todos' : 'Ver solo estos'}</button></div>` : ''}</div>
  <section class="panel stack">
   <div class="row inv-bar" style="gap:10px;flex-wrap:wrap"><input id="invbuscar" data-buscar="inv" value="${h(I.buscar)}" placeholder="Buscar producto…" autocomplete="off" style="flex:1;min-width:180px;max-width:320px">
    <div class="seg2" role="group" aria-label="Productos"><button data-act="invTodos" data-v="0" aria-pressed="${!I.todos}">Con existencia</button><button data-act="invTodos" data-v="1" aria-pressed="${!!I.todos}">Todo el catálogo</button></div>
    ${hayMP() ? `<div class="seg2" role="group" aria-label="Tipo de producto">${[['todo', 'Todo'], ['ret', 'Retail y cocina'], ['mp', 'Materia prima']].map(([k, t]) => `<button data-act="invGrupo" data-v="${k}" aria-pressed="${grupo === k}">${t}</button>`).join('')}</div>` : ''}</div>
   ${!isOwner() ? '' : `<div class="inv-foto"><b>Llenar con foto</b>
    <input id="invcolumna" data-key="inv.columna" value="${h(I.columna || '')}" placeholder="Columna (opcional)" aria-label="Columna a leer" autocomplete="off">
    <div class="row" style="gap:8px;flex-wrap:nowrap"><label class="btn primary ing-lista-btn" for="invfotocam">${CARRO_FOTO} Tomar foto</label><label class="btn ing-lista-btn" for="invfoto">Subir foto</label></div>
    <input type="file" id="invfotocam" accept="image/*" capture="environment" hidden><input type="file" id="invfoto" accept="image/*" multiple hidden></div>`}
   ${sinMP && grupo === 'mp' && hayMP() ? '<div class="note small">La materia prima de Soho se lleva en <b>Cascadas</b> (ahí está la cocina). Cárguela en Cascadas.</div>' : ''}
   <div class="tbl-wrap" style="max-height:60vh;overflow:auto"><table><thead><tr><th>Producto</th><th class="r">Sistema</th>${isOwner() ? '<th class="r">Contado</th><th class="r">Diferencia</th><th class="r">Dif. $</th>' : ''}</tr></thead><tbody>
    ${prods.map((p, i) => { const n = ex[p.id] || 0; const v = I.vals[p.id] ?? ''; const d = v === '' ? null : +v - n;
      const sec = hojaDe(p)[0], ant = i ? hojaDe(prods[i - 1])[0] : -1;
      return (sec !== ant ? `<tr class="inv-sec"><td colspan="${isOwner() ? 5 : 4}">${h(HOJA[sec]?.[0] || 'Otros')}</td></tr>` : '') + `<tr><td>${h(p.nombre)}</td><td class="r ${n < 0 ? 'neg' : ''}">${n}</td>${!isOwner() ? '' : `<td class="r"><input class="pack-in" data-inv="${p.id}" inputmode="numeric" value="${h(v)}" placeholder="—" aria-label="Contado de ${h(p.nombre)}"></td><td class="r" id="invd-${p.id}">${difInv(d)}</td><td class="r" id="invv-${p.id}">${d ? moneyS(d * (S.costos[p.id] || 0)) : '<span class="muted">—</span>'}</td>`}</tr>`; }).join('') || `<tr><td colspan="5" class="muted">${sinMP && grupo === 'mp' && !I.buscar ? 'Se carga en Cascadas.' : I.todos || I.buscar ? 'No hay productos con ese nombre.' : (DEMO ? 'Sin existencia.' : 'Esta sucursal no tiene existencia según el sistema. Elija "Todo el catálogo" para cargar su inventario inicial.')}</td></tr>`}
   </tbody></table></div>
   ${!isOwner() ? '' : `<div class="row" style="align-items:flex-end;gap:12px;flex-wrap:wrap"><div class="field" style="flex:1;min-width:220px;max-width:460px"><label for="invmotivo">Motivo del ajuste</label><input id="invmotivo" data-key="inv.motivo" value="${h(I.motivo)}" placeholder="Ej. Inventario inicial con la dueña"></div>
    <button class="btn primary" id="invbtn" data-act="invGuardar" ${nCambios ? '' : 'disabled'}>${nCambios ? `Guardar ajuste (${nCambios} ${nCambios === 1 ? 'producto' : 'productos'})` : 'Anote lo contado para ajustar'}</button></div>`}
   
  </section>`;
}
const difInv = d => d == null ? '<span class="muted">—</span>' : d === 0 ? '<span class="pos">Cuadra</span>' : `<span class="${d < 0 ? 'neg' : 'pos'}">${d > 0 ? '+' : ''}${d}</span>`;
function vResumen() {
  const hoyS = S.suc.filter(s => pedidoUnidades(hoy(), s.id) > 0 || envioHoy(s.id));
  const entregados = hoyS.filter(s => { const e = envioHoy(s.id); return e && !['armado', 'en_camino'].includes(e.estado); }).length;
  const porSalir = S.envios.filter(e => e.estado === 'armado' && e.fecha <= hoy()).length;
  const cierresHoy = S.cierres.filter(c => c.fecha === hoy());
  const tot = S.netoPrev ? Object.values(S.netoPrev).reduce((a, o) => ({ f: a.f + o.f, s: a.s + o.s }), { f: 0, s: 0 }) : null;
  const rows = S.suc.map(s => {
    const c = cierresHoy.find(x => x.sucursal_id === s.id); const ult = S.cierres.find(x => x.sucursal_id === s.id);
    const e = envioHoy(s.id); const lv = ultimaVisita(s.id); const n = S.netoPrev?.[s.id]; const neto = n ? n.f + n.s : null;
    const env = e ? stEnv(e) : pedidoUnidades(hoy(), s.id) > 0 ? `<span class="pill neutral">${S.envOk ? 'Por enviar' : 'Por armar'}</span>` : '<span class="muted">Sin pedido hoy</span>';
    const vis = lv ? `${diasDesde(lv.fecha) === 0 ? 'Hoy' : diasDesde(lv.fecha) === 1 ? 'Ayer' : 'Hace ' + diasDesde(lv.fecha) + ' días'} <span class="muted small">· ${visitOk(lv)}/${lv.visita_respuestas.length}</span>` : '<span class="muted">—</span>';
    const verUlt = ult ? `<button class="linkbtn" data-act="verCierre" data-v="${ult.id}">${c ? 'Ver cierre' : 'Último: ' + fCuando(ult.cerrado_en)}${ult.foto_cinta ? ' · 📷' : ''}</button>` : '';
    return `<tr><td><b>${h(s.nombre)}</b></td><td>${c ? `<span class="pill ok">${h(c.firmado_por)} · ${fHora(c.cerrado_en)}</span><br>${verUlt}` : `<span class="pill neutral">Pendiente</span>${ult ? `<br>${verUlt}` : ''}`}</td><td>${env}</td><td>${vis}</td><td class="r ${neto < -5 ? 'neg' : neto > 0 ? 'pos' : ''}">${neto == null ? '<span class="muted">…</span>' : moneyS(neto)}</td></tr>`;
  }).join('');
  return head(fechaLarga(), 'Resumen de operación', 'Estado de las ' + S.suc.length + ' sucursales, la distribución de hoy, las visitas de supervisión y las diferencias de inventario. Se actualiza solo.') + `
  <div class="kpis">
   <div class="kpi"><span class="muted">Distribución de hoy</span><b class="num">${entregados} / ${hoyS.length}</b><span class="muted">sucursales entregadas</span></div>
   ${S.envOk ? `<div class="kpi"><span class="muted">Por enviar hoy</span><b class="num">${porMandar(hoy()).length}</b><span class="muted">sucursales</span></div>` : `<div class="kpi"><span class="muted">Envíos por salir</span><b class="num">${porSalir}</b><span class="muted">armados en bodega</span></div>`}
   <div class="kpi"><span class="muted">Cierres de hoy</span><b class="num">${cierresHoy.length} / ${S.suc.length}</b><span class="muted">${S.suc.filter(s => !cierresHoy.some(c => c.sucursal_id === s.id)).map(s => s.nombre).join(', ') || 'Todas cerraron'}</span></div>
   <div class="kpi ${tot && tot.f + tot.s < 0 ? 'bad' : ''}"><span class="muted">Neto semana pasada</span><b class="num">${tot ? moneyS(tot.f + tot.s) : '…'}</b><span class="muted">${tot ? `faltante ${money(tot.f)} · sobrante ${moneyS(tot.s)}` : 'calculando'}</span></div>
  </div>
  <div class="grid-res">
   <section class="panel"><div class="panel-h"><h2>Sucursales</h2></div><div class="tbl-wrap"><table><thead><tr><th>Sucursal</th><th>Cierre de hoy</th><th>Envío de hoy</th><th>Última visita</th><th class="r">Neto semana pasada</th></tr></thead><tbody>${rows}</tbody></table></div></section>
   <section class="panel"><div class="panel-h"><h2>Actividad reciente</h2><span class="muted small">en vivo</span></div><div class="feed">${S.bitacora.slice(0, 12).map(l => `<div><time>${fCuando(l.en)}</time><span${l.alerta ? ' style="color:var(--terra)"' : ''}>${h(l.texto)}</span></div>`).join('') || '<span class="muted">Sin actividad.</span>'}</div></section>
  </div>`;
}

/* ---------- Compras: pedidos a proveedor (los hace la dueña) ---------- */
const recibidoCompra = c => { const o = {}; (c.ingresos || []).forEach(i => (i.ingreso_items || []).forEach(x => { o[x.producto_id] = (o[x.producto_id] || 0) + x.unidades; })); return o; };
const comprasAbiertas = () => S.compras.filter(c => c.estado === 'pedida' || c.estado === 'parcial');
const sinSQL14 = '<div class="note">Falta correr el <b>SQL 14</b> en Supabase para usar esta pantalla.</div>';
function vCompras() {
  const own = isOwner(); const O = S.oc;
  if (!S.comprasOk) return head('Compras', 'Pedidos a proveedor', '') + sinSQL14;
  if (!O.prov) O.prov = S.provs.find(p => p.nombre !== 'Cocina central')?.id;
  O.provDe ??= {};
  const list = O.buscar ? activos().filter(p => norm(p.nombre).includes(norm(O.buscar))) : activos().filter(p => p.categoria_id === O.cat);
  const elegidos = Object.entries(O.qty).filter(([, n]) => +n > 0);
  const estimado = sum(elegidos.map(([pid, n]) => +n * (S.costos[pid] || 0)));
  const editando = O.editando ? S.compras.find(c => c.id === O.editando) : null;
  if (editando) O.sel = O.prov;
  const provsOrd = S.provs.filter(p => p.nombre !== 'Cocina central').sort((a, b) => a.nombre.localeCompare(b.nombre));
  const provNom = id => S.provs.find(p => p.id === +id)?.nombre || '';
  const sinProv = editando ? 0 : elegidos.filter(([pid]) => !O.provDe[pid]).length;
  const grupos = {}; for (const [pid, n] of elegidos) { const g = editando ? O.prov : (O.provDe[pid] || ''); (grupos[g] ??= []).push([pid, n]); }
  const ordenG = Object.keys(grupos).sort((a, b) => (a === '' ? -1 : b === '' ? 1 : provNom(a).localeCompare(provNom(b))));
  const itemOc = ([pid, n]) => `<div class="oc-item"><span class="nm">${h(S.P[pid]?.nombre)}${S.costos[pid] != null ? `<br><span class="muted small">${money(S.costos[pid])} c/u</span>` : ''}${editando || (S.ppOk && O.provDe[pid]) ? '' : `<select class="oc-prov${O.provDe[pid] ? '' : ' falta'}" data-key="oc.provDe.${pid}" aria-label="Proveedor de ${h(S.P[pid]?.nombre)}"><option value="">Elegir proveedor…</option>${provsOrd.map(p => `<option value="${p.id}"${+O.provDe[pid] === p.id ? ' selected' : ''}>${h(p.nombre)}</option>`).join('')}</select>`}</span>${stepper('oc.qty.' + pid, n)}<button class="x" data-act="ocQuitar" data-v="${pid}" aria-label="Quitar ${h(S.P[pid]?.nombre)}">×</button></div>`;
  const nuevo = own ? `<section class="panel stack" id="ocform"><div class="panel-h" style="margin:0"><h2>${editando ? 'Editar pedido ' + h(editando.codigo) : 'Nuevo pedido'}</h2>${editando ? '<button class="btn" data-act="ocEditNo">Cancelar edición</button>' : ''}</div>
   <div class="row" style="align-items:flex-end;gap:12px">
    ${editando ? `<div class="field" style="min-width:220px"><label for="ocprov">Proveedor</label><div class="row" style="flex-wrap:nowrap;gap:6px"><select id="ocprov" data-key="oc.prov"${editando.estado !== 'pedida' ? ' disabled title="Ya llegó mercadería de este proveedor"' : ''}>${provsOrd.map(p => `<option value="${p.id}"${+O.prov === p.id ? ' selected' : ''}>${h(p.nombre)}</option>`).join('')}</select><button class="btn" data-act="provIr" title="Agregar proveedor">+ Nuevo</button></div></div>` : ''}
    <div class="field"><label for="ocfecha">Llega el</label><input id="ocfecha" type="date" data-key="oc.esperada" value="${h(O.esperada)}"${editando ? '' : ` min="${hoy()}"`}></div>
    <div class="field" style="flex:1;min-width:200px"><label for="ocnota">Nota (opcional)</label><input id="ocnota" data-key="oc.nota" value="${h(O.nota)}" placeholder="Ej. Pedir factura a nombre de…"></div></div>
   <div class="oc-grid">
    ${S.ppOk ? ocIzq(O, editando, provsOrd) : `    <div class="stack" style="min-width:0"><span class="eyebrow">${editando ? '' : '1 · '}Agregue los productos</span>
     <div class="row"><input id="ocbuscar" data-buscar="oc" value="${h(O.buscar)}" placeholder="Buscar producto…" autocomplete="off" style="flex:1;min-width:160px"></div>
     <div class="chips">${S.cats.map(c => `<button class="chip" data-act="occat" data-v="${c.id}" aria-pressed="${O.cat === c.id && !O.buscar}">${h(c.nombre)}</button>`).join('')}</div>
     <div class="tbl-wrap" style="max-height:56vh;overflow:auto"><table><thead><tr><th>Producto</th><th class="r">En bodega</th><th class="r">Costo</th><th class="r"></th></tr></thead><tbody>
     ${list.map(p => { const en = +O.qty[p.id] > 0; return `<tr class="${en ? 'oc-en' : ''}"><td>${prodCell(p)}</td><td class="r num">${S.stock[p.id]?.sueltas ?? 0}</td><td class="r muted">${S.costos[p.id] == null ? '—' : money(S.costos[p.id])}</td><td class="r">${en ? `<span class="oc-ya">✓ ${O.qty[p.id]} en el pedido</span>` : `<button class="btn" data-act="ocAdd" data-v="${p.id}">+ Agregar</button>`}</td></tr>`; }).join('') || `<tr><td colspan="4" class="muted">${O.buscar ? `No hay ningún producto que se llame "${h(O.buscar)}".` : 'Sin productos.'}</td></tr>`}
     </tbody></table></div>
     <div class="row small"><span class="muted">¿No está en la lista?</span><button class="linkbtn" data-act="ocNuevo">Agregarlo en Productos →</button></div>
    </div>`}
    <aside class="oc-cart stack"><div class="panel-h" style="margin:0"><h3>${editando ? 'Este pedido · ' + h(provNom(O.prov)) : '2 · Este pedido'}</h3><span class="muted small">${elegidos.length} productos</span></div>
     ${elegidos.length ? `<div class="oc-items">${ordenG.map(g => `${editando ? '' : `<div class="oc-grupo${g ? '' : ' falta'}">${g ? h(provNom(g)) : 'Falta elegir proveedor'}<span>${grupos[g].length} ${grupos[g].length === 1 ? 'producto' : 'productos'}</span></div>`}${grupos[g].map(itemOc).join('')}`).join('')}</div>${editando ? '' : `<div class="row small" style="justify-content:space-between"><span class="muted">${sinProv ? `<b class="neg">${sinProv} sin proveedor</b>` : (Object.keys(grupos).length > 1 ? `Se harán ${Object.keys(grupos).length} pedidos, uno por proveedor` : '1 pedido')}</span><button class="linkbtn" data-act="provIr">+ Nuevo proveedor</button></div>`}`
       : DEMO ? '' : '<div class="note small">Todavía no hay productos. Tóquelos a la izquierda con <b>+ Agregar</b>; puede buscar y cambiar de categoría sin perder lo que ya agregó.</div>'}
     <div class="oc-tot"><span class="muted" id="octot">${sum(elegidos.map(([, n]) => +n))} unidades${estimado ? ' · aprox. ' + money(estimado) : ''}</span></div>
     <button class="btn primary" data-act="ocCrear" id="ocbtn" ${elegidos.length && !sinProv ? '' : 'disabled'}>${editando ? 'Guardar cambios' : Object.keys(grupos).length > 1 && !sinProv ? `Guardar ${Object.keys(grupos).length} pedidos` : 'Guardar pedido'}</button>
    </aside>
   </div>
  </section>` : '';
  const filas = S.compras.map(c => { const rec = recibidoCompra(c); const pedU = sum(c.compra_items.map(i => i.cantidad)); const recU = sum(c.compra_items.map(i => Math.min(rec[i.producto_id] || 0, i.cantidad)));
    const abierta = S.ocAbierta === c.id;
    const det = abierta ? `<tr><td colspan="8"><div class="edit-box"><table><thead><tr><th>Producto</th><th class="r">Pedido</th><th class="r">Llegó</th><th class="r">Falta</th></tr></thead><tbody>${c.compra_items.map(i => { const r = rec[i.producto_id] || 0; const f = i.cantidad - r; return `<tr><td>${h(S.P[i.producto_id]?.nombre)}</td><td class="r">${i.cantidad}</td><td class="r">${r || '<span class="muted">0</span>'}</td><td class="r ${f > 0 ? 'neg' : ''}">${f > 0 ? f : '<span class="muted">—</span>'}</td></tr>`; }).join('')}</tbody></table>${c.nota ? `<p class="muted small" style="margin:0">Nota: ${h(c.nota)}</p>` : ''}</div></td></tr>` : '';
    return `<tr><td class="mono">${h(c.codigo)}</td><td><b>${h(c.proveedores?.nombre)}</b></td><td>${fFecha(c.fecha)}<br><span class="muted small">${h(c.creada_por)}</span></td><td>${c.fecha_esperada ? fFecha(c.fecha_esperada) : '<span class="muted">—</span>'}${c.fecha_esperada && c.fecha_esperada < hoy() && (c.estado === 'pedida' || c.estado === 'parcial') ? ' <span class="pill bad">atrasado</span>' : ''}</td><td class="r">${c.compra_items.length} · ${recU}/${pedU} u</td><td>${ST_OC[c.estado] || h(c.estado)}</td>
     <td class="r" style="white-space:nowrap"><button class="btn" data-act="ocVer" data-v="${c.id}">${abierta ? 'Ocultar' : 'Ver'}</button>${c.estado === 'pedida' || c.estado === 'parcial' ? ` <button class="btn primary" data-act="ocRecibir" data-v="${c.id}">Recibir</button>` : ''}${own ? ` <button class="btn" data-act="ocEditar" data-v="${c.id}">Editar</button>` : ''}${own && (c.estado === 'pedida' || c.estado === 'parcial') ? ` <button class="btn danger" data-act="ocCancelar" data-v="${c.id}">Cancelar</button>` : ''}${own && c.estado === 'cancelada' ? ` <button class="btn" data-act="ocReactivar" data-v="${c.id}">Reactivar</button>` : ''}</td></tr>${det}`; }).join('');
  return head('Compras', 'Pedidos a proveedor', own ? 'Lo que la dueña le pide a cada proveedor. Cuando llega, bodega lo cuenta en "Ingreso a bodega" contra este pedido y se ve qué faltó.' : 'Los pedidos que hizo la dueña. Cuando llegue la mercadería, toque Recibir y cuéntela.') + nuevo + `
  <section class="panel"><div class="panel-h"><h2>Pedidos</h2><span class="muted small">${comprasAbiertas().length} pendientes de llegar</span></div><div class="tbl-wrap"><table><thead><tr><th>Pedido</th><th>Proveedor</th><th>Hecho</th><th>Llega</th><th class="r">Productos · llegó</th><th>Estado</th><th></th></tr></thead><tbody>${filas || '<tr><td colspan="7" class="muted">Todavía no hay pedidos.</td></tr>'}</tbody></table></div></section>`;
}

function vIngreso() {
  const comp = S.compras.find(c => c.id === +S.ing.compra);
  const rec = comp ? recibidoCompra(comp) : {}; const pedido = comp ? Object.fromEntries(comp.compra_items.map(i => [i.producto_id, i.cantidad])) : null;
  const list = S.ing.buscar ? activos().filter(p => norm(p.nombre).includes(norm(S.ing.buscar)))
    : comp ? comp.compra_items.map(i => S.P[i.producto_id]).filter(Boolean)
    : S.ing.cat === 'prov' ? (S.ppOk ? provProds(S.ing.prov) : activos().filter(p => p.categoria_id === S.cats[0]?.id)) : activos().filter(p => p.categoria_id === S.ing.cat);
  const tot = sum(Object.values(S.ing.qty)), cnt = Object.values(S.ing.qty).filter(v => +v > 0).length;
  const abiertas = comprasAbiertas();
  return head('Bodega central · Inventario', 'Ingreso a bodega', 'Cuente lo que llegó y anótelo. Si viene de un pedido a proveedor, elíjalo para ver lo que se pidió. Al cerrar queda registrado quién lo contó y el inventario de bodega se actualiza.') + `
  <section class="panel stack">
   <div class="row" style="align-items:flex-end">
    ${S.comprasOk ? `<div class="field" style="min-width:260px"><label for="ingcompra">Contra el pedido</label><select id="ingcompra" data-key="ing.compra"><option value="">Sin pedido (ingreso suelto)</option>${abiertas.map(c => `<option value="${c.id}"${comp?.id === c.id ? ' selected' : ''}>${h(c.codigo)} · ${h(c.proveedores?.nombre)}${c.fecha_esperada ? ' · llega ' + fFecha(c.fecha_esperada) : ''}</option>`).join('')}</select></div>` : ''}
    <div class="field" style="min-width:220px"><label for="prov">Proveedor</label><select id="prov" data-key="ing.prov" ${comp ? 'disabled' : ''}>${S.provs.map(p => `<option value="${p.id}"${+(comp ? comp.proveedor_id : S.ing.prov) === p.id ? ' selected' : ''}>${h(p.nombre)}</option>`).join('')}</select></div>
    <div class="field" style="flex:1;min-width:200px"><label for="ingbuscar">Buscar</label><input id="ingbuscar" data-buscar="ing" value="${h(S.ing.buscar || '')}" placeholder="Escriba parte del nombre…" autocomplete="off"></div>
    <div class="field ing-lista"><label>Llenar con la lista en papel</label><div class="row" style="gap:8px;flex-wrap:nowrap"><label class="btn primary ing-lista-btn" for="inglistacam">${CARRO_FOTO} Tomar foto</label><label class="btn ing-lista-btn" for="inglista">Subir foto</label></div><input type="file" id="inglistacam" accept="image/*" capture="environment" hidden><input type="file" id="inglista" accept="image/*" multiple hidden></div></div>
   ${comp ? `<div class="note small">Mostrando lo del pedido <b>${h(comp.codigo)}</b>. Si llegó algo que no estaba en el pedido, búsquelo arriba.</div>` : `<div class="chips">${S.ppOk ? `<button class="chip" data-act="ingcat" data-v="prov" aria-pressed="${S.ing.cat === 'prov'}">Productos de ${h(S.provs.find(p => p.id === +S.ing.prov)?.nombre || 'este proveedor')}</button>` : ''}${S.cats.map(c => `<button class="chip" data-act="ingcat" data-v="${c.id}" aria-pressed="${S.ing.cat === c.id || (!S.ppOk && S.ing.cat === 'prov' && c.id === S.cats[0]?.id)}">${h(c.nombre)}</button>`).join('')}</div>`}
   <div class="tbl-wrap"><table><thead><tr><th>Producto</th><th class="r">Sueltas en bodega</th>${comp ? '<th class="r">Pedido</th><th class="r">Ya llegó</th>' : ''}<th class="r">Unidades que llegaron</th></tr></thead><tbody>
   ${list.map(p => `<tr><td>${prodCell(p, isOwner() ? (S.costos[p.id] == null ? '<span style="color:var(--mustard)">Sin costo registrado</span>' : 'Costo ' + money(S.costos[p.id])) : '')}</td><td class="r num">${S.stock[p.id]?.sueltas ?? 0}</td>${comp ? `<td class="r num">${pedido[p.id] ?? '<span class="muted">—</span>'}</td><td class="r num muted">${rec[p.id] || 0}</td>` : ''}<td class="r">${stepper('ing.qty.' + p.id, S.ing.qty[p.id])}</td></tr>`).join('') || `<tr><td colspan="5" class="muted">${S.ing.cat === 'prov' && S.ppOk && !comp && !S.ing.buscar ? 'Este proveedor todavía no tiene productos. Búsquelos arriba.' : 'Sin productos.'}</td></tr>`}
   </tbody></table></div>
   <div class="carro" id="ingcarro">${carroIng()}</div>
   ${pideFactura() ? facBox() : ''}
   <div class="row" style="justify-content:flex-end;border-top:1px solid var(--line);padding-top:14px"><span class="muted" id="ingtot">${cnt} productos · ${tot} unidades</span>${ingBoton()}</div>
  </section>
  <section class="panel"><div class="panel-h"><h2>Últimos ingresos</h2></div><div class="tbl-wrap"><table><thead><tr><th>Fecha</th><th>Proveedor</th><th class="r">Productos</th><th class="r">Unidades</th><th>Cerrado por</th>${S.facturasOk ? '<th class="r">Factura</th>' : ''}</tr></thead><tbody>
  ${S.ingresos.map(i => `<tr><td>${fCuando(i.cerrado_en)}</td><td>${h(i.proveedores?.nombre)}${i.compra_id ? ` <span class="muted small">· ${h(S.compras.find(c => c.id === i.compra_id)?.codigo || 'pedido')}</span>` : ''}</td><td class="r">${i.ingreso_items.length}</td><td class="r">${sum(i.ingreso_items.map(x => x.unidades)).toLocaleString('es')}</td><td>${h(i.cerrado_por)}</td>${S.facturasOk ? `<td class="r">${facDeIngreso(i.id)}</td>` : ''}</tr>`).join('')}</tbody></table></div></section>`;
}

// Carrito del ingreso: todo lo que ya tiene cantidad, aunque no se vea en la lista de arriba
const CARRO_SVG = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.6 12.2a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.1L21 7H6"/></svg>';
function carroIng() {
  const it = Object.entries(S.ing.qty).filter(([, n]) => +n > 0).map(([pid, n]) => [pid, +n]);
  const tot = sum(it.map(x => x[1]));
  const cab = `<div class="carro-h"><span class="carro-ico" id="carroico">${CARRO_SVG}<span class="carro-n">${it.length}</span></span><b>Lo que va en este ingreso</b><span class="muted small">${it.length ? it.length + (it.length === 1 ? ' producto · ' : ' productos · ') + tot + ' unidades' : ''}</span></div>`;
  if (!it.length) return cab + '<div class="carro-vacio">Todavía no hay productos. Ponga las unidades que llegaron y aparecen aquí.</div>';
  return cab + `<div class="carro-l">${it.map(([pid, n]) => `<div class="carro-i" data-carro="${pid}"><span class="carro-nom">${h(S.P[pid]?.nombre || 'Producto ' + pid)}</span><b class="carro-q">${n}</b><button class="carro-x" data-act="ingQuitar" data-v="${pid}" aria-label="Quitar ${h(S.P[pid]?.nombre || '')}">×</button></div>`).join('')}</div>`;
}
function refrescarCarro(pid) {
  const c = $('ingcarro'); if (!c) return; const antes = !!c.querySelector(`[data-carro="${pid}"]`);
  c.innerHTML = carroIng();
  const ahora = c.querySelector(`[data-carro="${pid}"]`);
  if (ahora && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    ahora.animate(antes ? [{ background: 'var(--olive-soft)' }, { background: 'transparent' }] : [{ transform: 'translateY(-8px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: antes ? 600 : 300, easing: 'ease-out' });
    $('carroico')?.animate([{ transform: 'none' }, { transform: 'rotate(-12deg) scale(1.15)' }, { transform: 'none' }], { duration: 350 });
  }
}
// Llenar el ingreso con la foto de una lista en papel: se lee con Claude, se revisa y se pone en el carrito
const CARRO_FOTO = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px;margin-right:4px"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';
// Hoja de cocina con foto: lee renglones, receta del día y cantidades por sucursal; se corrige en la ventana y se guarda en la distribución
// Plato escrito a mano: si es otro plato (no una salsa o preparación del renglón impreso) devuelve su producto, o el nombre para crearlo
const COC_PLATOS = 'milanesa pavo pierna lasana croqueta relleno albondiga fajita tortita alita costilla chuleta pescado camaron crepa enchilada estofado'.split(' ');
const cocPalabras = t => (norm(t).match(/[a-z0-9]+/g) || []).filter(w => !['de', 'del', 'la', 'el', 'con', 'al', 'a', 'en', 'y'].includes(w)).map(w => w.length > 4 ? w.replace(/s$/, '') : w);
function cocPlato(receta, imp) {
  const cab = String(receta || '').split(/\bs\s*\/|\bc\s*\/|\ben salsa\b/i)[0].trim(); const R = cocPalabras(cab); if (!R.length) return null;
  const L = activos().filter(p => esCocina(p.id)).map(p => ({ p, w: cocPalabras(p.nombre) })).filter(x => x.w.length && x.w[0] === R[0]);
  const den = L.filter(x => x.w.every(w => R.includes(w))).sort((a, b) => b.w.length - a.w.length)[0]; if (den) return { pid: den.p.id, nom: den.p.nombre };
  if (!COC_PLATOS.includes(R[0]) && !(R[0] === 'pollo' && R[1] === 'frito')) return null;
  const fue = L.filter(x => R.every(w => x.w.includes(w))); if (fue.length === 1) return { pid: fue[0].p.id, nom: fue[0].p.nombre };
  return imp && cocPalabras(imp)[0] === R[0] && R[0] !== 'pollo' ? null : { pid: '', nom: cab.charAt(0).toUpperCase() + cab.slice(1) };
}
async function leerCocina(files) {
  files = files.slice(0, 4);
  const m = S.modal = { tipo: 'cocina', F: S.dist.fecha, leyendo: true, busy: false, err: '', fotos: [], filas: [], obs: '', fecha: null }; renderModal();
  try {
    const rutas = [];
    for (const f of files) {
      const c = await comprimir(f, 2200, 0.85); m.fotos.push(c.url); renderModal();
      const path = `listas/${hoy()}/${crypto.randomUUID()}.jpg`;
      const { error } = await sb.storage.from('facturas').upload(path, b64aBlob(c.data), { contentType: 'image/jpeg', upsert: false });
      if (error) throw error; rutas.push(path);
    }
    const { data, error } = await sb.functions.invoke('leer-lista', { body: { fotos: rutas, modo: 'cocina' } });
    if (error) throw error;
    if (data?.error) m.err = data.error;
    else if (data?.lectura && !data.lectura.filas) m.err = 'Falta desplegar de nuevo la función leer-lista en Supabase.';
    else if (!data?.lectura?.legible) m.err = 'No se pudo leer la hoja de cocina. Tómela otra vez, de frente y con buena luz.';
    else {
      const L = data.lectura; m.fecha = esFecha(L.fecha) ? L.fecha : null; m.obs = L.observaciones || '';
      m.filas = (L.filas || []).filter(x => (x.cantidades || []).some(c => c.cantidad > 0 || c.dudosa)).map(x => {
        const pid = S.P[x.producto_id] && esCocina(x.producto_id) ? x.producto_id : ''; const q = {}, dud = {};
        (x.cantidades || []).forEach(c => { if (c.cantidad > 0) q[c.sucursal_id] = String(Math.round(c.cantidad)); if (c.dudosa) dud[c.sucursal_id] = true; });
        const imp = pid ? S.P[pid].nombre : x.texto, pl = cocPlato(x.receta, imp), otro = pl && pl.pid !== pid;
        return { nom: otro ? pl.nom : imp, pid: otro ? pl.pid : pid, imp: otro ? pid : '', impNom: otro ? imp : '', receta: x.receta || '', q, dud, usar: !!(otro ? pl.pid : pid) }; });
      if (!m.filas.length) m.err = 'La hoja no tiene cantidades.';
    }
  } catch (e) { m.err = esRed(e) ? 'Sin internet no se puede leer la hoja.' : /not found|404|Failed to send/i.test(errMsg(e)) ? 'La lectura de listas todavía no está instalada en Supabase.' : 'No se pudo leer la hoja: ' + errMsg(e); }
  m.leyendo = false; if (S.modal === m) renderModal();
}
// Lo que no se toca desde la foto (se duplicaría): la sucursal mandada a armar y, si ya tiene envío ese día, los platos que ya se le enviaron
const cocYa = (F, s, pid) => S.envios.some(e => e.sucursal_id === s && e.fecha === F && itemsEnvio(e).some(i => i.pid === +pid && i.n > 0));
const cocFija = (F, s, pid) => envioDe(s, F) ? !DIST_EDITABLE || cocYa(F, s, pid) : S.listaOk && !!listoDe(F, s);
// Si ese día ya se envió con el nombre impreso de la hoja, el plato escrito a mano no se vuelve a sumar
const cocFijaX = (F, s, x) => cocFija(F, s, x.pid) || !!x.imp && cocYa(F, s, x.imp);
const cocListas = m => m.filas.filter(x => x.usar && x.pid);
const cocTot = (m, s) => sum(cocListas(m).map(x => +x.q[s] || 0));
const cocFila = (m, x) => sum(S.suc.map(s => +x.q[s.id] || 0));
function cocRefrescar() {
  const m = S.modal; m.filas.forEach((x, i) => { const c = $('coct-' + i); if (c) c.textContent = cocFila(m, x) || ''; });
  S.suc.forEach(s => { const c = $('cocs-' + s.id); if (c) c.textContent = cocTot(m, s.id) || ''; });
  const g = $('cocg'); if (g) g.textContent = sum(S.suc.map(s => cocTot(m, s.id))) || '';
}
function htmlCocina(m) {
  const fotos = m.fotos.length ? `<div class="thumbs">${m.fotos.map((u, i) => `<a class="th" href="${u}" data-act="cocVer" data-v="${i}"><img src="${u}" alt="Foto ${i + 1} de la hoja"></a>`).join('')}</div>${m.ver != null ? `<img class="coc-foto" src="${m.fotos[m.ver]}" alt="Hoja de cocina">` : ''}` : '';
  const n = cocListas(m).length; const fijas = S.suc.filter(s => cocFija(m.F, s.id)), ya = S.suc.some(s => envioDe(s.id, m.F) && m.filas.some(x => x.pid && +x.q[s.id] && cocFijaX(m.F, s.id, x)));
  const cuerpo = m.leyendo ? '<div class="flash warn">Leyendo la hoja… tarda unos segundos.</div>' : m.err ? `<div class="err">${h(m.err)}</div>` : `
   ${m.fecha && m.fecha !== m.F ? `<div class="flash warn row" style="justify-content:space-between"><span>La hoja dice <b>${fFecha(m.fecha)}</b> y se va a guardar el <b>${fFecha(m.F)}</b>.</span><button class="btn" data-act="cocFecha">Guardar el ${fFecha(m.fecha)}</button></div>` : ''}
   ${fijas.length ? `<div class="flash warn small">${fijas.map(s => h(s.nombre)).join(', ')}: ya se mandó a armar, no se cambia.</div>` : ya ? '<div class="flash warn small">Lo que ya se envió ese día sale bloqueado.</div>' : ''}
   <div class="tbl-wrap lista-tbl"><table class="coc-tbl"><thead><tr><th></th><th>Producto</th><th>Receta del día</th>${S.suc.map(s => `<th class="r">${h(s.nombre)}</th>`).join('')}<th class="r">Total</th></tr></thead><tbody>
   ${m.filas.map((x, i) => `<tr class="${x.pid ? '' : 'lista-sin'}"><td><input type="checkbox" data-coc="usar|${i}" ${x.usar ? 'checked' : ''}${x.creando ? ' disabled' : ''} aria-label="Usar ${h(x.nom)}"></td>
     <td><input class="li-prod" list="coc-prods" data-coc="nom|${i}" value="${h(x.nom)}" placeholder="Producto…" autocomplete="off" aria-label="Producto">${x.pid ? '' : '<span class="pill warn">Nuevo: marque para crearlo</span>'}${x.impNom ? `<span class="muted small" style="display:block">${h(x.impNom)}</span>` : ''}</td>
     <td><input class="coc-rec" data-coc="rec|${i}" value="${h(x.receta)}" autocomplete="off" aria-label="Receta de ${h(x.nom)}"></td>
     ${S.suc.map(s => `<td class="r"><input class="coc-n${x.dud[s.id] ? ' dud' : ''}" data-coc="q|${i}|${s.id}" inputmode="numeric" value="${h(x.q[s.id] || '')}" ${cocFijaX(m.F, s.id, x) ? 'disabled' : ''} aria-label="${h(x.nom)} para ${h(s.nombre)}"></td>`).join('')}<td class="r"><b id="coct-${i}">${cocFila(m, x) || ''}</b></td></tr>`).join('')}
   </tbody><tfoot><tr><td></td><td colspan="2"><button class="btn" data-act="cocMas">+ Agregar fila</button></td>${S.suc.map(s => `<td class="r"><b id="cocs-${s.id}">${cocTot(m, s.id) || ''}</b></td>`).join('')}<td class="r"><b id="cocg">${sum(S.suc.map(s => cocTot(m, s.id))) || ''}</b></td></tr></tfoot></table></div>
   <datalist id="coc-prods">${activos().filter(p => esCocina(p.id)).map(p => `<option value="${h(p.nombre)}">`).join('')}</datalist>${m.obs ? `<p class="muted small" style="margin:0">${notaCorta(m.obs)}</p>` : ''}`;
  return `<div class="overlay" data-act="mCancelBg"><div class="modal wide coc-modal" role="dialog" aria-modal="true" aria-label="Hoja de cocina"><h2>Hoja de cocina · ${fFecha(m.F)}</h2>${fotos}${cuerpo}
   <div class="row" style="justify-content:flex-end"><button class="btn" data-act="mCancel" ${m.busy ? 'disabled' : ''}>${m.leyendo ? 'Cancelar' : 'Cerrar'}</button>${!m.leyendo && !m.err ? `<button class="btn primary" data-act="cocGuardar" ${n && !m.busy ? '' : 'disabled'}>${m.busy ? 'Guardando…' : `Guardar ${n} ${n === 1 ? 'producto' : 'productos'}`}</button>` : ''}</div></div></div>`;
}
async function cocCambio(d, t) {
  const m = S.modal; const [c, i, su] = d.split('|'); const x = m.filas[+i]; if (!x || m.busy) return;
  if (c === 'nom') { const nom = t.value.trim().replace(/\s+/g, ' '); const p = S.prods.find(p => p.activo && esCocina(p.id) && norm(p.nombre) === norm(nom));
    const antes = x.pid; x.nom = p ? p.nombre : nom; x.pid = p ? p.id : ''; if (x.pid !== antes) { x.usar = !!p; renderModal(); } return; }
  if (c === 'usar') { x.usar = t.checked;
    if (x.usar && !x.pid) { x.creando = true; renderModal();
      try { if (x.nom.length < 2) throw new Error('Escriba el nombre del producto.');
        const nombre = x.nom.charAt(0).toUpperCase() + x.nom.slice(1); const ya = S.prods.find(p => norm(p.nombre) === norm(nombre));
        if (ya) throw new Error(ya.nombre + ' ya existe, pero no está activo en la categoría Cocina.');
        const pq = S.cats.find(k => k.id === 'coc')?.paquete_default || 1; const id = await rpc('crear_producto', { p_nombre: nombre, p_categoria: 'coc', p_por_paquete: pq, p_costo: null });
        const p = { id, nombre, categoria_id: 'coc', por_paquete: pq, activo: true }; S.prods.push(p); S.P[id] = p; x.pid = id; x.nom = nombre; toast('Producto nuevo en Cocina: ' + h(nombre)); }
      catch (e) { x.usar = false; toast(h(errMsg(e))); }
      x.creando = false; }
    if (S.modal === m) renderModal(); return; }
  if (c === 'rec') x.receta = t.value;
  if (c === 'q') { x.q[su] = t.value.replace(/\D/g, ''); if (t.value !== x.q[su]) t.value = x.q[su]; delete x.dud[su]; t.classList.remove('dud'); cocRefrescar(); }
}
async function cocGuardar() {
  const m = S.modal; if (!m || m.busy) return; const F = m.F; const L = cocListas(m); if (!L.length) return;
  const dud = L.flatMap(x => S.suc.filter(s => x.dud[s.id] && !cocFijaX(F, s.id, x)).map(s => x.nom + ' en ' + s.nombre));
  if (dud.length && !m.avisado) { m.avisado = true; toast('Revise lo marcado en amarillo: ' + h(dud.slice(0, 3).join(', ')) + (dud.length > 3 ? '…' : '') + '. Si está bien, toque Guardar otra vez.'); return; }
  const sin = m.filas.filter(x => !x.pid && x.impNom && S.suc.some(s => +x.q[s.id] && !cocFijaX(F, s.id, x)));
  if (sin.length && !m.avisadoSin) { m.avisadoSin = true; toast('Falta marcar: ' + h(sin.map(x => x.nom).join(', ')) + '. Si no va, toque Guardar otra vez.'); return; }
  m.busy = true; renderModal();
  try {
    if (!S.pedCargados[F]) { await releerPedidos(F); if (!S.pedCargados[F]) throw new Error('No se pudo leer la distribución de ese día.'); }
    const tot = {}, rec = {};
    for (const x of L) { for (const s of S.suc) { if (cocFijaX(F, s.id, x)) continue; const k = s.id + '|' + x.pid; tot[k] = (tot[k] || 0) + (+x.q[s.id] || 0); } const r = x.receta.trim(); if (r) rec[x.pid] = rec[x.pid] ? rec[x.pid] + ' / ' + r : r; }
    const pon = [], quita = [];
    for (const [k, n] of Object.entries(tot)) { const [s, pid] = k.split('|'); if (cocFija(F, s, pid)) continue; if (n > 0) pon.push({ fecha: F, sucursal_id: s, producto_id: +pid, unidades: n }); else if (S.pedidos[F]?.[s]?.[pid]) quita.push([s, pid]); }
    if (pon.length) await q(S.borrOk ? sb.from('distribucion_borrador').upsert(pon.map(x => ({ ...x, user_id: S.uid, cambiado_en: new Date().toISOString() }))) : sb.from('pedidos_dia').upsert(pon));
    for (const [s, pid] of quita) await guardarPedido(s, pid, 0, F);
    const recs = Object.entries(rec).map(([pid, receta]) => ({ fecha: F, producto_id: +pid, receta })); if (recs.length) await q(sb.from('recetas_dia').upsert(recs));
    await releerPedidos(F);
    Object.assign(S.dist, { fecha: F, prov: '', cat: 'coc', elegido: true, buscar: '', vista: 'todas' });
    if (S.modal === m) S.modal = null; render(); toast(pon.length ? 'Hoja de cocina guardada: ' + sum(pon.map(x => x.unidades)) + ' unidades. ' + (S.envOk ? 'Falta revisar y enviar.' : 'Revise y mande a armar.') : 'Todo lo de esa hoja ya estaba enviado.');
  } catch (e) { m.busy = false; toast('No se pudo guardar: ' + h(errMsg(e))); if (S.modal === m) renderModal(); }
}
// Facturas por caja: "PET x 24" con 2 son 48 unidades. Si la línea no lo dice, vale lo que diga otra del mismo producto. Lo que ya viene en unidades no cambia
const porCaja = t => { const m = String(t || '').match(/(?:^|[\s\d])[x×*]\s*(\d{1,3})(?![\d.,]|\s*(?:ml|gr?s?|kg|oz|lts?|l|lb)\b)/i); return m && +m[1] >= 6 && +m[1] <= 100 ? +m[1] : 0; };
function cajasAUnidades(items) {
  const de = {}; for (const it of items) { const n = porCaja(it.texto); if (n && it.pid) de[it.pid] ??= n; }
  for (const it of items) { const n = porCaja(it.texto) || de[it.pid], c = +it.cant; if (!n || !(c > 0) || c >= n || !Number.isInteger(c)) continue;
    it.cant = String(c * n); it.detalle = [it.detalle, c + (c === 1 ? ' caja' : ' cajas') + ' × ' + n].filter(Boolean).join(' · '); }
}
async function leerLista(files, destino = 'ing') {
  files = files.slice(0, 4);
  const sem = destino === 'sem', cuenta = sem || destino === 'inv';   // hoja de conteo: vale el 0
  const m = sem ? Object.assign(S.modal, { leyendo: true, err: '' }) : S.modal = { tipo: 'lista', destino, suc: S.inv.suc, leyendo: true, err: '', fotos: [], items: [], obs: '' }; renderModal();
  try {
    const rutas = [];
    for (const f of files) {
      const c = await comprimir(f, 2200, 0.85); m.fotos.push(c.url); renderModal();
      const path = `listas/${hoy()}/${crypto.randomUUID()}.jpg`;
      const { error } = await sb.storage.from('facturas').upload(path, b64aBlob(c.data), { contentType: 'image/jpeg', upsert: false });
      if (error) throw error; rutas.push(path);
    }
    const { data, error } = await sb.functions.invoke('leer-lista', { body: cuenta ? { fotos: rutas, modo: 'conteo', columna: sem ? '' : S.inv.columna || '', categorias: S.cats.filter(c => c.materia_prima).map(c => c.id) } : { fotos: rutas, proveedor_id: ingProv() || null } });
    if (error) throw error;
    if (data?.error) m.err = data.error;
    else if (!data?.lectura?.legible) m.err = 'No se pudo leer una lista de productos en la foto. Tómela otra vez, de frente y con buena luz.';
    else {
      const leidos = (data.lectura.items || []).filter(it => it.cantidad == null || +it.cantidad > 0 || (cuenta && +it.cantidad === 0)).map(it => ({ texto: it.texto, detalle: it.detalle || '', pid: it.producto_id ?? '', cant: it.cantidad == null ? '' : String(it.cantidad), usar: it.producto_id != null && it.cantidad != null && (+it.cantidad > 0 || cuenta) })).filter(it => !(cuenta && m.suc === 'soho' && it.pid !== '' && esMP(S.P[it.pid])));
      // El conteo se guarda en unidades enteras: lo que trae decimales se escribe a mano
      if (sem) leidos.forEach(it => { if (it.cant !== '' && !/^\d+$/.test(it.cant)) { it.detalle = [it.detalle, 'dice ' + it.cant].filter(Boolean).join(' · '); it.cant = ''; } });
      // En fotos encimadas sale dos veces la misma fila: si es igual, queda una
      m.items = sem ? [...m.items, ...leidos].filter((it, i, a) => !it.pid || it.cant === '' || a.findIndex(x => +x.pid === +it.pid && x.cant === it.cant) === i) : leidos;
      if (!cuenta) cajasAUnidades(m.items);
      m.obs = data.lectura.observaciones || '';
      if (!m.items.length) m.err = 'La lista no tiene productos con cantidad.';
    }
  } catch (e) { m.err = esRed(e) ? 'Sin internet no se puede leer la lista.' : /not found|404|Failed to send/i.test(errMsg(e)) ? 'La lectura de listas todavía no está instalada en Supabase.' : 'No se pudo leer la lista: ' + errMsg(e); }
  m.leyendo = false; if (S.modal === m) renderModal();
}
// Nota de la lectura: si es larga, se ve el inicio y el resto se abre con "más"
function notaCorta(t) { t = String(t || '').trim(); if (t.length <= 180) return h(t); const c = t.slice(0, 180).replace(/\s+\S*$/, ''); return `<details class="nota-mas"><summary>${h(c)}<b>… más</b></summary>${h(t.slice(c.length))}</details>`; }
// Ventana "Editar lo enviado": cada envío del día de una sucursal, con sus cantidades
function abrirEdEnv(s, F = S.dist.fecha) {
  const envs = S.envios.filter(e => e.sucursal_id === s && e.fecha === F);
  S.modal = { tipo: 'edEnv', s, F, busy: '', err: '', envs: envs.map(e => ({ id: e.id, codigo: e.codigo, estado: e.estado, orig: Object.fromEntries(itemsEnvio(e).map(i => [i.pid, i.n])), q: Object.fromEntries(itemsEnvio(e).map(i => [i.pid, i.n])),
    // Lo que contó la sucursal y no coincide con lo que se mandó
    r0: ['recibido', 'con_diferencia'].includes(e.estado) ? Object.fromEntries(itemsEnvio(e).filter(i => i.r != null && i.r !== i.n).map(i => [i.pid, i.r])) : {} })).map(E => ({ ...E, r: { ...E.r0 } })) };
  renderModal();
}
function htmlEdEnv(m) {
  const EST = { armado: 'Armado', en_camino: 'En camino', entregado: 'Entregado', recibido: 'Recibido', con_diferencia: 'Recibido con diferencia' };
  const bloque = (E, k) => { const pids = Object.keys(E.orig).map(Number).sort((a, b) => (S.P[a]?.nombre || '').localeCompare(S.P[b]?.nombre || ''))
      .concat((E.nuevos || []).filter(p => E.orig[p] == null));
    const mal = Object.keys(E.r0).map(Number); const cambios = pids.filter(p => (+E.q[p] || 0) !== (E.orig[p] || 0)).length + mal.filter(p => +E.r[p] !== E.r0[p]).length;
    const contado = mal.length ? `<div class="ee-rec"><div class="row" style="justify-content:space-between;align-items:center"><b>Lo que contó la sucursal</b><button class="btn" data-act="eeCompleto" data-v="${k}">Todo llegó completo</button></div>
      ${mal.map(p => `<div class="ee-fila${+E.r[p] !== E.r0[p] ? ' dif' : ''}"><span>${h(S.P[p]?.nombre || 'Producto ' + p)} <small class="muted">se mandó ${E.orig[p]}${+E.r[p] !== E.r0[p] ? ` · contaron ${E.r0[p]}` : ''}</small></span><label class="row" style="gap:8px;flex-wrap:nowrap"><small class="muted">Llegó</small><input class="ee-r" data-eer="${k}|${p}" inputmode="numeric" value="${E.r[p]}" aria-label="Cuánto llegó de ${h(S.P[p]?.nombre || '')}"></label></div>`).join('')}</div>` : '';
    const bq = norm(E.buscar || ''); const res = bq ? activos().filter(p => norm(p.nombre).includes(bq) && !pids.includes(p.id)).slice(0, 8) : [];
    const agregar = `<div class="ee-add"><input id="eebus-${k}" data-eebus="${k}" value="${h(E.buscar || '')}" placeholder="+ Agregar producto a este envío…" autocomplete="off" aria-label="Buscar producto para agregar a ${h(E.codigo)}">
      ${bq ? `<div class="ee-res">${res.length ? res.map(p => `<button class="ee-op" data-act="eeAdd" data-v="${k}|${p.id}">${h(p.nombre)} <span class="muted small">${h(S.cats.find(c => c.id === p.categoria_id)?.nombre || '')}</span></button>`).join('') : '<span class="muted small">No hay productos con ese nombre.</span>'}</div>` : ''}</div>`;
    return `<div class="ee-env"><div class="row" style="justify-content:space-between;align-items:center"><b class="mono">${h(E.codigo)}</b><span class="pill neutral">${EST[E.estado] || h(E.estado)}</span></div>${contado}${mal.length ? '<b>Lo que se mandó</b>' : ''}
      <div class="ee-lista">${pids.map(p => { const v = +E.q[p] || 0; const dif = v !== (E.orig[p] || 0);
        return `<div class="ee-fila${dif ? ' dif' : ''}"><span>${h(S.P[p]?.nombre || 'Producto ' + p)}${E.orig[p] == null ? ' <small class="pill ok">nuevo</small>' : dif ? ` <small class="muted">antes ${E.orig[p]}</small>` : ''}</span>
          <div class="paso-n${v ? ' con' : ''}"><button data-act="eeMenos" data-v="${k}|${p}" aria-label="Uno menos">−</button><input data-ee="${k}|${p}" inputmode="numeric" value="${v}" aria-label="Cantidad de ${h(S.P[p]?.nombre || '')}"><button data-act="eeMas" data-v="${k}|${p}" aria-label="Uno más">+</button></div></div>`; }).join('')}</div>${agregar}
      <div class="row" style="justify-content:flex-end"><button class="btn primary" data-act="eeGuardar" data-v="${k}" ${cambios && !m.busy ? '' : 'disabled'}>${m.busy === k ? 'Guardando…' : cambios ? `Guardar ${cambios} cambio${cambios === 1 ? '' : 's'}` : 'Sin cambios'}</button></div></div>`; };
  return `<div class="overlay" data-act="mCancelBg"><div class="modal wide" role="dialog" aria-modal="true" aria-label="Editar lo enviado"><h2>Editar lo enviado · ${h(sucNombre(m.s))}</h2>
   <p class="muted small" style="margin:0">${fFecha(m.F)}. Lo que baje regresa a bodega y lo que suba sale de bodega. Si el envío ya se recibió, también se corrige lo recibido. Para agregar un producto que no venía, búsquelo abajo de cada envío.</p>
   ${m.envs.length ? m.envs.map(bloque).join('') : '<p class="muted">No hay envíos ese día.</p>'}
   ${m.err ? `<div class="err">${h(m.err)}</div>` : ''}
   <div class="row" style="justify-content:flex-end"><button class="btn" data-act="mCancel">Cerrar</button></div></div></div>`;
}
async function eeGuardar(k) {
  const m = S.modal; const E = m.envs[+k]; if (!E || m.busy) return;
  const items = [...new Set([...Object.keys(E.orig), ...(E.nuevos || []).map(String)])].map(p => ({ producto_id: +p, cantidad: +E.q[p] || 0 })).filter(i => i.cantidad !== (E.orig[i.producto_id] || 0));
  m.busy = k; m.err = ''; renderModal();
  const rec = Object.keys(E.r0).filter(p => +E.r[p] !== E.r0[p]).map(p => ({ producto_id: +p, recibido: +E.r[p] || 0 }));
  try { const r = items.length ? await rpc('editar_envio', { p_envio: E.id, p_items: items }) : ''; if (rec.length && r !== 'eliminado') await rpc('corregir_recibido', { p_envio: E.id, p_items: rec }); toast(r === 'eliminado' ? E.codigo + ' quedó vacío y se eliminó.' : E.codigo + ' corregido.');
    await cargarOficina(); if (S.modal === m) abrirEdEnv(m.s, m.F); }
  catch (e) { m.busy = ''; m.err = /corregir_recibido/i.test(errMsg(e)) ? 'Falta correr el SQL 53 en Supabase.' : /editar_envio|function|404/i.test(errMsg(e)) ? 'Falta correr el SQL 30 en Supabase.' : errMsg(e); if (S.modal === m) renderModal(); }
}
function htmlLista(m) {
  if (m.destino === 'sem') return htmlConteoSem(m);
  const fotos = m.fotos.length ? `<div class="thumbs">${m.fotos.map((u, i) => `<div class="th"><img src="${u}" alt="Foto ${i + 1} de la lista"></div>`).join('')}</div>` : '';
  const opts = pid => '<option value="">— No está / elegir —</option>' + activos().slice().sort((a, b) => a.nombre.localeCompare(b.nombre)).map(p => `<option value="${p.id}"${+pid === p.id ? ' selected' : ''}>${h(p.nombre)}</option>`).join('');
  const vale = it => it.usar && it.pid && it.cant !== '' && (m.destino === 'inv' ? +it.cant >= 0 : +it.cant > 0);
  const n = m.items.filter(vale).length;
  const cuerpo = m.leyendo ? '<div class="flash warn">Leyendo la lista… tarda unos segundos.</div>'
    : m.err ? `<div class="err">${h(m.err)}</div>`
    : `
     <div class="tbl-wrap lista-tbl"><table><thead><tr><th></th><th>En la lista dice</th><th>Producto</th><th class="r">Cantidad</th></tr></thead><tbody>
     ${m.items.map((it, i) => `<tr class="${it.pid ? '' : 'lista-sin'}"><td><input type="checkbox" data-li="usar|${i}" ${it.usar ? 'checked' : ''}${it.creando ? ' disabled' : ''} aria-label="Usar ${h(it.texto)}"></td><td>${h(it.texto)}${it.detalle ? `<br><span class="muted small">${h(it.detalle)}</span>` : ''}</td><td>${pickHTML('li', i, it, it.pid, m.destino === 'inv' ? null : ingProv())}</td><td class="r"><input data-li="cant|${i}" inputmode="numeric" value="${h(it.cant)}" style="width:70px;text-align:right" aria-label="Cantidad de ${h(it.texto)}"></td></tr>`).join('')}
     </tbody></table></div>${datalistProds('li-prods')}${m.obs ? `<p class="muted small" style="margin:0">${notaCorta(m.obs)}</p>` : ''}`;
  return `<div class="overlay" data-act="mCancelBg"><div class="modal wide" role="dialog" aria-modal="true" aria-label="${m.destino === 'inv' ? 'Inventario con foto' : 'Lista en papel'}"><h2>${m.destino === 'inv' ? 'Inventario de ' + h(sucNombre(m.suc)) + ' con foto' : 'Lista en papel'}</h2>${fotos}${cuerpo}
   <div class="row" style="justify-content:flex-end"><button class="btn" data-act="mCancel">${m.leyendo ? 'Cancelar' : 'Cerrar'}</button>${!m.leyendo && !m.err ? `<button class="btn primary" data-act="listaPoner" id="listabtn" ${n ? '' : 'disabled'}>${m.destino === 'inv' ? `Poner ${n} en Contado` : `Poner ${n} en el carrito`}</button>` : ''}</div></div></div>`;
}
// Granel: caja, saco, bolsa, manojo, libra… (no se cuenta en sucursal)
const GRANEL = [[/^(cajas?|cj)\b/i, 'caja'], [/^(sacos?)\b/i, 'saco'], [/^(bolsas?|b\/)/i, 'bolsa'], [/^(bandejas?)\b/i, 'bandeja'], [/^(manojos?|rollos?|r\/)/i, 'manojo'], [/^(lbs?\.?|libras?)(?=\s|$)/i, 'libra'], [/^(kg|kilos?)\b/i, 'kilo'], [/^(quintal(es)?|qq)\b/i, 'quintal'], [/^(arrobas?|@)/i, 'arroba'], [/^(c\/)/i, 'c/']];
function granel(texto) {
  let t = String(texto || '').replace(/\s+/g, ' ').trim().replace(/^\d+([.,]\d+)?\s*/, '');
  for (const [re, u] of GRANEL) { const m = t.match(re); if (m) { const resto = t.slice(m[0].length).replace(/^[\s\-–.:]+/, '').replace(/^de\s+/i, '').trim(); if (resto.length >= 2 && !/^(basura|papel|pl[aá]stic|hielo|regalo|\d)/i.test(resto)) return { nombre: resto, unidad: u }; } }
  return null;
}
function nombreLeido(texto) {
  const gr = granel(texto); let nombre = gr ? gr.nombre : String(texto || '').replace(/\s+/g, ' ').trim().replace(/^\d{4,}\s+(?=\S*[a-záéíóúñ])/i, ''); // sin el código del proveedor
  if (nombre && (nombre === nombre.toUpperCase() || /^[a-záéíóúñ]/.test(nombre))) nombre = nombre.charAt(0).toUpperCase() + (nombre === nombre.toUpperCase() ? nombre.slice(1).toLowerCase() : nombre.slice(1));
  return { nombre: gr ? nombre + ' (' + gr.unidad + ')' : nombre, gr };
}
// Producto que no está en el catálogo: se crea con el nombre leído (categoría según el proveedor o lo demás de la foto)
async function crearLeido(texto, prov, vecinos = [], mp = false) {
  const { nombre, gr } = nombreLeido(texto); if (nombre.length < 2) throw new Error('El nombre leído es muy corto. Elija el producto.');
  const ya = S.prods.find(p => norm(p.nombre) === norm(nombre)); if (ya) { if (!ya.activo) throw new Error('“' + ya.nombre + '” ya existe, pero está desactivado. Actívelo en Productos.'); return ya.id; }
  const cuenta = {}; const sumar = c => { if (c && (!mp || S.cats.find(x => x.id === c)?.materia_prima)) cuenta[c] = (cuenta[c] || 0) + 1; };
  if (prov) S.pp.filter(x => x.proveedor_id === prov).forEach(x => sumar(S.P[x.producto_id]?.categoria_id));
  vecinos.forEach(pid => sumar(S.P[pid]?.categoria_id));
  const cat = Object.entries(cuenta).sort((a, b) => b[1] - a[1])[0]?.[0] || (S.cats.find(c => !!c.materia_prima === mp) || S.cats[0]).id;
  const id = await rpc('crear_producto', { p_nombre: nombre, p_categoria: cat, p_por_paquete: S.cats.find(c => c.id === cat)?.paquete_default || 1, p_costo: null });
  const p = { id, nombre, categoria_id: cat, por_paquete: S.cats.find(c => c.id === cat)?.paquete_default || 1, activo: true };
  if (gr) { const { error } = await sb.from('productos').update({ libre: true }).eq('id', id); if (!error) p.libre = true; }
  S.prods.push(p); S.P[id] = p; return id;
}
function listaPoner() {
  const m = S.modal; let n = 0;
  if (m.destino === 'inv') {
    if (S.inv.suc !== m.suc) { S.inv.suc = m.suc; S.inv.vals = {}; }
    for (const it of m.items) if (it.usar && it.pid && it.cant !== '' && +it.cant >= 0) { S.inv.vals[it.pid] = String(Math.round(+it.cant)); n++; }
    S.inv.todos = true; S.inv.buscar = ''; if (m.items.some(it => it.usar && esMP(S.P[it.pid]))) S.inv.grupo = S.inv.grupo === 'ret' ? 'todo' : S.inv.grupo;
    S.modal = null; render(); toast(n + (n === 1 ? ' producto quedó' : ' productos quedaron') + ' en Contado. Revise y guarde el ajuste.'); return;
  }
  // Varias líneas pueden ser el mismo producto (Be Light limón, manzana, jamaica): se suman
  const T = {}; for (const it of m.items) if (it.usar && it.pid && +it.cant > 0) T[it.pid] = (T[it.pid] || 0) + +it.cant;
  for (const [pid, c] of Object.entries(T)) { S.ing.qty[pid] = String(Math.round(c)); n++; }
  S.modal = null; render(); toast(n + (n === 1 ? ' producto quedó' : ' productos quedaron') + ' en el carrito. Revise contra lo que llegó.');
  setTimeout(() => $('ingcarro')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 50);
}
/* ---------- facturas de compra ---------- */
const FORMA = { credito: 'Crédito', efectivo: 'Efectivo', transferencia: 'Transferencia' };
const PAGO_PILL = { por_pagar: '<span class="pill warn">Por pagar</span>', vencida: '<span class="pill bad">Vencida</span>', por_confirmar: '<span class="pill warn">Por confirmar</span>',
  pagada: '<span class="pill ok">Pagada</span>', anulada: '<span class="pill neutral">Anulada</span>' };
const VALID_PILL = { pendiente: '<span class="pill warn">Por aprobar</span>', aprobada: '<span class="pill ok">Aprobada</span>', rechazada: '<span class="pill bad">Rechazada</span>' };
const facVencida = f => f.estado_pago === 'por_pagar' && f.vence && f.vence < hoy();
const facEstado = f => facVencida(f) ? 'vencida' : f.estado_pago;
const numFac = v => +String(v ?? "").replace(",", ".");
const facVacia = () => ({ fotos: [], subiendo: 0, leyendo: false, err: '', lectura: null, numero: '', fecha: hoy(), total: '', forma: '', vence: addDays(hoy(), 30), ref: '' });
function ingProv() { const comp = S.compras.find(c => c.id === +S.ing.compra); return comp ? comp.proveedor_id : +S.ing.prov; }
const pideFactura = () => S.facturasOk && norm(S.provs.find(p => p.id === ingProv())?.nombre || '') !== norm('Cocina central');
function facFalta() {
  const F = (S.ing.fac ||= facVacia());
  if (!F.fotos.length) return 'Falta la foto de la factura';
  if (F.subiendo) return 'Subiendo foto…';
  if (!(numFac(F.total) > 0)) return 'Falta el total de la factura';
  if (!F.forma) return 'Falta la forma de pago';
  if (F.forma === 'credito' && !F.vence) return 'Falta cuándo vence';
  return '';
}
function ingBoton() {
  const tot = sum(Object.values(S.ing.qty)); const falta = tot && pideFactura() ? facFalta() : '';
  return `<button class="btn primary" data-act="closeIng" ${tot && !falta ? '' : 'disabled'} id="ingbtn">${falta || 'Cerrar ingreso'}</button>`;
}
function facDifs() {
  const F = S.ing.fac, L = F.lectura; if (!L) return [];
  const out = []; const prov = ingProv();
  if (L.proveedor_id != null && L.proveedor_id !== prov) out.push(`La factura parece ser de <b>${h(S.provs.find(p => p.id === L.proveedor_id)?.nombre || L.proveedor_texto || '')}</b>`);
  if (L.total != null && numFac(F.total) > 0 && Math.abs(+L.total - numFac(F.total)) > 0.009) out.push(`La factura dice ${money(+L.total)} y se anotó ${money(numFac(F.total))}`);
  const fac = {}; for (const it of L.items || []) if (it.producto_id != null && !it.ignorar) fac[it.producto_id] = (fac[it.producto_id] || 0) + (+it.cantidad || 0);
  if ((L.items || []).length) {
    const ids = new Set([...Object.keys(fac), ...Object.keys(S.ing.qty).filter(k => +S.ing.qty[k] > 0)].map(Number));
    for (const pid of ids) { const a = fac[pid] || 0, b = +S.ing.qty[pid] || 0; if (a !== b) out.push(`${h(S.P[pid]?.nombre || 'Producto ' + pid)}: factura ${a}, contado ${b}`); }
    const sin = (L.items || []).filter(it => it.producto_id == null && !it.ignorar).length;
    if (sin) out.push(`${sin} ${sin === 1 ? 'producto' : 'productos'} de la factura sin identificar`);
  }
  return out;
}
/* ---------- Relacionar lo que dice el papel con el catálogo: lo elegido antes, lo parecido, buscar, o crear nuevo ---------- */
const RUIDO = new Set('de del la el los las con sin para por und unidad unidades paq paquete caja cajas bolsa fardo variedad grande pequeno gramos onzas'.split(' '));
const palabras = t => norm(t).split(/[^a-z0-9]+/).filter(x => x.length > 2 && !/^\d/.test(x) && !RUIDO.has(x)).map(x => x.length > 4 ? x.replace(/(es|s)$/, '') : x).map(x => x.replace(/(.)\1+/g, '$1'));
function parecidos(texto, prov) {
  const T = palabras(texto); if (!T.length) return [];
  const casa = (a, b) => a === b || (Math.min(a.length, b.length) >= 4 && (a.startsWith(b) || b.startsWith(a)));
  return activos().map(p => { const P = palabras(p.nombre); const n = P.filter(x => T.some(t => casa(t, x))).length; return { p, v: n ? n / P.length + n / T.length + (S.pp.some(x => x.proveedor_id === prov && x.producto_id === p.id) ? .3 : 0) : 0 }; })
    .filter(x => x.v >= .6).sort((a, b) => b.v - a.v || a.p.nombre.localeCompare(b.p.nombre)).slice(0, 3).map(x => x.p);
}
// Lo que se eligió en facturas anteriores del mismo proveedor: la próxima vez entra solo
function recordados(prov) {
  const out = {}; if (!prov) return out;
  for (const f of S.facturas || []) { if (f.proveedor_id !== prov || f.estado_pago === 'anulada') continue;
    for (const it of f.lectura?.items || []) { const k = clavePlato(it.texto); if (!k || !S.P[it.producto_id]?.activo) continue; if (!out[k] || (it.elegido && !out[k].elegido)) out[k] = { pid: it.producto_id, elegido: !!it.elegido }; } }
  return out;
}
function pickHTML(dst, i, it, pid, prov) {
  const lista = dst === 'fac' ? 'fac-prods' : 'li-prods', nom = it.nom || it.texto;
  const campo = `<input class="li-prod" list="${lista}" data-${dst === 'fac' ? `facit="${i}"` : `li="pid|${i}"`} value="${h(S.P[pid]?.nombre || it.nom || '')}" placeholder="Buscar producto…" autocomplete="off" aria-label="Producto para ${h(it.texto)}">`;
  if (pid) return campo;
  return campo + `<div class="pick">${parecidos(nom, prov).map(p => `<button class="chip" data-act="pkSug" data-v="${dst}|${i}|${p.id}">¿${h(p.nombre)}?</button>`).join('')}<button class="linkbtn" data-act="pkCrear" data-v="${dst}|${i}" ${it.creando ? 'disabled' : ''}>${it.creando ? 'Creando…' : `+ Crear “${h(nombreLeido(nom).nombre)}”`}</button></div>`;
}
const datalistProds = id => `<datalist id="${id}">${activos().slice().sort((a, b) => a.nombre.localeCompare(b.nombre)).map(p => `<option value="${h(p.nombre)}">`).join('')}</datalist>`;
function facProdHTML() {
  const L = S.ing.fac?.lectura; if (!L?.legible || !(L.items || []).length) return '';
  const T = L.items.map((it, i) => [it, i]), sin = T.filter(([it]) => it.producto_id == null && !it.ignorar), ya = T.filter(([it]) => it.producto_id != null || it.ignorar), prov = ingProv();
  const fila = ([it, i]) => `<tr class="${it.producto_id == null && !it.ignorar ? 'lista-sin' : ''}"><td>${h(it.texto)}${it.cantidad != null ? `<br><span class="muted small">${h(it.cantidad)} u</span>` : ''}</td><td>${it.ignorar ? `<span class="muted">No es de este ingreso</span> <button class="linkbtn" data-act="facNo" data-v="${i}">Usar</button>` : pickHTML('fac', i, it, it.producto_id, prov) + (it.producto_id == null ? `<button class="linkbtn" data-act="facNo" data-v="${i}">No es de este ingreso</button>` : '')}</td></tr>`;
  const tabla = a => `<div class="tbl-wrap"><table class="fac-prod"><tbody>${a.map(fila).join('')}</tbody></table></div>`;
  return `${sin.length ? `<div class="stack" style="gap:6px"><b>¿Qué producto es?</b>${tabla(sin)}</div>` : ''}${ya.length ? `<details class="fac-ya"${S.ing.fac.verYa ? ' open' : ''}><summary><b>Productos reconocidos</b> <span class="muted small">${ya.length}</span></summary>${tabla(ya)}</details>` : ''}${datalistProds('fac-prods')}`;
}
const pickItem = (dst, i) => dst === 'fac' ? S.ing.fac?.lectura?.items?.[+i] : S.modal?.tipo === 'lista' ? S.modal.items[+i] : null;
const pickRef = dst => { if (dst === 'fac') facRefrescar(); else if (S.modal?.tipo === 'lista') renderModal(); };
function pickPoner(dst, it, pid) { it.nom = ''; if (dst === 'fac') { it.producto_id = pid; it.elegido = true; } else { it.pid = pid || ''; if (pid && it.cant !== '') it.usar = true; if (!pid) it.usar = false; } }
function pickEscrito(dst, i, texto) {
  const it = pickItem(dst, i); if (!it) return; const t = norm(texto.trim()), p = t ? activos().find(x => norm(x.nombre) === t) : null;
  if (p) pickPoner(dst, it, p.id); else { pickPoner(dst, it, dst === 'fac' ? null : ''); it.nom = texto.trim(); }
  setTimeout(() => pickRef(dst), 250); // si justo tocó un botón de esa fila, que el toque alcance a llegar
}
async function pickCrear(dst, i) {
  const it = pickItem(dst, i); if (!it || it.creando) return; const m = S.modal, inv = dst === 'li' && m.destino !== 'ing';
  it.creando = true; pickRef(dst);
  try { const vec = (dst === 'fac' ? S.ing.fac.lectura.items.map(x => x.producto_id) : m.items.map(x => x.pid)).filter(Boolean).map(Number);
    const pid = await crearLeido(it.nom || it.texto, inv ? null : ingProv(), vec, inv && vec.some(x => esMP(S.P[x]))); pickPoner(dst, it, pid); toast('Producto nuevo en el catálogo: ' + h(S.P[pid].nombre)); }
  catch (e) { toast(h(errMsg(e))); }
  it.creando = false; pickRef(dst);
}
function facDifHTML() {
  const F = S.ing.fac; if (!F.lectura) return '';
  if (!F.lectura.legible) return '<div class="err">No se pudo leer la factura. Tome la foto más de cerca, con buena luz, o escriba los datos a mano.</div>';
  const d = facDifs();
  return d.length ? `<div class="flash warn small"><b>No cuadra con lo contado:</b><br>${d.join('<br>')}</div>` : '<div class="flash ok small">La factura cuadra con lo contado.</div>';
}
// Precios de la factura → costo por unidad. Solo la dueña ve y cambia costos.
// IVA 13%: en crédito fiscal los precios de las líneas vienen sin IVA y se suma abajo. Se detecta solo si el total = líneas × 1.13
const ivaAuto = L => { const s = sum((L?.items || []).filter(it => !it.ignorar && it.monto != null).map(it => +it.monto || 0)); const t = +L?.total;
  return s > 0 && t > 0 && Math.abs(t - s * 1.13) / t < 0.02; };
const conIva = L => L?.iva ?? (L ? (L.iva = ivaAuto(L)) : false);
function preciosLeidos(L) {
  const out = {}; const k = conIva(L) ? 1.13 : 1; for (const it of L?.items || []) { if (it.producto_id == null || it.ignorar || out[it.producto_id] != null) continue;
    const c = +it.cantidad > 0 && it.monto != null ? +it.monto / +it.cantidad : it.precio_unitario != null ? +it.precio_unitario : null;
    if (c != null && isFinite(c) && c > 0) out[it.producto_id] = Math.round(c * k * 10000) / 10000; }
  return out;
}
function preciosHTML(L, vals, key) {
  const leidos = preciosLeidos(L); const pids = Object.keys(leidos).map(Number).sort((a, b) => (S.P[a]?.nombre || '').localeCompare(S.P[b]?.nombre || ''));
  if (!pids.length) return '';
  return `<details open><summary><b>Precios</b> <span class="muted small">costo por unidad</span></summary><div class="row" style="margin:6px 0"><button class="chip" data-act="facIva" data-v="${key}" aria-pressed="${conIva(L)}">${conIva(L) ? '✓ ' : ''}Sumar IVA 13%</button></div><div class="tbl-wrap"><table class="small"><thead><tr><th>Producto</th><th class="r">Costo actual</th><th class="r">Factura</th></tr></thead><tbody>
    ${pids.map(pid => { const v = vals[pid] ?? dec4(leidos[pid]); const act = S.costos[pid]; const dif = act == null || Math.abs(numFac(v) - act) > 0.00005;
      return `<tr class="${dif ? 'oc-en' : ''}"><td>${h(S.P[pid]?.nombre || 'Producto ' + pid)}</td><td class="r muted">${act == null ? '—' : money(act)}</td><td class="r"><span class="money-in">$<input data-precio="${key}|${pid}" inputmode="decimal" value="${h(v)}" style="width:90px;text-align:right" aria-label="Costo de ${h(S.P[pid]?.nombre || '')}"></span></td></tr>`; }).join('')}
  </tbody></table></div></details>`;
}
const preciosCambios = (L, vals) => { const leidos = preciosLeidos(L);
  return Object.keys(leidos).map(pid => [+pid, Math.round(numFac(vals[pid] ?? leidos[pid]) * 10000) / 10000]).filter(([pid, v]) => v > 0 && (S.costos[pid] == null || Math.abs(v - S.costos[pid]) > 0.00005)); };
async function aplicarPrecios(cambios) { for (const [pid, v] of cambios) { await rpc('cambiar_costo', { p_producto: pid, p_costo: v }); S.costos[pid] = v; } return cambios.length; }
function facRefrescar() { const pd = $('facprods'); if (pd) { S.ing.fac.verYa = !!pd.querySelector('.fac-ya[open]'); pd.innerHTML = facProdHTML(); } const pr = $('facprecios'); if (pr && S.ing.fac?.lectura) pr.innerHTML = preciosHTML(S.ing.fac.lectura, S.ing.fac.precios ||= {}, 'ing'); const d = $('facdif'); if (d) d.innerHTML = facDifHTML(); const b = $('ingbtn'); if (b) b.outerHTML = ingBoton(); }
function facBox() {
  const F = (S.ing.fac ||= facVacia());
  return `<div class="panel stack fac-box">
   <div class="row" style="justify-content:space-between;align-items:center"><h3>Factura o ticket</h3>
    <div class="row"><label class="btn primary" for="faccam">Tomar foto</label><label class="btn" for="facarch">Subir archivo</label></div></div>
   <input type="file" id="faccam" accept="image/*" capture="environment" hidden>
   <input type="file" id="facarch" accept="image/*,application/pdf" multiple hidden>
   ${F.fotos.length ? `<div class="thumbs">${F.fotos.map((f, i) => `<div class="th">${f.url ? `<img src="${f.url}" alt="Foto ${i + 1} de la factura">` : '<b>PDF</b>'}${F.leyendo ? '' : `<button data-act="facDel" data-v="${i}" aria-label="Quitar">×</button>`}</div>`).join('')}</div>` : ''}
   ${F.subiendo ? '<div class="flash warn small">Subiendo…</div>' : ''}
   ${F.fotos.length && !F.subiendo && !F.leyendo ? `<div><button class="btn" data-act="facLeer">${F.lectura ? 'Volver a leer' : 'Leer factura'}</button></div>` : ''}
   ${F.leyendo ? '<div class="flash warn small">Leyendo la factura…</div>' : ''}
   ${F.err ? `<div class="err">${h(F.err)}</div>` : ''}
   <div id="facprods">${facProdHTML()}</div>
   <div id="facdif">${facDifHTML()}</div>
   ${isOwner() && F.lectura?.legible ? `<div id="facprecios">${preciosHTML(F.lectura, F.precios ||= {}, 'ing')}</div>` : ''}
   <div class="row" style="align-items:flex-end">
    <div class="field" style="min-width:150px"><label for="facnum">N° de factura</label><input id="facnum" data-key="ing.fac.numero" value="${h(F.numero)}" autocomplete="off"></div>
    <div class="field" style="min-width:150px"><label for="facfecha">Fecha</label><input id="facfecha" type="date" data-key="ing.fac.fecha" value="${h(F.fecha)}"></div>
    <div class="field" style="min-width:130px"><label for="factot">Total $</label><input id="factot" data-key="ing.fac.total" inputmode="decimal" value="${h(F.total)}" placeholder="0.00" autocomplete="off"></div>
   </div>
   <div class="field"><label>Forma de pago</label><div class="chips">${Object.entries(FORMA).map(([k, t]) => `<button class="chip" data-act="facForma" data-v="${k}" aria-pressed="${F.forma === k}">${t}</button>`).join('')}</div></div>
   ${F.forma === 'credito' ? `<div class="field" style="max-width:200px"><label for="facvence">Vence</label><input id="facvence" type="date" data-key="ing.fac.vence" value="${h(F.vence)}"></div>` : ''}
   ${F.forma === 'transferencia' ? `<div class="field" style="max-width:260px"><label for="facrefin">Referencia (si ya se pagó)</label><input id="facrefin" data-key="ing.fac.ref" value="${h(F.ref)}" autocomplete="off"></div>` : ''}
  </div>`;
}
async function facSubir(files) {
  const F = S.ing.fac; const lugar = 6 - F.fotos.length; if (lugar <= 0) { toast('Máximo 6 fotos por factura.'); return; }
  F.err = ''; F.subiendo += Math.min(files.length, lugar); render();
  for (const f of files.slice(0, lugar)) {
    try {
      const pdf = f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
      let blob, url = null, tipo;
      if (pdf) { if (f.size > 15e6) throw new Error('El PDF pesa más de 15 MB'); blob = f; tipo = 'application/pdf'; }
      else { const c = await comprimir(f); blob = b64aBlob(c.data); url = c.url; tipo = 'image/jpeg'; }
      const path = `${hoy()}/${crypto.randomUUID()}.${pdf ? 'pdf' : 'jpg'}`;
      const { error } = await sb.storage.from('facturas').upload(path, blob, { contentType: tipo, upsert: false });
      if (error) throw error;
      F.fotos.push({ path, url });
    } catch (e) { F.err = 'No se pudo subir: ' + errMsg(e); }
    F.subiendo--; render();
  }
}
async function facLeer() {
  const F = S.ing.fac; F.leyendo = true; F.err = ''; render();
  try {
    const { data, error } = await sb.functions.invoke('leer-factura', { body: { fotos: F.fotos.map(f => f.path) } });
    if (error) throw error;
    if (data.error) F.err = data.error + ' Puede escribir los datos a mano.';
    else {
      const L = data.lectura; F.lectura = L; const mem = recordados(ingProv());
      for (const it of L.items || []) { const r = mem[clavePlato(it.texto)]; if (r && (it.producto_id == null || r.elegido)) { it.producto_id = r.pid; it.elegido = r.elegido; } }
      if (L.numero && !F.numero) F.numero = L.numero;
      if (L.fecha && esFecha(L.fecha)) F.fecha = L.fecha;
      if (L.total != null && !F.total) F.total = (+L.total).toFixed(2);
    }
  } catch (e) { F.err = esRed(e) ? 'Sin internet no se puede leer la factura. Escriba los datos a mano.' : 'No se pudo leer la factura. Escriba los datos a mano.'; }
  F.leyendo = false; render();
}
function facPayload() {
  const F = S.ing.fac;
  return { numero: F.numero.trim() || null, fecha: F.fecha || null, total: +numFac(F.total).toFixed(2), fotos: F.fotos.map(f => f.path), lectura: F.lectura && { ...F.lectura, items: (F.lectura.items || []).filter(i => !i.ignorar), ignorados: (F.lectura.items || []).filter(i => i.ignorar).map(i => i.texto) },
    forma_pago: F.forma, vence: F.forma === 'credito' ? F.vence : null, referencia: F.forma === 'transferencia' ? (F.ref.trim() || null) : null };
}
function facResumen() {
  const F = S.ing.fac; const d = facDifs();
  return `<br><br>Factura ${h(F.numero || 'sin número')} · <b>${money(numFac(F.total))}</b> · ${FORMA[F.forma]}${F.forma === 'credito' ? ', vence ' + fFecha(F.vence) : ''}.${d.length ? `<br><span class="neg">${d.length} diferencia(s) con lo contado. La dueña las verá al revisar la factura.</span>` : ''}`;
}
function facDeIngreso(id) {
  const f = S.facturas.find(x => x.ingreso_id === id);
  return f ? `<button class="linkbtn" data-act="facVer" data-v="${f.id}">${money(+f.total)}</button> ${PAGO_PILL[facEstado(f)]}` : '<span class="muted">—</span>';
}
function vFacturas() {
  if (!S.facturasOk) return head('Compras', 'Facturas', '') + '<div class="note">Corra el SQL 23 en Supabase.</div>';
  const T = S.facturas, vivas = T.filter(f => f.estado_pago !== 'anulada');
  const tot = a => money(sum(a.map(f => +f.total)));
  const mes = T.filter(f => f.estado_pago === 'pagada' && f.pagada_en && isoLocal(new Date(f.pagada_en)) >= hoy().slice(0, 8) + '01');
  const porPagar = vivas.filter(f => f.estado_pago === 'por_pagar'), venc = porPagar.filter(facVencida), conf = vivas.filter(f => f.estado_pago === 'por_confirmar'), aprob = vivas.filter(f => f.validacion === 'pendiente');
  const filtros = { todas: T, aprobar: aprob, pagar: [...porPagar, ...conf], ...(venc.length ? { vencidas: venc } : {}), pagadas: T.filter(f => f.estado_pago === 'pagada'), anuladas: T.filter(f => f.estado_pago === 'anulada') };
  const nombres = { todas: 'Todas', aprobar: 'Por aprobar', pagar: 'Por pagar', vencidas: 'Vencidas', pagadas: 'Pagadas', anuladas: 'Anuladas' };
  const sel = S.facF in filtros ? S.facF : 'todas'; const lista = filtros[sel];
  return head('Compras', 'Facturas', '') + `
  <div class="kpis">
   <div class="kpi"><span class="muted">Crédito por pagar</span><b class="num">${tot(porPagar)}</b><span class="muted">${porPagar.length} ${porPagar.length === 1 ? 'factura' : 'facturas'}</span></div>
   <div class="kpi ${venc.length ? 'bad' : ''}"><span class="muted">Crédito vencido</span><b class="num">${tot(venc)}</b><span class="muted">${venc.length ? venc.length + ' vencida(s)' : 'nada vencido'}</span></div>
   <div class="kpi"><span class="muted">Pagado en efectivo · este mes</span><b class="num">${tot(mes.filter(f => f.pagada_con === 'efectivo'))}</b></div>
   <div class="kpi"><span class="muted">Pagado por transferencia · este mes</span><b class="num">${tot(mes.filter(f => f.pagada_con === 'transferencia'))}</b></div>
   <div class="kpi ${conf.length ? 'warn' : ''}"><span class="muted">Transferencias por confirmar</span><b class="num">${tot(conf)}</b><span class="muted">${conf.length} ${conf.length === 1 ? 'factura' : 'facturas'}</span></div>
   <div class="kpi ${aprob.length ? 'warn' : ''}"><span class="muted">Por aprobar</span><b class="num">${aprob.length}</b><span class="muted">${aprob.filter(f => (f.diferencias || []).length).length} con diferencias</span></div>
  </div>
  <section class="panel stack">
   <div class="chips">${Object.keys(filtros).map(k => `<button class="chip" data-act="facF" data-v="${k}" aria-pressed="${sel === k}">${nombres[k]} · ${filtros[k].length}</button>`).join('')}</div>
   <div class="tbl-wrap"><table><thead><tr><th>Fecha</th><th>Proveedor</th><th>N°</th><th class="r">Total</th><th>Pago</th><th>Vence</th><th>Revisión</th><th></th></tr></thead><tbody>
   ${lista.map(f => `<tr><td>${fFecha(f.fecha_factura || f.creada_en.slice(0, 10))}</td><td>${h(f.proveedores?.nombre)}</td><td>${h(f.numero || '—')}</td><td class="r num">${money(+f.total)}</td>
     <td>${FORMA[f.forma_pago]} · ${PAGO_PILL[facEstado(f)]}</td><td>${f.vence && !['pagada', 'anulada'].includes(f.estado_pago) ? fFecha(f.vence) : '<span class="muted">—</span>'}</td>
     <td>${VALID_PILL[f.validacion]}${(f.diferencias || []).length ? ` <span class="neg small">${f.diferencias.length} dif.</span>` : ''}</td>
     <td class="r"><button class="btn" data-act="facVer" data-v="${f.id}">Ver</button></td></tr>`).join('') || '<tr><td colspan="8" class="muted">No hay facturas.</td></tr>'}
   </tbody></table></div>
  </section>`;
}
async function facAbrir(id) {
  const f = S.facturas.find(x => x.id === id); if (!f) return;
  S.modal = { tipo: 'factura', f, accion: null, con: '', ref: '', motivo: '', err: '', busy: false, urls: null, ing: null, quitar: false }; renderModal();
  sb.from('ingreso_items').select('producto_id, unidades').eq('ingreso_id', f.ingreso_id).then(r => { if (S.modal?.f?.id === id && !r.error) { S.modal.ing = r.data || []; renderModal(); } });
  const urls = await Promise.all((f.fotos || []).map(p => sb.storage.from('facturas').createSignedUrl(p, 600).then(r => r.data?.signedUrl).catch(() => null)));
  if (S.modal?.f?.id === id) { S.modal.urls = urls; renderModal(); }
}
function htmlFactura(m) {
  const f = m.f, est = facEstado(f), own = isOwner(), L = f.lectura;
  const dif = (f.diferencias || []).map(d => d.tipo === 'cantidad' ? `${h(d.producto)}: factura ${d.factura}, contado ${d.recibido}` : d.tipo === 'sin_identificar' ? `Sin identificar: ${h(d.texto)}${d.factura != null ? ' (' + d.factura + ')' : ''}` : h(d.texto));
  const puedePagar = ['por_pagar', 'por_confirmar'].includes(f.estado_pago) && f.validacion !== 'rechazada';
  const ingTxt = m.ing?.length ? `${m.ing.length} ${m.ing.length === 1 ? 'producto' : 'productos'} · ${sum(m.ing.map(i => i.unidades))} u` : '';
  const form = m.accion === 'pagar' ? `<div class="stack" style="gap:10px">
      ${f.forma_pago === 'credito' ? `<div class="field"><label>¿Cómo se pagó?</label><div class="chips">${['efectivo', 'transferencia'].map(k => `<button class="chip" data-act="facCon" data-v="${k}" aria-pressed="${m.con === k}">${FORMA[k]}</button>`).join('')}</div></div>` : ''}
      ${m.con === 'transferencia' ? `<div class="field" style="max-width:280px"><label for="facref">Referencia de la transferencia</label><input id="facref" value="${h(m.ref || f.referencia || '')}" autocomplete="off"></div>` : ''}
      <div><button class="btn primary" data-act="facOk" ${m.busy ? 'disabled' : ''}>Confirmar pago de ${money(+f.total)}</button></div></div>`
    : m.accion === 'rechazar' || m.accion === 'anular' ? `<div class="stack" style="gap:10px"><div class="field"><label for="facmotivo">Motivo</label><input id="facmotivo" value="${h(m.motivo)}" autocomplete="off"></div>${m.accion === 'anular' && ingTxt ? `<label class="row" style="gap:8px;align-items:center"><input type="checkbox" id="facquitar" ${m.quitar ? 'checked' : ''}> Quitar también de bodega lo que entró (${ingTxt})</label>` : ''}
      <div><button class="btn ${m.accion === 'anular' ? 'danger' : 'primary'}" data-act="facOk" ${m.busy ? 'disabled' : ''}>${m.accion === 'anular' ? 'Anular factura' : 'Rechazar factura'}</button></div></div>` : '';
  return `<div class="overlay" data-act="mCancelBg"><div class="modal wide" role="dialog" aria-modal="true" aria-label="Factura"><div class="row" style="justify-content:space-between"><h2>Factura ${h(f.numero || 'sin número')}</h2><button class="btn" data-act="mCancel">Cerrar</button></div>
   <p class="muted" style="margin:0">${h(f.proveedores?.nombre)} · ${f.fecha_factura ? fFecha(f.fecha_factura) : 'sin fecha'} · subió ${h(f.creada_por)} el ${fCuando(f.creada_en)}</p>
   <div class="row" style="gap:18px;align-items:center"><b style="font-size:28px" class="num">${money(+f.total)}</b><span>${FORMA[f.forma_pago]} · ${PAGO_PILL[est]}</span>${VALID_PILL[f.validacion]}</div>
   <div class="small stack" style="gap:4px">
    ${f.vence && !['pagada', 'anulada'].includes(f.estado_pago) ? `<span>Vence: <b>${fFecha(f.vence)}</b>${facVencida(f) ? ` <span class="neg">(hace ${diasDesde(f.vence)} días)</span>` : ''}</span>` : ''}
    ${f.estado_pago === 'pagada' ? `<span>Pagada${f.pagada_con ? ' en ' + FORMA[f.pagada_con].toLowerCase() : ''}${f.referencia ? ' · ref. ' + h(f.referencia) : ''} · ${h(f.pagada_por || '')} ${f.pagada_en ? fCuando(f.pagada_en) : ''}</span>` : f.referencia ? `<span>Referencia: ${h(f.referencia)}</span>` : ''}
    ${f.validada_por ? `<span>${f.validacion === 'aprobada' ? 'Aprobó' : 'Rechazó'} ${h(f.validada_por)} · ${fCuando(f.validada_en)}${f.motivo_rechazo ? ' · ' + h(f.motivo_rechazo) : ''}</span>` : ''}
    ${f.estado_pago === 'anulada' ? `<span class="neg">Anuló ${h(f.anulada_por)} · ${fCuando(f.anulada_en)} · ${h(f.motivo_anulacion)}</span>` : ''}
    ${f.estado_pago === 'anulada' && ingTxt ? `<span class="row" style="gap:10px;align-items:center">Lo que entró sigue en bodega (${ingTxt}) <button class="btn danger" data-act="facQuitar" ${m.busy ? 'disabled' : ''}>Quitar de bodega</button></span>` : ''}
   </div>
   ${dif.length ? `<div class="flash warn small"><b>No cuadra con lo contado:</b><br>${dif.join('<br>')}</div>` : L ? '<div class="flash ok small">La factura cuadra con lo contado.</div>' : ''}
   ${L?.items?.length ? `<details><summary class="small">${L.items.length} líneas leídas de la factura</summary><table class="small"><tbody>${L.items.map(i => `<tr><td>${h(i.texto)}</td><td class="r">${i.cantidad ?? '?'}</td><td class="r">${i.monto != null ? money(+i.monto) : ''}</td></tr>`).join('')}</tbody></table>${L.observaciones ? `<p class="muted small">${notaCorta(L.observaciones)}</p>` : ''}</details>` : ''}
   <div class="thumbs big">${(f.fotos || []).map((p, i) => { const u = m.urls?.[i]; return /\.pdf$/i.test(p) ? (u ? `<a class="th" href="${u}" target="_blank" rel="noopener"><b>Abrir PDF</b></a>` : '<div class="th"><span class="muted small">PDF</span></div>')
     : u ? `<a class="th" href="${u}" target="_blank" rel="noopener"><img src="${u}" alt="Foto ${i + 1} de la factura"></a>` : `<div class="th"><span class="muted small">${m.urls ? 'No se pudo cargar' : 'Cargando foto…'}</span></div>`; }).join('')}</div>
   ${f.estado_pago !== 'anulada' ? `<div class="row">
     ${own && f.validacion !== 'aprobada' ? `<button class="btn primary" data-act="facAprobar" ${m.busy ? 'disabled' : ''}>Aprobar</button>` : ''}
     ${own && f.validacion !== 'rechazada' ? `<button class="btn" data-act="facAccion" data-v="rechazar" aria-pressed="${m.accion === 'rechazar'}">Rechazar</button>` : ''}
     ${puedePagar ? `<button class="btn" data-act="facAccion" data-v="pagar" aria-pressed="${m.accion === 'pagar'}">Marcar pagada</button>` : ''}
     <button class="btn" data-act="facEditar">Editar datos</button>
     ${m.ing ? `<button class="btn" data-act="eiAbrir">Editar productos</button>` : ''}
     <button class="btn" data-act="facAccion" data-v="anular" aria-pressed="${m.accion === 'anular'}">Anular</button></div>` : ''}
   ${form}
   ${own && f.lectura && preciosHTML(f.lectura, {}, 'x') ? `<div class="stack" style="gap:8px">${preciosHTML(f.lectura, m.precios ||= {}, 'fac')}<div class="row"><button class="btn" data-act="facPrecios" ${m.busy ? 'disabled' : ''}>Actualizar costos</button></div></div>` : ''}
   ${m.err ? `<div class="err">${h(m.err)}</div>` : ''}
  </div></div>`;
}
// Editar un registro ya guardado (factura, merma, gasto): ventana con sus campos (SQL 34)
function abrirEditar(titulo, campos, guardar, volver, atras) {
  S.modal = { tipo: 'editar', titulo, campos: campos.map(c => ({ ...c, orig: c.v ?? '', v: c.v ?? '' })), guardar, volver, atras, err: '', busy: false }; renderModal();
}
function htmlEditar(m) {
  const val = Object.fromEntries(m.campos.map(c => [c.k, c.v]));
  const campo = (c, i) => { if (c.si && !c.si(val)) return ''; const id = 'ed' + i;
    const inp = c.t === 'select' ? `<select id="${id}" data-ed="${i}">${c.op.map(([k, t]) => `<option value="${k}"${String(c.v) === String(k) ? ' selected' : ''}>${h(t)}</option>`).join('')}</select>`
      : c.t === 'prod' ? `<input id="${id}" data-ed="${i}" list="ed-prods" value="${h(c.v)}" autocomplete="off" placeholder="Buscar producto…">`
      : `<input id="${id}" data-ed="${i}" type="${c.t === 'date' ? 'date' : 'text'}"${c.t === 'num' ? ' inputmode="decimal"' : ''} value="${h(c.v)}" autocomplete="off">`;
    return `<div class="field"><label for="${id}">${h(c.l)}</label>${inp}</div>`; };
  const cambios = m.campos.filter(c => (!c.si || c.si(val)) && String(c.v).trim() !== String(c.orig)).length;
  return `<div class="overlay" data-act="mCancelBg"><div class="modal" role="dialog" aria-modal="true" aria-label="${h(m.titulo)}"><h2>${h(m.titulo)}</h2>
   <div class="stack">${m.campos.map(campo).join('')}</div>
   ${m.campos.some(c => c.t === 'prod') ? `<datalist id="ed-prods">${activos().map(p => `<option value="${h(p.nombre)}">`).join('')}</datalist>` : ''}
   ${m.err ? `<div class="err">${h(m.err)}</div>` : ''}
   <div class="row" style="justify-content:flex-end"><button class="btn" data-act="edVolver">${m.atras ? 'Volver' : 'Cancelar'}</button><button class="btn primary" data-act="edGuardar" ${cambios && !m.busy ? '' : 'disabled'}>${m.busy ? 'Guardando…' : cambios ? 'Guardar' : 'Sin cambios'}</button></div></div></div>`;
}
async function edGuardar() {
  const m = S.modal; if (m.busy) return;
  const val = Object.fromEntries(m.campos.map(c => [c.k, c.v])); const datos = {};
  for (const c of m.campos) { if (c.si && !c.si(val)) continue; let v = String(c.v).trim(); if (v === String(c.orig)) continue;
    if (c.t === 'num') v = v.replace(/[$,\s]/g, '');
    if (c.t === 'prod') { const p = activos().find(x => norm(x.nombre) === norm(v)); if (!p) { m.err = 'Elija el producto de la lista.'; renderModal(); return; } v = p.id; }
    datos[c.k] = v; }
  m.busy = true; m.err = ''; renderModal();
  try { await m.guardar(datos); toast('Guardado.'); if (m.volver) await m.volver(); else { S.modal = null; renderModal(); render(); } }
  catch (e) { m.busy = false; const t = errMsg(e); m.err = /editar_(factura|merma|gasto)|function|404/i.test(t) && !/permiso|anulada|registró|vence|Escriba|Elija|cantidad/i.test(t) ? 'Falta correr el SQL 34 en Supabase.' : t; if (S.modal === m) renderModal(); }
}
function facEditar() {
  const f = S.modal.f;
  abrirEditar('Editar factura ' + (f.numero || 'sin número'), [
    { k: 'numero', l: 'Número', v: f.numero || '' }, { k: 'fecha', l: 'Fecha de la factura', t: 'date', v: f.fecha_factura || '' },
    { k: 'total', l: 'Total ($)', t: 'num', v: String(+f.total) },
    { k: 'forma_pago', l: 'Forma de pago', t: 'select', v: f.forma_pago, op: Object.entries(FORMA) },
    { k: 'vence', l: 'Vence', t: 'date', v: f.vence || '', si: x => x.forma_pago === 'credito' },
    { k: 'referencia', l: 'Referencia', v: f.referencia || '', si: x => x.forma_pago === 'transferencia' }],
    d => rpc('editar_factura', { p_id: f.id, p_f: d }), async () => { await cargarOficina(); render(); await facAbrir(f.id); }, () => facAbrir(f.id));
}
function merEditar(id) {
  const m = [...(S.mer.hist || []), ...(S.mer.pend || [])].find(x => x.id === +id); if (!m) return;
  abrirEditar('Editar merma', [
    { k: 'producto_id', l: 'Producto', t: 'prod', v: S.P[m.producto_id]?.nombre || '' }, { k: 'cantidad', l: 'Cantidad', t: 'num', v: String(m.cantidad) },
    { k: 'motivo', l: 'Motivo', t: 'select', v: m.motivo, op: Object.entries(MOT_MERMA) }, { k: 'nota', l: 'Nota', v: m.nota || '' },
    { k: 'estado', l: 'Estado', t: 'select', v: m.estado, op: [['pendiente', 'Por revisar'], ['aprobada', 'Aprobada'], ['rechazada', 'Rechazada']] }],
    d => rpc('editar_merma', { p_id: m.id, p_m: d }), async () => { S.modal = null; renderModal(); await cargarMermas(); });
}
function gasEditar() {
  const g = S.modal.g;
  abrirEditar('Editar gasto', [
    { k: 'monto', l: 'Monto ($)', t: 'num', v: String(+g.monto) }, { k: 'concepto', l: 'Concepto', v: g.concepto || '' }, { k: 'fecha', l: 'Fecha', t: 'date', v: g.fecha || '' },
    { k: 'estado', l: 'Estado', t: 'select', v: g.estado, op: [['pendiente', 'Por revisar'], ['aprobado', 'Aprobado'], ['rechazado', 'Rechazado']] }],
    d => rpc('editar_gasto', { p_id: g.id, p_g: d }), async () => { S.gastos = await q(sb.from('gastos_sucursal').select('*').order('id', { ascending: false }).limit(300)); S.modal = null; renderModal(); render(); });
}
// Editar el ingreso de una factura: agregar lo que faltó, corregir o quitar (SQL 33)
function eiAbrir() {
  const f = S.modal.f; const orig = Object.fromEntries((S.modal.ing || []).map(i => [i.producto_id, i.unidades]));
  const fac = {}; (f.lectura?.items || []).forEach(i => { if (i.producto_id != null && i.cantidad != null) fac[i.producto_id] = (fac[i.producto_id] || 0) + +i.cantidad; });
  S.modal = { tipo: 'edIng', f, orig, q: { ...orig }, fac, nuevos: [], buscar: '', busy: false, err: '' }; renderModal();
}
function htmlEdIng(m) {
  const pids = [...new Set([...Object.keys(m.orig), ...Object.keys(m.fac), ...m.nuevos.map(String)])].map(Number)
    .sort((a, b) => (S.P[a]?.nombre || '').localeCompare(S.P[b]?.nombre || ''));
  const cambios = pids.filter(p => (+m.q[p] || 0) !== (m.orig[p] || 0)).length;
  const faltan = pids.some(p => m.fac[p] != null && (+m.q[p] || 0) !== m.fac[p]);
  const bq = norm(m.buscar); const res = bq ? activos().filter(p => norm(p.nombre).includes(bq) && !pids.includes(p.id)).slice(0, 8) : [];
  return `<div class="overlay" data-act="mCancelBg"><div class="modal wide" role="dialog" aria-modal="true" aria-label="Editar productos del ingreso"><h2>Editar productos · Factura ${h(m.f.numero || 'sin número')}</h2>
   ${faltan ? '<div class="row"><button class="btn" data-act="eiFactura">Poner lo que dice la factura</button></div>' : ''}
   <div class="ee-lista">${pids.map(p => { const v = +m.q[p] || 0; const dif = v !== (m.orig[p] || 0);
     return `<div class="ee-fila${dif ? ' dif' : ''}"><span>${h(S.P[p]?.nombre || 'Producto ' + p)}${m.fac[p] != null ? ` <small class="muted">factura ${m.fac[p]}</small>` : ''}${dif ? ` <small class="muted">antes ${m.orig[p] || 0}</small>` : ''}</span>
       <div class="paso-n${v ? ' con' : ''}"><button data-act="eiMenos" data-v="${p}" aria-label="Uno menos">−</button><input data-ei="${p}" inputmode="numeric" value="${v}" aria-label="Cantidad de ${h(S.P[p]?.nombre || '')}"><button data-act="eiMas" data-v="${p}" aria-label="Uno más">+</button></div></div>`; }).join('')}</div>
   <div class="ee-add"><input id="eibus" data-eibus="1" value="${h(m.buscar)}" placeholder="+ Agregar producto…" autocomplete="off" aria-label="Buscar producto para agregar">
    ${bq ? `<div class="ee-res">${res.length ? res.map(p => `<button class="ee-op" data-act="eiAdd" data-v="${p.id}">${h(p.nombre)}</button>`).join('') : '<span class="muted small">No hay productos con ese nombre.</span>'}</div>` : ''}</div>
   ${m.err ? `<div class="err">${h(m.err)}</div>` : ''}
   <div class="row" style="justify-content:flex-end"><button class="btn" data-act="eiVolver">Volver</button><button class="btn primary" data-act="eiGuardar" ${cambios && !m.busy ? '' : 'disabled'}>${m.busy ? 'Guardando…' : cambios ? `Guardar ${cambios} cambio${cambios === 1 ? '' : 's'}` : 'Sin cambios'}</button></div></div></div>`;
}
async function eiGuardar() {
  const m = S.modal; if (m.busy) return;
  const items = Object.keys({ ...m.orig, ...m.q }).map(p => ({ producto_id: +p, cantidad: +m.q[p] || 0 })).filter(i => i.cantidad !== (m.orig[i.producto_id] || 0));
  m.busy = true; m.err = ''; renderModal();
  try { const r = await rpc('editar_ingreso', { p_ingreso: m.f.ingreso_id, p_items: items }); toast('Ingreso corregido.' + (/negativo/.test(r || '') ? ' Quedó en negativo en bodega: ' + r.split('en negativo: ')[1] : ''));
    await cargarOficina(); render(); await facAbrir(m.f.id); }
  catch (e) { m.busy = false; m.err = /editar_ingreso|function|404/i.test(errMsg(e)) && !/anulada/.test(errMsg(e)) ? 'Falta correr el SQL 33 en Supabase.' : errMsg(e); if (S.modal === m) renderModal(); }
}
async function facEjecutar(fn, ok) {
  const m = S.modal; m.busy = true; m.err = ''; renderModal();
  try { await fn(); S.modal = null; renderModal(); toast(typeof ok === 'function' ? ok() : ok); await cargarOficina(); render(); }
  catch (e) { m.busy = false; m.err = errMsg(e); renderModal(); }
}
async function facConfirmar() {
  const m = S.modal, id = m.f.id;
  if (m.accion === 'pagar') {
    if (!m.con) { m.err = 'Elija cómo se pagó.'; renderModal(); return; }
    return facEjecutar(() => rpc('pagar_factura', { p_id: id, p_con: m.con, p_referencia: m.con === 'transferencia' ? (m.ref || m.f.referencia || '').trim() || null : null }), 'Factura pagada');
  }
  if (m.accion === 'rechazar') return facEjecutar(() => rpc('validar_factura', { p_id: id, p_aprobar: false, p_motivo: m.motivo }), 'Factura rechazada');
  if (m.accion === 'anular') return facEjecutar(async () => { await rpc('anular_factura', { p_id: id, p_motivo: m.motivo }); if (m.quitar && m.ing?.length) m.neg = await facQuitarRpc(id); }, () => m.quitar && m.ing?.length ? 'Factura anulada y quitada de bodega.' + (m.neg || '') : 'Factura anulada');
}
async function facQuitarRpc(id) {
  try { const r = await rpc('quitar_ingreso_factura', { p_id: id }); return /negativo/.test(r || '') ? ' Quedó en negativo en bodega: ' + r.split('en negativo: ')[1] : ''; }
  catch (e) { throw /quitar_ingreso_factura|function|404/i.test(errMsg(e)) && !/anule|quitó/.test(errMsg(e)) ? new Error('Falta correr el SQL 32 en Supabase.') : e; }
}

/* ---------- pagos: cierre de sucursal, cuentas por cobrar y resumen ---------- */
const pNum = v => numFac(v) || 0;
// Por cobrar es un solo monto, como efectivo y tarjeta. Los cierres guardados antes en la tablet lo traían en lista (pcob).
const cobCd = cd => cd.pco ?? ((cd.pcob || []).length ? String(sum(cd.pcob.map(x => pNum(x.monto)))) : '');
function pagosCd(cd) {
  const c = pNum(cobCd(cd));
  return { efectivo: pNum(cd.pef), tarjeta: pNum(cd.pta), por_cobrar: c ? [{ cliente: 'Por cobrar', monto: c }] : [] };
}
const sumaPagos = cd => { const p = pagosCd(cd); return p.efectivo + p.tarjeta + sum(p.por_cobrar.map(x => x.monto)); };
function pagosFalta(cd) {
  const cinta = pNum(cd.cinta), p = pagosCd(cd);
  if (p.por_cobrar.some(x => !(x.monto > 0))) return 'Revise el monto por cobrar';
  if (cinta > 0 && Math.abs(sumaPagos(cd) - cinta) > 0.009) return `Los pagos suman ${money(sumaPagos(cd))} y la cinta dice ${money(cinta)}`;
  return '';
}
function pagosEstado(cd) {
  const gl = S.mode === 'tablet' ? gastoLinea(pNum(cd.pef), gastosHoyTablet()) : '';
  const f = pagosFalta(cd); if (f) return `<div class="flash warn">${h(f)}</div>` + gl;
  return (pNum(cd.cinta) > 0 ? '<div class="flash ok">Cuadra con el total de la cinta.</div>' : '') + gl;
}
function pagosBox(cd) {
  return `<div class="panel stack pagos-box"><h3>Formas de pago</h3>
   <div class="row">
    <div class="field"><label for="cdpef">Efectivo ($)</label><input id="cdpef" data-key="t.cd.pef" inputmode="decimal" value="${h(cd.pef || '')}" placeholder="0.00"></div>
    <div class="field"><label for="cdpta">Tarjeta ($)</label><input id="cdpta" data-key="t.cd.pta" inputmode="decimal" value="${h(cd.pta || '')}" placeholder="0.00"></div>
    <div class="field"><label for="cdpco">Por cobrar ($)</label><input id="cdpco" data-key="t.cd.pco" inputmode="decimal" value="${h(cobCd(cd))}" placeholder="0.00"></div>
   </div>
   <div id="cdpsum">${pagosEstado(cd)}</div>
  </div>`;
}
// "Pago ID" en la cinta es una cuenta por cobrar
function formaPago(t) {
  const f = norm(t);
  if (/efect|cash|contado/.test(f)) return 'ef';
  if (/cobrar|cuenta|cxc|vale|credito cliente/.test(f)) return 'cob';
  if (!/tarj|card|visa|master/.test(f) && /\bi\W?d\b|pagoid/.test(f)) return 'cob';
  return 'ta';
}
function pagosDeLectura(cd, L) {
  let ef = 0, ta = 0, cob = 0, hay = false;
  for (const p of L.pagos || []) {
    if (p.monto == null) continue; const f = formaPago(p.forma); hay = true;
    if (f === 'ef') ef += +p.monto; else if (f === 'cob') cob += +p.monto; else ta += +p.monto;
  }
  if (!hay) return;
  cd.pef = ef ? ef.toFixed(2) : ''; cd.pta = ta ? ta.toFixed(2) : '';
  cd.pco = cob ? cob.toFixed(2) : '';
}
async function rpcConPagos(nombre, args) {
  try { return await q(sb.rpc(nombre, args)); }
  catch (e) { // servidor sin el SQL 24: se manda sin los pagos
    if (args.p_pagos && !esRed(e) && /p_pagos|schema cache|could not find the function/i.test(errMsg(e))) { const { p_pagos, ...resto } = args; return q(sb.rpc(nombre, resto)); }
    throw e;
  }
}
function pagosCierreHTML(c) {
  if (c.pago_efectivo == null && c.pago_tarjeta == null) return '';
  return pagosCierreBase(c) + gastoLinea(+c.pago_efectivo || 0, gastoDe(c.sucursal_id, c.fecha));
}
function pagosCierreBase(c) {
  const suma = (+c.pago_efectivo || 0) + (+c.pago_tarjeta || 0) + (+c.pago_por_cobrar || 0);
  return `<div class="row small" style="gap:18px"><span>Efectivo <b>${money(+c.pago_efectivo || 0)}</b></span><span>Tarjeta <b>${money(+c.pago_tarjeta || 0)}</b></span><span>Por cobrar <b>${money(+c.pago_por_cobrar || 0)}</b></span>${c.cinta_total != null && Math.abs(suma - +c.cinta_total) > 0.009 ? `<span class="neg">No cuadra con la cinta (${money(suma)})</span>` : ''}</div>`;
}
async function abrirPagosCorr(id) {
  let c, ctas = [];
  try { c = await q(sb.from('cierres').select('*').eq('id', +id).single()); ctas = await q(sb.from('cuentas_cobrar').select('*').eq('cierre_id', +id).order('id')); }
  catch (e) { toast('No se pudo abrir: ' + h(errMsg(e))); return; }
  S.modal = { tipo: 'pagosCorr', c, pef: c.pago_efectivo == null ? '' : String(c.pago_efectivo), pta: c.pago_tarjeta == null ? '' : String(c.pago_tarjeta),
    pcob: ctas.filter(x => x.estado === 'pendiente').map(x => ({ cliente: x.cliente, monto: String(x.monto) })), fijas: ctas.filter(x => x.estado === 'cobrada'), motivo: '', err: '', busy: false };
  renderModal();
}
function htmlPagosCorr(m) {
  return `<div class="overlay" data-act="mCancelBg"><div class="modal" role="dialog" aria-modal="true" aria-label="Corregir pagos"><h2>Corregir pagos</h2>
   <p class="muted" style="margin:0">${h(sucNombre(m.c.sucursal_id))} · ${fFecha(m.c.fecha)} · cinta ${money(+m.c.cinta_total || 0)}</p>
   <div class="row"><div class="field"><label for="pcmef">Efectivo ($)</label><input id="pcmef" data-pcm="pef" inputmode="decimal" value="${h(m.pef)}"></div>
    <div class="field"><label for="pcmta">Tarjeta ($)</label><input id="pcmta" data-pcm="pta" inputmode="decimal" value="${h(m.pta)}"></div></div>
   <div class="field"><label>Por cobrar</label>
    ${m.fijas.map(x => `<div class="small muted">${h(x.cliente)} · ${money(+x.monto)} · ya cobrada</div>`).join('')}
    ${m.pcob.map((x, i) => `<div class="row pcob-row"><input data-pcmc="${i}|cliente" value="${h(x.cliente)}" placeholder="¿A quién?"><input data-pcmc="${i}|monto" inputmode="decimal" value="${h(x.monto)}" placeholder="0.00"><button class="btn" data-act="pcmDel" data-v="${i}" aria-label="Quitar">×</button></div>`).join('')}
    <div><button class="btn" data-act="pcmAdd">+ Agregar por cobrar</button></div></div>
   <div class="field"><label for="pcmmot">Motivo</label><input id="pcmmot" data-pcm="motivo" value="${h(m.motivo)}"></div>
   ${m.err ? `<div class="err">${h(m.err)}</div>` : ''}
   <div class="row" style="justify-content:flex-end"><button class="btn" data-act="mCancel">Cancelar</button><button class="btn primary" data-act="pcmOk" ${m.busy ? 'disabled' : ''}>Guardar</button></div>
  </div></div>`;
}
async function guardarPagosCorr() {
  const m = S.modal; m.busy = true; m.err = ''; renderModal();
  try {
    await rpc('corregir_pagos_cierre', { p_cierre: m.c.id, p_motivo: m.motivo, p_pagos: { efectivo: pNum(m.pef), tarjeta: pNum(m.pta),
      por_cobrar: m.pcob.filter(x => x.cliente.trim() || pNum(x.monto)).map(x => ({ cliente: x.cliente.trim(), monto: pNum(x.monto) })) } });
    S.modal = null; renderModal(); toast('Pagos corregidos'); S.pag.datos = null; await cargarOficina(); render();
  } catch (e) { m.busy = false; m.err = errMsg(e); renderModal(); }
}
function rangoPagos() {
  const p = S.pag.per;
  if (p === 'hoy') return [hoy(), hoy()]; if (p === 'ayer') return [addDays(hoy(), -1), addDays(hoy(), -1)];
  if (p === 'mes') return [hoy().slice(0, 8) + '01', hoy()]; return [addDays(hoy(), -6), hoy()];
}
async function cargarPagos() {
  const P = S.pag; P.cargando = true; P.err = ''; const [d, a] = rangoPagos();
  try {
    const [cierres, pend, rango] = await Promise.all([
      q(sb.from('cierres').select('id,sucursal_id,fecha,cinta_total,pago_efectivo,pago_tarjeta,pago_por_cobrar').gte('fecha', d).lte('fecha', a)),
      sb.from('cuentas_cobrar').select('*').eq('estado', 'pendiente').order('fecha').then(r => r.error ? null : r.data),
      sb.from('cuentas_cobrar').select('*').gte('fecha', d).lte('fecha', a).order('fecha').then(r => r.error ? null : r.data),
    ]);
    const ctas = {}; [...(pend || []), ...(rango || [])].forEach(x => { ctas[x.id] = x; });
    P.datos = { cierres, cuentas: Object.values(ctas), ok: !!pend, d, a };
  } catch (e) { P.err = errMsg(e); P.datos = null; }
  P.cargando = false; render();
}
function vPagos() {
  const P = S.pag;
  const chips = `<div class="chips">${[['hoy', 'Hoy'], ['ayer', 'Ayer'], ['7', 'Últimos 7 días'], ['mes', 'Este mes']].map(([k, t]) => `<button class="chip" data-act="pagPer" data-v="${k}" aria-pressed="${P.per === k}">${t}</button>`).join('')}</div>`;
  if (!P.datos) { if (!P.cargando && !P.err) setTimeout(cargarPagos); return head('General', 'Pagos', '') + chips + (P.err ? `<div class="err">${h(P.err)}</div>` : '<div class="note">Cargando…</div>'); }
  const D = P.datos; if (!D.ok) return head('General', 'Pagos', '') + '<div class="note">Corra el SQL 24 en Supabase.</div>';
  const C = D.cierres, con = C.filter(c => c.pago_efectivo != null || c.pago_tarjeta != null);
  const tot = k => sum(con.map(c => +c[k] || 0));
  const filas = S.suc.map(s => { const cs = C.filter(c => c.sucursal_id === s.id), cc = cs.filter(c => c.pago_efectivo != null || c.pago_tarjeta != null);
    const ef = sum(cc.map(c => +c.pago_efectivo || 0)), ta = sum(cc.map(c => +c.pago_tarjeta || 0)), co = sum(cc.map(c => +c.pago_por_cobrar || 0)), ci = sum(cs.map(c => +c.cinta_total || 0));
    const dif = cc.length ? sum(cc.map(c => +c.cinta_total || 0)) - ef - ta - co : 0; const sin = cs.length - cc.length;
    const ga = sum(gastosEn(D.d, D.a).filter(g => g.sucursal_id === s.id).map(g => +g.monto));
    return `<tr><td>${h(s.nombre)}</td><td class="r num">${money(ef)}${ga ? `<br><span class="muted small">− gastos ${money(ga)}</span>` : ''}</td><td class="r num">${money(ta)}</td><td class="r num">${money(co)}</td><td class="r num">${money(ci)}</td>
      <td>${Math.abs(dif) > 0.009 ? `<span class="neg small">No cuadra ${money(dif)}</span> ` : ''}${sin ? `<span class="muted small">${sin} cierre(s) sin desglose</span>` : ''}${!cs.length ? '<span class="muted small">Sin cierres</span>' : ''}</td></tr>`; }).join('');
  const pend = D.cuentas.filter(x => x.estado === 'pendiente'), cobr = D.cuentas.filter(x => x.estado === 'cobrada' && x.cobrada_en && isoLocal(new Date(x.cobrada_en)) >= D.d);
  const lista = P.ver === 'cobradas' ? cobr : P.ver === 'todas' ? D.cuentas.filter(x => x.fecha >= D.d) : pend;
  const enRango = f => f.pagada_en && isoLocal(new Date(f.pagada_en)) >= D.d && isoLocal(new Date(f.pagada_en)) <= D.a;
  const pag = (S.facturas || []).filter(f => f.estado_pago === 'pagada' && enRango(f));
  const provEf = sum(pag.filter(f => f.pagada_con === 'efectivo').map(f => +f.total)), provTr = sum(pag.filter(f => f.pagada_con === 'transferencia').map(f => +f.total));
  const porConf = (S.facturas || []).filter(f => f.estado_pago === 'por_confirmar');
  const credPend = (S.facturas || []).filter(f => f.estado_pago === 'por_pagar' && f.validacion !== 'rechazada'), credVenc = credPend.filter(facVencida);
  const EST = { pendiente: '<span class="pill warn">Pendiente</span>', cobrada: '<span class="pill ok">Cobrada</span>', anulada: '<span class="pill neutral">Anulada</span>' };
  return head('General', 'Pagos', '') + chips + `
  <section class="panel stack"><div class="panel-h"><h2>Ventas de las sucursales</h2></div>
   <div class="kpis">
    <div class="kpi"><span class="muted">Efectivo</span><b class="num">${money(tot('pago_efectivo'))}</b></div>
    <div class="kpi"><span class="muted">Tarjeta</span><b class="num">${money(tot('pago_tarjeta'))}</b></div>
    <div class="kpi"><span class="muted">Por cobrar</span><b class="num">${money(tot('pago_por_cobrar'))}</b></div>
    <div class="kpi"><span class="muted">Total de cintas</span><b class="num">${money(sum(C.map(c => +c.cinta_total || 0)))}</b><span class="muted">${C.length} cierres</span></div>
   </div>
   <div class="tbl-wrap"><table><thead><tr><th>Sucursal</th><th class="r">Efectivo</th><th class="r">Tarjeta</th><th class="r">Por cobrar</th><th class="r">Cinta</th><th></th></tr></thead><tbody>${filas}</tbody></table></div>
  </section>
  ${gastosSeccion(D)}
  <section class="panel stack"><div class="panel-h"><h2>Cuentas por cobrar</h2><span class="num"><b>${money(sum(pend.map(x => +x.monto)))}</b> pendiente</span></div>
   <div class="chips">${[['pend', 'Pendientes · ' + pend.length], ['cobradas', 'Cobradas en el período · ' + cobr.length], ['todas', 'Todas del período']].map(([k, t]) => `<button class="chip" data-act="pagVer" data-v="${k}" aria-pressed="${(P.ver || 'pend') === k}">${t}</button>`).join('')}</div>
   <div class="tbl-wrap"><table><thead><tr><th>Fecha</th><th>Sucursal</th><th>Cliente</th><th class="r">Monto</th><th>Estado</th><th></th></tr></thead><tbody>
   ${lista.map(x => `<tr><td>${fFecha(x.fecha)}</td><td>${h(sucNombre(x.sucursal_id))}</td><td>${h(x.cliente)}</td><td class="r num">${money(+x.monto)}</td>
     <td>${EST[x.estado]}${x.estado === 'cobrada' ? `<br><span class="muted small">${FORMA[x.cobrada_con] || ''}${x.referencia ? ' · ref. ' + h(x.referencia) : ''} · ${h(x.cobrada_por)}</span>` : x.estado === 'anulada' ? `<br><span class="muted small">${h(x.motivo || '')}</span>` : ''}</td>
     <td class="r" style="white-space:nowrap">${x.estado === 'pendiente' ? `<button class="btn" data-act="ctaAbrir" data-v="${x.id}|cobrar">Cobrada</button> <button class="btn" data-act="ctaAbrir" data-v="${x.id}|anular">Anular</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="6" class="muted">No hay cuentas.</td></tr>'}
   </tbody></table></div>
  </section>
  <section class="panel stack"><div class="panel-h"><h2>Pagos a proveedores</h2></div>
   <div class="kpis">
    <div class="kpi"><span class="muted">Efectivo</span><b class="num">${money(provEf)}</b></div>
    <div class="kpi"><span class="muted">Transferencia</span><b class="num">${money(provTr)}</b></div>
    <div class="kpi ${porConf.length ? 'warn' : ''}"><span class="muted">Transferencias por confirmar</span><b class="num">${money(sum(porConf.map(f => +f.total)))}</b><span class="muted">${porConf.length} ${porConf.length === 1 ? 'factura' : 'facturas'}</span></div>
    <div class="kpi ${credVenc.length ? 'bad' : ''}"><span class="muted">Crédito por pagar</span><b class="num">${money(sum(credPend.map(f => +f.total)))}</b><span class="muted">${credVenc.length ? credVenc.length + ' vencida(s) · ' + money(sum(credVenc.map(f => +f.total))) : credPend.length + ' ' + (credPend.length === 1 ? 'factura' : 'facturas')}</span></div>
    <div class="kpi"><span class="muted">Total pagado</span><b class="num">${money(provEf + provTr)}</b><span class="muted"><button class="linkbtn" data-act="view" data-v="facturas">Ver facturas</button></span></div>
   </div>
  </section>`;
}
function htmlCobro(m) {
  const x = m.cta;
  return `<div class="overlay" data-act="mCancelBg"><div class="modal" role="dialog" aria-modal="true" aria-label="Cuenta por cobrar"><h2>${m.accion === 'cobrar' ? 'Marcar cobrada' : 'Anular cuenta'}</h2>
   <p class="muted" style="margin:0">${h(x.cliente)} · <b>${money(+x.monto)}</b> · ${h(sucNombre(x.sucursal_id))} · ${fFecha(x.fecha)}</p>
   ${m.accion === 'cobrar' ? `<div class="field"><label>¿Cómo pagaron?</label><div class="chips">${['efectivo', 'transferencia'].map(k => `<button class="chip" data-act="ctaCon" data-v="${k}" aria-pressed="${m.con === k}">${FORMA[k]}</button>`).join('')}</div></div>
     ${m.con === 'transferencia' ? `<div class="field"><label for="ctaref">Referencia</label><input id="ctaref" data-cta="ref" value="${h(m.ref)}" autocomplete="off"></div>` : ''}`
    : `<div class="field"><label for="ctamot">Motivo</label><input id="ctamot" data-cta="motivo" value="${h(m.motivo)}" autocomplete="off"></div>`}
   ${m.err ? `<div class="err">${h(m.err)}</div>` : ''}
   <div class="row" style="justify-content:flex-end"><button class="btn" data-act="mCancel">Cancelar</button><button class="btn ${m.accion === 'anular' ? 'danger' : 'primary'}" data-act="ctaOk" ${m.busy ? 'disabled' : ''}>${m.accion === 'cobrar' ? 'Marcar cobrada' : 'Anular'}</button></div>
  </div></div>`;
}
async function guardarCobro() {
  const m = S.modal;
  if (m.accion === 'cobrar' && !m.con) { m.err = 'Elija cómo pagaron.'; renderModal(); return; }
  m.busy = true; m.err = ''; renderModal();
  try {
    if (m.accion === 'cobrar') await rpc('cobrar_cuenta', { p_id: m.cta.id, p_con: m.con, p_referencia: m.con === 'transferencia' ? m.ref.trim() || null : null });
    else await rpc('anular_cuenta', { p_id: m.cta.id, p_motivo: m.motivo });
    S.modal = null; renderModal(); toast(m.accion === 'cobrar' ? 'Cuenta cobrada' : 'Cuenta anulada'); await cargarPagos();
  } catch (e) { m.busy = false; m.err = errMsg(e); renderModal(); }
}

/* ---------- gastos de emergencia de la sucursal ---------- */
const GAS_PILL = { pendiente: '<span class="pill warn">Por aprobar</span>', aprobado: '<span class="pill ok">Aprobado</span>', rechazado: '<span class="pill bad">Rechazado</span>', sin_enviar: '<span class="pill neutral">Sin enviar</span>' };
function nuevoGasto() { return { monto: '', concepto: '', foto: null, client: uuid(), err: '' }; }
const gastosTablet = () => [...S.t.queue.filter(x => x.tipo === 'gas').map(x => ({ ...x.local, estado: 'sin_enviar' })), ...(S.t.gastos || [])];
const gastosHoyTablet = () => sum(gastosTablet().filter(g => g.fecha === cdF(S.t.cd) && g.estado !== 'rechazado').map(g => +g.monto));
function gastoLinea(ef, g) {
  if (!(g > 0)) return '';
  return `<div class="row small" style="gap:18px"><span>Gastos de emergencia <b>${money(g)}</b></span><span>Efectivo a entregar <b class="${ef - g < 0 ? 'neg' : ''}">${money(ef - g)}</b></span></div>`;
}
async function subirFotoGasto(item) {
  if (item.args.p_foto || !item.foto64) return;
  const path = `${S.perfil.sucursal_id}/${item.local.fecha}/${item.args.p_client}.jpg`;
  const up = await sb.storage.from('gastos').upload(path, b64aBlob(item.foto64), { contentType: 'image/jpeg', upsert: false });
  if (up.error && !/exist|duplicate/i.test(up.error.message || '')) throw up.error;
  item.args.p_foto = path; delete item.foto64;
}
function tGasto() {
  const g = S.t.gas; const L = gastosTablet();
  const hist = L.length ? `<section class="mer-hist"><h3>Registrados estos días</h3>${L.map(r => `<div class="mer-li"><div><b>${money(+r.monto)} · ${h(r.concepto)}</b><span class="muted small">${h(r.reportado_por)} · ${fCuando(r.reportado_en)}${r.foto || r.conFoto ? '' : ' · sin ticket'}${r.nota_revision ? ' · ' + h(r.nota_revision) : ''}</span></div>${GAS_PILL[r.estado] || ''}</div>`).join('')}</section>` : '';
  return `<button class="back" data-act="tview" data-v="home">← Inicio</button><div><h1>Gasto de emergencia</h1></div>
   <div class="mer-paso"><span class="mer-num">1</span><b>¿Cuánto gastó?</b></div>
   <div class="money-big"><span>$</span><input id="gasmonto" inputmode="decimal" value="${h(g.monto)}" placeholder="0.00" aria-label="Monto"></div>
   <div class="mer-paso"><span class="mer-num">2</span><b>¿Qué compró?</b></div>
   <input id="gascon" class="vt-search" value="${h(g.concepto)}" placeholder="Ej. servilletas, hielo, vasos" autocomplete="off" aria-label="Qué compró">
   <div class="mer-paso"><span class="mer-num">3</span><b>Foto del ticket</b></div>
   ${g.foto ? `<div class="thumbs"><div class="th"><img src="${g.foto.url}" alt="Foto del ticket"><button data-act="gasFotoDel" aria-label="Quitar foto">×</button></div></div>`
     : `<div><label class="tbtn" for="gasfoto" style="display:inline-flex;align-items:center">Tomar foto</label></div>`}
   <input type="file" id="gasfoto" accept="image/*" capture="environment" hidden>
   ${g.err ? `<div class="err">${h(g.err)}</div>` : ''}
   <div class="sticky-foot"><button class="tbtn ghost" data-act="tview" data-v="home">Cancelar</button><button class="tbtn primary" data-act="gasEnviar" style="margin-left:auto">Enviar con mi PIN</button></div>${hist}`;
}
function gasEnviar() {
  const g = S.t.gas; g.monto = $('gasmonto')?.value ?? g.monto; g.concepto = $('gascon')?.value ?? g.concepto;
  const monto = numFac(g.monto);
  if (!(monto > 0)) { g.err = 'Escriba cuánto gastó.'; render(); return; }
  if (g.concepto.trim().length < 3) { g.err = 'Escriba qué compró.'; render(); return; }
  if (!g.foto && !g.sinFotoOk) { g.sinFotoOk = true; g.err = 'No tomó foto del ticket. Si no hay ticket, toque otra vez "Enviar con mi PIN".'; render(); return; }
  g.err = '';
  pedirFirma('Gasto de emergencia', async f => {
    const en = new Date().toISOString();
    const item = { tipo: 'gas', rpc: 'registrar_gasto', foto64: g.foto?.data || null,
      args: { p_client: g.client, p_monto: monto, p_concepto: g.concepto.trim(), p_firma: f.user, p_pin: f.pin, p_foto: null, p_en: en },
      local: { fecha: hoy(), monto, concepto: g.concepto.trim(), reportado_por: f.user, reportado_en: en, conFoto: !!g.foto } };
    try { await ejecutar(item); S.t.gastos = [{ ...item.local, foto: item.args.p_foto, estado: 'pendiente' }, ...(S.t.gastos || [])]; store.set('gastos', S.t.gastos); toast('Gasto enviado. Oficina lo revisará.'); }
    catch (err) { if (!esRed(err)) throw err; encolar(item); S.t.online = false; toast('Sin internet: el gasto quedó guardado y se enviará solo.'); }
    S.t.gas = nuevoGasto(); S.t.view = 'gasto';
  });
}
/* oficina */
const gastosEn = (d, a) => (S.gastos || []).filter(g => g.fecha >= d && g.fecha <= a && g.estado !== 'rechazado');
const gastoDe = (suc, fecha) => sum((S.gastos || []).filter(g => g.sucursal_id === suc && g.fecha === fecha && g.estado !== 'rechazado').map(g => +g.monto));
function gastosSeccion(D) {
  if (!S.gastosOk) return '';
  const pend = (S.gastos || []).filter(g => g.estado === 'pendiente');
  const lista = [...pend, ...(S.gastos || []).filter(g => g.estado !== 'pendiente' && g.fecha >= D.d && g.fecha <= D.a)];
  return `<section class="panel stack"><div class="panel-h"><h2>Gastos de emergencia</h2><span class="num"><b>${money(sum(gastosEn(D.d, D.a).map(g => +g.monto)))}</b> en el período${pend.length ? ` · <span class="neg">${pend.length} por aprobar</span>` : ''}</span></div>
   <div class="tbl-wrap"><table><thead><tr><th>Fecha</th><th>Sucursal</th><th>Qué compró</th><th class="r">Monto</th><th>Estado</th><th></th></tr></thead><tbody>
   ${lista.map(g => `<tr><td>${fFecha(g.fecha)}<br><span class="muted small">${h(g.reportado_por)}</span></td><td>${h(sucNombre(g.sucursal_id))}</td><td>${h(g.concepto)}${g.foto ? '' : ' <span class="muted small">· sin ticket</span>'}</td><td class="r num">${money(+g.monto)}</td>
     <td>${GAS_PILL[g.estado]}${g.estado !== 'pendiente' ? `<br><span class="muted small">${h(g.revisado_por || '')}${g.nota_revision ? ' · ' + h(g.nota_revision) : ''}</span>` : ''}</td>
     <td class="r"><button class="btn${g.estado === 'pendiente' ? ' primary' : ''}" data-act="gasVer" data-v="${g.id}">${g.estado === 'pendiente' ? 'Revisar' : 'Ver'}</button></td></tr>`).join('') || '<tr><td colspan="6" class="muted">No hay gastos.</td></tr>'}
   </tbody></table></div></section>`;
}
async function gasAbrir(id) {
  const g = (S.gastos || []).find(x => x.id === +id); if (!g) return;
  S.modal = { tipo: 'gasto', g, url: null, nota: '', err: '', busy: false }; renderModal();
  if (g.foto) { const r = await sb.storage.from('gastos').createSignedUrl(g.foto, 600).catch(() => null); if (S.modal?.g === g) { S.modal.url = r?.data?.signedUrl || ''; renderModal(); } }
}
function htmlGasto(m) {
  const g = m.g;
  return `<div class="overlay" data-act="mCancelBg"><div class="modal" role="dialog" aria-modal="true" aria-label="Gasto de emergencia"><h2>Gasto de emergencia</h2>
   <p style="margin:0"><b>${money(+g.monto)}</b> · ${h(g.concepto)}</p>
   <p class="muted" style="margin:0">${h(sucNombre(g.sucursal_id))} · ${fCuando(g.reportado_en)} · ${h(g.reportado_por)}</p>
   ${g.foto ? (m.url ? `<a href="${m.url}" target="_blank" rel="noopener"><img src="${m.url}" alt="Ticket" style="max-width:100%;max-height:50vh;border-radius:10px;border:1px solid var(--line)"></a>` : m.url === '' ? '<div class="muted">No se pudo cargar la foto.</div>' : '<div class="muted">Cargando foto…</div>') : '<div class="flash warn">Sin foto del ticket.</div>'}
   ${GAS_PILL[g.estado]}${g.nota_revision ? ` <span class="muted small">${h(g.nota_revision)}</span>` : ''}
   ${g.estado === 'pendiente' ? `<div class="field"><label for="gasnota">Motivo (si lo rechaza)</label><input id="gasnota" value="${h(m.nota)}" autocomplete="off"></div>` : ''}
   ${m.err ? `<div class="err">${h(m.err)}</div>` : ''}
   <div class="row" style="justify-content:flex-end"><button class="btn" data-act="mCancel">Cerrar</button><button class="btn" data-act="gasEditar">Editar</button>${g.estado === 'pendiente' ? `<button class="btn danger" data-act="gasRev" data-v="0" ${m.busy ? 'disabled' : ''}>Rechazar</button><button class="btn primary" data-act="gasRev" data-v="1" ${m.busy ? 'disabled' : ''}>Aprobar</button>` : ''}</div>
  </div></div>`;
}
async function gasRevisar(aprobar) {
  const m = S.modal; m.nota = $('gasnota')?.value ?? m.nota;
  if (!aprobar && m.nota.trim().length < 3) { m.err = 'Escriba por qué lo rechaza.'; renderModal(); return; }
  m.busy = true; m.err = ''; renderModal();
  try {
    await rpc('revisar_gasto', { p_id: m.g.id, p_aprobar: aprobar, p_nota: aprobar ? null : m.nota.trim() });
    S.gastos = await q(sb.from('gastos_sucursal').select('*').order('id', { ascending: false }).limit(300));
    S.modal = null; renderModal(); toast(aprobar ? 'Gasto aprobado' : 'Gasto rechazado'); render();
  } catch (e) { m.busy = false; m.err = errMsg(e); renderModal(); }
}

function dibujarCodigos() { if (window.JsBarcode) document.querySelectorAll('#modal svg[data-code]').forEach(s => { try { JsBarcode(s, s.dataset.code, { format: 'CODE128', displayValue: false, margin: 0, height: 60, width: 2, background: '#ffffff', lineColor: '#111111' }); } catch { } }); }
function labelHTML(pk) {
  const p = S.P[pk.producto_id];
  return `<div class="label"><div class="lt"><span>GREEN &amp; RED TOMATOES</span><span>${pk.indice} de ${pk.de_total}</span></div><div class="ln">${h(p?.nombre)}</div><div class="lu">${pk.unidades} unidades · ${fFecha(isoLocal(new Date(pk.creado_en || Date.now())))}</div><svg data-code="${pk.codigo}"></svg><div class="lc">${pk.codigo}</div></div>`;
}
function vPaquetes() {
  const p = S.P[S.pk.pid]; if (!p) return head('Bodega central', 'Armar paquetes', 'No hay productos activos.');
  const need = S.pk.n * p.por_paquete, sueltas = S.stock[p.id]?.sueltas ?? 0;
  const groups = {}; S.paqBodega.forEach(x => (groups[x.producto_id] ||= []).push(x));
  return head('Bodega central · Inventario', 'Armar paquetes', 'Cada paquete lleva un solo producto y su etiqueta con código de barras. La sucursal escanea cada paquete al recibirlo.') + `
  <div class="grid2b">
   <section class="panel stack"><h2>Nuevo lote</h2>
    <div class="field"><label for="pkp">Producto</label><select id="pkp" data-key="pk.pid">${S.cats.map(c => `<optgroup label="${h(c.nombre)}">${activos().filter(x => x.categoria_id === c.id).map(x => `<option value="${x.id}"${x.id === +S.pk.pid ? ' selected' : ''}>${h(x.nombre)}</option>`).join('')}</optgroup>`).join('')}</select></div>
    <div class="row" style="gap:22px"><div class="field"><label>Unidades por paquete</label><div class="row"><b class="num" style="font-size:22px;color:var(--ink)">${p.por_paquete}</b><span class="muted" style="font-size:13px">fijo</span></div></div>
     <div class="field"><label>Cantidad de paquetes</label>${stepper('pk.n', S.pk.n)}</div></div>
    <div class="note">Se usarán <b class="num">${need}</b> unidades. Sueltas en bodega: <b class="num">${sueltas}</b>.</div>
    ${need > sueltas ? `<div class="err">No hay suficientes unidades sueltas. Registre primero el ingreso del proveedor.</div>` : ''}
    <button class="btn primary" data-act="genPk" ${need > sueltas || !(+S.pk.n > 0) ? 'disabled' : ''}>Armar ${S.pk.n} paquetes</button>
   </section>
   <section class="panel stack" style="min-width:0"><div class="panel-h" style="margin:0"><h2>${S.pk.last.length ? 'Etiquetas del último lote' : 'Vista de etiqueta'}</h2>${S.pk.last.length ? `<button class="btn primary" data-act="printLast">Imprimir etiquetas</button>` : ''}</div>
    <div class="labels">${(S.pk.last.length ? S.pk.last : [{ codigo: 'GRT000000', producto_id: p.id, unidades: p.por_paquete, indice: 1, de_total: S.pk.n }]).map(labelHTML).join('')}</div></section>
  </div>
  <section class="panel"><div class="panel-h"><h2>Paquetes listos en bodega</h2><span class="muted">${S.paqBodega.length} paquetes</span></div><div class="tbl-wrap"><table><thead><tr><th>Producto</th><th class="r">Paquetes</th><th class="r">Unidades</th><th>Códigos</th><th></th></tr></thead><tbody>
  ${Object.entries(groups).map(([pid, arr]) => `<tr><td>${prodCell(S.P[pid], arr[0].unidades + ' u por paquete')}</td><td class="r">${arr.length}</td><td class="r">${sum(arr.map(a => a.unidades))}</td><td class="mono muted">${arr[0].codigo} … ${arr[arr.length - 1].codigo}</td><td class="r"><button class="btn" data-act="printPid" data-v="${pid}">Reimprimir</button></td></tr>`).join('') || '<tr><td colspan="5" class="muted">No hay paquetes armados.</td></tr>'}
  </tbody></table></div></section>`;
}

const pedidoTxt = s => Object.entries(S.plan[s]?.items || {}).filter(([, n]) => +n > 0).map(([pid, n]) => `${h(S.P[pid]?.nombre)} <span class="muted">×${n}</span>`).join(' · ') || '<span class="muted">Sin productos</span>';
function faltantesPlan(s) { const out = []; for (const [pid, n] of Object.entries(S.plan[s]?.items || {})) { const hay = S.paqBodega.filter(p => p.producto_id === +pid).length; if (hay < n) out.push([pid, n - hay]); } return out; }
/* ---------- Distribución: pedido del día (R + enviar = total), despacho y plan ---------- */
const manana = () => addDays(hoy(), 1);
// Temporal (SQL 29): Distribución editable en días pasados y en sucursales con envío. Poner en false para volver a cerrarla.
const DIST_EDITABLE = true;
const pedidoDe = (f, s) => (S.pedidos[f] ||= {})[s] ||= {};
const pedidoUnidades = (f, s) => sum(Object.values(S.pedidos[f]?.[s] || {}));
const R = (s, pid) => S.exist[s]?.[pid] ?? 0;
// Bodega: lo que queda libre de un producto para una fecha, descontando lo ya asignado en otras distribuciones sin armar.
// Cocina no cuenta: se produce para cada día y se registra al armar.
const esCocina = pid => S.P[pid]?.categoria_id === 'coc';
function libreBodega(pid, F, sinSuc) {
  let n = S.stock[pid]?.sueltas ?? 0;
  for (const [f, porSuc] of Object.entries(S.pedidos)) { if (f < hoy() && f !== F) continue;
    for (const [su, it] of Object.entries(porSuc || {})) { if (f === F && su === sinSuc) continue; if (envioDe(su, f)) continue; n -= +it?.[pid] || 0; } }
  for (const [f, ap] of Object.entries(S.apartado || {})) if (f >= hoy() || f === F) n -= +ap?.[pid] || 0;
  return n;
}
// Productos de una fecha cuyo total (sucursales sin armar) pasa lo que hay en bodega
function excesosBodega(F) {
  const pids = new Set(S.suc.filter(x => !envioDe(x.id, F)).flatMap(x => Object.keys(S.pedidos[F]?.[x.id] || {}).map(Number)));
  return [...pids].filter(pid => !esCocina(pid)).map(pid => ({ pid, falta: -libreBodega(pid, F) })).filter(x => x.falta > 0);
}
const bodegaCelda = (pid, F, su) => { if (esCocina(pid)) return '<span class="muted small">cocina</span>'; const n = libreBodega(pid, F, su); return `<span class="${n <= 0 ? 'neg' : ''}">${n}</span>`; };
const selFecha = (key, F) => `<div class="row fecha-sel"><div class="seg2">${[[hoy(), 'Hoy'], [manana(), 'Mañana']].map(([f, l]) => `<button data-act="setFecha" data-k="${key}" data-v="${f}" aria-pressed="${F === f}">${l}</button>`).join('')}</div><input type="date" class="fecha-in" data-fecha="${key}" value="${F}" aria-label="Elegir otra fecha"><b class="fecha-txt">${DAYN[diaSemana(F)]} ${new Date(F + 'T12:00:00').getDate()} ${MESES[new Date(F + 'T12:00:00').getMonth()]}</b></div>`;
const envioDe = (s, f) => S.envios.find(e => e.sucursal_id === s && e.fecha === f && (e.origen === 'pedido' || e.origen === 'plan'));
function vDistrib() {
  const body = vPedido();
  return head('Operación', 'Distribución', 'Decida cuánto mandarle a cada sucursal (pase de una a otra con las pestañas). Cuando termine todas, toque <b>' + (S.envOk ? 'Enviar</b>: baja de bodega y le entra a la sucursal.' : 'Listo, mandar a armar</b> una sola vez: así bodega sabe que ya puede prepararlas. Se puede programar para otro día.')) + body;
}
const listoDe = (f, s) => S.listos[f]?.[s];
// Estado de una sucursal en la distribución de un día
function estadoDist(F, s) {
  if (envioDe(s, F)) return ['armado', S.envOk ? 'Enviado' : 'Ya se armó'];
  if (S.listaOk && listoDe(F, s)) return ['listo', S.envOk ? 'Por enviar' : 'Lista para armar'];
  if (pedidoUnidades(F, s) > 0) return ['borrador', 'Decidiendo'];
  return ['vacio', 'Sin nada todavía'];
}
// Guía de los 3 pasos (Distribución → Armar → Envíos) para una fecha
function pasos(actual, F) {
  const conPed = S.suc.filter(s => pedidoUnidades(F, s.id) > 0 || envioDe(s.id, F));
  const listas = conPed.filter(s => envioDe(s.id, F) || !S.listaOk || listoDe(F, s.id)).length;
  const envs = S.suc.map(s => envioDe(s.id, F)).filter(Boolean);
  const salieron = envs.filter(e => e.estado !== 'armado').length;
  const recibidos = envs.filter(e => e.estado === 'recibido' || e.estado === 'con_diferencia').length;
  if (S.envOk) { const falta = porMandar(F).length;
    return pasosHTML(actual, F, [['distribucion', 'irDist', 'Decidir y enviar', falta ? falta + (falta === 1 ? ' sucursal por enviar' : ' sucursales por enviar') : envs.length ? 'Todo enviado' : 'Todavía nada'],
      ['envios', 'irEnvios', 'Envíos', envs.length ? envs.length + (envs.length === 1 ? ' sucursal enviada' : ' sucursales enviadas') : 'Nada enviado todavía']]); }
  return pasosHTML(actual, F, [['distribucion', 'irDist', 'Decidir cuánto', conPed.length ? `${listas} de ${conPed.length} sucursales listas` : 'Todavía nada'],
    ['armado', 'irArmar', 'Armar', listas ? `${envs.length} de ${listas} armados` : 'Esperando la distribución'],
    ['envios', 'irEnvios', 'Enviar y recibir', envs.length ? `${salieron} salieron · ${recibidos} recibidos` : 'Nada armado todavía']]);
}
function pasosHTML(actual, F, P) {
  return `<nav class="flujo" aria-label="Pasos del ${fFecha(F)}">${P.map(([v, act, t, d], i) => `<button class="fpaso${v === actual ? ' on' : ''}" data-act="${act}" data-v="${F}"${v === actual ? ' aria-current="step"' : ''}><span class="pn">${i + 1}</span><span class="pt"><b>${t}</b><small>${d}</small></span></button>`).join('<span class="fflecha" aria-hidden="true">→</span>')}</nav>`;
}
const avisoNeg = l => `<div class="note small"><b class="warn">Bodega quedará en negativo:</b> ${l.join(', ')}. Registre el ingreso después.</div>`;
const avisoExcesos = F => { const ex = excesosBodega(F); if (S.negOk && ex.length) return avisoNeg(ex.map(x => `${h(S.P[x.pid]?.nombre)} (−${x.falta})`)); return ex.length ? `<div class="err"><b>No alcanza en bodega</b> para el ${fFecha(F)}: ${ex.map(x => `${h(S.P[x.pid]?.nombre)} (faltan ${x.falta})`).join(', ')}. Baje las cantidades o registre el ingreso a bodega antes de ${S.envOk ? 'enviar' : 'mandar a armar'}.</div>` : ''; };
const misU = (F, s) => sum(Object.values(S.miBorr[F]?.[s] || {}));
const porMandar = F => S.envOk ? S.suc.filter(x => envioDe(x.id, F) ? misU(F, x.id) > 0 : pedidoUnidades(F, x.id) > 0)
  : S.suc.filter(x => pedidoUnidades(F, x.id) > 0 && !listoDe(F, x.id) && !envioDe(x.id, F));
const botonListo = F => { const n = !S.negOk && excesosBodega(F).length ? 0 : porMandar(F).length; return `<button class="btn primary" data-act="dListoTodas" id="btnListo" ${n ? '' : 'disabled'}>${S.envOk ? 'Enviar' : 'Listo, mandar a armar'}${n ? ' (' + n + (n === 1 ? ' sucursal)' : ' sucursales)') : ''}</button>`; };
// En distribución, un producto con varios proveedores sale solo en el que lo trajo de último
const provDist = id => provProds(id).filter(p => { const u = S.ultProv?.[p.id]; return u == null || u === +id || !S.pp.some(x => x.proveedor_id === u && x.producto_id === p.id); });
const provsConBodega = F => S.provs.filter(v => provDist(v.id).some(p => !esCocina(p.id) && camTotalDia(F, p.id) > 0) || +S.dist.prov === v.id).sort((a, b) => a.nombre.localeCompare(b.nombre));
function dTiles(F) {
  const dprov = S.ppOk && S.dist.prov ? +S.dist.prov : null, cat = S.dist.cat;
  const hechas = tandasHechas(F);
  const tile = (act, v, on, nom, asig, tot, k) => { const hc = hechas.includes(String(k)); return `<button class="dtile${on ? ' on' : ''}${tot > 0 && asig >= tot ? ' lleno' : ''}${hc ? ' hecho' : ''}" data-act="${act}" data-v="${v}" aria-pressed="${on}"><b>${hc || (tot > 0 && asig >= tot) ? '✓ ' : ''}${h(nom)}</b>${tot == null ? '<small>Se prepara</small>' : `<span class="cam-mini"><i style="width:${tot > 0 ? Math.min(100, asig / tot * 100) : 0}%"></i></span><small>${asig}/${tot}</small>`}</button>`; };
  const provTot = v => { const ps = provDist(v).filter(p => !esCocina(p.id)); return [sum(ps.map(p => sum(S.suc.map(x => S.pedidos[F]?.[x.id]?.[p.id] || 0)))), sum(ps.map(p => Math.max(0, camTotalDia(F, p.id) || 0)))]; };
  return `<div class="dtiles">${S.ppOk ? provsConBodega(F).sort((a, b) => hechas.includes(String(a.id)) - hechas.includes(String(b.id))).map(v => tile('dprovT', v.id, dprov === v.id, v.nombre, ...provTot(v.id), v.id)).join('') : ''}${tile('dcat', 'coc', !dprov && cat === 'coc', 'Cocina', 0, null, 'coc')}</div>`;
}
function vPedido() {
  const F = S.dist.fecha; const cat = S.dist.cat; const pasado = (F < hoy() && !DIST_EDITABLE) || !puedeDistribuir();
  if (!S.pedCargados[F]) asegurarPedidos(F);
  if (!S.suc.some(x => x.id === S.dist.suc)) S.dist.suc = S.suc[0]?.id;
  const todas = S.dist.vista === 'todas', cam = S.dist.vista === 'camiones';
  if (S.ppOk && !S.dist.prov && !S.dist.elegido) { const hc = tandasHechas(F); const pv = provsConBodega(F).find(v => !hc.includes(String(v.id))) || provsConBodega(F)[0]; if (pv) S.dist.prov = String(pv.id); }
  const rev = S.dist.vista === 'revisar'; const tk = cam ? tandaActual() : null; camT = tandaIds(tk);
  const dprov = S.ppOk && S.dist.prov ? +S.dist.prov : null;
  const base = dprov ? provDist(dprov).filter(p => !esCocina(p.id) && camTotalDia(F, p.id) > 0) : activos();
  const prods = S.dist.buscar ? activos().filter(p => norm(p.nombre).includes(norm(S.dist.buscar))) : dprov ? base : base.filter(p => cat === 'todas' || p.categoria_id === cat);
  const cats = [['coc', 'Cocina'], ...S.cats.filter(c => c.id !== 'coc').map(c => [c.id, c.nombre]), ['todas', 'Todo']];
  const bloq = s => pasado || (DIST_EDITABLE ? (!envioDe(s, F) && S.listaOk && !!listoDe(F, s)) : (!!envioDe(s, F) || (S.listaOk && !!listoDe(F, s))));
  const receta = p => p.categoria_id === 'coc' ? `<input class="receta" data-receta="${p.id}" value="${h(S.recetas[F]?.[p.id] || '')}" placeholder="Receta del día (opcional)" ${pasado ? 'disabled' : ''} aria-label="Receta del día de ${h(p.nombre)}">` : '';
  const inv = s => S.ultCierre[s] ? 'según su cierre del ' + fFecha(S.ultCierre[s]) : (DEMO ? 'sin datos' : 'sin datos todavía: esta sucursal no ha hecho ningún cierre');
  const pills = { armado: 'ok', listo: 'ok', borrador: 'warn', vacio: 'neutral' };
  const controles = `<div class="row" style="justify-content:space-between">
    ${selFecha('dist.fecha', F)}
    <div class="row"><button class="btn" data-act="hojaCocina">Imprimir lo que cocina debe preparar</button>${S.envOk ? `<button class="btn" data-act="hojaEmp" data-v="${F}">Hoja para empacar</button>` : ''}</div>
   </div>
   ${F < hoy() ? `<div class="flash warn small">${DIST_EDITABLE ? 'Día pasado: queda registrado con esta fecha.' : 'Es un día que ya pasó: solo para consultar.'}</div>` : ''}`;
  const filtros = `<div id="dtiles">${dTiles(F)}</div><div class="row"><input id="distbuscar" data-buscar="dist" value="${h(S.dist.buscar || '')}" placeholder="Buscar producto…" autocomplete="off" style="flex:1;min-width:180px;max-width:320px">${tk && !pasado ? (tandasHechas(F).includes(tk) ? `<span class="pill ok">✓ ${h(tandaNombre(tk))} listo</span>` : `<button class="btn primary" data-act="dTanda" data-v="${tk}">Listo con ${h(tandaNombre(tk))}</button>`) : ''}</div>
   ${!dprov && cat === 'coc' && !pasado ? `<div class="inv-foto"><b>Hoja de cocina</b><div class="row" style="gap:8px;flex-wrap:nowrap"><label class="btn primary ing-lista-btn" for="cocfotocam">${CARRO_FOTO} Tomar foto</label><label class="btn ing-lista-btn" for="cocfoto">Subir foto</label></div><input type="file" id="cocfotocam" accept="image/*" capture="environment" hidden><input type="file" id="cocfoto" accept="image/*" multiple hidden></div>` : ''}
   ${dprov && !prods.length ? '<div class="note small">No hay nada de este proveedor en bodega.</div>' : ''}`;
  const tabsSuc = `<div class="suc-tabs" role="tablist" aria-label="Sucursal">${S.suc.map(x => { const [st, stT] = estadoDist(F, x.id);
    return `<button role="tab" class="suc-tab ${st}" data-act="dsuc" data-v="${x.id}" aria-selected="${!todas && x.id === S.dist.suc}" title="${stT}"><span class="dot" style="background:${colorSuc(x.id)}"></span>${h(x.nombre)}${st === 'listo' || st === 'armado' ? '<span class="ok-m" aria-label="lista">✓</span>' : ''}</button>`; }).join('')}</div>`;
  const vistaSel = `<div class="row" style="justify-content:space-between"><div class="seg2" role="group" aria-label="Cómo ver la distribución">${[['camiones', 'Camiones'], ['suc', 'Por sucursal'], ['todas', 'Todas juntas'], ['revisar', S.envOk ? 'Revisar y enviar' : 'Revisar y mandar']].map(([k, l]) => `<button data-act="dvista" data-v="${k}" aria-pressed="${S.dist.vista === k}">${l}</button>`).join('')}</div></div>`;
  let cuerpo;
  if (cam) cuerpo = cuerpoCamiones(F, prods, pasado, bloq);
  else if (todas) cuerpo = cuerpoTodas(F, prods, pasado, bloq, receta);
  else if (rev) cuerpo = cuerpoRevisar(F, pasado);
  else cuerpo = cuerpoSucursal(F, prods, pasado, bloq, receta, inv);
  return pasos('distribucion', F) + `<section class="panel stack">${controles}${vistaSel}${S.dist.vista === 'suc' ? tabsSuc : ''}${rev ? '' : filtros}${cuerpo}
   <div id="excesos">${pasado ? '' : avisoExcesos(F)}</div>
   <div class="row" style="justify-content:space-between;align-items:center;gap:10px">${S.envOk ? `<button class="btn" data-act="irEnvios" data-v="${F}">Ver Envíos →</button>` : `<button class="btn" data-act="irArmar" data-v="${F}">Ver Armar envíos →</button>`}${pasado ? '' : rev ? `<div class="row" style="gap:10px;align-items:center">${botonListo(F)}</div>` : `<button class="btn primary" data-act="dvista" data-v="revisar">${S.envOk ? 'Revisar y enviar' : 'Revisar y mandar'} →</button>`}</div>
  </section>`;
}

/* ---------- Armar envíos: checklist por sucursal según la distribución ---------- */
const itemsEnvio = e => e.envio_items?.length ? e.envio_items.map(i => ({ pid: i.producto_id, n: i.cantidad, r: i.recibido }))
  : Object.values((e.paquetes || []).reduce((a, k) => { const o = a[k.producto_id] ||= { pid: k.producto_id, n: 0, r: null }; o.n += k.unidades; return a; }, {}));
const armKey = (f, s) => f + '~' + s;
// Fechas con algo por armar o ya armado: hoy y los días que vienen
function fechasArmar() {
  const fs = new Set([hoy()]);
  Object.keys(S.pedidos).forEach(f => { if (f >= hoy() && S.suc.some(s => pedidoUnidades(f, s.id) > 0 && (!S.listaOk || listoDe(f, s.id)))) fs.add(f); });
  S.envios.forEach(e => { if (e.fecha >= hoy() && e.origen === 'pedido') fs.add(e.fecha); });
  return [...fs].sort();
}
const porArmar = f => S.suc.filter(s => !envioDe(s.id, f) && pedidoUnidades(f, s.id) > 0 && (!S.listaOk || listoDe(f, s.id)));
const nomFecha = f => (f === hoy() ? 'Hoy · ' : f === manana() ? 'Mañana · ' : '') + DAYN[diaSemana(f)] + ' ' + new Date(f + 'T12:00:00').getDate() + ' ' + MESES[new Date(f + 'T12:00:00').getMonth()];
function cardsArmar(F) {
  const lista = S.suc.filter(s => envioDe(s.id, F) || (pedidoUnidades(F, s.id) > 0 && (!S.listaOk || listoDe(F, s.id))));
  const decidiendo = S.suc.filter(s => !lista.includes(s) && pedidoUnidades(F, s.id) > 0);
  const cards = lista.map(s => {
    const e = envioDe(s.id, F); const K = armKey(F, s.id);
    if (e) { const items = itemsEnvio(e);
      return `<div class="desp-card"><div class="desp-head"><div><b class="desp-suc">${h(s.nombre)}</b> <span class="mono muted">${e.codigo}</span><div>${ST[e.estado] || ''} <span class="muted small">${e.armado_por ? 'armó ' + h(e.armado_por) + ' · ' + fCuando(e.armado_en) : ''}</span></div></div><div class="row"><button class="btn" data-act="irEnvios" data-v="${F}">Ver en Envíos</button></div></div>
        <div class="desp-items">${items.map(i => `<span class="chip">${h(S.P[i.pid]?.nombre)} <b>×${i.n}</b></span>`).join('')}</div></div>`; }
    const ped = Object.entries(S.pedidos[F]?.[s.id] || {}).filter(([, n]) => n > 0).map(([pid, n]) => [+pid, n])
      .sort((a, b) => (S.cats.findIndex(c => c.id === S.P[a[0]]?.categoria_id) - S.cats.findIndex(c => c.id === S.P[b[0]]?.categoria_id)) || a[0] - b[0]);
    const qty = S.arm.qty[K] ||= {}; const chk = S.arm.chk[K] ||= {};
    ped.forEach(([pid, n]) => { if (qty[pid] === undefined) qty[pid] = String(n); });
    const hechos = ped.filter(([pid]) => chk[pid]).length; const abierta = S.arm.abierta === K;
    const total = sum(ped.map(([pid]) => +qty[pid] || 0));
    const noAlcanza = ped.filter(([pid, n]) => !esCocina(pid) && (S.stock[pid]?.sueltas ?? 0) < n).map(([pid]) => `${h(S.P[pid]?.nombre)} (hay ${Math.max(0, S.stock[pid]?.sueltas ?? 0)})`);
    const avisoBod = noAlcanza.length && S.negOk ? avisoNeg(noAlcanza) : noAlcanza.length ? `<div class="err small" style="margin-top:8px">No alcanza en bodega: ${noAlcanza.join(', ')}. Registre el ingreso o pida que corrijan la distribución.</div>` : '';
    if (!abierta) return `<div class="desp-card"><div class="desp-head"><div><b class="desp-suc">${h(s.nombre)}</b><div><span class="pill neutral">Por armar</span> <span class="muted small">${ped.length} productos · ${total} unidades${hechos ? ' · ' + hechos + ' marcados' : ''}</span></div></div><div class="row"><button class="btn primary" data-act="armAbrir" data-v="${K}">Armar</button></div></div>${avisoBod}</div>`;
    const filas = ped.map(([pid, n]) => { const p = S.P[pid]; const bod = S.stock[pid]?.sueltas ?? 0; const poco = p?.categoria_id !== 'coc' && bod < (+qty[pid] || 0);
      return `<div class="arm-row ${chk[pid] ? 'on' : ''}"><label class="arm-chk"><input type="checkbox" data-armchk="${K}|${pid}" ${chk[pid] ? 'checked' : ''}><span class="nm">${h(p?.nombre)}${p?.categoria_id === 'coc' ? ' <span class="muted small">cocina</span>' : ''}<br><span class="muted small">Pidieron ${n}${p?.categoria_id === 'coc' ? '' : ' · en bodega ' + bod}</span>${poco ? ` <span class="${S.negOk ? 'warn' : 'neg'} small">${S.negOk ? 'quedará en negativo' : 'no alcanza'}</span>` : ''}</span></label><input class="pack-in arm-q" data-key="arm.qty.${K}.${pid}" inputmode="numeric" value="${h(qty[pid])}" aria-label="Cantidad de ${h(p?.nombre)} que va"></div>`; }).join('');
    return `<div class="desp-card arm-open"><div class="desp-head"><div><b class="desp-suc">${h(s.nombre)}</b></div><div class="row"><button class="btn" data-act="armCerrar">Cerrar</button></div></div>
      <div class="arm-list">${filas}</div>
      <div class="row" style="justify-content:space-between;border-top:1px solid var(--line);padding-top:12px"><span class="muted"><b>${hechos} de ${ped.length}</b> marcados · <span id="armtot-${K}">${total} unidades</span></span><button class="btn primary" data-act="armListo" data-v="${K}" ${hechos === ped.length && ped.length ? '' : 'disabled'}>${hechos === ped.length ? 'Envío armado' : 'Marque todos los productos'}</button></div></div>`;
  }).join('');
  return { cards, lista, decidiendo };
}
function vArmado() {
  const pend = S.arm.fecha === 'pend'; const F = pend ? hoy() : S.arm.fecha; if (!pend && !S.pedCargados[F]) asegurarPedidos(F);
  const selector = `<div class="row fecha-sel"><div class="seg2"><button data-act="setFecha" data-k="arm.fecha" data-v="pend" aria-pressed="${pend}">Todo lo pendiente</button>${[[hoy(), 'Hoy'], [manana(), 'Mañana']].map(([f, l]) => `<button data-act="setFecha" data-k="arm.fecha" data-v="${f}" aria-pressed="${!pend && F === f}">${l}</button>`).join('')}</div><input type="date" class="fecha-in" data-fecha="arm.fecha" value="${pend ? '' : F}" aria-label="Ver otra fecha"></div>`;
  let cuerpo;
  if (pend) {
    const secs = fechasArmar().map(f => { const { cards, decidiendo } = cardsArmar(f); const n = porArmar(f).length;
      if (!cards && !decidiendo.length && f !== hoy()) return '';
      return `<div class="arm-dia"><div class="arm-dia-h"><h3>${nomFecha(f)}</h3><span class="muted small">${n ? n + (n === 1 ? ' por armar' : ' por armar') : cards ? 'Todo armado' : ''}</span><button class="linkbtn" data-act="irDist" data-v="${f}">Ver la distribución</button></div>
        ${cards || `<div class="note">${decidiendo.length ? 'Todavía no hay sucursales listas para armar este día.' : 'No hay distribución para hoy.'}</div>`}
        ${decidiendo.length ? `<div class="note small">Todavía se está decidiendo: <b>${decidiendo.map(x => h(x.nombre)).join(', ')}</b>.</div>` : ''}</div>`; }).join('');
    cuerpo = secs + ``;
  } else {
    const { cards, lista, decidiendo } = cardsArmar(F); const sin = S.suc.filter(s => !lista.includes(s) && !decidiendo.includes(s)).map(s => s.nombre);
    cuerpo = `<div class="row" style="justify-content:space-between"><b class="fecha-txt">${nomFecha(F)}</b><button class="btn" data-act="irDist" data-v="${F}">Ver la distribución</button></div>
     ${cards || `<div class="note">${decidiendo.length ? 'Todavía no hay sucursales listas para armar este día.' : 'No hay distribución para este día.'} Se hace en <button class="linkbtn" data-act="irDist" data-v="${F}">Distribución</button>.</div>`}
     ${decidiendo.length ? `<div class="note small">Todavía se está decidiendo: <b>${decidiendo.map(x => h(x.nombre)).join(', ')}</b>. Aparecen aquí cuando en Distribución tocan <b>Listo, mandar a armar</b>.</div>` : ''}
     ${cards && sin.length ? `<span class="muted small">Sin envío este día: ${sin.map(h).join(', ')}</span>` : ''}`;
  }
  return head('Bodega central · Operación', 'Armar envíos', 'Bodega arma cada envío según la distribución. Se puede armar con anticipación lo de mañana o de otros días. Al terminar, el envío queda listo en bodega; en "Envíos" se marca cuando sale y se muestra el código QR a la sucursal.') + (pend ? '' : pasos('armado', F)) + `
  <section class="panel stack">${selector}${cuerpo}</section>`;
}
function vPlan() {
  const own = isOwner(); const hoyIdx = diaSemana(hoy());
  const planRows = S.suc.map(s => {
    const pl = S.plan[s.id];
    const days = DAYS.map((d, i) => `<td class="r" style="padding-inline:3px">${own ? `<button class="day ${pl.days.includes(i) ? 'on' : ''}" data-act="pday" data-s="${s.id}" data-v="${i}" aria-pressed="${pl.days.includes(i)}" aria-label="${DAYN[i]}">${d}</button>` : `<span class="day ${pl.days.includes(i) ? 'on' : ''}" style="display:inline-grid">${d}</span>`}</td>`).join('');
    const edit = S.planEdit === s.id ? `<tr><td colspan="10"><div class="edit-box"><b style="color:var(--ink)">Pedido base de ${h(s.nombre)}</b>
     ${Object.keys(pl.items).map(pid => `<div class="row" style="justify-content:space-between">${prodCell(S.P[pid], S.P[pid].categoria_id === 'coc' ? 'unidades' : S.P[pid].por_paquete + ' u por paquete')}${stepper('plan.' + s.id + '.items.' + pid, pl.items[pid])}</div>`).join('')}
     <div class="row"><select id="planadd" data-key="planAdd" style="flex:1;min-width:0"><option value="">+ Agregar producto…</option>${activos().filter(p => !(p.id in pl.items)).map(p => `<option value="${p.id}">${h(p.nombre)}</option>`).join('')}</select><button class="btn primary" data-act="planDone">Listo</button></div></div></td></tr>` : '';
    return `<tr><td><b>${h(s.nombre)}</b></td>${days}<td class="small">${pedidoTxt(s.id)}</td><td class="r">${own && S.planEdit !== s.id ? `<button class="btn" data-act="planEdit" data-v="${s.id}">Editar</button>` : ''}</td></tr>${edit}`;
  }).join('');
  return `<section class="panel"><div class="panel-h"><h2>Pedido base</h2><span class="muted">${own ? 'Sirve para llenar rápido el pedido del día. Toque un día para activarlo o quitarlo.' : 'Lo define la dueña'}</span></div><div class="tbl-wrap"><table><thead><tr><th>Sucursal</th>${DAYS.map((d, i) => `<th class="r ${i === hoyIdx ? 'today' : ''}" style="padding-inline:3px">${d}</th>`).join('')}<th>Pedido base</th><th></th></tr></thead><tbody>${planRows}</tbody></table></div></section>`;
}
function hojaCocina() {
  const F = S.dist.fecha; const prods = activos().filter(p => p.categoria_id === 'coc' && S.suc.some(s => S.pedidos[F]?.[s.id]?.[p.id] > 0));
  if (!prods.length) { toast('No hay comida de cocina en el pedido de ese día.'); return; }
  const w = window.open('', '_blank'); if (!w) { toast('Permita las ventanas emergentes para imprimir.'); return; }
  const d = new Date(F + 'T12:00:00');
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Hoja de cocina ${F}</title><style>body{font-family:Arial,sans-serif;margin:24px}h1{font-size:22px;margin:0 0 14px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #333;padding:8px;font-size:14px}th{background:#eee}td.n{text-align:center;font-size:18px;font-weight:bold}small{color:#555}</style></head><body>
  <h1>Producción de cocina · ${DAYN[(d.getDay() + 6) % 7]} ${d.getDate()} ${MESES[d.getMonth()]}</h1>
  <table><thead><tr><th>Receta</th>${S.suc.map(s => `<th>${h(s.nombre)}</th>`).join('')}<th>Total</th></tr></thead><tbody>
  ${prods.map(p => `<tr><td><b>${h(p.nombre)}</b>${S.recetas[F]?.[p.id] ? `<br><small>${h(S.recetas[F][p.id])}</small>` : ''}</td>${S.suc.map(s => `<td class="n">${S.pedidos[F]?.[s.id]?.[p.id] || ''}</td>`).join('')}<td class="n">${sum(S.suc.map(s => S.pedidos[F]?.[s.id]?.[p.id] || 0))}</td></tr>`).join('')}
  </tbody></table><script>setTimeout(function(){window.print()},300)<\/script></body></html>`);
  w.document.close();
}
// Una hoja por sucursal: lo enviado ese día más lo que está por enviarse
function hojaEmpacar(F) {
  const orden = pid => S.cats.findIndex(c => c.id === S.P[pid]?.categoria_id);
  const hojas = S.suc.map(s => { const t = {}; const suma = (pid, n) => { if (+n > 0) t[pid] = (t[pid] || 0) + +n; };
    S.envios.filter(e => e.sucursal_id === s.id && e.fecha === F).forEach(e => itemsEnvio(e).forEach(i => suma(i.pid, i.n)));
    if (porMandar(F).some(x => x.id === s.id)) Object.entries(S.pedidos[F]?.[s.id] || {}).forEach(([pid, n]) => suma(pid, n));
    return [s.nombre, Object.entries(t).sort((a, b) => orden(a[0]) - orden(b[0]) || (S.P[a[0]]?.nombre || '').localeCompare(S.P[b[0]]?.nombre || ''))]; }).filter(x => x[1].length);
  if (!hojas.length) { toast('No hay nada para empacar ese día.'); return; }
  const w = window.open('', '_blank'); if (!w) { toast('Permita las ventanas emergentes para imprimir.'); return; }
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Hoja para empacar ${F}</title><style>body{font-family:Arial,sans-serif;margin:24px}section{break-after:page}section:last-of-type{break-after:auto}h1{font-size:22px;margin:0 0 4px}p{margin:0 0 14px;color:#555}table{border-collapse:collapse;width:100%}tr{break-inside:avoid}th,td{border:1px solid #333;padding:7px 8px;font-size:14px;text-align:left}th{background:#eee}.n{text-align:center;width:90px}td.n{font-size:18px;font-weight:bold}.c{width:60px}</style></head><body>
  ${hojas.map(([nom, l]) => `<section><h1>${h(nom)}</h1><p>${fFecha(F)} · ${l.length} productos · ${sum(l.map(x => x[1]))} unidades</p><table><thead><tr><th>Producto</th><th class="n">Cantidad</th><th class="c">Listo</th></tr></thead><tbody>${l.map(([pid, n]) => `<tr><td>${h(S.P[pid]?.nombre || '?')}${S.recetas[F]?.[pid] ? ' · ' + h(S.recetas[F][pid]) : ''}</td><td class="n">${n}</td><td></td></tr>`).join('')}</tbody></table></section>`).join('')}
  <script>setTimeout(function(){window.print()},300)<\/script></body></html>`);
  w.document.close();
}
// Antes de enviar se guarda lo último que se tocó con + y −
async function vaciarGuardados() {
  for (const k of Object.keys(camGuardar)) { clearTimeout(camGuardar[k]); delete camGuardar[k]; const [F, s, pid] = k.split('|'); await guardarPedido(s, +pid, +(S.pedidos[F]?.[s]?.[pid] || 0), F); }
}
function pedirEnviar(F, ids) {
  const van = porMandar(F).filter(x => ids.includes(x.id)); if (!van.length) return;
  confirmar('Enviar', `${F > hoy() ? `Baja de bodega ahora y le entra a la sucursal el <b>${fFecha(F)}</b>` : `Baja de bodega y le entra a la sucursal${F < hoy() ? ` con fecha <b>${fFecha(F)}</b>` : ''}`}:<ul style="margin:8px 0 0;padding-left:18px">${van.map(x => `<li><b>${h(x.nombre)}</b>: ${pedidoUnidades(F, x.id)} unidades</li>`).join('')}</ul>`, 'Enviar', async () => {
    await vaciarGuardados();
    const n = await rpc('enviar_distribucion', { p_fecha: F, p_sucursales: van.map(x => x.id) });
    toast(n ? (van.length === 1 ? h(van[0].nombre) + ': enviado.' : van.length + ' sucursales: enviado.') : 'No había nada por enviar.'); await cargarOficina(); });
}
async function guardarPedido(s, pid, n, F = S.dist.fecha) {
  if (S.borrOk) {
    if (n > 0) await q(sb.from('distribucion_borrador').upsert({ user_id: S.uid, fecha: F, sucursal_id: s, producto_id: +pid, unidades: n, cambiado_en: new Date().toISOString() }));
    else await q(sb.from('distribucion_borrador').delete().eq('user_id', S.uid).eq('fecha', F).eq('sucursal_id', s).eq('producto_id', +pid));
    ((S.miBorr[F] ||= {})[s] ||= {})[pid] = n; if (!n) delete S.miBorr[F][s][pid];
    if (F === S.dist.fecha) { const ca = $(`cama-${s}`); if (ca) ca.innerHTML = camAccion(F, s, (F < hoy() && !DIST_EDITABLE) || !puedeDistribuir()); }
    return;
  }
  if (n > 0) await q(sb.from('pedidos_dia').upsert({ fecha: F, sucursal_id: s, producto_id: +pid, unidades: n }));
  else await q(sb.from('pedidos_dia').delete().eq('fecha', F).eq('sucursal_id', s).eq('producto_id', +pid));
}
function refrescarTotalesPedido(s, pid) {
  const F = S.dist.fecha; const v = S.pedidos[F]?.[s]?.[pid] || 0;
  const tt = $(`tt-${s}-${pid}`); if (tt) tt.textContent = v ? (tt.dataset.solo ? '' : '= ') + (R(s, pid) + v) : '';
  const tr = $(`tr-${pid}`); if (tr) tr.textContent = sum(S.suc.map(x => S.pedidos[F]?.[x.id]?.[pid] || 0)) || '';
  const tc = $(`tc-${s}`); if (tc) tc.textContent = pedidoUnidades(F, s) || ''; const bl = $('btnListo'); if (bl) bl.outerHTML = botonListo(F);
  if (!esCocina(pid)) { const bd = $(`bd-${pid}`); if (bd) bd.innerHTML = bodegaCelda(+pid, F, s); const inp = document.querySelector(`[data-ped="${s}|${pid}"]`); if (inp) inp.classList.toggle('over', !envioDe(s, F) && v > libreBodega(+pid, F, s));
    if (tr) tr.classList.toggle('neg', libreBodega(+pid, F) < 0); }
  const ex = $('excesos'); if (ex) ex.innerHTML = avisoExcesos(F);
  const dt = $('dtiles'); if (dt) dt.innerHTML = dTiles(F);
  if (S.dist.vista !== 'todas') refrescarCamion(s, pid);
  { const pi = document.querySelector(`[data-ped="${s}|${pid}"]`); if (pi) { pi.parentNode.classList.toggle('con', !!v); pi.closest('.ps-card')?.classList.toggle('con', !!v); } }
  const psn = $(`psn-${s}`); if (psn) psn.textContent = camProdTxt(F, s);
  const bar = $(`tjbar-${pid}`); if (bar) bar.innerHTML = tjBarra(F, pid);
  const bt = $(`tjb-${pid}`); if (bt) bt.innerHTML = tjBodegaTxt(F, pid);
}
/* ---------- Distribución con camiones: un camión por sucursal que se llena producto por producto ---------- */
// Tandas: el que distribuye reparte un proveedor a la vez y lo marca listo (se guarda en esta tablet)
const tandaK = F => 'tandas:' + S.uid + ':' + F;
const tandasHechas = F => { try { return JSON.parse(localStorage.getItem(tandaK(F)) || '[]'); } catch { return []; } };
const tandaMarcar = (F, k) => { const a = tandasHechas(F).filter(x => x !== k); a.push(k); try { localStorage.setItem(tandaK(F), JSON.stringify(a)); } catch { } };
const tandaActual = () => S.dist.buscar ? null : S.ppOk && S.dist.prov ? String(+S.dist.prov) : S.dist.cat === 'coc' ? 'coc' : null;
const tandaIds = k => k == null ? null : new Set(k === 'coc' ? activos().filter(p => esCocina(p.id)).map(p => p.id) : provDist(k).map(p => p.id));
const tandaNombre = k => k === 'coc' ? 'Cocina' : S.provs.find(v => v.id === +k)?.nombre || '';
let camT = null;
const camU = (F, s) => camT ? sum(Object.entries(S.pedidos[F]?.[s] || {}).filter(([pid]) => camT.has(+pid)).map(([, n]) => +n || 0)) : pedidoUnidades(F, s);
const camMover = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;
const camMax = F => Math.max(1, ...S.suc.map(s => camU(F, s.id)));
const camFrac = (F, s) => Math.min(1, camU(F, s) / (camMax(F) * 1.15));
const camNProd = (F, s) => Object.values(S.pedidos[F]?.[s] || {}).filter(n => +n > 0).length;
const camProdTxt = (F, s) => { const n = camNProd(F, s); return n + (n === 1 ? " producto" : " productos"); };
const camTotalDia = (F, pid) => esCocina(pid) ? null : libreBodega(pid, F) + sum(S.suc.filter(z => !envioDe(z.id, F)).map(z => S.pedidos[F]?.[z.id]?.[pid] || 0));
function camSVG(F, s) {
  const hh = 34 * camFrac(F, s);
  return `<svg viewBox="0 0 150 64" aria-hidden="true"><g class="cam-truck" id="camt-${s}"><g id="camb-${s}">
   <rect x="34" y="8" width="78" height="38" rx="3" fill="#FFFFFF" stroke="var(--line-strong)"/>
   <rect class="cam-carga" id="camf-${s}" x="36" y="${44 - hh}" width="74" height="${hh}" fill="#E9B44C"/>
   <path class="cam-cajas" id="camc-${s}" d="M36 ${44 - hh / 2}H110M55 ${44 - hh}V44M80 ${44 - hh}V44" stroke="#9A6A12" stroke-width=".8" fill="none" opacity="${hh > 8 ? 1 : 0}"/>
   <path d="M112 16h16l12 14v16h-28z" fill="var(--terra)"/><path d="M116 20h11l8 10h-19z" fill="#CFE6F0"/>
   <rect x="30" y="46" width="112" height="5" rx="1" fill="#3A3A32"/>
   <circle cx="52" cy="53" r="7" fill="#2A2A20"/><circle cx="52" cy="53" r="3" fill="#B9B4A3"/>
   <circle cx="126" cy="53" r="7" fill="#2A2A20"/><circle cx="126" cy="53" r="3" fill="#B9B4A3"/>
   <rect x="102" y="11" width="8" height="5" rx="1" fill="${colorSuc(s)}"/></g></g>
   <g id="camd-${s}" opacity="0"><path d="M6 14v34h18" stroke="var(--terra)" stroke-width="2.5" fill="none"/><rect x="9" y="24" width="14" height="11" fill="#E9B44C" stroke="#9A6A12" stroke-width=".6"/><rect x="9" y="35" width="14" height="12" fill="#F3D88E" stroke="#9A6A12" stroke-width=".6"/><circle cx="10" cy="54" r="4" fill="#2A2A20"/><circle cx="22" cy="54" r="4" fill="#2A2A20"/></g></svg>`;
}
// Debajo del camión: cuánto lleva y de qué (los 2 productos con más unidades)
function camLlevaTxt(F, s) {
  const it = Object.entries(S.pedidos[F]?.[s] || {}).filter(([pid, n]) => +n > 0 && (!camT || camT.has(+pid))).sort((a, b) => b[1] - a[1]);
  const totT = camT && pedidoUnidades(F, s) > camU(F, s) ? ` · ${pedidoUnidades(F, s)} en total` : '';
  if (!it.length) return DIST_EDITABLE && envioDe(s, F) ? '<div class="cam-l-t">Nada agregado · use + para sumar</div>' : `<div class="cam-l-t">Vacío${totT}</div>`;
  const fila = ([pid, n]) => `<div class="cam-l${+pid === S.dist.prod ? ' on' : ''}"><b>${n}</b> ${h(S.P[pid]?.nombre || '?')}</div>`;
  const act = it.find(([pid]) => +pid === S.dist.prod); const otros = it.filter(x => x !== act);
  const ver = (act ? [act] : []).concat(otros).slice(0, 3);
  return `<div class="cam-l-t">${camU(F, s)} u · ${it.length} ${it.length === 1 ? 'producto' : 'productos'}${totT}</div>${ver.map(fila).join('')}${it.length > 3 ? `<div class="cam-l mas">y ${it.length - 3} más</div>` : ''}`;
}
function camHead(F, s, pasado) {
  const [st, stT] = estadoDist(F, s); const u = pedidoUnidades(F, s);
  const der = st === 'armado' ? `<span class="cam-ok">✓ ${S.envOk ? 'Enviado' : 'Armado'}</span>` : st === 'listo' ? S.envOk ? '<span class="pill warn">Por enviar</span>' : '<span class="cam-ok">✓ Lista</span>' : '';
  const env = DIST_EDITABLE ? S.envios.filter(e => e.sucursal_id === s && e.fecha === F) : [];
  const envTxt = env.length ? `<div class="cam-env"><span class="muted small">Ya enviado: ${sum(env.map(e => sum(itemsEnvio(e).map(i => i.n))))} u · ${env.map(e => e.codigo).join(', ')}</span>${puedeDistribuir() ? `<button class="btn cam-edit" data-act="dEdEnv" data-v="${s}">Editar lo enviado</button>` : ''}</div>` : '';
  return `<b><span class="dot" style="background:${colorSuc(s)}"></span>${h(sucNombre(s))}</b>${der}${envTxt}`;
}
function camAccion(F, s, pasado) {
  const [st] = estadoDist(F, s);
  if (pasado) return '';
  if (S.envOk) return !porMandar(F).some(x => x.id === s) ? '' : `<button class="btn primary cam-btn" data-act="dEnviar" data-v="${s}">Enviar</button>${st === 'listo' && !misU(F, s) ? `<button class="btn cam-btn" data-act="dEditar" data-v="${s}">Volver a editar</button>` : ''}`;
  if (DIST_EDITABLE && S.borrOk) {
    const mias = sum(Object.values(S.miBorr[F]?.[s] || {}));
    const reg = mias ? `<div class="row cam-reg"><button class="btn cam-btn" data-act="dReg" data-v="${s}" data-e="1">Ya se entregó</button>${F < hoy() || envioDe(s, F) ? `<button class="btn primary cam-btn" data-act="dReg" data-v="${s}" data-e="0">Armar envío ahora</button>` : ''}</div>` : '';
    if (envioDe(s, F) || (F < hoy() && st !== 'listo')) return reg;
    if (st !== 'listo' && mias) return `<button class="btn primary cam-btn" data-act="dMandar" data-v="${s}">Mandar a armar</button>${reg}`;
  }
  const mias = S.borrOk && st === 'listo' ? sum(Object.values(S.miBorr[F]?.[s] || {})) : 0;
  if (mias) return `<div class="muted small" style="text-align:center">Usted tiene ${mias} u más sin mandar para esta sucursal.</div><button class="btn primary cam-btn" data-act="dMandar" data-v="${s}">Sumar mis ${mias} u</button>`;
  if (st === 'listo') return `<button class="btn cam-btn" data-act="dEditar" data-v="${s}">Volver a editar</button>`;
  if (st === 'armado' || !pedidoUnidades(F, s)) return '';
  return `<button class="btn primary cam-btn" data-act="dMandar" data-v="${s}">Mandar a armar</button>`;
}
const camAccionV = (F, s, pasado) => S.dist.vista !== 'camiones' ? camAccion(F, s, pasado)
  : estadoDist(F, s)[0] === 'listo' && (S.envOk || !(S.borrOk && sum(Object.values(S.miBorr[F]?.[s] || {})))) ? camAccion(F, s, pasado) : '';
function camPie(F, s, pid, b) {
  const v = S.pedidos[F]?.[s]?.[pid]; const r = R(s, pid);
  return pid == null ? '' : `<div class="cam-ctl"><button class="btn" data-act="dMenos" data-v="${s}" aria-label="Uno menos a ${h(sucNombre(s))}" ${b ? 'disabled' : ''}>−</button><input class="ped-in" data-ped="${s}|${pid}" inputmode="numeric" value="${v ?? ''}" placeholder="0" aria-label="Enviar ${h(S.P[pid]?.nombre)} a ${h(sucNombre(s))}" ${b ? 'disabled' : ''}><button class="btn" data-act="dMas" data-v="${s}" aria-label="Uno más a ${h(sucNombre(s))}" ${b ? 'disabled' : ''}>+</button></div>
   <div class="cam-r">Tiene ${r}<span id="camq-${s}">${v ? ' · queda con ' + (r + v) : ''}</span>${(() => { if (!DIST_EDITABLE) return ''; const n = sum(S.envios.filter(e => e.sucursal_id === s && e.fecha === F).flatMap(e => itemsEnvio(e).filter(i => i.pid === +pid).map(i => i.n))); return n ? ` · ya enviado ${n}` : ''; })()}</div>`;
}
function camItem(F, x) {
  const asig = sum(S.suc.map(s => S.pedidos[F]?.[s.id]?.[x.id] || 0)); const tot = camTotalDia(F, x.id);
  const over = tot != null && asig > tot; const listo = tot > 0 && asig === tot;
  return `<span class="cam-pn">${listo ? '<span class="cam-cero" aria-label="repartido todo">✓</span> ' : ''}${h(x.nombre)}${tot != null ? `<span class="cam-mini"><i style="width:${tot > 0 ? Math.min(100, asig / tot * 100) : 0}%"></i></span>` : ''}</span><span class="cam-pc ${over ? 'neg' : ''}">${tot == null ? (asig ? asig + ' u' : 'cocina') : asig + '/' + tot}</span>`;
}
function cuerpoCamiones(F, prods, pasado, bloq) {
  if (!prods.some(p => p.id === S.dist.prod)) S.dist.prod = prods[0]?.id ?? null;
  const pid = S.dist.prod; const p = S.P[pid];
  const lista = prods.map(x => `<button class="cam-it" id="cpl-${x.id}" data-act="dProd" data-v="${x.id}" aria-pressed="${x.id === pid}">${camItem(F, x)}</button>`).join('')
    || `<div class="muted small" style="padding:12px">${S.dist.buscar ? `Ningún producto se llama "${h(S.dist.buscar)}".` : 'No hay productos en esta categoría.'}</div>`;
  const libre = pid == null ? '' : esCocina(pid) ? 'Cocina: se prepara para ese día' : `<span id="camlibre">${camLibreTxt(F, pid)}</span>`;
  const camiones = S.suc.map(s => `<div class="camion ${envioDe(s.id, F) || listoDe(F, s.id) ? 'cam-listo' : ''}" id="cam-${s.id}" aria-pressed="${S.dist.ver === s.id}">
     <div class="cam-h" id="camh-${s.id}">${camHead(F, s.id, pasado)}</div>
     <button class="cam-svg" data-act="dVerCam" data-v="${s.id}" aria-label="Ver lo que lleva ${h(s.nombre)}">${camSVG(F, s.id)}</button>
     <div class="cam-tot" id="camu-${s.id}">${camLlevaTxt(F, s.id)}</div>
     ${camPie(F, s.id, pid, bloq(s.id))}<div id="cama-${s.id}">${camAccionV(F, s.id, pasado)}</div></div>`).join('');
  const ver = S.dist.ver && S.suc.some(s => s.id === S.dist.ver) ? S.dist.ver : null;
  const det = ver ? (() => { const f = Object.entries(S.pedidos[F]?.[ver] || {}).filter(([, n]) => +n > 0).map(([id, n]) => [S.P[id]?.nombre || '?', n]).sort((a, b) => a[0].localeCompare(b[0]));
    return `<div class="cam-det"><b><span class="dot" style="background:${colorSuc(ver)}"></span>Camión de ${h(sucNombre(ver))}</b> · ${pedidoUnidades(F, ver)} unidades<div class="cam-det-l">${f.map(([n, c]) => `<div>${c} × ${h(n)}</div>`).join('') || '<div class="muted">Vacío</div>'}</div></div>`; })() : '';
  return `<div class="cam-wrap"><div class="cam-lista" role="list">${lista}</div>
   <div><div class="cam-prod"><div><b>${p ? h(p.nombre) : 'Elija un producto'}</b> <span class="muted small">${libre}</span></div>${p && p.categoria_id === 'coc' ? `<input class="receta" data-receta="${p.id}" value="${h(S.recetas[F]?.[p.id] || '')}" placeholder="Receta del día (opcional)" ${pasado ? 'disabled' : ''} aria-label="Receta del día de ${h(p.nombre)}">` : ''}</div>
    <div class="cam-grid">${camiones}</div>${det}</div></div>`;
}
const apartadoOtros = pid => sum(Object.entries(S.apartado || {}).filter(([f]) => f >= hoy()).map(([, ap]) => +ap?.[pid] || 0));
const camLibreTxt = (F, pid) => { const n = libreBodega(pid, F); const o = apartadoOtros(pid); return (n < 0 ? `<span class="neg">faltan ${-n} en bodega</span>` : n + ' libres en bodega de ' + camTotalDia(F, pid)) + (o ? ` · ${o} apartadas por otra persona` : ''); };
// Control − número + (sin cuadros): el número se puede tocar para escribirlo
const pasoN = (su, pid, v, b, nom, grande) => `<div class="paso-n${grande ? ' grande' : ''}${v ? ' con' : ''}"><button data-act="dMenos" data-v="${su}" data-p="${pid}" aria-label="Uno menos" ${b ? 'disabled' : ''}>−</button><input data-ped="${su}|${pid}" inputmode="numeric" value="${v ?? ''}" placeholder="0" aria-label="${h(nom)}" ${b ? 'disabled' : ''}><button data-act="dMas" data-v="${su}" data-p="${pid}" aria-label="Uno más" ${b ? 'disabled' : ''}>+</button></div>`;
function cuerpoSucursal(F, prods, pasado, bloq, receta, inv) {
  const su = S.dist.suc; const [st, stT] = estadoDist(F, su); const b = bloq(su); const e = envioDe(su, F);
  const cards = prods.map(p => { const v = S.pedidos[F]?.[su]?.[p.id]; const r = R(su, p.id);
    return `<div class="ps-card${v ? ' con' : ''}"><div class="ps-n"><b>${h(p.nombre)}</b>${p.categoria_id === 'coc' ? receta(p) : ''}</div>
     <div class="ps-datos"><span class="ps-chip ${r > 0 ? 'has' : ''}">Tiene <b>${r}</b></span><span class="ps-chip">Bodega <b id="bd-${p.id}">${bodegaCelda(p.id, F, su)}</b></span></div>
     ${pasoN(su, p.id, v, b, 'Enviar ' + p.nombre + ' a ' + sucNombre(su))}
     <div class="ps-queda"><span class="muted">queda con</span> <b class="queda" id="tt-${su}-${p.id}" data-solo="1">${v ? r + v : ''}</b></div></div>`; }).join('');
  return `<div class="ps-top"><div class="ps-camion">${camSVG(F, su)}</div>
    <div class="ps-info"><h3 style="margin:0"><span class="dot" style="background:${colorSuc(su)}"></span>${h(sucNombre(su))}</h3>
     <div class="ps-big"><b id="tc-${su}">${pedidoUnidades(F, su) || 0}</b> unidades · <span id="psn-${su}">${camProdTxt(F, su)}</span></div>
     <span class="muted small">Tiene ahora: ${inv(su)}</span>
     <div class="row" style="gap:10px;align-items:center;margin-top:8px"><span class="pill ${st === 'listo' || st === 'armado' ? 'ok' : st === 'borrador' ? 'warn' : 'neutral'}">${stT}</span>${e ? `<span class="muted small mono">${h(e.codigo)}</span><button class="btn" data-act="irEnvios" data-v="${F}">Ver en Envíos</button>` : ''}<div id="cama-${su}" style="min-width:170px">${camAccion(F, su, pasado)}</div></div></div></div>
   <div class="ps-grid">${cards || '<div class="muted">No hay productos en esta categoría.</div>'}</div>`;
}
function cuerpoRevisar(F, pasado) {
  const hc = tandasHechas(F).filter(k => k !== 'coc');
  const grupo = pid => { if (esCocina(+pid)) return 'Cocina'; const pv = S.pp.filter(x => x.producto_id === +pid).map(x => x.proveedor_id);
    const id = S.ultProv?.[+pid] ?? pv.find(v => hc.includes(String(v))) ?? pv[0]; return id != null ? tandaNombre(id) || 'Otros' : 'Otros'; };
  const card = x => { const [st, stT] = estadoDist(F, x.id); const g = {};
    Object.entries(S.pedidos[F]?.[x.id] || {}).filter(([, n]) => +n > 0).forEach(([pid, n]) => (g[grupo(pid)] ||= []).push([S.P[pid]?.nombre || '?', +n]));
    const gs = Object.entries(g).sort((a, b) => a[0].localeCompare(b[0])).map(([nom, l]) => `<div class="rv-g"><div class="rv-gt">${h(nom)} <span class="muted">· ${sum(l.map(z => z[1]))} u</span></div>${l.sort((a, b) => a[0].localeCompare(b[0])).map(([n, c]) => `<div class="rv-l"><span>${h(n)}</span><b>${c}</b></div>`).join('')}</div>`).join('');
    return `<div class="rv-card ${st}"><div class="rv-h"><b><span class="dot" style="background:${colorSuc(x.id)}"></span>${h(x.nombre)}</b><span class="rv-u">${pedidoUnidades(F, x.id) || 0} u</span></div>
     ${st === 'listo' || st === 'armado' ? `<span class="pill ${S.envOk && st === 'listo' ? 'warn' : 'ok'}">${stT}</span>` : ''}${gs || '<div class="muted small">Vacío</div>'}<div id="cama-${x.id}">${camAccion(F, x.id, pasado)}</div></div>`; };
  return `<div class="rv-grid">${S.suc.map(card).join('')}</div>`;
}
function tjBarra(F, pid) {
  const tot = camTotalDia(F, pid) ?? Math.max(1, sum(S.suc.map(x => S.pedidos[F]?.[x.id]?.[pid] || 0)));
  if (!(tot > 0)) return '';
  return S.suc.map(x => { const n = S.pedidos[F]?.[x.id]?.[pid] || 0; return n ? `<i style="width:${Math.min(100, n / tot * 100)}%;background:${colorSuc(x.id)}" title="${h(x.nombre)}: ${n}"></i>` : ''; }).join('');
}
const tjBodegaTxt = (F, pid) => { const asig = sum(S.suc.map(x => S.pedidos[F]?.[x.id]?.[pid] || 0)); const tot = camTotalDia(F, pid);
  return tot == null ? `${asig} u · cocina` : `<span class="${asig > tot ? 'neg' : ''}">${asig} de ${tot}</span> en bodega`; };
function cuerpoTodas(F, prods, pasado, bloq, receta) {
  const cab = `<div class="tj-fila tj-cab"><div></div>${S.suc.map(x => { const [st] = estadoDist(F, x.id); return `<div class="tj-s"><span class="dot" style="background:${colorSuc(x.id)}"></span>${h(x.nombre)}${st === 'listo' || st === 'armado' ? ' <span class="cam-ok">✓</span>' : ''}</div>`; }).join('')}</div>`;
  const filas = prods.map(p => `<div class="tj-fila"><div class="tj-p"><b>${h(p.nombre)}</b><span class="tj-bar" id="tjbar-${p.id}">${tjBarra(F, p.id)}</span><span class="muted small" id="tjb-${p.id}">${tjBodegaTxt(F, p.id)}</span>${p.categoria_id === 'coc' ? receta(p) : ''}</div>
    ${S.suc.map(x => { const v = S.pedidos[F]?.[x.id]?.[p.id]; const r = R(x.id, p.id); return `<div class="tj-c" style="--c:${colorSuc(x.id)}">${pasoN(x.id, p.id, v, bloq(x.id), 'Enviar ' + p.nombre + ' a ' + x.nombre)}<span class="tj-r">tiene ${r}</span></div>`; }).join('')}</div>`).join('');
  const pie = `<div class="tj-fila tj-pie"><div><b>Unidades a enviar</b></div>${S.suc.map(x => `<div class="tj-s"><b id="tc-${x.id}">${pedidoUnidades(F, x.id) || 0}</b></div>`).join('')}</div>`;
  return `<div class="tj-wrap"><div class="tj">${cab}${filas || '<div class="muted" style="padding:12px">No hay productos en esta categoría.</div>'}${pie}</div></div>`;
}
function refrescarCamion(s, pid) {
  const F = S.dist.fecha; const pasado = (F < hoy() && !DIST_EDITABLE) || !puedeDistribuir();
  S.suc.forEach(x => { const hh = 34 * camFrac(F, x.id); const f = $(`camf-${x.id}`); if (!f) return;
    f.setAttribute('y', 44 - hh); f.setAttribute('height', hh);
    const c = $(`camc-${x.id}`); c.setAttribute('d', `M36 ${44 - hh / 2}H110M55 ${44 - hh}V44M80 ${44 - hh}V44`); c.setAttribute('opacity', hh > 8 ? 1 : 0); });
  const u = $(`camu-${s}`); if (u) u.innerHTML = camLlevaTxt(F, s);
  const hd = $(`camh-${s}`); if (hd) hd.innerHTML = camHead(F, s, pasado); const ca = $(`cama-${s}`); if (ca) ca.innerHTML = camAccionV(F, s, pasado);
  const v = S.pedidos[F]?.[s]?.[pid]; const qq = $(`camq-${s}`); if (qq) qq.textContent = v ? ' · queda con ' + (R(s, pid) + v) : '';
  const it = $(`cpl-${pid}`); if (it && S.P[pid]) it.innerHTML = camItem(F, S.P[pid]);
  const lb = $('camlibre'); if (lb && !esCocina(pid)) lb.innerHTML = camLibreTxt(F, pid);
}
function cargaCamion(s) {
  if (!camMover()) return; const d = $(`camd-${s}`), t = $(`camb-${s}`); if (!d || !t) return;
  d.animate([{ opacity: 0, transform: 'translateX(-14px)' }, { opacity: 1, transform: 'translateX(4px)', offset: .45 }, { opacity: 1, transform: 'translateX(18px)', offset: .75 }, { opacity: 0, transform: 'translateX(22px)' }], { duration: 520, easing: 'ease-out' });
  setTimeout(() => t.animate([{ transform: 'none' }, { transform: 'translateY(2px)' }, { transform: 'translateY(-1px)' }, { transform: 'none' }], { duration: 320 }), 380);
}
function sacudirCamion(s) { const c = $(`cam-${s}`); if (c && camMover()) c.animate([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], { duration: 220 }); }
const camGuardar = {};
function guardarLuego(F, s, pid) {
  const k = F + '|' + s + '|' + pid; clearTimeout(camGuardar[k]);
  camGuardar[k] = setTimeout(async () => { delete camGuardar[k]; try { await guardarPedido(s, pid, +(S.pedidos[F]?.[s]?.[pid] || 0), F); } catch (e) { toast('No se pudo guardar: ' + h(errMsg(e))); } }, 450);
}

function envioCard(e) {
  const items = itemsEnvio(e); const total = sum(items.map(i => i.n)); const recibido = e.estado === 'recibido' || e.estado === 'con_diferencia';
  let st = ST[e.estado] || h(e.estado), act = '';
  if (e.estado === 'armado') { st += ` <span class="muted small">armó ${h(e.armado_por || '')} · ${fCuando(e.armado_en)}</span>`; act = `<button class="btn danger" data-act="anularEnv" data-v="${e.id}">Anular</button><button class="btn primary" data-act="salirEnv" data-v="${e.id}">Salió de bodega</button>`; }
  else if (S.envOk && (e.estado === 'en_camino' || e.estado === 'entregado')) { st = `<span class="pill warn">Por recibir</span> <span class="muted small">por ${h(e.salio_por || '')} · ${fCuando(e.salio_en)}</span>`; act = (DIST_EDITABLE && puedeDistribuir() ? `<button class="btn" data-act="dEdEnv" data-v="${e.sucursal_id}" data-f="${e.fecha}">Editar</button>` : '') + `<button class="btn primary" data-act="qrEnv" data-v="${e.id}">${ICON.qr} Mostrar QR</button>`; }
  else if (e.estado === 'en_camino') { st += ` <span class="muted small">salió ${fCuando(e.salio_en)} · ${h(e.salio_por || '')}</span>`; act = `<button class="btn danger" data-act="anularEnv" data-v="${e.id}">Anular</button><button class="btn" data-act="dEntr" data-v="${e.id}">Marcar entregado</button><button class="btn primary" data-act="qrEnv" data-v="${e.id}">${ICON.qr} Mostrar QR</button>`; }
  else if (e.estado === 'entregado') { st += ` <span class="muted small">dejado ${fCuando(e.entregado_en)} · ${h(e.entregado_por || '')}</span>`; act = `<button class="btn danger" data-act="anularEnv" data-v="${e.id}">Anular</button><button class="btn primary" data-act="qrEnv" data-v="${e.id}">${ICON.qr} Mostrar QR</button>`; }
  else { st = stEnv(e) + ` <span class="muted small">${h((e.recibido_por || '').replace(/^Registrado por /, S.envOk ? 'por ' : 'Registrado por '))} · ${new Date(e.recibido_en) > new Date() ? 'entra ' : ''}${fCuando(e.recibido_en)}</span>`; if (S.envOk && DIST_EDITABLE && puedeDistribuir()) act = `<button class="btn" data-act="dEdEnv" data-v="${e.sucursal_id}" data-f="${e.fecha}">Editar</button>`; }
  const chips = items.map(i => { const d = recibido && i.r != null ? i.r - i.n : 0;
    return `<span class="chip ${d ? 'chip-bad' : ''}">${h(S.P[i.pid]?.nombre)} <b>×${i.n}</b>${d ? ` <span class="neg">llegó ${i.r}</span>` : ''}</span>`; }).join('');
  return `<div class="desp-card"><div class="desp-head"><div><b class="desp-suc">${h(sucNombre(e.sucursal_id))}</b> <span class="mono muted">${e.codigo}</span>${e.origen === 'extra' ? ' <span class="pill neutral">extra</span>' : ''}<div>${st}</div></div><div class="row">${act}</div></div>
    <div class="desp-items">${chips || `<span class="muted small">${e.paquetes?.length || 0} paquetes del sistema anterior</span>`}</div><span class="muted small">${items.length} productos · ${total} unidades</span></div>`;
}
/* ---------- Transferencias: una sucursal le da producto a otra (SQL 49). Central y tablet usan la misma lista ---------- */
const trM = () => S.mode === 'tablet' ? (S.t.view === 'tras' ? S.t.tr : null) : S.modal?.tipo === 'tras' ? S.modal : null;
const trPinta = () => S.mode === 'tablet' ? render() : renderModal();
const trItems = m => m.items.filter(i => +i.cant > 0).map(i => ({ producto_id: i.pid, cantidad: +i.cant }));
const trVale = m => !!(m.de && m.a && m.de !== m.a && m.items.length && m.items.every(i => +i.cant > 0));
const trFirma = (de, a, f, its) => [de, a, f, its.map(i => i.producto_id + ':' + i.cantidad).sort().join()].join('|');
const trIgual = (de, a, f, its, id) => (S.tras || []).find(x => x.id !== id && trFirma(x.de, x.a, x.fecha, x.traslado_items) === trFirma(de, a, f, its));
function trListaHTML(m) {
  const prods = S.mode === 'tablet' ? S.t.prods : activos(); const nom = pid => (S.mode === 'tablet' ? tProd(pid) : S.P[pid])?.nombre || 'Producto ' + pid;
  const b = norm(m.buscar || ''); const res = b ? prods.filter(p => !esLibre(p) && norm(p.nombre).includes(b) && !m.items.some(i => i.pid === p.id)).slice(0, 10) : [];
  return `<div class="ee-add"><input id="trbus" data-tr="bus" value="${h(m.buscar || '')}" placeholder="Buscar producto…" autocomplete="off" aria-label="Buscar producto">
    ${b ? `<div class="ee-res">${res.map(p => `<button class="ee-op" data-act="trAdd" data-v="${p.id}">${h(p.nombre)} <span class="muted small">${h(S.cats.find(c => c.id === p.categoria_id)?.nombre || '')}</span></button>`).join('') || '<span class="muted small" style="padding:9px 12px">No hay productos con ese nombre.</span>'}</div>` : ''}</div>
   ${m.items.length ? `<div class="ee-lista tr-lista">${m.items.map(i => `<div class="ee-fila"><span>${h(nom(i.pid))}</span><div class="row" style="gap:8px;flex-wrap:nowrap"><div class="paso-n con"><button data-act="trMenos" data-v="${i.pid}" aria-label="Uno menos">−</button><input data-tr="q|${i.pid}" inputmode="numeric" value="${h(i.cant)}" aria-label="Cantidad de ${h(nom(i.pid))}"><button data-act="trMas" data-v="${i.pid}" aria-label="Uno más">+</button></div><button class="linkbtn" data-act="trQuitar" data-v="${i.pid}" aria-label="Quitar ${h(nom(i.pid))}">×</button></div></div>`).join('')}</div>` : ''}`;
}
function abrirTras(id) {
  const x = id ? S.tras.find(z => z.id === +id) : null; const F = S.envF && S.envF <= hoy() ? S.envF : hoy();
  S.modal = { tipo: 'tras', id: x?.id ?? null, codigo: x?.codigo, de: x?.de || '', a: x?.a || '', fecha: x?.fecha || F, items: (x?.traslado_items || []).map(i => ({ pid: i.producto_id, cant: String(i.cantidad) })), buscar: '', busy: false, err: '' }; renderModal();
}
function htmlTras(m) {
  const sel = (k, l, otra) => `<div class="field" style="flex:1;min-width:150px"><label for="tr${k}">${l}</label><select id="tr${k}" data-tr="${k}"><option value="">Elija…</option>${S.suc.filter(s => s.id !== otra).map(s => `<option value="${s.id}"${s.id === m[k] ? ' selected' : ''}>${h(s.nombre)}</option>`).join('')}</select></div>`;
  const ig = trVale(m) ? trIgual(m.de, m.a, m.fecha, trItems(m), m.id) : null;
  return `<div class="overlay"><div class="modal wide" role="dialog" aria-modal="true" aria-label="Transferir entre sucursales"><h2>${m.id ? 'Corregir ' + h(m.codigo) : 'Transferir entre sucursales'}</h2>
   <div class="row" style="gap:12px;align-items:flex-end">${sel('de', 'Da', m.a)}${sel('a', 'Recibe', m.de)}<div class="field"><label for="trfecha">Fecha</label><input type="date" id="trfecha" data-tr="fecha" value="${m.fecha}" max="${hoy()}"></div></div>
   ${trListaHTML(m)}
   ${ig ? `<div class="flash warn small">Ya hay una igual ese día: ${h(ig.codigo)}, la registró ${h(ig.por)}.</div>` : ''}${m.err ? `<div class="err">${h(m.err)}</div>` : ''}
   <div class="row" style="justify-content:flex-end"><button class="btn" data-act="mCancel">Cancelar</button><button class="btn primary" id="trbtn" data-act="trGuardar" ${trVale(m) && !m.busy ? '' : 'disabled'}>${m.busy ? 'Guardando…' : 'Guardar'}</button></div></div></div>`;
}
function panelTras() {
  if (!S.trasOk) return ''; const puede = puedeDistribuir(); const l = S.tras.filter(x => x.fecha >= addDays(hoy(), -14));
  return `<section class="panel stack"><div class="row" style="justify-content:space-between;align-items:center;gap:10px"><h2 style="margin:0">Entre sucursales</h2>${puede ? '<button class="btn primary" data-act="trAbrir">+ Transferir</button>' : ''}</div>
   ${l.map(x => `<div class="desp-card"><div class="desp-head"><div><b class="desp-suc">${h(sucNombre(x.de))} → ${h(sucNombre(x.a))}</b> <span class="mono muted">${h(x.codigo)}</span>${trIgual(x.de, x.a, x.fecha, x.traslado_items, x.id) ? ' <span class="pill warn">Posible repetida</span>' : ''}<div class="muted small">${fFecha(x.fecha)} · ${h(x.por)}${x.desde === 'tablet' ? ' · tablet' : ''}</div></div>${puede ? `<div class="row"><button class="btn danger" data-act="trAnular" data-v="${x.id}">Anular</button><button class="btn" data-act="trEditar" data-v="${x.id}">Editar</button></div>` : ''}</div>
     <div class="desp-items">${x.traslado_items.map(i => `<span class="chip">${h(S.P[i.producto_id]?.nombre || '?')} <b>×${i.cantidad}</b></span>`).join('')}</div></div>`).join('')}</section>`;
}
// Cierre semanal: lo que dio y recibió la sucursal. La materia prima de Soho se lleva en Cascadas
function trasSemHTML(suc, L) {
  const inv = (s, pid) => s === 'soho' && esMP(S.P[pid]) && S.suc.some(x => x.id === 'cascadas') ? 'cascadas' : s;
  const f = (S.tras || []).filter(x => x.fecha >= L && x.fecha <= addDays(L, 6)).flatMap(x => x.traslado_items.map(i => ({ x, i, de: inv(x.de, i.producto_id), a: inv(x.a, i.producto_id) }))).filter(z => z.de === suc || z.a === suc);
  if (!f.length) return '';
  const lado = (tit, l, otra) => l.length ? `<div class="tr-lado"><b>${tit}</b>${l.map(z => `<div class="rv-l"><span>${h(S.P[z.i.producto_id]?.nombre || '?')} <span class="muted small">${otra(z)} · ${fFecha(z.x.fecha)}</span></span><b>${z.i.cantidad}</b></div>`).join('')}</div>` : '';
  return `<section class="panel stack"><h2 style="margin:0">Entre sucursales</h2><div class="tr-sem">${lado('Dio', f.filter(z => z.de === suc), z => 'a ' + h(sucNombre(z.x.a)))}${lado('Recibió', f.filter(z => z.a === suc), z => 'de ' + h(sucNombre(z.x.de)))}</div></section>`;
}
/* Tablet: lo que esta sucursal le da a otra */
const nuevoTr = () => ({ de: S.t.suc, a: '', items: [], buscar: '', client: uuid(), err: '' });
function tTras() {
  const m = S.t.tr ||= nuevoTr(); const otras = (S.t.sucs || []).filter(s => s.id !== S.t.suc);
  const hist = [...S.t.queue.filter(x => x.tipo === 'tr').map(x => x.local), ...(S.t.tras || [])];
  return `<button class="back" data-act="tview" data-v="home">← Inicio</button><div><h1>Dar a otra sucursal</h1></div>
   <div class="mer-paso"><span class="mer-num">1</span><b>¿A cuál sucursal?</b></div>
   <div class="mer-motivos" role="radiogroup" aria-label="Sucursal que recibe">${otras.map(s => `<button role="radio" aria-checked="${m.a === s.id}" class="mer-mot ${m.a === s.id ? 'on' : ''}" data-act="trSuc" data-v="${s.id}">${h(s.nombre)}</button>`).join('')}</div>
   <div class="mer-paso"><span class="mer-num">2</span><b>¿Qué productos y cuántos?</b></div>
   ${trListaHTML(m)}
   ${m.err ? `<div class="err">${h(m.err)}</div>` : ''}
   <div class="sticky-foot"><button class="tbtn ghost" data-act="tview" data-v="home">Cancelar</button><button class="tbtn primary" id="trbtn" data-act="trEnviar" style="margin-left:auto" ${trVale(m) ? '' : 'disabled'}>Guardar con mi PIN</button></div>
   ${hist.length ? `<section class="mer-hist"><h3>Lo que dio estos días</h3>${hist.map(x => `<div class="mer-li"><div><b>${x.traslado_items.map(i => i.cantidad + ' × ' + h(tProd(i.producto_id).nombre)).join(', ')}</b><span class="muted small">a ${h((S.t.sucs || []).find(s => s.id === x.a)?.nombre || x.a)} · ${h(x.por)} · ${fCuando(x.en)}</span></div>${x.anulado_en ? '<span class="pill neutral">Anulada</span>' : x.id ? '' : '<span class="pill warn">Sin enviar</span>'}</div>`).join('')}</section>` : ''}`;
}
// Envío extra (emergencia): se arma aquí aunque la sucursal ya tenga su envío del día
const extExceso = () => Object.entries(S.ext.qty).filter(([pid, n]) => +n > 0 && !esCocina(+pid) && +n > (S.stock[pid]?.sueltas ?? 0)).map(([pid]) => +pid);
function extBoton() { const X = S.ext; const n = Object.values(X.qty).filter(v => +v > 0).length; const ex = S.negOk ? 0 : extExceso().length;
  const ok = n && X.suc && (X.motivo || '').trim().length >= 3 && !ex;
  return `<button class="btn primary" id="extbtn" data-act="extArmar" ${ok ? '' : 'disabled'}>${!n ? 'Agregue productos' : ex ? 'No alcanza en bodega' : !X.suc ? 'Elija la sucursal' : (X.motivo || '').trim().length < 3 ? 'Escriba el motivo' : (S.envOk ? 'Enviar (' : 'Armar envío extra (') + n + (n === 1 ? ' producto)' : ' productos)')}</button>`; }
const extFila = p => { const v = S.ext.qty[p.id] ?? ''; const bod = S.stock[p.id]?.sueltas ?? 0; const coc = esCocina(p.id);
  return `<tr><td>${h(p.nombre)}</td><td class="r">${coc ? '<span class="muted small">cocina</span>' : `<span class="${bod <= 0 ? 'neg' : ''}">${Math.max(0, bod)}</span>`}</td><td class="r"><input class="ped-in ${!coc && +v > bod ? 'over' : ''}" data-ext="${p.id}" inputmode="numeric" value="${h(v)}" placeholder="0" aria-label="Mandar ${h(p.nombre)}"></td></tr>`; };
function panelExtra(F) {
  const X = S.ext; const pasado = F < hoy();
  if (!X.abierto) return `<section class="panel"><div class="row" style="justify-content:space-between;align-items:center;gap:10px"><h2 style="margin:0">Envío extra</h2>${pasado ? '' : `<button class="btn primary" data-act="extAbrir">+ Nuevo envío extra</button>`}</div></section>`;
  const elegidos = activos().filter(p => +X.qty[p.id] > 0 || X.qty[p.id] === '');
  const res = X.buscar ? activos().filter(p => norm(p.nombre).includes(norm(X.buscar)) && !elegidos.includes(p)).slice(0, 12) : [];
  return `<section class="panel stack"><div class="row" style="justify-content:space-between;align-items:center"><h2 style="margin:0">Nuevo envío extra · ${fFecha(F)}</h2><button class="btn" data-act="extCerrar">Cancelar</button></div>
   <div class="row" style="gap:12px;flex-wrap:wrap;align-items:flex-end">
    <div class="field"><label for="extsuc">Sucursal</label><select id="extsuc" data-key="ext.suc"><option value="">Elija…</option>${S.suc.map(x => `<option value="${x.id}"${x.id === X.suc ? ' selected' : ''}>${h(x.nombre)}</option>`).join('')}</select></div>
    <div class="field" style="flex:1;min-width:220px"><label for="extmotivo">Motivo</label><input id="extmotivo" data-key="ext.motivo" value="${h(X.motivo)}" placeholder="Ej.: se les acabó el agua al mediodía"></div></div>
   <div class="field"><label for="extbuscar">Agregar producto</label><input id="extbuscar" data-buscar="ext" value="${h(X.buscar)}" placeholder="Buscar producto…" autocomplete="off" style="max-width:360px"></div>
   ${res.length ? `<div class="chips">${res.map(p => `<button class="chip" data-act="extAdd" data-v="${p.id}">+ ${h(p.nombre)}</button>`).join('')}</div>` : X.buscar ? '<span class="muted small">No hay productos con ese nombre.</span>' : ''}
   ${elegidos.length ? `<div class="tbl-wrap ped-suc"><table><thead><tr><th>Producto</th><th class="r">En bodega</th><th class="r">Mandar</th></tr></thead><tbody>${elegidos.map(extFila).join('')}</tbody></table></div>` : '<div class="note">Busque y agregue los productos que va a mandar.</div>'}
   <div id="extaviso">${extAviso()}</div>
   <div class="row" style="justify-content:flex-end">${extBoton()}</div></section>`;
}
const extAviso = () => { const ex = extExceso(); if (S.negOk && ex.length) return avisoNeg(ex.map(pid => `${h(S.P[pid]?.nombre)} (hay ${S.stock[pid]?.sueltas ?? 0})`)); return ex.length ? `<div class="err small">No alcanza en bodega: ${ex.map(pid => `${h(S.P[pid]?.nombre)} (hay ${Math.max(0, S.stock[pid]?.sueltas ?? 0)})`).join(', ')}. Registre primero el ingreso a bodega.</div>` : ''; };
function vEnvios() {
  const F = S.envF || hoy();
  const delDia = S.envios.filter(e => e.fecha === F);
  const pendientes = S.envios.filter(e => e.fecha !== F && ['armado', 'en_camino', 'entregado'].includes(e.estado)).sort((a, b) => a.fecha.localeCompare(b.fecha));
  const sinArmar = (S.envOk ? porMandar(F) : S.suc.filter(s => pedidoUnidades(F, s.id) > 0 && !envioDe(s.id, F))).map(s => s.nombre);
  return head('Bodega central · Operación', 'Envíos', S.envOk ? 'Lo que ya se mandó a cada sucursal.' : 'Cada envío pasa por: armado en bodega → salió → entregado → la sucursal lo recibe escaneando el QR y contando lo que llegó (sin ver las cantidades). Si no cuadra, aparece aquí en rojo.') + pasos('envios', F) + `
  <section class="panel stack"><div class="row" style="justify-content:space-between">${selFecha('envF', F)}${S.envOk && delDia.length ? `<button class="btn" data-act="hojaEmp" data-v="${F}">Hoja para empacar</button>` : `<span class="muted small">${delDia.length} envío(s)</span>`}</div>
   ${delDia.map(envioCard).join('') || '<div class="note">No hay envíos para este día.</div>'}
   ${sinArmar.length ? `<div class="flash warn small">${S.envOk ? 'Falta enviar' : 'Falta armar'}: ${sinArmar.map(h).join(', ')}. <button class="linkbtn" data-act="${S.envOk ? 'irDist' : 'irArmar'}" data-v="${F}">${S.envOk ? 'Ir a Distribución' : 'Ir a armar'}</button></div>` : ''}</section>
  ${panelExtra(F)}
  ${panelTras()}
  ${pendientes.length ? `<section class="panel stack"><div class="panel-h" style="margin:0"><h2>Otros días sin recibir</h2></div>
   ${pendientes.map(e => `<div class="row small" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:8px 0"><span><b>${fFecha(e.fecha)}</b> · ${h(sucNombre(e.sucursal_id))} <span class="mono muted">${e.codigo}</span></span><span>${ST[e.estado]} <button class="linkbtn" data-act="irEnvios" data-v="${e.fecha}">Ver</button></span></div>`).join('')}</section>` : ''}
  <section class="panel"><div class="panel-h"><h2>Historial · últimas dos semanas</h2></div><div class="tbl-wrap"><table><thead><tr><th>Envío</th><th>Para el</th><th>Sucursal</th><th>Salió</th><th class="r">Productos</th><th>Estado</th><th>Recibió</th></tr></thead><tbody>
  ${S.envios.filter(e => e.fecha <= hoy()).map(e => { const it = itemsEnvio(e); const dif = it.filter(i => i.r != null && i.r !== i.n).length;
    return `<tr><td class="mono"><button class="linkbtn" data-act="irEnvios" data-v="${e.fecha}">${e.codigo}</button></td><td>${fFecha(e.fecha)}</td><td><b>${h(sucNombre(e.sucursal_id))}</b></td><td>${e.salio_en ? fCuando(e.salio_en) + '<br><span class="muted small">' + h(e.salio_por || '') + '</span>' : '<span class="muted">—</span>'}</td><td class="r">${it.length}${dif ? ` <span class="neg">(${dif} no cuadra)</span>` : ''}</td><td>${stEnv(e)}</td><td>${e.recibido_por ? h(e.recibido_por) + '<br><span class="muted small">' + fCuando(e.recibido_en) + '</span>' : '<span class="muted">—</span>'}</td></tr>`; }).join('') || '<tr><td colspan="7" class="muted">Sin envíos.</td></tr>'}
  </tbody></table></div></section>`;
}
const QR_LIB = 'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js';
// Dibuja el QR en un canvas con módulos de tamaño entero y margen blanco (necesario para que las cámaras lo lean)
function qrCanvas(texto, px = 260) {
  const q = window.qrcode(0, 'M'); q.addData(texto); q.make();
  const n = q.getModuleCount(), Q = 4, m = Math.max(4, Math.floor(px / (n + 2 * Q))), W = (n + 2 * Q) * m;
  const c = document.createElement('canvas'); c.width = c.height = W; const x = c.getContext('2d');
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, W); x.fillStyle = '#000000';
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) x.fillRect((k + Q) * m, (r + Q) * m, m, m);
  c.style.width = c.style.height = px + 'px'; c.style.imageRendering = 'pixelated';
  return c;
}
const ICON_WA = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>';
// Imagen del QR (con código y sucursal) para mandarla al repartidor por WhatsApp. No lleva cantidades.
async function compartirQR(id) {
  const e = S.envios.find(x => x.id === +id); if (!e) return;
  const qc = document.querySelector('#qrimg canvas'); if (!qc) { toast('Espere a que aparezca el QR.'); return; }
  const suc = sucNombre(e.sucursal_id); const F = e.fecha ? fFecha(e.fecha) : '';
  const W = 600, H = 760, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); x.imageSmoothingEnabled = false; x.drawImage(qc, 80, 50, 440, 440);
  x.textAlign = 'center'; x.fillStyle = '#1d3326'; x.font = 'bold 64px monospace'; x.fillText(e.codigo, W / 2, 580);
  x.fillStyle = '#222222'; x.font = '34px sans-serif'; x.fillText('Para ' + suc + (F ? ' · ' + F : ''), W / 2, 640);
  x.fillStyle = '#666666'; x.font = '24px sans-serif'; x.fillText('Muéstrelo en la tablet de la sucursal al llegar', W / 2, 700);
  const blob = await new Promise(r => c.toBlob(r, 'image/png'));
  const texto = `Envío ${e.codigo} para ${suc}${F ? ' (' + F + ')' : ''}. Al llegar, muestre este QR en la tablet de la sucursal. Si no lo lee, que escriban el código ${e.codigo}.`;
  const file = new File([blob], e.codigo + '.png', { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], text: texto }); return; } catch (err) { if (err?.name === 'AbortError') return; }
  }
  // Si el equipo no permite compartir la imagen: se descarga y se abre WhatsApp con el mensaje
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  window.open('https://wa.me/?text=' + encodeURIComponent(texto), '_blank', 'noopener');
  toast('Se descargó la imagen del QR. En el chat de WhatsApp que se abrió, elija al repartidor y adjunte la imagen.');
}
async function mostrarQR(id) {
  const e = S.envios.find(x => x.id === +id); if (!e) return;
  S.modal = { tipo: 'info', titulo: 'Envío ' + e.codigo, html: `<div class="qr-box"><div id="qrimg" class="qr-img" aria-label="Código QR del envío ${h(e.codigo)}"><span class="muted">Generando QR…</span></div>
    <div class="qr-cod mono">${h(e.codigo)}</div><p style="margin:0">Para <b>${h(sucNombre(e.sucursal_id))}</b> · ${itemsEnvio(e).length} productos</p>
    <button class="btn primary wa-btn" data-act="qrWa" data-v="${e.id}">${ICON_WA} Enviar al repartidor por WhatsApp</button>
    </div>` };
  renderModal();
  try { await cargarScript(QR_LIB); const box = $('qrimg'); if (!box) return; box.innerHTML = '';
    box.appendChild(qrCanvas(urlEnvio(e.codigo), 260)); }
  catch { const box = $('qrimg'); if (box) box.innerHTML = '<span class="err">No se pudo generar el QR (sin internet). La sucursal puede escribir el código.</span>'; }
}

function vSuper() {
  const own = isOwner(); const lun = lunesDe(hoy()); const hoyV = S.visitas.find(v => v.fecha === hoy());
  const strip = DAYS.map((d, i) => { const f = addDays(lun, i); const v = S.visitas.find(x => x.fecha === f); const esHoy = f === hoy();
    return `<div class="wk ${esHoy ? 'today' : ''}"><span class="d">${DAYN[i].slice(0, 3)}${esHoy ? ' · hoy' : ''}</span><b>${v ? h(sucNombre(v.sucursal_id)) : (f < hoy() ? 'Sin visita' : esHoy ? 'Pendiente' : '—')}</b>${v ? `<span class="pill ${visitOk(v) < v.visita_respuestas.length ? 'warn' : 'ok'}">${visitOk(v)} de ${v.visita_respuestas.length} bien</span>` : ''}</div>`; }).join('');
  let today;
  if (S.visit) {
    const V = S.visit; const answered = S.checklist.every(c => V.res[c.id]); const counted = V.conteo.every(pid => V.counts[pid] !== undefined && V.counts[pid] !== '');
    today = `<div class="stack"><div class="panel-h" style="margin:0"><h2>Visita a ${h(sucNombre(V.suc))}</h2><button class="btn" data-act="vCancel">Cancelar</button></div>
     <div>${S.checklist.map(c => `<div class="ck"><span>${h(c.texto)}</span><div class="okbad"><button data-act="ck" data-i="${c.id}" data-v="ok" aria-pressed="${V.res[c.id] === 'ok'}">Bien</button><button data-act="ck" data-i="${c.id}" data-v="mal" aria-pressed="${V.res[c.id] === 'mal'}">Hay problema</button></div>${V.res[c.id] === 'mal' ? `<input data-key="visit.notes.${c.id}" value="${h(V.notes[c.id] || '')}" placeholder="¿Qué encontró? ¿Qué se hizo?">` : ''}</div>`).join('')}</div>
     <div class="stack" style="gap:6px"><h3>Conteo sorpresa</h3>
     ${V.conteo.map(pid => `<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:8px 0">${prodCell(S.P[pid])}${stepper('visit.counts.' + pid, V.counts[pid])}</div>`).join('')}</div>
     <button class="btn primary" data-act="vFinish" ${answered && counted ? '' : 'disabled'}>${answered && counted ? 'Terminar visita' : 'Responda todo el checklist y el conteo'}</button></div>`;
  } else if (hoyV) {
    today = `<div class="stack"><h2>Hoy: ${h(sucNombre(hoyV.sucursal_id))}</h2><p class="muted" style="margin:0">${h(hoyV.supervisor)} terminó la visita a las ${fHora(hoyV.hecha_en)}. ${visitOk(hoyV)} de ${hoyV.visita_respuestas.length} puntos bien.</p>
     ${hoyV.visita_respuestas.filter(r => !r.ok).map(r => `<div class="err">${h(r.item)}${r.nota ? ': ' + h(r.nota) : ''}</div>`).join('')}
     <div class="note">Conteo sorpresa: ${hoyV.visita_conteos.map(c => { const d = c.contado - c.sistema; return `${h(S.P[c.producto_id]?.nombre)} ${d === 0 ? 'cuadra' : `<b class="${d < 0 ? 'neg' : 'pos'}">${d > 0 ? '+' : ''}${d}</b>`}`; }).join(' · ')}</div></div>`;
  } else {
    const sorted = S.suc.slice().sort((a, b) => (ultimaVisita(a.id)?.fecha || '0').localeCompare(ultimaVisita(b.id)?.fecha || '0')); const sug = sorted[0]?.id;
    today = `<div class="stack"><h2>Visita de hoy</h2>
     <div class="tbl-wrap"><table><tbody>${sorted.map(s => { const lv = ultimaVisita(s.id); return `<tr><td><b>${h(s.nombre)}</b>${s.id === sug ? ' <span class="pill bad">Sugerida</span>' : ''}</td><td class="muted">${lv ? `Última: ${fFecha(lv.fecha)} · hace ${diasDesde(lv.fecha)} días` : 'Más de un mes'}</td><td class="r"><button class="btn ${s.id === sug ? 'primary' : ''}" data-act="vStart" data-v="${s.id}">Empezar</button></td></tr>`; }).join('')}</tbody></table></div></div>`;
  }
  const hist = S.visitas.slice(0, 20).map(v => { const probs = v.visita_respuestas.filter(r => !r.ok);
    return `<tr><td>${fFecha(v.fecha)}</td><td><b>${h(sucNombre(v.sucursal_id))}</b></td><td>${h(v.supervisor)}</td><td><span class="pill ${probs.length ? 'warn' : 'ok'}">${visitOk(v)} de ${v.visita_respuestas.length}</span></td><td class="small">${probs.map(r => h(r.nota || r.item)).join('<br>') || '<span class="muted">—</span>'}</td><td class="small">${v.visita_conteos.map(c => { const d = c.contado - c.sistema; return `${h(S.P[c.producto_id]?.nombre)} ${d === 0 ? '<span class="muted">cuadra</span>' : `<b class="${d < 0 ? 'neg' : 'pos'}">${d > 0 ? '+' : ''}${d}</b>`}`; }).join('<br>')}</td></tr>`; }).join('');
  return head('Supervisión', 'Visitas a sucursales', 'Cada día se visita una sucursal: se revisa el checklist y se hace un conteo sorpresa de algunos productos.') + `
  <div class="week-strip">${strip}</div>
  <div class="grid2"><section class="panel">${today}</section>
   <section class="panel stack"><div class="panel-h" style="margin:0"><h2>Checklist</h2>${DEMO ? '' : `<span class="muted">${own ? 'Se usa en todas las sucursales' : 'Lo define la dueña'}</span>`}</div>
    <div>${S.checklist.map(c => `<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:9px 0;flex-wrap:nowrap"><span>${h(c.texto)}</span>${own && !S.visit ? `<button class="x" data-act="ckDel" data-v="${c.id}" aria-label="Quitar">×</button>` : ''}</div>`).join('')}</div>
    ${own && !S.visit ? `<div class="row"><input id="newitem" data-key="newItem" value="${h(S.newItem)}" placeholder="Nuevo punto a revisar" style="flex:1;min-width:0"><button class="btn" data-act="ckAdd">Agregar</button></div>` : ''}
   </section></div>
  <section class="panel"><div class="panel-h"><h2>Historial de visitas</h2></div><div class="tbl-wrap"><table><thead><tr><th>Fecha</th><th>Sucursal</th><th>Supervisor</th><th>Resultado</th><th>Problemas</th><th>Conteo sorpresa</th></tr></thead><tbody>${hist || '<tr><td colspan="6" class="muted">Sin visitas.</td></tr>'}</tbody></table></div></section>`;
}

function vSemana() {
  if (!S.sem.rows && !S.sem.cargando) { cargarSemana(); }
  const L = S.sem.lunes || addDays(lunesDe(hoy()), -7); const fin = addDays(L, 6);
  const rows = S.sem.rows || [];
  const tot = { cEnv: 0, cIni: 0 }; rows.forEach(r => { const c = S.costos[r.producto_id] || 0; tot.cEnv += r.entTodo * c; tot.cIni += r.ini * c; });
  const cuadro = isOwner() && S.sem.modo === 'cuadro';
  const actual = L === lunesDe(hoy());
  return head(`Semana del ${fFecha(L)} al ${fFecha(fin)}`, 'Cierre semanal', 'Se arma solo con los envíos recibidos y los cierres diarios. El sobrante de un producto cubre el faltante de otro; el neto es lo que realmente falta.',
    `<div class="week-nav"><button class="btn" data-act="semPrev" aria-label="Semana anterior">‹</button><button class="btn" data-act="semNext" aria-label="Semana siguiente" ${actual ? 'disabled' : ''}>›</button></div>`) + `
  <div class="chips">${S.suc.map(s => `<button class="chip" data-act="wsuc" data-v="${s.id}" aria-pressed="${S.sem.suc === s.id}">${h(s.nombre)}</button>`).join('')}</div>
  ${S.sem.cargando ? '<div class="note">Calculando la semana…</div>' : `
  ${resultadoSemHTML(rows)}
  ${trasSemHTML(S.sem.suc, L)}
  ${semDet('cuadro', isOwner() ? 'Cuadro completo' : 'Todos los productos', isOwner() ? `Costo enviado ${m2(tot.cEnv)} · Inventario inicial ${m2(tot.cIni)}` : '', () => `${isOwner() ? `<div class="seg2" role="group" aria-label="Vista"><button data-act="wmode" data-v="resumen" aria-pressed="${!cuadro}">Vista resumida</button><button data-act="wmode" data-v="cuadro" aria-pressed="${cuadro}">Cuadro completo</button></div>` : ''}${cuadro ? semCuadro(rows) : semResumida(rows)}`)}`}`;
}
function semResumida(rows) {
  const by = Object.fromEntries(rows.map(r => [r.producto_id, r]));
  return `<div class="tbl-wrap"><table style="font-size:14px"><thead><tr><th>Producto</th><th class="r">Inicial</th><th class="r">Entró</th>${DAYS.map(d => `<th class="r">${d}</th>`).join('')}${rows.some(r => r.extra) ? '<th class="r">Semanal</th>' : ''}<th class="r">Vendido</th><th class="r">Merma</th><th class="r">Debía quedar</th><th class="r">Quedó</th><th class="r">Dif.</th>${isOwner() ? '<th class="r">Dif. $</th>' : ''}</tr></thead><tbody>
  ${porHoja(S.prods.filter(p => by[p.id] && enGrupo(p.id))).map(([sec, l]) => `<tr class="cat-row"><td colspan="18">${h(sec)}</td></tr>` + l.map(p => { const r = by[p.id]; const cost = S.costos[p.id]; const cls = r.dif < 0 ? 'neg' : r.dif > 0 ? 'pos' : '';
    return `<tr><td style="white-space:nowrap">${h(p.nombre)}${isOwner() && cost == null ? ' <span class="pill warn">sin costo</span>' : ''}</td><td class="r">${r.ini}</td><td class="r">${r.entTodo || '<span class="muted">0</span>'}</td>${r.ven.map((x, i) => `<td class="r muted">${i < r.n ? x : '·'}</td>`).join('')}${rows.some(r => r.extra) ? `<td class="r muted">${r.extra || '·'}</td>` : ''}<td class="r"><b>${r.venT}</b></td><td class="r">${r.merma || '<span class="muted">0</span>'}</td><td class="r">${r.esperado}</td><td class="r">${r.contado}</td><td class="r ${cls}">${r.dif ? (r.dif > 0 ? '+' : '') + r.dif : '<span class="muted">0</span>'}</td>${isOwner() ? `<td class="r ${cls}">${r.dif ? moneyS(r.dif * (cost || 0)) : '<span class="muted">—</span>'}</td>` : ''}</tr>`; }).join('')).join('')}
  </tbody></table></div>`;
}
function semCuadro(rows) {
  const by = Object.fromEntries(rows.map(r => [r.producto_id, r])); const z = v => v ? v : '<span class="muted">0</span>'; const mz = v => v ? money(v) : '<span class="muted">—</span>';
  const G = { ent: 0, vcalc: 0, cinta: 0, dif: 0, cEnv: 0, cIni: 0 };
  const body = porHoja(S.prods.filter(p => by[p.id] && enGrupo(p.id))).map(([sec, l]) => {
    const T = { ent: 0, vcalc: 0, cinta: 0, dif: 0, cEnv: 0, cIni: 0 };
    const trs = l.map(p => {
      const r = by[p.id]; const cost = S.costos[p.id] || 0; const vcalc = r.ini + r.entT - r.contado - r.merma; const cinta = r.venT; const dif = cinta - vcalc;
      const x = { ent: r.entTodo, vcalc, cinta, dif, cEnv: r.entTodo * cost, cIni: r.ini * cost }; for (const k in T) { T[k] += x[k]; G[k] += x[k]; }
      let prev = r.ini; const days = r.ent.map((e, d) => { const ini = prev, ve = r.ven[d], rest = ini + e - ve; prev = rest; return d < r.n ? `<td class="d0">${ini}</td><td>${z(e)}</td><td>${z(ve)}</td><td class="muted">${rest}</td>` : `<td class="d0 muted">·</td><td>${e ? e : '<span class="muted">·</span>'}</td><td class="muted">·</td><td class="muted">·</td>`; }).join('');
      const cls = dif < 0 ? 'neg' : dif > 0 ? 'pos' : '';
      return `<tr><td class="stick">${h(p.nombre)}</td><td class="d0">${r.ini}</td><td><span class="muted">0</span></td>${days}<td class="d0"><b>${r.contado}</b></td><td>${x.ent}</td><td>${vcalc}</td><td>${cinta}</td><td class="${cls}">${dif ? (dif > 0 ? '+' : '') + dif : '<span class="muted">0</span>'}</td><td class="d0">${S.costos[p.id] == null ? '<span class="pill warn">sin costo</span>' : money(S.costos[p.id])}</td><td>${mz(x.cEnv)}</td><td>${mz(x.cIni)}</td><td><b>${mz(x.cEnv + x.cIni)}</b></td></tr>`;
    }).join('');
    return `<tr class="cat-row"><td class="stick">${h(sec)}</td><td colspan="39"></td></tr>${trs}<tr class="sub"><td class="stick">Total ${h(sec.toLowerCase())}</td><td colspan="30" class="d0"></td><td class="d0"></td><td>${T.ent}</td><td>${T.vcalc}</td><td>${T.cinta}</td><td class="${T.dif < 0 ? 'neg' : ''}">${T.dif}</td><td class="d0"></td><td>${money(T.cEnv)}</td><td>${money(T.cIni)}</td><td>${money(T.cEnv + T.cIni)}</td></tr>`;
  }).join('');
  return `<div class="tbl-wrap xl"><table><thead><tr><th rowspan="2" class="stick">Producto</th><th rowspan="2" class="d0">Inv. inicial</th><th rowspan="2">Faltante</th>${DAYN.map(d => `<th colspan="4" class="dayh d0">${d}</th>`).join('')}<th rowspan="2" class="d0">Inventario final</th><th rowspan="2">Entrada total</th><th rowspan="2">Venta total</th><th rowspan="2">Venta cinta</th><th rowspan="2">Diferencia</th><th rowspan="2" class="d0">Precio de costo</th><th rowspan="2">Total costo enviado</th><th rowspan="2">Total costo inv. inicial</th><th rowspan="2">Total costo semanal</th></tr>
  <tr>${DAYN.map(() => `<th class="d0">Inicia</th><th>Entra</th><th>Venta</th><th>Restante</th>`).join('')}</tr></thead>
  <tbody>${body}<tr class="sub grand"><td class="stick">Total ${{ mp: 'materia prima', ret: 'retail', com: 'comida' }[semGrupo()] || 'semana'}</td><td colspan="30" class="d0"></td><td class="d0"></td><td>${G.ent}</td><td>${G.vcalc}</td><td>${G.cinta}</td><td class="${G.dif < 0 ? 'neg' : ''}">${G.dif}</td><td class="d0"></td><td>${money(G.cEnv)}</td><td>${money(G.cIni)}</td><td>${money(G.cEnv + G.cIni)}</td></tr></tbody></table></div>`;
}

const volverBanner = () => S.volver === 'compras' ? `<div><button class="btn" data-act="volver">← Volver al pedido</button></div>` : '';
/* ---------- productos de cada proveedor ---------- */
const provProds = id => S.pp.filter(x => x.proveedor_id === +id).map(x => S.P[x.producto_id]).filter(p => p && p.activo).sort((a, b) => a.nombre.localeCompare(b.nombre));
async function ligarProd(prov, pid) {
  if (!S.ppOk || !prov || S.pp.some(x => x.proveedor_id === +prov && x.producto_id === +pid)) return;
  S.pp.push({ proveedor_id: +prov, producto_id: +pid });
  const { error } = await sb.from('proveedor_productos').insert({ proveedor_id: +prov, producto_id: +pid });
  if (error && !/duplicate|unique/i.test(error.message)) { S.pp = S.pp.filter(x => !(x.proveedor_id === +prov && x.producto_id === +pid)); toast('No se pudo guardar en la lista del proveedor'); render(); }
}
function ocFila(p, O) {
  const en = +O.qty[p.id] > 0;
  return `<tr class="${en ? 'oc-en' : ''}"><td>${prodCell(p)}</td><td class="r num">${S.stock[p.id]?.sueltas ?? 0}</td><td class="r muted">${S.costos[p.id] == null ? '—' : money(S.costos[p.id])}</td><td class="r">${en ? `<span class="oc-ya">✓ ${O.qty[p.id]} en el pedido</span>` : `<button class="btn" data-act="ocAdd" data-v="${p.id}">+ Agregar</button>`}</td></tr>`;
}
function ocIzq(O, editando, provsOrd) {
  const sel = editando ? +O.prov : +O.sel || null;
  const tabla = (lista, vacio) => `<div class="tbl-wrap" style="max-height:56vh;overflow:auto"><table><thead><tr><th>Producto</th><th class="r">En bodega</th><th class="r">Costo</th><th class="r"></th></tr></thead><tbody>
    ${lista.map(p => ocFila(p, O)).join('') || `<tr><td colspan="4" class="muted">${vacio}</td></tr>`}</tbody></table></div>`;
  if (!sel) {
    const ps = provsOrd.filter(p => !O.pbus || norm(p.nombre).includes(norm(O.pbus)));
    return `<div class="stack" style="min-width:0"><span class="eyebrow">1 · Elija el proveedor</span>
     <input id="ocpbus" data-buscar="ocp" value="${h(O.pbus)}" placeholder="Buscar proveedor…" autocomplete="off">
     <div class="prov-picks">${ps.map(p => { const n = provProds(p.id).length; return `<button class="prov-pick" data-act="ocSel" data-v="${p.id}"><b>${h(p.nombre)}</b><span class="muted small">${n} ${n === 1 ? 'producto' : 'productos'}</span></button>`; }).join('') || `<p class="muted">No hay ningún proveedor que se llame "${h(O.pbus)}".</p>`}</div>
     <div><button class="linkbtn" data-act="provIr">+ Nuevo proveedor</button></div></div>`;
  }
  const nom = h(S.provs.find(p => p.id === sel)?.nombre || '');
  const top = `<div class="row" style="justify-content:space-between;align-items:center"><h3 style="margin:0">${nom}</h3>${editando ? '' : '<button class="btn" data-act="ocSel" data-v="">Cambiar proveedor</button>'}</div>`;
  if (!O.otros) {
    const suyos = provProds(sel).filter(p => !O.buscar || norm(p.nombre).includes(norm(O.buscar)));
    return `<div class="stack" style="min-width:0">${top}
     <input id="ocbuscar" data-buscar="oc" value="${h(O.buscar)}" placeholder="Buscar en sus productos…" autocomplete="off">
     ${tabla(suyos, O.buscar ? `No tiene ningún producto que se llame "${h(O.buscar)}".` : 'Este proveedor todavía no tiene productos.')}
     <div><button class="linkbtn" data-act="ocOtros" data-v="1">+ Agregar otro producto a ${nom}</button></div></div>`;
  }
  const todos = O.buscar ? activos().filter(p => norm(p.nombre).includes(norm(O.buscar))) : activos().filter(p => p.categoria_id === O.cat);
  return `<div class="stack" style="min-width:0">${top}
   <div><button class="linkbtn" data-act="ocOtros" data-v="0">← Volver a los productos de ${nom}</button></div>
   <input id="ocbuscar" data-buscar="oc" value="${h(O.buscar)}" placeholder="Buscar en todo el catálogo…" autocomplete="off">
   <div class="chips">${S.cats.map(c => `<button class="chip" data-act="occat" data-v="${c.id}" aria-pressed="${O.cat === c.id && !O.buscar}">${h(c.nombre)}</button>`).join('')}</div>
   ${tabla(todos, O.buscar ? `No hay ningún producto que se llame "${h(O.buscar)}".` : 'Sin productos.')}
   <div class="row small"><span class="muted">¿No está en la lista?</span><button class="linkbtn" data-act="ocNuevo">Agregarlo en Productos →</button></div></div>`;
}
function ppCelda(p) {
  if (!S.ppOk) return '';
  const n = provProds(p.id).length;
  return `<td><button class="btn" data-act="ppVer" data-v="${p.id}" aria-expanded="${S.ppVer === p.id}">${n} ${n === 1 ? 'producto' : 'productos'}</button></td>`;
}
function ppCaja(p) {
  if (!S.ppOk || S.ppVer !== p.id) return '';
  const suyos = provProds(p.id), ids = new Set(suyos.map(x => x.id));
  const res = S.ppBuscar ? activos().filter(x => !ids.has(x.id) && norm(x.nombre).includes(norm(S.ppBuscar))).slice(0, 30) : [];
  return `<tr><td colspan="4"><div class="edit-box stack">
   <div class="pp-chips">${suyos.map(x => `<span class="pp-chip">${h(x.nombre)}<button data-act="ppQuitar" data-v="${p.id}|${x.id}" aria-label="Quitar ${h(x.nombre)}">×</button></span>`).join('') || '<span class="muted">Sin productos.</span>'}</div>
   <input id="ppbus" data-buscar="pp" value="${h(S.ppBuscar)}" placeholder="Agregar producto a ${h(p.nombre)}…" autocomplete="off" style="max-width:420px">
   ${res.length ? `<div class="pp-chips">${res.map(x => `<button class="chip" data-act="ppAdd" data-v="${p.id}|${x.id}">+ ${h(x.nombre)}</button>`).join('')}</div>` : S.ppBuscar ? '<span class="muted small">No hay más productos con ese nombre.</span>' : ''}
  </div></td></tr>`;
}

function vProveedores() {
  const lista = S.provs.slice().sort((a, b) => a.nombre.localeCompare(b.nombre));
  const pedidos = id => S.compras.filter(c => c.proveedor_id === id).length;
  return head('Compras', 'Proveedores', 'Lista de proveedores para los pedidos y los ingresos a bodega. Puede cambiar el nombre tocándolo. "Cocina central" es interna: registra la producción de cocina.') + volverBanner() + `
  <section class="panel stack"><h2>Agregar proveedor</h2>
   <div class="row" style="align-items:flex-end;gap:12px"><div class="field" style="flex:1;min-width:220px;max-width:420px"><label for="provnom">Nombre</label><input id="provnom" placeholder="Ej. Lactolac" autocomplete="off"></div><button class="btn primary" data-act="provCrear">Agregar</button></div></section>
  <section class="panel"><div class="panel-h"><h2>Proveedores</h2><span class="muted">${lista.length}</span></div><div class="tbl-wrap"><table><thead><tr><th>Nombre</th>${S.ppOk ? '<th>Productos</th>' : ''}<th class="r">Pedidos</th><th></th></tr></thead><tbody>
   ${lista.map(p => p.nombre === 'Cocina central' ? `<tr><td><b>Cocina central</b> <span class="muted small">interno</span></td>${ppCelda(p)}<td class="r">—</td><td></td></tr>${ppCaja(p)}`
     : `<tr><td><input class="prov-in" data-provnom="${p.id}" value="${h(p.nombre)}" aria-label="Nombre del proveedor"></td>${ppCelda(p)}<td class="r">${pedidos(p.id) || '<span class="muted">0</span>'}</td><td class="r"><button class="btn danger" data-act="provQuitar" data-v="${p.id}">Quitar</button></td></tr>${ppCaja(p)}`).join('')}
  </tbody></table></div></section>`;
}
function vProductos() {
  const own = isOwner(); const f = S.pf; const sin = own ? S.prods.filter(p => p.activo && S.costos[p.id] == null).length : 0;
  const list = S.prods.filter(p => (f === 'todos' || (f === 'sincosto' ? S.costos[p.id] == null : p.categoria_id === f)) && (!S.pbuscar || norm(p.nombre).includes(norm(S.pbuscar))));
  const catN = id => S.cats.find(c => c.id === id)?.nombre || id;
  const rows = list.map(p => { const lg = S.costLog[p.id]; return `<tr class="${p.activo ? '' : 'off'}"><td><div class="prod">${thumb(p)}<span class="prod-ed"><input class="prov-in" data-prod="${p.id}" data-field="nombre" value="${h(p.nombre)}" aria-label="Nombre del producto"><select data-prod="${p.id}" data-field="cat" aria-label="Categoría de ${h(p.nombre)}">${S.cats.map(c => `<option value="${c.id}"${c.id === p.categoria_id ? ' selected' : ''}>${h(c.nombre)}</option>`).join('')}</select></span></div></td>
   ${own ? `<td class="r"><span class="money-in">$<input data-prod="${p.id}" data-field="cost" inputmode="decimal" value="${S.costos[p.id] == null ? '' : dec4(S.costos[p.id])}" placeholder="Sin costo" aria-label="Costo de ${h(p.nombre)}"></span>${lg && lg.costo_anterior !== null ? `<br><span class="muted small">${h(lg.cambiado_por)} · ${fCuando(lg.cambiado_en)} · antes ${money(+lg.costo_anterior)}</span>` : ''}</td>` : ''}
   <td class="r"><input class="pack-in" data-prod="${p.id}" data-field="pack" inputmode="numeric" value="${p.por_paquete}" aria-label="Unidades por paquete"> <span class="muted small">u</span></td>
   <td class="r num">${S.stock[p.id]?.sueltas ?? 0}</td>
   <td class="r"><button class="toggle" data-act="plibre" data-v="${p.id}" aria-pressed="${!p.libre}"><i></i>${p.libre ? 'Libre' : 'Sí'}</button></td>
   <td class="r"><button class="toggle" data-act="pact" data-v="${p.id}" aria-pressed="${p.activo}"><i></i>${p.activo ? 'Activo' : 'Inactivo'}</button></td></tr>`; }).join('');
  return head('Catálogo', 'Productos', 'Productos, costos y tamaño de paquete. Reemplaza las columnas de producto y costo del Excel; cada cambio de costo queda registrado.', S.npVer ? '' : '<button class="btn primary" data-act="npAbrir">+ Agregar producto</button>') + volverBanner() + `
  ${S.npVer ? `<section class="panel stack" id="npbox"><h2>Agregar producto</h2>
   <div class="row" style="align-items:flex-end;gap:14px">
    <div class="field" style="flex:2;min-width:200px"><label for="npn">Nombre</label><input id="npn" data-key="np.name" value="${h(S.np.name)}" placeholder="Ej. Jugo de naranja"></div>
    ${S.ppOk ? `<div class="field" style="flex:1;min-width:160px"><label for="npv">Proveedor</label><select id="npv" data-key="np.prov"><option value="">—</option>${S.provs.map(v => `<option value="${v.id}"${+S.np.prov === v.id ? ' selected' : ''}>${h(v.nombre)}</option>`).join('')}</select></div>` : ''}
    <div class="field" style="flex:1;min-width:160px"><label for="npc">Categoría</label><select id="npc" data-key="np.cat">${S.cats.map(c => `<option value="${c.id}"${S.np.cat === c.id ? ' selected' : ''}>${h(c.nombre)}</option>`).join('')}</select></div>
    ${own ? `<div class="field" style="width:120px"><label for="npco">Costo ($)</label><input id="npco" data-key="np.cost" inputmode="decimal" value="${h(S.np.cost)}" placeholder="0.00"></div>` : ''}
    <div class="field" style="width:120px"><label for="npp">Por paquete</label><input id="npp" data-key="np.pack" inputmode="numeric" value="${h(S.np.pack)}" placeholder="${S.cats.find(c => c.id === S.np.cat)?.paquete_default || 10}"></div>
    <div class="field"><label>Se cuenta</label><button class="toggle" data-act="npLibre" aria-pressed="${!S.np.libre}"><i></i>${S.np.libre ? 'Libre' : 'Sí'}</button></div>
    <div class="row" style="gap:8px"><button class="btn" data-act="npAbrir">Cancelar</button><button class="btn primary" data-act="padd">Agregar</button></div>
   </div></section>` : ''}
  ${sin ? `<div class="banner"><span><b>${sin} productos sin costo.</b> No suman en dinero en el cierre semanal hasta que se les ponga precio.</span><button class="btn" data-act="pf" data-v="sincosto">Ver cuáles</button></div>` : ''}
  <div class="chips"><button class="chip" data-act="pf" data-v="todos" aria-pressed="${f === 'todos'}">Todos · ${S.prods.length}</button>${S.cats.map(c => `<button class="chip" data-act="pf" data-v="${c.id}" aria-pressed="${f === c.id}">${h(c.nombre)}</button>`).join('')}${own ? `<button class="chip" data-act="pf" data-v="sincosto" aria-pressed="${f === 'sincosto'}">Sin costo · ${S.prods.filter(p => S.costos[p.id] == null).length}</button>` : ''}</div>
  <div class="row"><input id="pbuscar" data-buscar="prod" value="${h(S.pbuscar || '')}" placeholder="Buscar producto…" autocomplete="off" style="flex:1;min-width:180px;max-width:320px"></div>
  <section class="panel"><div class="tbl-wrap"><table><thead><tr><th>Producto</th>${own ? '<th class="r">Costo</th>' : ''}<th class="r">Por paquete</th><th class="r">En bodega</th><th class="r">Se cuenta</th><th class="r">Estado</th></tr></thead><tbody>${rows || '<tr><td colspan="${own ? 6 : 5}" class="muted">No hay productos en este filtro.</td></tr>'}</tbody></table></div></section>`;
}
/* =================== ASISTENCIA =================== */
/* ---------- Tablet: marcar entrada / salida con código y foto ---------- */
function nuevaMarca() { return { paso: 'codigo', codigo: '', nombre: '', siguiente: '', err: '', busy: false, foto: null, res: null, motivo: '', temprano: false }; }
const MOTIVOS = ['Enfermedad', 'Permiso', 'Cita médica', 'Emergencia', 'Otro'];
function tAsis() {
  const a = S.t.as ||= nuevaMarca();
  const volver = a.cod ? (a.paso === 'codigo' ? '' : `<button class="back otro" data-act="asSalir">← Volver</button>`) : `<button class="back" data-act="asSalir">← Inicio</button>`;
  if (a.paso === 'codigo') return volver + `<div class="asis"><h1>Marcar entrada o salida</h1><p class="muted" style="font-size:17px;margin:0">Escriba su código personal de 5 números.</p>
    <div class="asis-cod">${[0, 1, 2, 3, 4].map(i => `<span class="${i < a.codigo.length ? 'on' : ''}">${a.codigo[i] ? '•' : ''}</span>`).join('')}</div>
    ${a.err ? `<div class="err" style="font-size:16px">${h(a.err)}</div>` : ''}${a.busy ? '<div class="muted">Buscando…</div>' : ''}
    <div class="teclado asis-tec">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<button data-act="asTecla" data-v="${d}" ${a.busy ? 'disabled' : ''}>${d}</button>`).join('')}<button data-act="asTecla" data-v="borrar" class="t-sec">Borrar</button><button data-act="asTecla" data-v="0" ${a.busy ? 'disabled' : ''}>0</button><span></span></div></div>`;
  if (a.paso === 'motivo') { const sel = a.motivoTipo || '';
    return volver + `<div class="asis"><h1>${a.nombre ? h(a.nombre.split(' ')[0]) + ', ' : ''}todavía no son las ${h(a.hora || '5:00 pm')}</h1>
    <p style="font-size:17px;margin:0">La salida antes de esa hora necesita un motivo. La dueña lo verá.</p>
    <div class="motivos">${MOTIVOS.map(m => `<button class="chip" data-act="asMotivo" data-v="${m}" aria-pressed="${sel === m}">${m}</button>`).join('')}</div>
    <input id="asdet" value="${h(a.motivoDet || '')}" placeholder="${sel === 'Otro' ? 'Escriba el motivo (obligatorio)' : 'Detalle (opcional)'}" style="height:52px;font-size:17px;width:100%;max-width:420px">
    ${a.err ? `<div class="err">${h(a.err)}</div>` : ''}
    <div class="row" style="justify-content:center"><button class="tbtn ghost" data-act="asSalir">Cancelar</button><button class="tbtn primary" data-act="asMotivoOk">Seguir: tomar foto →</button></div></div>`; }
  if (a.paso === 'foto') return volver + `<div class="asis"><h1>${a.nombre ? 'Hola, ' + h(a.nombre.split(' ')[0]) : 'Tome su foto'}</h1>
    <div class="asis-tipo ${a.siguiente === 'salida' ? 'sal' : ''}">${a.siguiente ? 'Va a marcar su ' + a.siguiente.toUpperCase() : 'Sin internet: se registrará al reconectar'}</div>
    ${a.motivo ? `<div class="flash warn small">Salida anticipada: ${h(a.motivo)}</div>` : ''}
    ${!a.siguiente && !a.motivo && new Date().getHours() < 17 ? '<button class="linkbtn" data-act="asMotivoIr">¿Está marcando su salida antes de las 5:00 pm? Toque aquí para poner el motivo.</button>' : ''}
    ${a.foto ? `<img class="asis-prev" src="${a.foto.url}" alt="Su foto">` : `<div class="cam selfie" id="selfie"><div class="cap" id="selfiecap">Iniciando cámara…</div></div>`}
    ${a.err ? `<div class="err">${h(a.err)}</div>` : ''}
    <div class="row" style="justify-content:center">${a.foto ? `<button class="tbtn ghost" data-act="asRepetir" ${a.busy ? 'disabled' : ''}>Repetir foto</button><button class="tbtn primary" data-act="asGuardar" ${a.busy ? 'disabled' : ''}>${a.busy ? 'Guardando…' : 'Marcar ' + (a.siguiente || '')}</button>` : `<button class="tbtn primary" data-act="asFoto">Tomar foto</button>`}</div></div>`;
  const r = a.res || {};
  return `<div class="hecho"><div class="check ${r.tipo === 'salida' ? 'sal' : ''}">✓</div><h1>${r.tipo === 'salida' ? 'Salida' : r.tipo === 'entrada' ? 'Entrada' : 'Marca'} registrada</h1>
    <p style="font-size:22px;margin:0"><b>${h(r.nombre || '')}</b> · ${fHora(r.en)}</p>
    ${r.enCola ? '<p class="muted" style="margin:0">Sin internet: se enviará a la oficina al reconectar.</p>' : ''}
    <button class="tbtn primary" data-act="asSalir">Listo</button></div>`;
}
async function asBuscar() {
  const a = S.t.as; a.busy = true; a.err = ''; render();
  try { const r = await q(sb.rpc('asistencia_quien', { p_codigo: a.codigo })); const x = r[0]; a.nombre = x.nombre; a.siguiente = x.siguiente; a.hora = (x.hora_minima || '5:00 pm').replace(/^0/, ''); a.temprano = !!x.temprano; a.paso = a.temprano ? 'motivo' : 'foto'; }
  catch (e) { if (esRed(e) && !a.cod) { a.nombre = ''; a.siguiente = ''; a.paso = 'foto'; } else { a.err = a.cod && esRed(e) ? 'Sin internet. Intente de nuevo.' : a.cod && /Solo desde la tablet/i.test(errMsg(e)) ? 'Falta correr el SQL 51 en Supabase.' : errMsg(e); a.codigo = ''; } }
  a.busy = false; render();
}
let SELFIE = null;
async function iniciarSelfie() {
  const box = $('selfie'); if (!box || SELFIE) return;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'user' }, width: { ideal: 960 } }, audio: false });
    const v = document.createElement('video'); v.playsInline = true; v.muted = true; v.setAttribute('playsinline', ''); v.srcObject = stream; box.prepend(v); await v.play();
    SELFIE = { stream, v }; const cap = $('selfiecap'); if (cap) cap.textContent = 'Mire a la cámara';
  } catch (e) { SELFIE = null; box.innerHTML = `<div class="camoff"><b>No se pudo abrir la cámara</b><span>${/Permission|NotAllowed/i.test(e.name + e.message) ? 'Permita el acceso a la cámara (en Ajustes del teléfono si hace falta) y toque Reintentar.' : h(errMsg(e))}</span><div class="row" style="justify-content:center"><button class="tbtn" data-act="camRetry">Reintentar</button><label class="tbtn primary" for="asfile" style="display:inline-flex;align-items:center">Usar la cámara del teléfono</label></div><input type="file" id="asfile" accept="image/*" capture="user" hidden></div>`; }
}
function pararSelfie() { if (!SELFIE) return; SELFIE.stream.getTracks().forEach(t => t.stop()); SELFIE = null; }
function tomarSelfie() {
  if (!SELFIE) return; const v = SELFIE.v; const max = 640; const k = Math.min(1, max / Math.max(v.videoWidth, v.videoHeight));
  const c = document.createElement('canvas'); c.width = Math.round(v.videoWidth * k); c.height = Math.round(v.videoHeight * k);
  c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); const url = c.toDataURL('image/jpeg', 0.75);
  S.t.as.foto = { url, data: url.split(',')[1], en: new Date().toISOString() }; pararSelfie(); render();
}
function b64aBlob(b64) { const bin = atob(b64); const a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return new Blob([a], { type: 'image/jpeg' }); }
async function subirFotoAsis(item) {
  if (item.args.p_foto || !item.foto64) return;
  const path = `${S.perfil.sucursal_id}/${item.args.p_en.slice(0, 10)}/${item.args.p_client}.jpg`;
  const up = await sb.storage.from('asistencia').upload(path, b64aBlob(item.foto64), { contentType: 'image/jpeg', upsert: false });
  if (up.error) throw up.error;
  item.args.p_foto = path; delete item.foto64;
}
async function asGuardar() {
  if (S.mode === 'office') return miAsisGuardar();
  const a = S.t.as; a.busy = true; a.err = ''; render();
  const item = a.item ||= { tipo: 'as', rpc: 'marcar_asistencia', nombre: a.nombre, foto64: a.foto.data, args: { p_codigo: a.codigo, p_foto: null, p_client: uuid(), p_en: a.foto.en } };
  if (a.motivo) item.args.p_motivo = a.motivo;
  try {
    await subirFotoAsis(item); const enLinea = { ...item.args, p_en: null };
    const r = (await q(sb.rpc('marcar_asistencia', enLinea)))[0]; a.res = r;
  } catch (e) {
    if (!esRed(e) && /motivo/i.test(errMsg(e))) { a.busy = false; a.temprano = true; a.paso = 'motivo'; a.err = errMsg(e); render(); return; }
    if (!esRed(e)) { a.busy = false; a.err = 'No se pudo marcar: ' + errMsg(e); render(); return; }
    encolar(item); S.t.online = false; a.res = { nombre: a.nombre || 'Código ' + a.codigo, tipo: a.siguiente, en: a.foto.en, enCola: true };
  }
  a.busy = false; a.paso = 'hecho'; render();
  clearTimeout(asGuardar.t); asGuardar.t = setTimeout(() => { if (S.t.view === 'asis' && S.t.as?.paso === 'hecho') { S.t.as = null; S.t.view = 'home'; render(); } }, 6000);
}

/* ---------- Oficina: mi asistencia (desde su propia sesión) ---------- */
const asisFoto = () => S.t.as?.paso === 'foto' && !S.t.as.foto && ((S.mode === 'tablet' && S.t.view === 'asis') || (S.mode === 'office' && S.view === 'miasis'));
// La dueña y Ángel tienen el mismo teclado de las tablets: marca cualquiera con su código. Los demás, solo su usuario.
function vMiAsis() {
  if (S.perfil.rol === 'duena') {
    if (!S.t.as?.cod) S.t.as = { ...nuevaMarca(), of: true, cod: true };
    return head(fechaLarga(), 'Entrada / salida', '') + `<div class="miasis">${tAsis()}</div>`;
  }
  if (!S.t.as?.of) { S.t.as = { ...nuevaMarca(), of: true, paso: 'cargando' }; miAsisBuscar(); }
  const a = S.t.as;
  return head(fechaLarga(), 'Mi asistencia', '') + (a.paso === 'cargando' ? CARGA('Cargando…', true) : a.fatal ? `<div class="err">${h(a.fatal)}</div>` : `<div class="miasis">${tAsis()}</div>`);
}
async function miAsisBuscar() {
  const a = S.t.as;
  try { const x = (await q(sb.rpc('mi_asistencia_quien')))[0]; a.nombre = x.nombre; a.siguiente = x.siguiente; a.hora = (x.hora_minima || '5:00 pm').replace(/^0/, ''); a.temprano = !!x.temprano; a.paso = a.temprano ? 'motivo' : 'foto'; }
  catch (e) { a.fatal = /mi_asistencia|function|404/i.test(errMsg(e)) ? 'Falta correr el SQL 38 en Supabase.' : errMsg(e); a.paso = 'error'; }
  if (S.t.as === a) render();
}
async function miAsisGuardar() {
  const a = S.t.as; a.busy = true; a.err = ''; render();
  try {
    a.cli ||= uuid();
    if (!a.fotoPath) { const path = `oficina/${S.uid}/${hoy()}/${a.cli}.jpg`;
      const up = await sb.storage.from('asistencia').upload(path, b64aBlob(a.foto.data), { contentType: 'image/jpeg', upsert: false });
      if (up.error && !/exist|duplicate/i.test(errMsg(up.error))) throw up.error; a.fotoPath = path; }
    a.res = (await q(a.cod ? sb.rpc('marcar_asistencia', { p_codigo: a.codigo, p_foto: a.fotoPath, p_client: a.cli, p_en: null, p_motivo: a.motivo || null })
      : sb.rpc('marcar_mi_asistencia', { p_foto: a.fotoPath, p_client: a.cli, p_motivo: a.motivo || null })))[0];
  } catch (e) {
    a.busy = false;
    if (!esRed(e) && /motivo/i.test(errMsg(e))) { a.temprano = true; a.paso = 'motivo'; a.err = errMsg(e); render(); return; }
    a.err = esRed(e) ? 'Sin internet. Intente de nuevo.' : 'No se pudo marcar: ' + errMsg(e); render(); return;
  }
  a.busy = false; a.paso = 'hecho'; render();
  if (a.cod) setTimeout(() => { if (S.t.as === a) { S.t.as = null; if (S.view === 'miasis') render(); } }, 6000);
}

/* ---------- Dueña: panel de asistencia ---------- */
function rangoAsis() {
  const p = S.asis.periodo; const h0 = hoy();
  if (p === 'hoy') { const d = S.asis.dia || h0; return { desde: d, hasta: addDays(d, 1) }; }
  if (p === 'rango' || (p === 'emp' && S.asis.rd)) return { desde: S.asis.rd || h0.slice(0, 8) + '01', hasta: addDays(S.asis.rh || h0, 1) };
  if (p === 'emp' || p === 'mes') { const m = S.asis.mes || h0.slice(0, 7); return { desde: m + '-01', hasta: mesMas(m, 1) + '-01' }; }
  const desde = S.asis.lun || lunesDe(h0);
  return { desde, hasta: addDays(desde, 7) };
}
const mesMas = (m, n) => { const [a, b] = m.split('-').map(Number), x = a * 12 + b - 1 + n; return `${Math.floor(x / 12)}-${pad2(x % 12 + 1)}`; };
const claveAsis = () => { const x = rangoAsis(); return `${S.asis.periodo}|${x.desde}|${x.hasta}|${S.asis.periodo === 'emp' ? S.asis.emp : ''}`; };
const deMarca = r => persona(r.personal_id ?? 'u:' + r.user_id);
async function cargarAsis() {
  const { desde, hasta } = rangoAsis(), clave = claveAsis(), emp = S.asis.periodo === 'emp' ? S.asis.emp : ''; S.asis.cargando = true; S.asis.err = ''; render();
  try {
    // Una persona puede tener varios registros (uno por sucursal) y marcas hechas desde su usuario de oficina
    const ids = S.personal.filter(p => norm(p.nombre) === emp).map(p => p.id), us = S.perfiles.filter(p => norm(p.nombre) === emp).map(p => p.user_id);
    S.asis.rows = await todasFilas(() => { let c = sb.from('marcas').select('*').gte('en', desde + 'T00:00:00-06:00').lt('en', hasta + 'T00:00:00-06:00'); if (emp) c = us.length ? c.or([ids.length && `personal_id.in.(${ids})`, `user_id.in.(${us})`].filter(Boolean).join(',')) : c.in('personal_id', ids); return c.order('en').order('id'); });
    const fotos = ['semana', 'mes', 'rango'].includes(S.asis.periodo) ? [] : S.asis.rows.map(r => r.foto).filter(Boolean);
    S.asis.urls = {};
    if (fotos.length) { const { data } = await sb.storage.from('asistencia').createSignedUrls(fotos, 3600); (data || []).forEach(d => { if (d.signedUrl) S.asis.urls[d.path] = d.signedUrl; }); }
  } catch (e) { S.asis.rows = []; S.asis.err = errMsg(e); }
  S.asis.cargando = false; if (claveAsis() !== clave) S.asis.rows = null; // cambió de día o de persona mientras cargaba
  render();
}
function jornadas(rows) {
  // agrupa por empleado y día (hora de El Salvador); empareja entrada → salida
  const out = {};
  for (const r of rows) {
    const dia = new Date(r.en).toLocaleDateString('en-CA', { timeZone: 'America/El_Salvador' });
    const quien = r.personal_id ?? 'u:' + r.user_id; const k = quien + '|' + dia; const j = out[k] ||= { personal_id: quien, dia, sucursal_id: r.sucursal_id, pares: [], abierta: null };
    if (r.tipo === 'entrada') { if (j.abierta) j.pares.push({ e: j.abierta, s: null }); j.abierta = r; }
    else { j.pares.push({ e: j.abierta, s: r }); j.abierta = null; }
  }
  return Object.values(out).map(j => { if (j.abierta) j.pares.push({ e: j.abierta, s: null }); j.horas = sum(j.pares.filter(p => p.e && p.s).map(p => (new Date(p.s.en) - new Date(p.e.en)) / 3600000)); j.incompleta = j.pares.some(p => !p.e || !p.s); return j; })
    .sort((a, b) => b.dia.localeCompare(a.dia) || (a.pares[0]?.e?.en || '').localeCompare(b.pares[0]?.e?.en || ''));
}
const fotoMini = (r) => r?.foto && S.asis.urls?.[r.foto] ? `<a href="${S.asis.urls[r.foto]}" target="_blank" rel="noopener"><img class="asis-mini" src="${S.asis.urls[r.foto]}" alt="Foto"></a>` : '';
const persona = id => /^u:/.test(id) ? { nombre: S.perfiles.find(p => p.user_id === id.slice(2))?.nombre || 'Oficina', sucursal_id: null, puesto: 'Oficina' } : S.personal.find(p => p.id === id) || { nombre: 'Empleado ' + id };
const fmtHoras = x => { const hh = Math.floor(x), mm = Math.round((x - hh) * 60); return `${hh} h ${pad2(mm)} min`; };
const sucMarca = id => id ? sucNombre(id) : 'Central';
// Resumen del día: una fila por persona (quien firma en varias sucursales sale una vez), también quien no marcó
function resumenDia(js, dia) {
  const T = {}; js.forEach(j => { const p = persona(j.personal_id), o = T[norm(p.nombre)] ||= { nombre: p.nombre, sucs: new Set(), pares: [] }; j.pares.forEach(x => { o.pares.push(x); [x.e, x.s].forEach(m => m && o.sucs.add(sucMarca(m.sucursal_id))); }); });
  const F = Object.values(T).map(o => { o.pares.sort((a, b) => (a.e || a.s).en.localeCompare((b.e || b.s).en)); const u = o.pares.at(-1); return { ...o, sucs: [...o.sucs], ent: o.pares.find(x => x.e)?.e, sal: u.s, abierta: !u.s, horas: sum(o.pares.filter(x => x.e && x.s).map(x => (new Date(x.s.en) - new Date(x.e.en)) / 3600000)) }; })
    .sort((a, b) => (a.pares[0].e || a.pares[0].s).en.localeCompare((b.pares[0].e || b.pares[0].s).en));
  const ya = new Set((S.asis.rows || []).map(r => norm(persona(r.personal_id ?? 'u:' + r.user_id).nombre))), no = {}, A = S.asis.suc;
  S.personal.filter(p => p.activo && !ya.has(norm(p.nombre)) && !(p.creado_en && isoLocal(new Date(p.creado_en)) > dia) && (A === 'todas' || (A === 'central' ? !p.sucursal_id : p.sucursal_id === A))).forEach(p => { (no[norm(p.nombre)] ||= { nombre: p.nombre, sucs: [] }).sucs.push(sucMarca(p.sucursal_id)); });
  return { F, no: Object.values(no).sort((a, b) => a.nombre.localeCompare(b.nombre)) };
}
const cel = m => `<div class="asis-cel">${fotoMini(m)}<span>${fHora(m.en)}${m.anticipada ? `<br><span class="pill bad">Salió antes</span> <span class="small">${h(m.motivo || '')}</span>` : ''}</span></div>`;
const asEmpBtn = n => `<button class="linkbtn asis-emp" data-act="asEmp" data-v="${h(norm(n))}">${h(n)}</button>`;
const turnos = (x, H) => x.pares.length > 1 ? `<br><span class="muted small">${x.pares.map(p => `${p.e ? fHora(p.e.en) : 'sin entrada'} a ${p.s ? fHora(p.s.en) : H ? 'ahora' : 'sin salida'}`).join('<br>')}</span>` : '';
const celdasDia = (x, H) => `<td>${x.sucs.map(h).join('<br>')}</td><td>${x.ent ? cel(x.ent) : '<span class="neg">Sin entrada</span>'}</td><td>${x.sal ? cel(x.sal) : H ? '<span class="pill warn">Trabajando</span>' : '<span class="neg">Sin salida</span>'}</td><td class="r">${x.horas ? fmtHoras(x.horas) : '—'}</td>`;
// Por empleado: se busca y salen sus entradas y salidas del mes, día por día
function asisEmpHTML() {
  const A = S.asis;
  if (!A.emp) {
    const b = norm(A.buscar || ''), G = {};
    S.personal.filter(p => p.activo && (A.suc === 'todas' || (A.suc === 'central' ? !p.sucursal_id : p.sucursal_id === A.suc)) && norm(p.nombre).includes(b)).forEach(p => { (G[norm(p.nombre)] ||= { nombre: p.nombre, sucs: [] }).sucs.push(sucMarca(p.sucursal_id)); });
    const L = Object.values(G).sort((a, c) => a.nombre.localeCompare(c.nombre));
    return `<section class="panel" id="asisemps"><input id="asbuscar" data-buscar="asis" value="${h(A.buscar || '')}" placeholder="Buscar empleado…" autocomplete="off" aria-label="Buscar empleado">
     <div class="asis-lista">${L.map(p => `<button data-act="asEmp" data-v="${h(norm(p.nombre))}"><b>${h(p.nombre)}</b><span class="muted small">${p.sucs.map(h).join(', ')}</span></button>`).join('') || '<span class="muted">No hay empleados con ese nombre.</span>'}</div></section>`;
  }
  const js = jornadas((A.rows || []).filter(r => norm(deMarca(r).nombre) === A.emp)), D = [...new Set(js.map(j => j.dia))].sort().reverse().map(d => ({ d, x: resumenDia(js.filter(j => j.dia === d), d).F[0] }));
  const sin = D.filter(o => o.d !== hoy() && o.x.pares.some(p => !p.s)).length, antes = D.filter(o => o.x.pares.some(p => p.s?.anticipada)).length;
  const nom = [...S.personal, ...S.perfiles].find(p => norm(p.nombre) === A.emp)?.nombre || '';
  return `<section class="panel asis-tabla" id="asisemp"><div class="panel-h"><h2>${h(nom)}</h2><button class="linkbtn" data-act="asEmp" data-v="">Ver otro empleado</button></div>
   <p class="muted">${D.length} ${D.length === 1 ? 'día' : 'días'} · ${fmtHoras(sum(D.map(o => o.x.horas)))}${sin ? ` · ${sin} sin salida` : ''}${antes ? ` · ${antes} ${antes === 1 ? 'salida' : 'salidas'} antes` : ''}</p>
   <div class="tbl-wrap"><table><thead><tr><th>Día</th><th>Sucursal</th><th>Entrada</th><th>Salida</th><th class="r">Horas</th></tr></thead><tbody>
   ${D.map(({ d, x }) => `<tr><td><b>${fFecha(d)}</b>${turnos(x, d === hoy())}</td>${celdasDia(x, d === hoy())}</tr>`).join('') || '<tr><td colspan="5" class="muted">Sin marcas en esas fechas.</td></tr>'}
   </tbody></table></div></section>`;
}
function resumenDiaHTML(js, dia) {
  const { F, no } = resumenDia(js, dia), H = dia === hoy(), sin = F.filter(x => x.abierta).length;
  return `<section class="panel asis-tabla" id="asisdia"><div class="panel-h"><h2>${H ? 'Hoy' : fFecha(dia)}</h2><span class="muted">${F.length} ${F.length === 1 ? 'marcó' : 'marcaron'}${no.length ? ` · ${no.length} sin marcar` : ''}${sin ? ` · ${sin} ${H ? 'trabajando' : 'sin salida'}` : ''}</span></div>
   <div class="tbl-wrap"><table><thead><tr><th>Persona</th><th>Sucursal</th><th>Entrada</th><th>Salida</th><th class="r">Horas</th></tr></thead><tbody>
   ${F.map(x => `<tr><td>${asEmpBtn(x.nombre)}${turnos(x, H)}</td>${celdasDia(x, H)}</tr>`).join('')}
   ${no.map(x => `<tr class="asis-no"><td>${asEmpBtn(x.nombre)}</td><td>${x.sucs.map(h).join('<br>')}</td><td colspan="3">No marcó</td></tr>`).join('')}
   ${F.length || no.length ? '' : '<tr><td colspan="5" class="muted">Sin marcas ese día.</td></tr>'}
   </tbody></table></div></section>`;
}
// Semana: un cuadro de lunes a domingo. Mes: totales por persona, con los días en que faltó la salida
function asisPersonas(js) {
  const G = {};
  [...new Set(js.map(j => j.dia))].forEach(d => resumenDia(js.filter(j => j.dia === d), d).F.forEach(x => { const o = G[norm(x.nombre)] ||= { nombre: x.nombre, sucs: new Set(), dias: {}, sin: [], horas: 0 }; x.sucs.forEach(s => o.sucs.add(s)); o.dias[d] = x; o.horas += x.horas; if (x.pares.some((p, i) => !p.s && !(d === hoy() && i === x.pares.length - 1))) o.sin.push(d); }));
  return Object.values(G).map(o => ({ ...o, sucs: [...o.sucs], sin: o.sin.sort() })).sort((a, b) => a.sucs[0].localeCompare(b.sucs[0]) || a.nombre.localeCompare(b.nombre));
}
function asisPeriodoHTML(js) {
  const L = asisPersonas(js), { desde, hasta } = rangoAsis(), n = Math.round((Date.parse(hasta) - Date.parse(desde)) / 864e5), sem = S.asis.periodo !== 'mes' && n <= 7, D = Array.from({ length: Math.min(n, 7) }, (_, i) => addDays(desde, i)), fin = addDays(hasta, -1);
  const no = resumenDia([], fin < hoy() ? fin : hoy()).no;
  const dia = (x, d) => !x ? `<td class="asis-d muted">${d > hoy() ? '' : '—'}</td>` : `<td class="asis-d">${x.ent ? fHora(x.ent.en) : '<span class="neg">Sin entrada</span>'}<br>${x.sal ? `<span${x.sal.anticipada ? ' class="neg"' : ''}>${fHora(x.sal.en)}</span>` : d === hoy() ? '<span class="muted">Trabajando</span>' : '<span class="neg">Sin salida</span>'}</td>`;
  const quien = o => `<td>${asEmpBtn(o.nombre)}<br><span class="muted small">${o.sucs.map(h).join(', ')}</span></td>`, hrs = o => `<td class="r">${o.horas ? fmtHoras(o.horas) : '—'}</td>`;
  return `<section class="panel" id="asisper"><div class="tbl-wrap"><table class="asis-cuadro"><thead><tr><th>Empleado</th>${sem ? D.map(d => `<th class="asis-d">${fFecha(d).replace(/ [a-z]+$/, '')}</th>`).join('') : '<th class="r">Días</th><th>Sin salida</th>'}<th class="r">Horas</th></tr></thead><tbody>
   ${L.map(o => `<tr>${quien(o)}${sem ? D.map(d => dia(o.dias[d], d)).join('') : `<td class="r">${Object.keys(o.dias).length}</td><td class="neg">${o.sin.map(fFecha).map(x => S.asis.periodo === 'mes' ? x.replace(/ [a-z]+$/, '') : x).join(', ')}</td>`}${hrs(o)}</tr>`).join('') || `<tr><td colspan="${sem ? D.length + 2 : 4}" class="muted">Sin marcas.</td></tr>`}
   </tbody></table></div>${no.length ? `<p class="muted small"><b>No marcaron:</b> ${no.map(x => h(x.nombre)).join(', ')}</p>` : ''}</section>`;
}
function vAsistencia() {
  const porEmp = S.asis.periodo === 'emp', lista = porEmp && !S.asis.emp, mesA = rangoAsis().desde.slice(0, 7), finA = addDays(rangoAsis().hasta, -1);
  const fechas = `<input type="date" class="fecha-in" id="asrd" value="${rangoAsis().desde}" max="${hoy()}" aria-label="Desde"><span class="muted">al</span><input type="date" class="fecha-in" id="asrh" value="${finA > hoy() ? hoy() : finA}" max="${hoy()}" aria-label="Hasta">`;
  if (!S.asis.rows && !S.asis.cargando && !lista) cargarAsis();
  const rows = (S.asis.rows || []).filter(r => S.asis.suc === 'todas' || S.asis.suc === 'central' ? S.asis.suc === 'todas' || !r.sucursal_id || persona(r.personal_id ?? 'u:' + r.user_id).sucursal_id === null : r.sucursal_id === S.asis.suc || persona(r.personal_id ?? 'u:' + r.user_id).sucursal_id === S.asis.suc);
  const js = jornadas(rows);
  const per = { hoy: 'Por día', semana: 'Semana', mes: 'Mes', rango: 'Fechas', emp: 'Por empleado' }, lunA = S.asis.lun || lunesDe(hoy()), porDia = S.asis.periodo === 'hoy', dia = S.asis.dia || hoy();
  return head(fechaLarga(), 'Asistencia', 'Entradas y salidas que el personal marca con su código y una foto.') + `
  <div class="row" style="justify-content:space-between"><div class="seg2">${Object.entries(per).map(([k, l]) => `<button data-act="asPer" data-v="${k}" aria-pressed="${S.asis.periodo === k}">${l}</button>`).join('')}</div>${porDia ? `<div class="week-nav"><button class="btn" data-act="asDia" data-v="${addDays(dia, -1)}" aria-label="Día anterior">‹</button><input type="date" class="fecha-in" id="asdia" value="${dia}" max="${hoy()}" aria-label="Día"><button class="btn" data-act="asDia" data-v="${addDays(dia, 1)}" aria-label="Día siguiente" ${dia >= hoy() ? 'disabled' : ''}>›</button></div>` : S.asis.periodo === 'semana' ? `<div class="week-nav"><button class="btn" data-act="asSem" data-v="${addDays(lunA, -7)}" aria-label="Semana anterior">‹</button><b>${fFecha(lunA)} al ${fFecha(addDays(lunA, 6))}</b><button class="btn" data-act="asSem" data-v="${addDays(lunA, 7)}" aria-label="Semana siguiente" ${lunA >= lunesDe(hoy()) ? 'disabled' : ''}>›</button></div>` : S.asis.periodo === 'rango' ? `<div class="week-nav asis-fechas">${fechas}</div>` : !lista ? `<div class="week-nav asis-fechas"><button class="btn" data-act="asMes" data-v="${mesMas(mesA, -1)}" aria-label="Mes anterior">‹</button>${porEmp ? fechas : `<b>${MESES[+mesA.slice(5) - 1]} ${mesA.slice(0, 4)}</b>`}<button class="btn" data-act="asMes" data-v="${mesMas(mesA, 1)}" aria-label="Mes siguiente" ${mesA >= hoy().slice(0, 7) ? 'disabled' : ''}>›</button></div>` : ''}
   <div class="chips"${porEmp && !lista ? ' hidden' : ''}><button class="chip" data-act="asSuc" data-v="todas" aria-pressed="${S.asis.suc === 'todas'}">Todas</button>${S.suc.map(s => `<button class="chip" data-act="asSuc" data-v="${s.id}" aria-pressed="${S.asis.suc === s.id}">${h(s.nombre)}</button>`).join('')}<button class="chip" data-act="asSuc" data-v="central" aria-pressed="${S.asis.suc === 'central'}">Central</button></div></div>
  ${lista ? asisEmpHTML() : S.asis.cargando ? CARGA('Cargando…', true) : S.asis.err ? `<div class="err">No se pudo cargar: ${h(S.asis.err)}. ¿Ya corrió el SQL 12?</div>` : porEmp ? asisEmpHTML() : porDia ? resumenDiaHTML(js, dia) : asisPeriodoHTML(js)}`;
}

/* =================== METAS DE VENTA (solo la dueña, SQL 45) =================== */
// "1,500.50", "$1500" o "1500,5" → número; vacío → null; si no se entiende → NaN
const numMeta = v => { let s = String(v ?? '').replace(/[$\s]/g, ''); if (!s) return null; s = /,\d{1,2}$/.test(s) ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, ''); return /^\d+(\.\d+)?$/.test(s) ? Math.round(+s * 100) / 100 : NaN; };
async function cargarMetas() {
  const M = S.metas; M.cargando = true; M.err = ''; const lun = M.lunes ||= lunesDe(hoy());
  try {
    const [cierres, metas] = await Promise.all([
      todasFilas(() => sb.from('cierres').select('sucursal_id,fecha,cinta_total').gte('fecha', addDays(lun, -35)).lte('fecha', addDays(lun, 6)).order('fecha').order('sucursal_id')),
      todasFilas(() => sb.from('metas_venta').select('sucursal_id,desde,diaria,semanal').lte('desde', addDays(lun, 6)).order('desde').order('sucursal_id'))]);
    if (M.lunes !== lun) return cargarMetas();
    M.data = { cierres, metas };
  } catch (e) { M.err = errMsg(e); M.data = null; }
  M.cargando = false; if (S.view === 'metas') render();
}
// Meta vigente de una sucursal en la semana que empieza ese lunes (la última que se puso hasta entonces)
const metaDe = (suc, lun) => (S.metas.data?.metas || []).filter(m => m.sucursal_id === suc && m.desde <= lun).at(-1) || {};
// Venta y cumplimiento de una sucursal en una semana. Los días sin cierre no cuentan como fallados.
function semanaMeta(suc, lun) {
  const m = metaDe(suc, lun), fin = addDays(lun, 6); const cs = S.metas.data.cierres.filter(c => c.sucursal_id === suc && c.fecha >= lun && c.fecha <= fin && c.cinta_total != null);
  const dias = Object.fromEntries(cs.map(c => [c.fecha, +c.cinta_total])); const venta = sum(Object.values(dias));
  return { dia: +m.diaria || 0, sem: +m.semanal || 0, dias, venta, conCierre: cs.length, cumplidos: m.diaria ? cs.filter(c => +c.cinta_total >= +m.diaria).length : 0 };
}
const metaPct = (v, m) => Math.floor(v / m * 100 + 1e-9);
const metaTono = (v, m, cerrada) => v >= m ? 'pos' : cerrada ? 'neg' : '';
const metaBarra = (v, m, cerrada) => m ? `<div class="meta-bar" role="img" aria-label="${metaPct(v, m)}% de la meta"><i class="${metaTono(v, m, cerrada)}" style="width:${Math.min(100, v / m * 100)}%"></i></div>` : '';
function vMetas() {
  const M = S.metas; const act = lunesDe(hoy()); const lun = M.lunes ||= act; const fin = addDays(lun, 6);
  if (!M.data && !M.cargando && !M.err) { M.cargando = true; setTimeout(cargarMetas); }
  const top = head('General', 'Metas', '', `<div class="row meta-sem"><button class="btn" data-act="metaSem" data-v="-7" aria-label="Semana anterior">←</button><b>${lun === act ? 'Esta semana' : lun === addDays(act, 7) ? 'Próxima semana' : 'Semana'} · ${fFecha(lun)} al ${fFecha(fin)}</b><button class="btn" data-act="metaSem" data-v="7" aria-label="Semana siguiente" ${lun >= addDays(act, 28) ? 'disabled' : ''}>→</button></div>`);
  if (M.err) return top + `<div class="err">No se pudo cargar: ${h(M.err)}</div>`;
  if (!M.data) return top + '<div class="note">Cargando…</div>';
  const cerrada = lun < act, futura = lun > act; const R = S.suc.map(s => ({ s, ...semanaMeta(s.id, lun) }));
  const conSem = R.filter(r => r.sem), meta = sum(conSem.map(r => r.sem)), vMeta = sum(conSem.map(r => r.venta)), venta = sum(R.map(r => r.venta));
  const conDia = R.filter(r => r.dia), cumpl = sum(conDia.map(r => r.cumplidos)), cierres = sum(conDia.map(r => r.conCierre)); const falta = meta - vMeta;
  const val = (r, k) => M.vals[r.s.id]?.[k] ?? (r[k] ? String(r[k]) : '');
  const inp = (r, k, t) => cerrada ? (r[k] ? money(r[k]) : '<span class="muted">—</span>') : `<input class="meta-in num" data-key="metas.vals.${r.s.id}.${k}" inputmode="decimal" value="${h(val(r, k))}" placeholder="$" aria-label="Meta ${t} de ${h(r.s.nombre)}">`;
  const kpis = futura ? '' : `<div class="kpis">
   <div class="kpi"><span class="muted">Vendido en la semana</span><b class="num">${money(venta)}</b>${meta ? metaBarra(vMeta, meta, cerrada) + `<span class="muted">${metaPct(vMeta, meta)}% de ${money(meta)}</span>` : '<span class="muted">sin meta semanal</span>'}</div>
   ${meta ? `<div class="kpi ${falta > 0 && cerrada ? 'bad' : ''}"><span class="muted">${falta > 0 ? 'Falta para la meta' : 'Arriba de la meta'}</span><b class="num">${money(Math.abs(falta))}</b><span class="muted">${conSem.filter(r => r.venta >= r.sem).length} de ${conSem.length} sucursales cumplieron</span></div>` : ''}
   ${conDia.length ? `<div class="kpi"><span class="muted">Días cumplidos</span><b class="num">${cumpl} / ${cierres}</b><span class="muted">cierres que llegaron a su meta diaria</span></div>` : ''}</div>`;
  const metas = `<section class="panel stack"><div class="panel-h"><h2>Metas por sucursal</h2></div>
   <div class="tbl-wrap"><table class="meta-t"><thead><tr><th>Sucursal</th><th class="r">Meta diaria</th><th class="r">Meta semanal</th>${futura ? '' : '<th class="r">Vendido</th><th>Avance de la semana</th>'}</tr></thead><tbody>
   ${R.map(r => `<tr><td><span class="met-dot" style="background:${colorSuc(r.s.id)}"></span><b>${h(r.s.nombre)}</b></td><td class="r">${inp(r, 'dia', 'diaria')}</td><td class="r">${inp(r, 'sem', 'semanal')}</td>${futura ? '' : `<td class="r num">${money(r.venta)}</td><td>${r.sem ? `${metaBarra(r.venta, r.sem, cerrada)}<span class="small ${metaTono(r.venta, r.sem, cerrada)}">${metaPct(r.venta, r.sem)}%${r.venta >= r.sem ? ' · cumplida' : ' · faltan ' + money(r.sem - r.venta)}</span>` : '<span class="muted small">Sin meta</span>'}</td>`}</tr>`).join('')}</tbody></table></div>
   ${cerrada ? '' : `${M.errG ? `<div class="err">${h(M.errG)}</div>` : ''}<div class="row" style="justify-content:space-between"><span class="muted small">Quedan así cada semana hasta que las cambie.</span><button class="btn primary" data-act="metaGuardar" ${M.busy ? 'disabled' : ''}>${M.busy ? 'Guardando…' : 'Guardar metas'}</button></div>`}</section>`;
  const D7 = [0, 1, 2, 3, 4, 5, 6].map(i => addDays(lun, i));
  const porDia = futura || !R.some(r => r.conCierre) ? '' : `<section class="panel"><div class="panel-h"><h2>Día por día</h2></div><div class="tbl-wrap"><table><thead><tr><th>Sucursal</th>${D7.map(d => `<th class="r">${fFecha(d).split(' ').slice(0, 2).join(' ')}</th>`).join('')}<th class="r">Cumplidos</th></tr></thead><tbody>
   ${R.map(r => `<tr><td><b>${h(r.s.nombre)}</b></td>${D7.map(d => { const v = r.dias[d]; return `<td class="r num">${v === undefined ? '<span class="muted">—</span>' : `<span class="${r.dia ? metaTono(v, r.dia, true) : ''}">${money(v)}</span>${r.dia ? `<br><span class="muted small">${metaPct(v, r.dia)}%</span>` : ''}`}</td>`; }).join('')}<td class="r">${r.dia && r.conCierre ? `${r.cumplidos} de ${r.conCierre}` : '<span class="muted">—</span>'}</td></tr>`).join('')}</tbody></table></div></section>`;
  const L6 = [-35, -28, -21, -14, -7, 0].map(n => addDays(lun, n)).filter(l => l <= act); const H = L6.map(l => S.suc.map(s => semanaMeta(s.id, l)));
  const celda = (v, m, l) => m ? `<span class="${metaTono(v, m, l < act)}">${metaPct(v, m)}%</span><br><span class="muted small">${money(v)}</span>` : v ? `<span class="muted small">${money(v)}</span>` : '<span class="muted">—</span>';
  const hist = !H.some(x => x.some(y => y.venta)) ? '' : `<section class="panel"><div class="panel-h"><h2>Cumplimiento por semana</h2></div><div class="tbl-wrap"><table><thead><tr><th>Sucursal</th>${L6.map(l => `<th class="r">${l === act ? 'Esta semana' : fFecha(l).split(' ').slice(1).join(' ')}</th>`).join('')}</tr></thead><tbody>
   ${S.suc.map((s, i) => `<tr><td><b>${h(s.nombre)}</b></td>${L6.map((l, j) => `<td class="r num">${celda(H[j][i].venta, H[j][i].sem, l)}</td>`).join('')}</tr>`).join('')}
   <tr class="sub"><td>Total</td>${L6.map((l, j) => { const c = H[j].filter(x => x.sem); return `<td class="r num">${c.length ? celda(sum(c.map(x => x.venta)), sum(c.map(x => x.sem)), l) : celda(sum(H[j].map(x => x.venta)), 0, l)}</td>`; }).join('')}</tr></tbody></table></div></section>`;
  return top + kpis + metas + porDia + hist;
}
async function guardarMetas() {
  const M = S.metas; if (M.busy || !M.data) return; const lun = M.lunes; M.errG = ''; const out = [];
  for (const s of S.suc) { const e = M.vals[s.id]; if (!e) continue; const a = metaDe(s.id, lun);
    const dia = e.dia === undefined ? +a.diaria || null : numMeta(e.dia), sem = e.sem === undefined ? +a.semanal || null : numMeta(e.sem);
    if (Number.isNaN(dia) || Number.isNaN(sem)) { M.errG = `Revise la meta de ${s.nombre}: escriba solo el monto, por ejemplo 1500.`; render(); return; }
    if ((dia || 0) !== (+a.diaria || 0) || (sem || 0) !== (+a.semanal || 0)) out.push({ sucursal_id: s.id, diaria: dia, semanal: sem }); }
  if (!out.length) { M.vals = {}; toast('No hay cambios.'); render(); return; }
  M.busy = true; render();
  try { await rpc('guardar_metas', { p_lunes: lun, p_metas: out }); M.vals = {}; toast('Metas guardadas'); await cargarMetas(); }
  catch (e) { M.errG = errMsg(e); }
  M.busy = false; render();
}

/* =================== MÉTRICAS (solo la dueña) =================== */
const CHART_LIB = 'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js';
async function cargarMetricas() {
  const M = S.met; M.cargando = true; M.err = ''; render();
  const hasta = hoy(), desde = addDays(hasta, -(M.dias - 1));
  try {
    const [dias, prods, marcas, envs] = await Promise.all([
      q(sb.rpc('metricas_diarias', { p_desde: desde, p_hasta: hasta })),
      q(sb.rpc('metricas_productos', { p_desde: desde, p_hasta: hasta })),
      q(sb.from('marcas').select('personal_id,sucursal_id,tipo,en,anticipada').gte('en', desde + 'T00:00:00-06:00').order('en')).catch(() => []),
      q(sb.from('envios').select('id,sucursal_id,estado,fecha').gte('fecha', desde).lte('fecha', hasta)),
    ]);
    M.data = { desde, hasta, dias, prods, marcas, envs };
  } catch (e) { M.err = errMsg(e); M.data = null; }
  M.cargando = false; render();
}
function resumenMetricas() {
  const D = S.met.data; const porSuc = {};
  S.suc.forEach(s => { porSuc[s.id] = { venta: 0, vend: 0, fu: 0, fv: 0, sv: 0, horas: 0, cierres: 0, envios: 0, envDif: 0 }; });
  D.dias.forEach(r => { const o = porSuc[r.sucursal_id]; if (!o) return; o.venta += +r.cinta || 0; o.vend += r.vendidos || 0; o.fu += r.faltante_u || 0; o.fv += +r.faltante_v || 0; o.sv += +r.sobrante_v || 0; o.cierres++; });
  jornadas(D.marcas).forEach(j => { if (porSuc[j.sucursal_id]) porSuc[j.sucursal_id].horas += j.horas; });
  D.envs.forEach(e => { const o = porSuc[e.sucursal_id]; if (!o) return; if (e.estado === 'recibido' || e.estado === 'con_diferencia') o.envios++; if (e.estado === 'con_diferencia') o.envDif++; });
  return porSuc;
}
function vMetricas() {
  const M = S.met;
  if (!M.data && !M.cargando && !M.err) { M.cargando = true; setTimeout(() => { M.cargando = false; cargarMetricas(); }, 0); }
  const rangos = [[7, '7 días'], [30, '30 días'], [90, '90 días']];
  const top = head('General', 'Métricas', 'Ventas según la cinta, faltantes del cierre diario, envíos que no cuadraron y horas trabajadas, por sucursal. Cada sucursal tiene siempre el mismo color.',
    `<div class="seg2" role="group" aria-label="Período">${rangos.map(([d, l]) => `<button data-act="metDias" data-v="${d}" aria-pressed="${M.dias === d}">${l}</button>`).join('')}</div>`);
  if (M.cargando || (!M.data && !M.err)) return top + '<div class="note">Calculando…</div>';
  if (M.err) return top + `<div class="err">No se pudieron calcular: ${h(M.err)}. ¿Ya corrió el SQL 14?</div>`;
  const D = M.data; const ps = resumenMetricas(); const T = Object.values(ps).reduce((a, o) => { for (const k in o) a[k] = (a[k] || 0) + o[k]; return a; }, {});
  const anticipadas = D.marcas.filter(m => m.anticipada).length;
  const topF = D.prods.filter(p => p.faltante_u < 0).sort((a, b) => a.faltante_v - b.faltante_v || a.faltante_u - b.faltante_u).slice(0, 10);
  const leyenda = `<div class="met-leg">${S.suc.map(s => `<span><i style="background:${colorSuc(s.id)}"></i>${h(s.nombre)}</span>`).join('')}</div>`;
  return top + `
  <p class="muted small" style="margin:0">Del ${fFecha(D.desde)} al ${fFecha(D.hasta)} · ${T.cierres} cierres registrados</p>
  <div class="kpis">
   <div class="kpi"><span class="muted">Venta (cinta)</span><b class="num">${money(T.venta)}</b><span class="muted">${T.vend.toLocaleString('es')} unidades vendidas</span></div>
   <div class="kpi ${T.fv < 0 ? 'bad' : ''}"><span class="muted">Faltante</span><b class="num">${money(T.fv)}</b><span class="muted">${T.fu} unidades · sobrante ${moneyS(T.sv)}</span></div>
   <div class="kpi ${T.envDif ? 'bad' : ''}"><span class="muted">Envíos que no cuadraron</span><b class="num">${T.envDif} / ${T.envios}</b><span class="muted">de los envíos recibidos</span></div>
   <div class="kpi"><span class="muted">Horas trabajadas</span><b class="num">${Math.round(T.horas).toLocaleString('es')} h</b><span class="muted">${anticipadas} salida(s) antes de las 5:00 pm</span></div>
  </div>
  <section class="panel"><div class="panel-h"><h2>Venta por día</h2>${DEMO ? '' : '<span class="muted small">Total de la cinta de cada cierre</span>'}</div>${leyenda}<div class="chart-box tall"><canvas id="chVentaDia" role="img" aria-label="Venta por día y sucursal"></canvas></div></section>
  <div class="met-grid">
   <section class="panel"><div class="panel-h"><h2>Venta por sucursal</h2></div><div class="chart-box"><canvas id="chVentaSuc" role="img" aria-label="Venta total por sucursal"></canvas></div></section>
   <section class="panel"><div class="panel-h"><h2>Faltante por sucursal</h2><span class="muted small">en dinero, al costo</span></div><div class="chart-box"><canvas id="chFaltSuc" role="img" aria-label="Faltante por sucursal"></canvas></div></section>
   <section class="panel"><div class="panel-h"><h2>Productos más vendidos</h2><span class="muted small">unidades</span></div><div class="chart-box"><canvas id="chTopProd" role="img" aria-label="Productos más vendidos"></canvas></div></section>
   <section class="panel"><div class="panel-h"><h2>Horas trabajadas por sucursal</h2></div><div class="chart-box"><canvas id="chHoras" role="img" aria-label="Horas trabajadas por sucursal"></canvas></div></section>
  </div>
  <section class="panel"><div class="panel-h"><h2>Por sucursal</h2>${DEMO ? '' : '<span class="muted small">Los mismos números de las gráficas</span>'}</div><div class="tbl-wrap"><table><thead><tr><th>Sucursal</th><th class="r">Venta</th><th class="r">Unidades</th><th class="r">Faltante u</th><th class="r">Faltante $</th><th class="r">Sobrante $</th><th class="r">Envíos con diferencia</th><th class="r">Horas</th></tr></thead><tbody>
   ${S.suc.map(s => { const o = ps[s.id]; return `<tr><td><span class="met-dot" style="background:${colorSuc(s.id)}"></span><b>${h(s.nombre)}</b></td><td class="r">${money(o.venta)}</td><td class="r">${o.vend.toLocaleString('es')}</td><td class="r ${o.fu < 0 ? 'neg' : ''}">${o.fu || '<span class="muted">0</span>'}</td><td class="r ${o.fv < 0 ? 'neg' : ''}">${o.fv ? money(o.fv) : '<span class="muted">—</span>'}</td><td class="r ${o.sv > 0 ? 'pos' : ''}">${o.sv ? moneyS(o.sv) : '<span class="muted">—</span>'}</td><td class="r ${o.envDif ? 'neg' : ''}">${o.envDif} / ${o.envios}</td><td class="r">${fmtHoras(o.horas)}</td></tr>`; }).join('')}
   <tr class="sub"><td>Total</td><td class="r">${money(T.venta)}</td><td class="r">${T.vend.toLocaleString('es')}</td><td class="r">${T.fu}</td><td class="r">${money(T.fv)}</td><td class="r">${moneyS(T.sv)}</td><td class="r">${T.envDif} / ${T.envios}</td><td class="r">${fmtHoras(T.horas)}</td></tr>
  </tbody></table></div></section>
  <section class="panel"><div class="panel-h"><h2>Productos con más faltante</h2></div><div class="tbl-wrap"><table><thead><tr><th>Producto</th><th class="r">Vendidos</th><th class="r">Faltante u</th><th class="r">Faltante $</th></tr></thead><tbody>
   ${topF.map(p => `<tr><td>${h(S.P[p.producto_id]?.nombre || 'Producto ' + p.producto_id)}</td><td class="r">${p.vendidos}</td><td class="r neg">${p.faltante_u}</td><td class="r neg">${money(+p.faltante_v)}</td></tr>`).join('') || '<tr><td colspan="4" class="muted">Sin faltantes en este período.</td></tr>'}
  </tbody></table></div></section>`;
}
async function dibujarMetricas() {
  const M = S.met; if (!M.data || !$('chVentaDia')) return;
  if (!window.Chart) { try { await cargarScript(CHART_LIB); } catch { const b = $('chVentaDia'); if (b) b.parentNode.innerHTML = '<div class="note">No se pudo cargar la librería de gráficas. Los números están en la tabla de abajo.</div>'; return; } if (S.view !== 'metricas') return; }
  M.charts.forEach(c => c.destroy()); M.charts = [];
  const css = getComputedStyle(document.documentElement); const tok = (n, d) => (css.getPropertyValue(n) || '').trim() || d;
  const INK = tok('--ink', '#1D3A27'), MUTED = tok('--muted', '#6B6B6B'), LINE = tok('--line', '#E6E8E3');
  const C = window.Chart; C.defaults.font.family = 'Montserrat, system-ui, sans-serif'; C.defaults.font.size = 12; C.defaults.color = MUTED; C.defaults.animation = false;
  const D = M.data; const ps = resumenMetricas();
  const tooltip = { backgroundColor: '#FFFFFF', titleColor: INK, bodyColor: INK, borderColor: LINE, borderWidth: 1, padding: 10, boxPadding: 4, usePointStyle: true };
  const ejes = (fmt, horizontal) => ({ [horizontal ? 'x' : 'y']: { beginAtZero: true, grid: { color: LINE }, border: { display: false }, ticks: { callback: fmt, maxRotation: 0, autoSkip: true, maxTicksLimit: 6 } }, [horizontal ? 'y' : 'x']: { grid: { display: false }, border: { color: LINE }, ticks: horizontal ? { color: INK } : { color: MUTED, maxRotation: 0, autoSkip: true, maxTicksLimit: 8 } } });
  const $fmt = v => '$' + Math.round(v).toLocaleString('es');
  // 1) Venta por día por sucursal (líneas, un eje)
  const fechas = []; for (let f = D.desde; f <= D.hasta; f = addDays(f, 1)) fechas.push(f);
  const idx = {}; D.dias.forEach(r => { idx[r.sucursal_id + '|' + r.fecha] = +r.cinta || 0; });
  M.charts.push(new C($('chVentaDia'), { type: 'line', data: { labels: fechas.map(f => fFecha(f)), datasets: S.suc.map(s => ({ label: s.nombre, data: fechas.map(f => idx[s.id + '|' + f] ?? null), borderColor: colorSuc(s.id), backgroundColor: colorSuc(s.id), borderWidth: 2, pointRadius: 0, pointHoverRadius: 5, pointHitRadius: 12, tension: .25, spanGaps: true })) },
    options: { maintainAspectRatio: false, interaction: { mode: 'index', intersect: false }, plugins: { legend: { display: false }, tooltip: { ...tooltip, itemSort: (a, b) => b.parsed.y - a.parsed.y, callbacks: { label: c => ` ${c.dataset.label}: ${money(c.parsed.y)}` } } }, scales: ejes($fmt, false) } }));
  // barras por sucursal (color = sucursal)
  const barSuc = (id, vals, fmt, lbl, fmtEje = fmt) => M.charts.push(new C($(id), { type: 'bar', data: { labels: S.suc.map(s => s.nombre), datasets: [{ label: lbl, data: vals, backgroundColor: S.suc.map(s => colorSuc(s.id)), borderRadius: 4, borderSkipped: 'start', maxBarThickness: 18 }] },
    options: { indexAxis: 'y', maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { ...tooltip, callbacks: { label: c => ` ${lbl}: ${fmt(c.parsed.x)}` } } }, scales: ejes(fmtEje, true) } }));
  barSuc('chVentaSuc', S.suc.map(s => +ps[s.id].venta.toFixed(2)), v => money(v), 'Venta', $fmt);
  barSuc('chFaltSuc', S.suc.map(s => +Math.abs(ps[s.id].fv).toFixed(2)), v => money(v), 'Faltante', $fmt);
  barSuc('chHoras', S.suc.map(s => +ps[s.id].horas.toFixed(1)), v => Math.round(v) + ' h', 'Horas');
  // productos más vendidos (una sola serie, sin leyenda)
  const tp = D.prods.slice().sort((a, b) => b.vendidos - a.vendidos).slice(0, 10);
  M.charts.push(new C($('chTopProd'), { type: 'bar', data: { labels: tp.map(p => S.P[p.producto_id]?.nombre || 'Producto ' + p.producto_id), datasets: [{ label: 'Vendidos', data: tp.map(p => p.vendidos), backgroundColor: INK, borderRadius: 4, borderSkipped: 'start', maxBarThickness: 18 }] },
    options: { indexAxis: 'y', maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { ...tooltip, callbacks: { label: c => ` Vendidos: ${c.parsed.x.toLocaleString('es')}` } } }, scales: ejes(v => v.toLocaleString('es'), true) } }));
}

/* ---------- Equipo: empleados de sucursal, códigos y PIN ---------- */
function vEquipo() {
  const perfil = { duena: 'Acceso total', operaciones: 'Operaciones', sucursal: 'Tablet' };
  const ofi = S.perfiles.filter(p => p.rol !== 'sucursal').map(p => `<tr><td><b>${h(p.nombre)}</b></td><td>${perfil[p.rol]}${p.enfoque ? ' · ' + h(p.enfoque) : ''}</td>${DEMO ? '' : `<td class="small">${p.rol === 'duena' ? 'Todo: resumen, costos, cierre semanal, asistencia, productos y equipo.' : 'Ingresos, paquetes, distribución, envíos y supervisión. No ve costos ni dinero.'}</td>`}</tr>`).join('');
  const emp = [{ id: null, nombre: 'Central' }, ...S.suc].map(s => { const ps = S.personal.filter(p => (p.sucursal_id || null) === s.id); return `<tr class="cat-row"><td colspan="5">${h(s.nombre)}</td></tr>` + (ps.map(p => `<tr class="${p.activo ? '' : 'off'}"><td><b>${h(p.nombre)}</b>${p.puesto ? `<br><span class="muted small">${h(p.puesto)}</span>` : ''}</td><td class="mono" style="font-size:16px">${p.codigo || '—'}</td><td class="small muted">${s.id ? 'PIN de firma guardado cifrado' : '—'}</td>
    <td class="r" style="white-space:nowrap"><button class="btn" data-act="empCodigo" data-v="${p.id}">Nuevo código</button> ${s.id ? `<button class="btn" data-act="empPin" data-v="${p.id}">Nuevo PIN</button> ` : ''}<button class="btn ${p.activo ? 'danger' : ''}" data-act="empActivo" data-v="${p.id}">${p.activo ? 'Dar de baja' : 'Reactivar'}</button></td></tr>`).join('') || '<tr><td colspan="5" class="muted">Sin empleados.</td></tr>'); }).join('');
  return head('Accesos', 'Equipo', 'Usuarios de oficina y empleados de la central y de cada sucursal. Todos tienen un código para marcar asistencia; los de sucursal, además, un PIN para firmar.') + `
  <section class="panel"><div class="panel-h"><h2>Oficina</h2></div><div class="tbl-wrap"><table><thead><tr><th>Persona</th><th>Perfil</th>${DEMO ? '' : '<th>Qué puede hacer</th>'}</tr></thead><tbody>${ofi}</tbody></table></div></section>
  <section class="panel stack"><div class="panel-h" style="margin:0"><h2>Empleados</h2></div>
   <div class="row" style="align-items:flex-end;gap:12px"><div class="field" style="flex:2;min-width:180px"><label for="empnom">Nombre</label><input id="empnom" placeholder="Ej. Ana Pérez"></div>
    <div class="field" style="flex:1;min-width:140px"><label for="empsuc">Sucursal</label><select id="empsuc"><option value="">Central</option>${S.suc.map(s => `<option value="${s.id}">${h(s.nombre)}</option>`).join('')}</select></div>
    <div class="field" style="flex:1;min-width:140px"><label for="emppue">Puesto (opcional)</label><input id="emppue" placeholder="Ej. Cajera"></div>
    <button class="btn primary" data-act="empNuevo">Agregar empleado</button></div>
   <div class="tbl-wrap"><table><thead><tr><th>Empleado</th><th>Código asistencia</th><th>PIN</th><th></th></tr></thead><tbody>${emp}</tbody></table></div></section>`;
}
function mostrarCredenciales(titulo, nombre, codigo, pin) {
  S.modal = { tipo: 'info', titulo, html: `<p style="margin:0">Entréguele estos datos a <b>${h(nombre)}</b>. ${pin ? 'El PIN no se vuelve a mostrar: anótelo.' : ''}</p>
    <div class="row" style="gap:24px">${codigo ? `<div><span class="eyebrow">Código de asistencia</span><div class="cred">${codigo}</div></div>` : ''}${pin ? `<div><span class="eyebrow">PIN de firma</span><div class="cred">${pin}</div></div>` : ''}</div>
    <div class="row" style="justify-content:flex-end"><button class="btn primary" data-act="mCancel">Listo</button></div>` }; renderModal();
}

function office() {
  const views = { metas: vMetas, recetas: vRecetas, miasis: vMiAsis, mermas: vMermas, invsuc: vInvSuc, cierres: vCierres, resumen: vResumen, metricas: vMetricas, compras: vCompras, ingreso: vIngreso, facturas: vFacturas, pagos: vPagos, armado: vArmado, distribucion: vDistrib, envios: vEnvios, supervision: vSuper, semana: vSemana, productos: vProductos, proveedores: vProveedores, equipo: vEquipo, asistencia: vAsistencia };
  let groups = (S.perfil.rol === 'operaciones' && NAV_ENFOQUE[S.perfil.enfoque]) || NAV[S.perfil.rol];
  if (isOwner() && S.metasOk) groups = groups.map(([t, l]) => t === 'General' ? [t, l.flatMap(x => x[0] === 'metricas' ? [['metas', 'Metas'], x] : [x])] : [t, l]);
  if (S.perfil.rol === 'duena' && S.recOk) groups = groups.map(([t, l]) => t === 'Administración' ? [t, l.flatMap(x => x[0] === 'productos' ? [x, ['recetas', 'Recetas']] : [x])] : [t, l]);
  // Ángel cuadra las sucursales: si su usuario es de operaciones, ve lo mismo que la dueña pero sin costos ni ajustes
  if (S.perfil.rol === 'operaciones' && norm(S.perfil.nombre).split(' ')[0] === 'angel') groups = [...groups, ['Cuadre', [['invsuc', 'Inventario sucursales'], ['semana', 'Cierre semanal']]]];
  // Ángel tiene permisos de dueña, pero también marca su entrada y salida
  if (S.perfil.rol === 'duena') groups = groups.map(([t, l]) => t === 'Personal' ? [t, [...l, ['miasis', 'Entrada / salida']]] : [t, l]); if (!views[S.view]) S.view = groups[0][1][0][0];
  if (S.envOk) { groups = groups.map(([t, l]) => [t, l.filter(x => x[0] !== 'armado')]); if (S.view === 'armado') S.view = 'distribucion'; }
  const counts = { distribucion: S.envOk ? fechasArmar().reduce((n, f) => n + S.suc.filter(s => listoDe(f, s.id) && !envioDe(s.id, f)).length, 0) : 0, armado: fechasArmar().reduce((n, f) => n + porArmar(f).length, 0), envios: S.envios.filter(e => e.fecha <= hoy() && (e.estado === 'armado' || e.estado === 'con_diferencia' && e.fecha === hoy())).length,
    ingreso: comprasAbiertas().filter(c => c.fecha_esperada && c.fecha_esperada <= hoy()).length, supervision: S.visitas.some(v => v.fecha === hoy()) ? 0 : 1, mermas: S.merPend || 0, pagos: (S.gastos || []).filter(g => g.estado === 'pendiente').length };
  const label = groups.flatMap(g => g[1]).find(x => x[0] === S.view)?.[1] || ''; const grp = groups.find(g => g[1].some(x => x[0] === S.view))?.[0] || '';
  const vacio = !S.suc.length;
  return `<div class="shell">
  <aside class="side"><span class="brand">${LOGO}</span>
   <nav aria-label="Secciones">${groups.map(([g, items]) => `<span class="grp">${g}</span>${items.map(([k, l]) => `<button data-act="view" data-v="${k}" aria-current="${S.view === k}">${ICON[k]}<span>${l}</span>${counts[k] ? `<span class="count">${counts[k]}</span>` : ''}</button>`).join('')}`).join('')}</nav>
   <div class="me-box"><span class="avatar">${h(initials(S.perfil.nombre) || 'U')}</span><span class="who2"><b>${h(S.perfil.nombre)}</b><span>${S.perfil.rol === 'duena' ? 'Acceso total' : 'Operaciones · ' + h(S.perfil.enfoque || '')}</span></span><button class="icon-btn" data-act="logout" title="Cambiar usuario" aria-label="Cambiar usuario">${ICON.salir}</button></div>
  </aside>
  <div class="content"><header class="bar"><span class="crumb">${grp} / <b>${label}</b></span><span class="right"><span>${fechaLarga()}</span>${DEMO ? '<span class="proto">Demo</span>' : ''}</span></header>
  <main class="main">${vacio ? CARGA('Cargando datos…') : views[S.view]()}</main></div></div>`;
}

/* =================== entrada =================== */
function vLogin() {
  const L = S.login;
  return `<div class="auth"><form class="auth-card" id="loginform" novalidate>
   <div class="auth-logo">${LOGO}</div>
   <div class="auth-head"><h1>Iniciar sesión</h1><p>Operación de sucursales y bodega</p></div>
   <div class="field"><label for="luser">Usuario</label><input id="luser" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" value="${h(L.user || '')}" placeholder="${DEMO ? 'Ej. rebeca o tablet.merliot' : 'Su usuario'}" ${L.busy ? 'disabled' : ''}></div>
   <div class="field"><label for="lpass">Contraseña</label><div class="pass-wrap"><input id="lpass" name="password" type="password" autocomplete="current-password" ${L.busy ? 'disabled' : ''}><button type="button" class="pass-eye" data-act="lshow" aria-label="Mostrar u ocultar contraseña">Ver</button></div></div>
   ${L.err ? `<div class="err" role="alert">${h(L.err)}</div>` : ''}
   <button type="submit" class="btn primary auth-btn" ${L.busy ? 'disabled' : ''}>${L.busy ? 'Entrando…' : 'Entrar'}</button>
   ${DEMO ? '' : '<p class="auth-note">Las tablets de sucursal entran con su propio usuario y se quedan con la sesión abierta. Si olvidó su contraseña, pídala a la dueña.</p>'}
  </form>
  </div>`;
}
const pinPad = (act, len, filled, label, busy) => `<span class="field"><label>${label}</label></span><div class="dots">${Array.from({ length: len }, (_, i) => `<i class="${i < filled ? 'on' : ''}"></i>`).join('')}</div>
 <div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<button data-act="${act}" data-v="${d}" ${busy ? 'disabled' : ''}>${d}</button>`).join('')}<span></span><button data-act="${act}" data-v="0" ${busy ? 'disabled' : ''}>0</button><button data-act="${act}Del" style="font-size:14px">Borrar</button></div>${busy ? '<span class="muted">Verificando…</span>' : ''}`;
document.addEventListener('submit', ev => { if (ev.target.id === 'loginform') { ev.preventDefault(); login(); } });

/* =================== TABLET =================== */
// Un mismo aparato puede entrar a varias sucursales (Ángel): lo guardado y lo pendiente de enviar es de cada una
function tabletCambio(suc) {
  const antes = S.t.suc ?? store.get('tabSuc', null);
  const cola = [...(S.t.otras || []), ...S.t.queue].map(x => x.suc ? x : { ...x, suc: antes || suc });
  S.t.queue = cola.filter(x => x.suc === suc); S.t.otras = cola.filter(x => x.suc !== suc); S.t.suc = suc; store.set('tabSuc', suc); guardarCola();
  if (!antes || antes === suc) return;
  for (const k of ['personal', 'envios', 'relevantes', 'mermas', 'gastos', 'tras', 'envItems']) store.set(k, null);
  Object.assign(S.t, { view: 'home', cd: null, cerrado: null, ultimo: null, envios: [], personal: [], relevantes: null, mermas: [], gastos: [], tras: [], tr: null, scan: null, rc: null, mer: null, gas: null, as: null, msg: '', qrMsg: null });
}
const guardarCola = () => store.set('queue', [...(S.t.otras || []), ...S.t.queue]);
async function cargarTablet() {
  S.t.trasOk ??= store.get('trasOk', false); S.t.sucs ||= store.get('sucs', []); S.t.tras = store.get('tras', null) || [];
  S.t.recOk ??= store.get('recOk', false); S.t.recetas ||= store.get('recetasV', {}); S.t.prods = store.get('prods', []); S.t.personal = store.get('personal', null) || []; S.t.envios = store.get('envios', null) || []; S.t.ultimo = store.get('ultimo-' + S.t.suc, null); S.t.relevantes = store.get('relevantes', null); S.t.mermas = store.get('mermas', null) || []; S.t.gastos = store.get('gastos', null) || []; S.t.gastosOk = store.get('gastosOk', false);
  render();
  try {
    const [prods, personal, envios, cierre] = await Promise.all([
      sb.from('productos').select('id,nombre,categoria_id,por_paquete,activo,libre').eq('activo', true).order('id').then(r => r.error ? q(sb.from('productos').select('id,nombre,categoria_id,por_paquete,activo').eq('activo', true).order('id')) : r.data),
      q(sb.rpc('personal_de_mi_sucursal')),
      q(sb.from('envios').select('id,codigo,fecha,estado,salio_en,salio_por,entregado_en,entregado_por, paquetes(codigo,producto_id,unidades)').order('id')),
      q(sb.from('cierres').select('firmado_por,cerrado_en').eq('fecha', hoy()).maybeSingle()),
    ]);
    const cats = await q(sb.from('categorias').select('*').order('orden'));
    S.cats = cats; store.set('cats', cats);
    sb.from('gastos_sucursal').select('*').order('id', { ascending: false }).then(r => { S.t.gastosOk = !r.error; store.set('gastosOk', S.t.gastosOk); if (!r.error) { S.t.gastos = r.data; store.set('gastos', r.data); } if (S.t.view === 'home' || S.t.view === 'gasto' || S.t.view === 'cierre') render(); }, () => {});
    S.t.prods = prods; S.t.personal = personal.map(p => p.nombre); S.t.cerrado = cierre;
    const pendientes = new Set(S.t.queue.filter(x => x.tipo === 'rec' || x.tipo === 'rc').map(x => x.args.p_envio));
    S.t.envios = envios.filter(e => !pendientes.has(e.id));
    store.set('prods', prods); store.set('personal', S.t.personal); store.set('envios', S.t.envios);
    // Guarda qué productos trae cada envío (sin cantidades) para poder recibir aunque se vaya el internet
    const cache = store.get('envItems', null) || {}; const nuevo = {};
    await Promise.all(S.t.envios.filter(e => !e.paquetes?.length).map(async e => {
      if (cache[e.id]) { nuevo[e.id] = cache[e.id]; return; }
      const r = await sb.rpc('envio_para_recibir', { p_codigo: e.codigo }); if (!r.error) nuevo[e.id] = (r.data || []).map(x => x.producto_id);
    }));
    store.set('envItems', nuevo);
    const trs = await sb.from('traslados').select('*, traslado_items(producto_id,cantidad)').order('id', { ascending: false }).limit(15); // SQL 49
    if (!trs.error) { S.t.tras = trs.data || []; const ss = await sb.from('sucursales').select('*').order('orden'); if (!ss.error) { S.t.sucs = ss.data.filter(x => x.activa !== false).map(x => ({ id: x.id, nombre: x.nombre })); store.set('sucs', S.t.sucs); } S.t.trasOk = true; } else if (!esRed(trs.error)) S.t.trasOk = false;
    store.set('tras', S.t.tras || []); store.set('trasOk', !!S.t.trasOk);
    const rel = await sb.rpc('productos_de_mi_sucursal');
    if (!rel.error) { S.t.relevantes = (rel.data || []).map(r => r.producto_id); store.set('relevantes', S.t.relevantes); }
    const mr = await sb.from('mermas').select('id,producto_id,cantidad,motivo,estado,reportado_por,reportado_en,nota_revision').order('id', { ascending: false }).limit(15);
    if (!mr.error) { S.t.mermas = mr.data || []; store.set('mermas', S.t.mermas); }
    const rv = await todasFilas(recetasQ).then(d => ({ d }), e => ({ e })); if (rv.d) { S.t.recetas = leeRecetas(rv.d); S.t.recOk = true; } else if (!esRed(rv.e)) S.t.recOk = false; store.set('recetasV', S.t.recetas || {}); store.set('recOk', !!S.t.recOk);
    S.t.online = true;
  } catch (e) { if (!esRed(e)) toast('Error al cargar: ' + h(errMsg(e))); S.cats = store.get('cats', S.cats); }
  if (!S.cats.length) S.cats = store.get('cats', []);
  if (!['scan', 'qr', 'rc'].includes(S.t.view)) render(); else renderNet();
}
const tProd = id => S.t.prods.find(p => p.id === id) || S.P[id] || { nombre: 'Producto ' + id, categoria_id: 'var' };
function tHome() {
  const pend = S.t.envios.length; const c = S.t.cerrado || S.t.queue.find(x => x.tipo === 'cd' && x.args.p_fecha === hoy())?.local;
  return `<div><span class="eyebrow">${fechaLarga()}</span><h1>¿Qué va a hacer?</h1></div>
  <button class="big asis-big" data-act="asIr"><span class="ico">${ICON.asistencia}</span><b>Marcar entrada / salida</b>${DEMO ? '' : '<span class="muted" style="font-size:16px">Con su código personal y una foto.</span>'}</button>
  <div class="big-actions">
   <button class="big" data-act="tview" data-v="recibir"><span class="ico">${ICON.scan}</span><b>Recibir envío</b>${pend ? `<span class="badge">${pend} por recibir</span>` : ''}</button>
   <button class="big" data-act="${c ? (puedeCorregir() ? 'cdCorregir' : 'nada') : 'tview'}" data-v="cierre" ${c && !puedeCorregir() ? 'disabled' : ''}><span class="ico">${ICON.cierre}</span><b>Cierre del día</b><span class="muted" style="font-size:16px">${c ? 'Ya cerró hoy: ' + h(c.firmado_por) + ' a las ' + fHora(c.cerrado_en) + (puedeCorregir() ? '. Toque para corregir (hasta 15 min después).' : '') : (DEMO ? '' : 'Foto de la cinta, revisar lo vendido y firmar.')}</span>${c ? '<span class="badge" style="background:var(--olive)">Hecho</span>' : ''}</button>
  </div>
  ${c ? `<div class="row"><button class="tbtn ghost" data-act="cdOtro">Cierre de otro día</button></div>` : ''}
  <button class="big asis-big mer-big" data-act="merIr"><span class="ico">${ICON.merma}</span><span class="mer-big-tx"><b>Reportar merma</b>${DEMO ? '' : '<span class="muted" style="font-size:16px">Producto vencido, dañado o regalado.</span>'}</span>${(S.t.mermas || []).some(x => x.estado === 'pendiente') ? `<span class="badge" style="background:var(--mustard)">${S.t.mermas.filter(x => x.estado === 'pendiente').length} por aprobar</span>` : ''}</button>
  ${S.t.trasOk ? `<button class="big asis-big mer-big" data-act="trIr"><span class="ico">${ICON.envios}</span><span class="mer-big-tx"><b>Dar a otra sucursal</b></span></button>` : ''}
  ${S.t.gastosOk ? `<button class="big asis-big mer-big gas-big" data-act="gasIr"><span class="ico">${ICON.gasto}</span><span class="mer-big-tx"><b>Gasto de emergencia</b></span>${gastosTablet().some(x => x.estado === 'pendiente') ? `<span class="badge" style="background:var(--mustard)">${gastosTablet().filter(x => x.estado === 'pendiente').length} por aprobar</span>` : ''}</button>` : ''}
  ${S.t.queue.length ? `<div class="panel stack"><h3>Pendientes de enviar a oficina (${S.t.queue.length})</h3><div class="queue-list">${S.t.queue.map(x => `<div>${x.tipo === 'rec' || x.tipo === 'rc' ? 'Recepción ' + h(x.codigo) : x.tipo === 'cc' ? 'Corrección del cierre' : x.tipo === 'ins' ? 'Ingredientes del cierre' : x.tipo === 'mer' ? 'Merma · ' + x.local.cantidad + ' × ' + h(tProd(x.local.producto_id).nombre) : x.tipo === 'tr' ? 'Dado a otra sucursal' : x.tipo === 'gas' ? 'Gasto de emergencia · ' + money(x.args.p_monto) : x.tipo === 'as' ? 'Marca de asistencia · ' + h(x.nombre || x.args.p_codigo) : 'Cierre del día'} · ${h(x.args.p_firma)}${x.args.p_en ? ' · ' + fCuando(x.args.p_en) : ''}${x.error ? ` <span class="bad">· ${h(x.error)}</span>` : ''}</div>`).join('')}</div><div><button class="btn" data-act="sync">Reintentar ahora</button></div></div>` : ''}`;
}
function tRecibir() {
  const viejo = e => e.paquetes?.length > 0;
  return `<button class="back" data-act="tview" data-v="home">← Inicio</button><div class="row" style="justify-content:space-between"><h1>Recibir envío</h1><button class="btn" data-act="tReload">Actualizar</button></div>
  <button class="big asis-big" data-act="tview" data-v="qr"><span class="ico">${ICON.qr}</span><b>Escanear QR del envío</b></button>
  <h3 style="margin:8px 0 0">En camino a esta sucursal</h3>
  ${S.t.envios.map(e => `<button class="env-card" data-act="${viejo(e) ? 'startScan' : 'rcAbrir'}" data-v="${viejo(e) ? e.id : e.codigo}"><span class="ico" style="width:52px;height:52px;display:grid;place-items:center">${ICON.box}</span><span style="display:flex;flex-direction:column"><b>${e.codigo}</b><span class="muted">${e.entregado_en ? `Lo dejó ${h(e.entregado_por)} a las ${fHora(e.entregado_en)}` : `En camino · salió ${fHora(e.salio_en)}`}${viejo(e) ? ' · ' + e.paquetes.length + ' paquetes' : ''}</span></span><span class="tbtn primary" style="margin-left:auto;display:inline-flex;align-items:center">${viejo(e) ? 'Escanear' : 'Recibir'}</span></button>`).join('') || `<div class="note" style="font-size:17px">No hay envíos en camino${DEMO ? '.' : ' para esta sucursal. Cuando salga uno de bodega, aparecerá aquí.'}</div>`}`;
}
/* ---------- Recepción por QR: se escanea el código del envío y se cuenta lo que llegó, sin ver lo que se envió ---------- */
function tQr() {
  return `<button class="back" data-act="tview" data-v="recibir">← Envíos</button><h1>Escanee el QR del envío</h1>
  <div class="scan-grid"><div class="stack"><div class="cam" id="cam"><div class="frame qr-fr"><div class="laser"></div></div><div class="cap" id="camcap">Iniciando cámara…</div></div></div>
   <div class="stack"><div id="scanmsg">${S.t.qrMsg ? `<div class="flash ${S.t.qrMsg.k}">${S.t.qrMsg.t}</div>` : ''}</div>
    
    <div class="row"><input id="qrcode" class="mono" placeholder="ENV-0123" style="flex:1;min-width:0;height:52px;font-size:18px;text-transform:uppercase" autocomplete="off"><button class="tbtn primary" data-act="qrManual">Abrir</button></div></div></div>`;
}
function rcProgreso() {
  const rc = S.t.rc; if (!rc) return; const listos = rc.pids.filter(pid => rc.cnt[pid] !== undefined && rc.cnt[pid] !== '').length;
  const p = $('rcprog'); if (p) p.textContent = `${listos} de ${rc.pids.length}`;
  const f = $('rcfalta'); if (f) f.textContent = listos < rc.pids.length ? 'Faltan ' + (rc.pids.length - listos) + ' por contar' : 'Todo contado';
  const b = $('rcbtn'); if (b) b.disabled = listos < rc.pids.length;
}
function onQr(raw) {
  const m = String(raw || '').toUpperCase().match(/ENV-?\d+/); if (!m) { S.t.qrMsg = { k: 'bad', t: 'Ese código no es de un envío de Green &amp; Red.' }; const el = $('scanmsg'); if (el) el.innerHTML = `<div class="flash bad">${S.t.qrMsg.t}</div>`; return; }
  const cod = m[0].includes('-') ? m[0] : m[0].replace('ENV', 'ENV-');
  if (cod === ultimoCodigo.c && Date.now() - ultimoCodigo.t < 4000) return; ultimoCodigo = { c: cod, t: Date.now() };
  if (navigator.vibrate) navigator.vibrate(60);
  abrirRecepcion(cod);
}
async function abrirRecepcion(codigo) {
  codigo = String(codigo || '').trim().toUpperCase(); if (!codigo) return;
  const e = S.t.envios.find(x => x.codigo === codigo);
  if (e?.paquetes?.length) { S.t.scan = { envio: e.id, scanned: [], damaged: [], msg: null }; S.t.view = 'scan'; render(); return; }
  let pids = null, err = '';
  try { const r = await q(sb.rpc('envio_para_recibir', { p_codigo: codigo })); pids = r.map(x => x.producto_id); if (r[0]) { const c = store.get('envItems', null) || {}; c[r[0].id] = pids; store.set('envItems', c); } if (!e && r[0]) S.t.envios.push({ id: r[0].id, codigo }); }
  catch (x) { if (esRed(x) && e) pids = (store.get('envItems', null) || {})[e.id] || null; else err = errMsg(x); if (esRed(x)) S.t.online = false; }
  if (!pids) { S.t.qrMsg = /ya fue recibido/i.test(err) ? { k: 'ok', t: `<b>${h(codigo)}</b> ya está recibido.` } : { k: 'bad', t: h(err || 'Sin internet y este envío no estaba guardado en la tablet. Conéctese e intente de nuevo.') }; const el = S.t.view === 'qr' && $('scanmsg'); if (el) { el.innerHTML = `<div class="flash ${S.t.qrMsg.k}">${S.t.qrMsg.t}</div>`; return; } S.t.view = 'qr'; render(); return; }
  const id = e?.id || S.t.envios.find(x => x.codigo === codigo)?.id;
  S.t.qrMsg = null; S.t.rc = { envio: id, codigo, pids, cnt: {} }; S.t.view = 'rc'; render();
}
function tRc() {
  const rc = S.t.rc; if (!rc) { S.t.view = 'recibir'; return tRecibir(); }
  const listos = rc.pids.filter(pid => rc.cnt[pid] !== undefined && rc.cnt[pid] !== '').length;
  return `<button class="back" data-act="tview" data-v="recibir">← Envíos</button>
  <div class="row" style="justify-content:space-between"><h1>Recibiendo ${h(rc.codigo)}</h1><b id="rcprog" style="font-size:20px">${listos} de ${rc.pids.length}</b></div>
  
  <div class="rc-list">${rc.pids.map(pid => { const p = tProd(pid); return `<div class="rc-row"><span class="thumb c-${p.categoria_id}">${h(initials(p.nombre))}</span><span class="nm">${h(p.nombre)}</span><button class="tbtn ghost rc-cero" data-act="rcCero" data-v="${pid}">No llegó</button><input class="rc-in" data-rc="${pid}" inputmode="numeric" value="${h(rc.cnt[pid] ?? '')}" placeholder="?" aria-label="Unidades de ${h(p.nombre)} que llegaron"></div>`; }).join('') || '<div class="note">Este envío no tiene productos.</div>'}</div>
  <div class="sticky-foot"><span class="muted" id="rcfalta">${listos < rc.pids.length ? 'Faltan ' + (rc.pids.length - listos) + ' por contar' : 'Todo contado'}</span><button class="tbtn primary" data-act="rcAprobar" id="rcbtn" style="margin-left:auto" ${listos < rc.pids.length ? 'disabled' : ''}>Aprobar con mi PIN</button></div>`;
}
function tScan() {
  const sc = S.t.scan; const e = S.t.envios.find(x => x.id === sc.envio); if (!e) { S.t.view = 'recibir'; return tRecibir(); }
  if (sc.confirm) { const miss = e.paquetes.length - sc.scanned.length;
    return `<button class="back" data-act="scanBack">← Seguir escaneando</button><h1>Confirmar recepción</h1>
    <div class="flash ${miss ? 'bad' : 'ok'}" style="font-size:20px">${miss ? `Faltan ${miss} paquete(s) por escanear. Se reportarán a oficina central como no recibidos.` : `Escaneó los ${e.paquetes.length} paquetes del envío.`}</div>
    ${sc.damaged.length ? `<div class="flash warn">${sc.damaged.length} paquete(s) marcados como dañados.</div>` : ''}
    
    <div class="row"><button class="tbtn primary" data-act="approveRec">Aprobar con mi PIN</button><button class="tbtn ghost" data-act="scanBack">Volver</button></div>`; }
  return `<button class="back" data-act="tview" data-v="recibir">← Envíos</button>
  <div class="row" style="justify-content:space-between"><h1>Recibiendo ${e.codigo}</h1><div style="text-align:right"><div class="counter num" id="scancount">${sc.scanned.length}<span class="muted" style="font-size:26px"> / ${e.paquetes.length}</span></div><span class="muted">paquetes escaneados</span></div></div>
  <div class="scan-grid">
   <div class="stack"><div class="cam" id="cam"><div class="frame"><div class="laser"></div></div><div class="cap" id="camcap">Iniciando cámara…</div></div>
    <div class="row"><input id="mancode" class="mono" placeholder="O escriba el código: GRT001234" style="flex:1;min-width:0;height:52px;font-size:16px" autocomplete="off"><button class="tbtn" data-act="manScan">OK</button></div></div>
   <div class="stack"><div id="scanmsg"></div><div class="scanned" id="scanlist"></div>
    <button class="tbtn primary" data-act="finishScan" id="finishbtn" ${sc.scanned.length ? '' : 'disabled'}>Terminar recepción</button></div>
  </div>`;
}
function renderScanParts() {
  const sc = S.t.scan; if (!sc) return; const e = S.t.envios.find(x => x.id === sc.envio); if (!e) return;
  const cnt = $('scancount'); if (cnt) cnt.innerHTML = `${sc.scanned.length}<span class="muted" style="font-size:26px"> / ${e.paquetes.length}</span>`;
  const msg = $('scanmsg'); if (msg) msg.innerHTML = sc.msg ? `<div class="flash ${sc.msg.k}">${sc.msg.t}</div>` : '';
  const list = $('scanlist'); if (list) list.innerHTML = sc.scanned.slice().reverse().map(c => { const pk = e.paquetes.find(x => x.codigo === c); const p = tProd(pk.producto_id); const d = sc.damaged.includes(c);
    return `<div class="${d ? 'dmg' : ''}">${thumb({ nombre: p.nombre, categoria_id: p.categoria_id })}<span><b>${h(p.nombre)}</b> · ${pk.unidades} u<br><span class="mono muted">${c}</span></span><button data-act="dmg" data-v="${c}">${d ? 'Quitar daño' : 'Marcar dañado'}</button></div>`; }).join('') || '<div class="note" style="font-size:16px;border:0">Aún no ha escaneado paquetes.</div>';
  const fb = $('finishbtn'); if (fb) fb.disabled = !sc.scanned.length;
}
let ultimoCodigo = { c: '', t: 0 };
function onScan(raw) {
  if (S.t.view === 'qr') return onQr(raw);
  const code = String(raw || '').trim().toUpperCase(); const sc = S.t.scan; if (!sc || !code) return;
  if (code === ultimoCodigo.c && Date.now() - ultimoCodigo.t < 2500) return; ultimoCodigo = { c: code, t: Date.now() };
  const e = S.t.envios.find(x => x.id === sc.envio); const pk = e.paquetes.find(x => x.codigo === code);
  if (!/^GRT\d{6}$/.test(code)) sc.msg = { k: 'bad', t: `El código ${h(code)} no es una etiqueta de Green &amp; Red.` };
  else if (sc.scanned.includes(code)) sc.msg = { k: 'warn', t: 'Este paquete ya fue escaneado.' };
  else if (!pk) sc.msg = { k: 'bad', t: 'Este paquete no es de este envío. No lo reciba y avise a oficina central.' };
  else { sc.scanned.push(code); sc.msg = { k: 'ok', t: `✓ ${h(tProd(pk.producto_id).nombre)} · ${pk.unidades} unidades` }; if (navigator.vibrate) navigator.vibrate(60); }
  renderScanParts();
}
let CAM = null;
async function iniciarCam() {
  const box = $('cam'); if (!box || CAM) return; const cap = $('camcap');
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false });
    if (!box.isConnected || CAM) { stream.getTracks().forEach(t => t.stop()); return; }
    const v = document.createElement('video'); v.playsInline = true; v.muted = true; v.setAttribute('playsinline', ''); v.srcObject = stream; box.prepend(v); await v.play();
    CAM = { stream, v, timer: null, reader: null }; if (cap) cap.textContent = S.t.view === 'qr' ? 'Apunte la cámara al código QR' : 'Apunte la cámara a la etiqueta';
    stream.getVideoTracks()[0]?.applyConstraints?.({ advanced: [{ focusMode: 'continuous' }] }).catch(() => { });
    leerCam(CAM, S.t.view === 'qr');
  } catch (e) {
    box.innerHTML = `<div class="camoff"><b>No se pudo abrir la cámara</b><span>${/Permission|NotAllowed/i.test(e.name + e.message) ? 'Permita el acceso a la cámara en el navegador y vuelva a intentar.' : h(errMsg(e))}</span><span>Puede escribir el código ${S.t.view === 'qr' ? 'a la derecha' : 'abajo'}.</span><button class="tbtn" data-act="camRetry">Reintentar</button></div>`;
  }
}
// Lee la cámara sin parar. Primero con el lector de la tablet; si no lo tiene (iPad) o no encuentra nada, con el de la app.
const JSQR = 'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js', ZX = 'https://unpkg.com/@zxing/library@0.21.3/umd/index.min.js';
function leerCam(cam, qr) {
  let det = null, zx = null, n = 0; const cv = document.createElement('canvas'), x = cv.getContext('2d', { willReadFrequently: true });
  try { if ('BarcodeDetector' in window) det = new window.BarcodeDetector({ formats: qr ? ['qr_code'] : ['code_128', 'qr_code', 'ean_13', 'code_39'] }); } catch { }
  let cargando = false; const cargar = () => { if (cargando || (qr ? window.jsQR : window.ZXing)) return; cargando = true;
    cargarScript(qr ? JSQR : ZX).catch(() => { document.querySelector(`script[src="${qr ? JSQR : ZX}"]`)?.remove(); const c = $('camcap'); if (!det && c) c.textContent = 'Sin internet: escriba el código.'; }).finally(() => { setTimeout(() => { cargando = false; }, 2000); }); };
  // El QR se busca en toda la imagen y, por turnos, solo en el centro para leerlo de lejos
  const conApp = v => {
    if (!qr) { zx ||= new window.ZXing.BrowserMultiFormatReader(); return zx.decode(v).getText(); }
    const w = v.videoWidth, h2 = v.videoHeight, k = n++ % 2 ? 0.55 : 1, sw = w * k, sh = h2 * k, e = Math.min(1, 900 / Math.max(sw, sh));
    cv.width = Math.round(sw * e); cv.height = Math.round(sh * e); x.drawImage(v, (w - sw) / 2, (h2 - sh) / 2, sw, sh, 0, 0, cv.width, cv.height);
    return window.jsQR(x.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height)?.data;
  };
  const tick = async () => {
    if (CAM !== cam) return; let c = '';
    if (cam.v.videoWidth) {
      if (det) try { c = (await det.detect(cam.v))[0]?.rawValue || ''; } catch { }
      if (!c) { if (qr ? window.jsQR : window.ZXing) { try { c = conApp(cam.v) || ''; } catch { } } else cargar(); }
    }
    if (CAM !== cam) return; if (c) onScan(c);
    if (CAM === cam) cam.timer = setTimeout(tick, 150);
  };
  tick();
}
function pararCam() { if (!CAM) return; clearTimeout(CAM.timer); try { CAM.reader?.reset(); } catch { } CAM.stream.getTracks().forEach(t => t.stop()); CAM = null; }
const cargarScript = src => new Promise((ok, mal) => { if (document.querySelector(`script[src="${src}"]`)) return ok(); const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = mal; document.head.appendChild(s); });

/* ---------- Cierre del día por pasos: 1 cinta · 2 contar · 3 revisar y firmar ---------- */
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const vendido = (cd, pid) => +cd.vend[pid] || 0;
const sinProductos = () => !(S.t.relevantes && S.t.relevantes.length);
function ordenCierre() { const orden = Object.fromEntries(S.cats.map((c, i) => [c.id, i])); const cd = S.t.cd || {};
  const base = S.t.prods.filter(p => !esMP(p) && !esLibre(p)).filter(p => (S.t.relevantes || []).includes(p.id) || (cd.extra || []).includes(p.id) || cd.auto?.[p.id] !== undefined || cd.vend?.[p.id] !== undefined);
  return base.slice().sort((a, b) => (orden[a.categoria_id] ?? 99) - (orden[b.categoria_id] ?? 99) || a.nombre.localeCompare(b.nombre)); }
// Prueba: la tablet escoge la fecha del cierre (sin escoger, es hoy)
const cdF = cd => cd?.fecha || hoy();
const cdFechaCampo = cd => cd.correccion ? '' : `<div class="field"><label for="cdfecha">Fecha del cierre</label><input type="date" id="cdfecha" value="${cdF(cd)}" min="${addDays(hoy(), -31)}" max="${hoy()}" style="height:56px;font-size:18px;width:220px;max-width:100%"></div>`;
// Un cierre de otro día se guarda al final de ese día, para que cuadre con lo que entró y lo que se vendió
const cdEn = F => F < hoy() ? new Date(F + 'T23:59:00-06:00').toISOString() : new Date().toISOString();
function nuevoCd() { return { vend: {}, cinta: '', pef: '', pta: '', pco: '', client: uuid(), paso: 1, buscar: '' }; }
const pasosBar = cd => `<div class="pasos${S.t.recOk ? ' p4' : ''}">${['Cinta de la caja', 'Lo vendido', ...(S.t.recOk ? ['Ingredientes'] : []), 'Revisar y firmar'].map((t, i) => `<button class="paso ${cd.paso === i + 1 ? 'on' : ''} ${cd.paso > i + 1 ? 'hecho' : ''}" data-act="cdPaso" data-v="${i + 1}"><b>${cd.paso > i + 1 ? '✓' : i + 1}</b><span>${t}</span></button>`).join('')}</div>`;
function filaVenta(cd, p) {
  const n = vendido(cd, p.id); const auto = cd.auto?.[p.id];
  return `<div class="vt-row ${n ? 'on' : ''}" data-row="${p.id}">${thumb(p)}<div class="vt-nm"><b>${h(p.nombre)}${cd.recetas?.[p.id] ? ` · ${h(cd.recetas[p.id])}` : ''}</b>${auto !== undefined ? `<span class="vt-tag">Según la cinta: ${auto}</span>` : ''}</div>
   <div class="stepper"><button data-act="vtMas" data-v="${p.id}|-1" aria-label="Uno menos de ${h(p.nombre)}" ${n ? '' : 'disabled'}>−</button><input data-vend="${p.id}" inputmode="numeric" value="${n || ''}" placeholder="0" aria-label="Vendidos de ${h(p.nombre)}"><button data-act="vtMas" data-v="${p.id}|1" aria-label="Uno más de ${h(p.nombre)}">+</button></div></div>`;
}
const resumenVenta = prods => { const con = prods.filter(p => vendido(S.t.cd, p.id) > 0); return `${sum(con.map(p => vendido(S.t.cd, p.id)))} unidades · ${con.length} ${con.length === 1 ? 'producto' : 'productos'}`; };
function refrescarVenta(pid, desdeInput) {
  const cd = S.t.cd; const n = vendido(cd, pid); const row = document.querySelector(`.vt-row[data-row="${pid}"]`);
  if (row) { row.classList.toggle('on', n > 0); row.querySelector('[data-v$="|-1"]').disabled = !n; if (!desdeInput) row.querySelector('input').value = n || ''; }
  const s = $('vtsum'); if (s) s.textContent = resumenVenta(ordenCierre());
}
/* ---------- Ingredientes: qué lleva cada plato que se prepara en la sucursal ----------
   Se usa en el cierre de la tablet, al corregir un cierre y en Recetas. Todo editable. */
const clavePlato = t => norm(t).replace(/\s+/g, ' ').trim().slice(0, 120);
const nDec = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return n > 0 ? n : 0; };
const nTx = n => String(Math.round(n * 1e4) / 1e4);
const plTot = (p, it) => it.tot != null ? nDec(it.tot) : Math.round((+p.n || 0) * nDec(it.por) * 100) / 100;
const plLista = () => S.modal?.tipo === 'platos' ? S.modal.pl : S.mode === 'tablet' ? S.t.cd?.pl : S.rec?.pl;
const plProds = () => (S.mode === 'tablet' ? S.t.prods : activos()).filter(p => !esLibre(p)).slice().sort((a, b) => esMP(b) - esMP(a) || a.nombre.localeCompare(b.nombre));
const plNom = pid => (S.mode === 'tablet' ? tProd(+pid) : S.P[pid])?.nombre || 'Producto ' + pid;
const plUsa = it => nDec(it.por) > 0 || nDec(it.tot) > 0;
const plEstado = p => p.ignora ? 2 : p.items.some(plUsa) ? 1 : 0;
const deReceta = r => ({ ignora: !!r?.ignora, items: (r?.items || []).map(i => ({ pid: i.pid, por: nTx(+i.por), tot: null })) });
const leeRecetas = data => Object.fromEntries((data || []).map(r => [r.clave, { nombre: r.nombre, ignora: r.ignora, items: (r.recetas_venta_items || []).map(i => ({ pid: i.producto_id, por: i.cantidad })) }]));
const recetasQ = () => sb.from('recetas_venta').select('clave,nombre,ignora,recetas_venta_items(producto_id,cantidad)').order('clave');
function plResumen(pl) {
  const t = {}; pl.filter(p => !p.ignora).forEach(p => p.items.forEach(it => { const n = plTot(p, it); if (n) t[it.pid] = (t[it.pid] || 0) + n; }));
  return Object.entries(t).sort((a, b) => plNom(a[0]).localeCompare(plNom(b[0])));
}
const plResumenHTML = pl => { const r = plResumen(pl); return r.length ? `<b>Se descuenta</b> ${r.map(([pid, n]) => `<span class="pill neutral">${h(plNom(pid))} · ${nTx(n)}</span>`).join(' ')}` : ''; };
function plCard(p, i, rec) {
  const e = plEstado(p);
  return `<div class="pl-c e${e}" data-plc="${i}" data-nom="${h(clavePlato(p.nombre))}"><div class="pl-h"><b>${h(p.nombre)}</b>${rec ? '' : `<label class="pl-n">Vendidos <input data-pl="n|${i}" inputmode="numeric" value="${p.n || ''}" placeholder="0" aria-label="Vendidos de ${h(p.nombre)}"></label>`}
    <button class="linkbtn" data-act="plIgn" data-v="${i}">${p.ignora ? 'Sí lleva' : 'No descuenta'}</button>${p.manual && !rec ? `<button class="linkbtn" data-act="plQuitar" data-v="${i}">Quitar</button>` : ''}</div>
   ${p.ignora ? '' : `${p.items.map((it, k) => `<div class="pl-i"><span>${h(plNom(it.pid))}</span><label>Por plato <input data-pl="por|${i}|${k}" inputmode="decimal" value="${h(it.por)}" placeholder="0" aria-label="${h(plNom(it.pid))} por plato"></label>${rec ? '' : `<label>Total <input data-pl="tot|${i}|${k}" inputmode="decimal" value="${nTx(plTot(p, it))}" aria-label="Total de ${h(plNom(it.pid))}"></label>`}<button class="carro-x" data-act="plMenos" data-v="${i}|${k}" aria-label="Quitar ${h(plNom(it.pid))}">×</button></div>`).join('')}
   <input class="pl-add" data-pl="add|${i}" list="pl-prods" placeholder="+ Ingrediente…" autocomplete="off" aria-label="Agregar ingrediente a ${h(p.nombre)}">`}
   ${rec ? `<div class="row" style="justify-content:flex-end"><button class="btn" data-act="recBorrar" data-v="${i}">Borrar</button><button class="btn primary" data-act="recGuardar" data-v="${i}" id="recg-${i}" ${p.cambio ? '' : 'disabled'}>Guardar</button></div>` : ''}</div>`;
}
function plHTML(pl, rec) {
  const g = [[], [], []]; pl.forEach((p, i) => g[plEstado(p)].push(plCard(p, i, rec)));
  const sec = (t, l, ab) => l.length ? `<details class="pl-g" ${ab ? 'open' : ''}><summary><b>${t}</b> <span class="muted small">${l.length}</span></summary><div class="pl-l">${l.join('')}</div></details>` : '';
  return `<div class="pl" id="plbox"><div class="row" style="gap:10px"><input data-pl="buscar" placeholder="Buscar plato…" autocomplete="off" aria-label="Buscar plato" style="flex:1;min-width:180px"><input data-pl="nuevo" list="pl-platos" placeholder="+ Agregar plato…" autocomplete="off" aria-label="Agregar plato" style="flex:1;min-width:180px"></div>
   ${rec ? '' : `<div class="pl-res" id="plres">${plResumenHTML(pl)}</div>`}
   ${sec('Falta decir qué lleva', g[0], true)}${sec('Con ingredientes', g[1], true)}${sec('No descuentan', g[2], false)}
   <datalist id="pl-prods">${plProds().map(p => `<option value="${h(p.nombre)}">`).join('')}</datalist><datalist id="pl-platos">${Object.values((S.mode === 'tablet' ? S.t.recetas : S.recetasV) || {}).map(r => `<option value="${h(r.nombre)}">`).join('')}</datalist></div>`;
}
function plRender(foco) {
  const abiertos = [...document.querySelectorAll('.pl-g')].map(d => [d.querySelector('b').textContent, d.open]); const m = document.querySelector('.modal'), my = m?.scrollTop || 0, y = scrollY;
  if (S.modal?.tipo === 'platos') renderModal(); else render();
  document.querySelectorAll('.pl-g').forEach(d => { const a = abiertos.find(x => x[0] === d.querySelector('b').textContent); if (a) d.open = a[1]; });
  const m2 = document.querySelector('.modal'); if (m2) m2.scrollTop = my; window.scrollTo(0, y);
  const el = foco && document.querySelector(foco); if (el) { el.closest('details')?.setAttribute('open', ''); el.scrollIntoView({ block: 'center' }); el.focus(); }
}
function plMarca(p, i) { p.cambio = true; const b = $('recg-' + i); if (b) b.disabled = false; }
// Mientras se escribe: actualiza los totales sin redibujar
function plEscribe(d, el) {
  const pl = plLista(); const [c, i, k] = d.split('|');
  if (c === 'buscar') { const n = clavePlato(el.value); document.querySelectorAll('.pl-c').forEach(x => { x.hidden = !!n && !x.dataset.nom.includes(n); }); if (n) document.querySelectorAll('.pl-g').forEach(x => { x.open = true; }); return; }
  const p = pl?.[+i]; if (!p) return;
  if (c === 'n') { el.value = el.value.replace(/\D/g, '').slice(0, 5); p.n = +el.value || 0; p.nMan = true; }
  else if (c === 'por' || c === 'tot') { el.value = el.value.replace(/[^\d.,]/g, '').slice(0, 9); const it = p.items[+k]; if (!it) return; if (c === 'por') { it.por = el.value; it.tot = null; } else it.tot = el.value; plMarca(p, i); }
  else return;
  p.items.forEach((it, j) => { const t = document.querySelector(`[data-pl="tot|${i}|${j}"]`); if (t && t !== el) t.value = nTx(plTot(p, it)); });
  const r = $('plres'); if (r) r.innerHTML = plResumenHTML(pl);
}
function plElige(d, el) {
  const pl = plLista(); const [c, i] = d.split('|'); if (!pl || !el.value.trim()) return;
  if (c === 'add') { const n = norm(el.value).trim(); const ps = plProds(); const par = ps.filter(x => norm(x.nombre).includes(n)); const x = ps.find(x => norm(x.nombre) === n) || (par.length === 1 ? par[0] : null); const p = pl[+i];
    if (!x) { toast('Elija un ingrediente de la lista.'); return; }
    let k = p.items.findIndex(it => it.pid === x.id); if (k < 0) { p.items.push({ pid: x.id, por: '', tot: null }); k = p.items.length - 1; plMarca(p, i); }
    plRender(`[data-pl="por|${i}|${k}"]`); }
  if (c === 'nuevo') { const nombre = el.value.trim().replace(/\s+/g, ' '); const clave = clavePlato(nombre); let j = pl.findIndex(p => p.clave === clave);
    if (j < 0) { const r = ((S.mode === 'tablet' ? S.t.recetas : S.recetasV) || {})[clave]; pl.push({ clave, nombre: r?.nombre || nombre, n: 0, manual: true, ...deReceta(r) }); j = pl.length - 1; }
    plRender(S.rec && S.mode === 'office' && !S.modal ? `[data-pl="add|${j}"]` : `[data-pl="n|${j}"]`); }
}
const plEnviar = pl => pl.filter(p => p.clave).map(p => ({ clave: p.clave, nombre: p.nombre, cantidad: +p.n || 0, ignora: !!p.ignora, items: p.ignora ? [] : p.items.filter(plUsa).map(it => ({ producto_id: +it.pid, por: nDec(it.por), total: plTot(p, it) })) }));
// Tablet: los platos salen de lo que la cinta trae y no es un producto del inventario
function platosSync(cd) {
  if (!S.t.recOk) return; cd.pl ||= []; const cta = {};
  for (const x of cd.lectura?.items || []) { if (cintaProd(x.producto_id)) continue; const k = clavePlato(x.texto); if (!k) continue; (cta[k] ||= { nombre: x.texto, n: 0 }).n += +x.cantidad || 0; }
  cd.pl = cd.pl.filter(p => p.manual || cta[p.clave]);
  for (const [clave, x] of Object.entries(cta)) { const p = cd.pl.find(p => p.clave === clave); if (p) { if (!p.nMan && !p.manual) p.n = x.n; } else cd.pl.push({ clave, nombre: x.nombre, n: x.n, ...deReceta(S.t.recetas?.[clave]) }); }
}
const pasoFin = () => S.t.recOk ? 4 : 3;
function recordarRecetas(pl) { for (const p of plEnviar(pl)) if (p.ignora || p.items.some(i => i.por > 0)) (S.t.recetas ||= {})[p.clave] = { nombre: p.nombre, ignora: p.ignora, items: p.items.filter(i => i.por > 0).map(i => ({ pid: i.producto_id, por: i.por })) }; store.set('recetasV', S.t.recetas); }
async function enviarInsumos(cd, m) {
  if (!S.t.recOk || (!cd.pl?.length && !cd.correccion)) return;
  const item = { tipo: 'ins', rpc: 'guardar_insumos_cierre', args: { p_client: cd.client, p_firma: m.user, p_pin: m.pin, p_platos: plEnviar(cd.pl || []) } };
  recordarRecetas(cd.pl || []);
  const ya = S.t.queue.find(x => x.tipo === 'ins' && x.args.p_client === cd.client); if (ya) { ya.args = item.args; guardarCola(); return; }
  if (S.t.queue.some(x => x.args.p_client === cd.client)) { encolar(item); return; }
  try { await ejecutar(item); } catch (e) { if (!esRed(e)) { item.error = errMsg(e); toast('El cierre se guardó, pero los ingredientes no: ' + h(errMsg(e))); } else S.t.online = false; encolar(item); }
}
/* Oficina: corregir los ingredientes de un cierre */
async function insumosDe(id) {
  const [a, b] = await Promise.all([sb.from('cierre_platos').select('*').eq('cierre_id', id), sb.from('cierre_insumos').select('*').eq('cierre_id', id)]);
  return a.error || b.error ? null : { platos: a.data, insumos: b.data };
}
function insumosHTML(c, I) {
  if (!I) return ''; const t = {}; I.insumos.forEach(x => { const k = x.producto_id + '|' + x.sucursal_id; t[k] = (t[k] || 0) + +x.cantidad; }); const falta = I.platos.filter(p => !p.ignora && !I.insumos.some(x => x.clave === p.clave)).length;
  return `<div class="stack" style="gap:8px"><b>Ingredientes usados</b>${Object.keys(t).length ? `<div class="pl-res">${Object.entries(t).map(([k, n]) => { const [pid, su] = k.split('|'); return `<span class="pill neutral">${h(plNom(pid))} · ${nTx(n)}${su !== c.sucursal_id ? ' · de ' + h(sucNombre(su)) : ''}</span>`; }).join(' ')}</div>` : ''}
   ${falta ? `<span class="small neg">${falta} ${falta === 1 ? 'plato' : 'platos'} sin ingredientes</span>` : ''}${isOwner() ? `<div><button class="btn" data-act="insAbrir" data-v="${c.id}">Corregir ingredientes</button></div>` : ''}</div>`;
}
async function abrirInsumos(id) {
  const [c, I, r] = await Promise.all([q(sb.from('cierres').select('id,sucursal_id,fecha,cinta_lectura').eq('id', +id).single()), insumosDe(+id), recetasQ()]);
  if (!I) { toast('Falta correr el SQL 40 en Supabase.'); return; } S.recetasV = leeRecetas(r.data);
  const pl = I.platos.map(p => ({ clave: p.clave, nombre: p.nombre, n: +p.cantidad, ignora: p.ignora, manual: true, items: I.insumos.filter(x => x.clave === p.clave).map(x => ({ pid: x.producto_id, por: +p.cantidad > 0 ? nTx(+x.cantidad / +p.cantidad) : '', tot: Math.abs(+p.cantidad * Math.round(+x.cantidad / (+p.cantidad || 1) * 1e4) / 1e4 - +x.cantidad) < 0.005 && +p.cantidad > 0 ? null : String(+x.cantidad) })) }));
  // Cierre hecho antes de este cambio: los platos se toman de la cinta que se leyó
  if (!pl.length) for (const x of c.cinta_lectura?.items || []) { if (x.producto_id != null) continue; const k = clavePlato(x.texto); if (!k) continue; const p = pl.find(p => p.clave === k); if (p) p.n += +x.cantidad || 0; else pl.push({ clave: k, nombre: x.texto, n: +x.cantidad || 0, manual: true, ...deReceta(S.recetasV[k]) }); }
  S.modal = { tipo: 'platos', c, pl, err: '', busy: false }; renderModal();
}
function htmlPlatos(m) {
  return `<div class="overlay"><div class="modal wide" role="dialog" aria-modal="true" aria-label="Ingredientes del cierre"><div class="row" style="justify-content:space-between"><h2>Ingredientes · ${h(sucNombre(m.c.sucursal_id))} · ${fFecha(m.c.fecha)}</h2><button class="btn" data-act="mCancel">Cancelar</button></div>
   ${plHTML(m.pl)}${m.err ? `<div class="err">${h(m.err)}</div>` : ''}<div class="row" style="justify-content:flex-end"><button class="btn primary" data-act="insGuardar" ${m.busy ? 'disabled' : ''}>${m.busy ? 'Guardando…' : 'Guardar'}</button></div></div></div>`;
}
/* Oficina: todas las recetas */
async function cargarRecetas() {
  const R = S.rec = { cargando: true, pl: [], err: '' };
  try { S.recetasV = leeRecetas((await todasFilas(recetasQ))); R.pl = Object.entries(S.recetasV).map(([clave, r]) => ({ clave, nombre: r.nombre, n: 0, ...deReceta(r) })); }
  catch (e) { R.err = errMsg(e); }
  R.cargando = false; if (S.rec === R && S.view === 'recetas') render();
}
function vRecetas() {
  if (!S.rec) setTimeout(() => { if (!S.rec) cargarRecetas(); }, 0); const R = S.rec;
  return head('Administración', 'Recetas', '') + (!R || R.cargando ? CARGA('Cargando…', true) : R.err ? `<div class="err">${h(R.err)}</div>` : `<section class="panel">${plHTML(R.pl, true)}</section>`);
}
function tCierre() {
  const cd = S.t.cd; const prods = ordenCierre();
  const corr = cd.correccion ? `<div class="flash warn">Está corrigiendo el cierre de hoy. Puede cambiar cualquier número y volver a firmar.</div>` : '';
  const top = `<button class="back" data-act="tview" data-v="home">← Inicio</button><h1>${cd.correccion ? 'Corregir cierre del día' : 'Cierre del día'}</h1>${corr}${pasosBar(cd)}`;

  if (cd.paso === 1) return top + `
   ${cdFechaCampo(cd)}
   ${cintaBox(cd)}
   <div class="field"><label for="cinta">Total de la cinta ($)</label><input id="cinta" data-key="t.cd.cinta" inputmode="decimal" value="${h(cd.cinta)}" placeholder="0.00" style="height:56px;font-size:22px;width:200px;max-width:100%"></div>
   ${pagosBox(cd)}
   <div class="sticky-foot"><span class="muted">${cd.lectura ? 'Cinta leída.' : DEMO ? '' : 'La foto es opcional.'}</span><button class="tbtn primary" data-act="cdPaso" data-v="2" style="margin-left:auto">Seguir: lo vendido →</button></div>`;

  if (cd.paso === 2) {
    const otros = S.t.prods.filter(x => !esMP(x) && !esLibre(x) && !prods.some(y => y.id === x.id)).sort((a, b) => a.nombre.localeCompare(b.nombre));
    const agregar = otros.length ? `<input id="cdagregar" class="vt-add" list="cd-otros" placeholder="+ Agregar otro producto…" autocomplete="off" aria-label="Agregar otro producto"><datalist id="cd-otros">${otros.map(x => `<option value="${h(x.nombre)}">`).join('')}</datalist>` : '';
    const lista = cd.buscar ? prods.filter(p => norm(p.nombre + ' ' + (cd.recetas?.[p.id] || '')).includes(norm(cd.buscar))) : prods;
    const grupos = S.cats.map(c => ({ c, ps: lista.filter(p => p.categoria_id === c.id) })).filter(g => g.ps.length);
    return top + `
     <div class="vt-bar"><input id="cdbuscar" data-buscar="cd" value="${h(cd.buscar)}" placeholder="Buscar producto…" autocomplete="off" aria-label="Buscar producto"><span class="vt-sum" id="vtsum">${resumenVenta(prods)}</span></div>
     ${!prods.length ? (DEMO ? '' : '<div class="note" style="font-size:15px">Todavía no hay productos en esta sucursal: aparecen cuando recibe su primer envío. Si vendió algo, agréguelo abajo.</div>') : ''}
     ${grupos.map(g => `<section class="vt-grupo"><span class="eyebrow">${h(g.c.nombre)}</span><div class="vt-lista">${g.ps.map(p => filaVenta(cd, p)).join('')}</div></section>`).join('') || (cd.buscar ? '<div class="note">No hay productos con ese nombre.</div>' : '')}
     ${agregar}
     <div class="sticky-foot"><button class="tbtn ghost" data-act="cdPaso" data-v="1">← Cinta</button><button class="tbtn primary" data-act="cdPaso" data-v="3" style="margin-left:auto">${S.t.recOk ? 'Ingredientes' : 'Revisar y firmar'} →</button></div>`;
  }
  if (cd.paso === 3 && S.t.recOk) return top + plHTML(cd.pl || []) + `
   <div class="sticky-foot"><button class="tbtn ghost" data-act="cdPaso" data-v="2">← Lo vendido</button><button class="tbtn primary" data-act="cdPaso" data-v="4" style="margin-left:auto">Revisar y firmar →</button></div>`;

  // paso 3: revisar y firmar
  const filas = prods.filter(p => vendido(cd, p.id) > 0); const unidades = sum(filas.map(p => vendido(cd, p.id)));
  return top + `
   ${cdF(cd) !== hoy() ? `<div class="flash warn">Es el cierre del <b>${fFecha(cdF(cd))}</b>, no de hoy. <button class="linkbtn" data-act="cdPaso" data-v="1">Cambiar</button></div>` : ''}
   <div class="vt-resumen"><div><span>Unidades vendidas</span><b>${unidades}</b></div><div><span>Productos</span><b>${filas.length}</b></div><div><span>Total de la cinta</span><b>$${(+cd.cinta || 0).toFixed(2)}</b></div></div>
   <div class="row small" style="gap:18px"><span>Efectivo <b>${money(pNum(cd.pef))}</b></span><span>Tarjeta <b>${money(pNum(cd.pta))}</b></span><span>Por cobrar <b>${money(sum(pagosCd(cd).por_cobrar.map(x => x.monto)))}</b></span></div>
   ${gastoLinea(pNum(cd.pef), gastosHoyTablet())}
   ${pagosFalta(cd) ? `<div class="flash warn">${h(pagosFalta(cd))}. <button class="linkbtn" data-act="cdPaso" data-v="1">Corregir</button></div>` : ''}
   ${!cd.cinta ? `<div class="flash warn">No anotó el total de la cinta. <button class="linkbtn" data-act="cdPaso" data-v="1">Agregarlo</button></div>` : ''}
   ${!filas.length ? `<div class="flash warn">No anotó ventas.${DEMO ? '' : ' Si de verdad no vendió nada hoy, puede cerrar así.'}</div>` : ''}
   ${filas.length ? `<div class="vt-lista vt-rev"><div class="vt-rev-h"><b>Lo que va a enviar</b><span class="muted small">Toque un producto para cambiarlo</span></div>${filas.map(p => `<button class="vt-li" data-act="cdIr" data-v="${p.id}"><span>${h(p.nombre)}</span><b>${vendido(cd, p.id)}</b></button>`).join('')}</div>` : ''}
   ${S.t.recOk && cd.pl?.length ? `<div class="pl-res">${plResumenHTML(cd.pl)}</div>${cd.pl.some(p => plEstado(p) === 0) ? `<div class="flash warn">${cd.pl.filter(p => plEstado(p) === 0).length} sin ingredientes: no se descuentan. <button class="linkbtn" data-act="cdPaso" data-v="3">Revisar</button></div>` : ''}` : ''}
   <div class="sticky-foot"><button class="tbtn ghost" data-act="cdPaso" data-v="${pasoFin() - 1}">← ${S.t.recOk ? 'Ingredientes' : 'Lo vendido'}</button><button class="tbtn primary" data-act="approveCd" style="margin-left:auto" ${pagosFalta(cd) ? 'disabled' : ''}>${cd.correccion ? 'Guardar con mi PIN' : 'Cerrar el día con mi PIN'}</button></div>`;
}
function tHecho() {
  const o = S.t.hechoF; if (o) return `<div class="hecho"><div class="check">✓</div><h1>Cierre del ${fFecha(o.fecha)} guardado</h1><p class="muted" style="font-size:18px;margin:0">${S.t.queue.some(x => x.tipo === 'cd') ? 'Se enviará cuando vuelva el internet.' : 'Firmó ' + h(o.firma) + '.'}</p><div class="row" style="justify-content:center"><button class="tbtn primary" data-act="tview" data-v="home">Volver al inicio</button></div></div>`;
  const u = S.t.ultimo; const min = u ? Math.max(0, 15 - Math.floor((Date.now() - new Date(u.cerrado_en)) / 60000)) : 0;
  return `<div class="hecho"><div class="check">✓</div><h1>¡Día cerrado!</h1><p class="muted" style="font-size:18px;margin:0">Gracias, ${h(u?.firmado_por || '')}. Oficina central ya ${S.t.queue.some(x => x.tipo === 'cd') ? 'lo recibirá cuando vuelva el internet' : 'lo puede ver'}.</p>
   <div class="row" style="justify-content:center">${min > 0 ? `<button class="tbtn ghost" data-act="cdCorregir">Corregir (quedan ${min} min)</button>` : ''}<button class="tbtn primary" data-act="tview" data-v="home">Volver al inicio</button></div></div>`;
}
function puedeCorregir() { const u = S.t.ultimo; return u && u.fecha === hoy() && Date.now() - new Date(u.cerrado_en) < 15 * 60000; }
/* ---------- Merma: producto vencido, dañado o regalado. Se reporta con motivo, nota y PIN; oficina la aprueba ---------- */
const MOT_MERMA = { vencido: 'Vencido', danado: 'Dañado o roto', cortesia: 'Cortesía a cliente', otro: 'Otro' };
const PILL_MER = { pendiente: '<span class="pill warn">Por aprobar</span>', aprobada: '<span class="pill ok">Aprobada</span>', rechazada: '<span class="pill bad">Rechazada</span>', sin_enviar: '<span class="pill neutral">Sin enviar</span>' };
function nuevaMerma() { return { pid: null, cant: 1, motivo: '', nota: '', buscar: '', client: uuid(), err: '' }; }
function tMerma() {
  const m = S.t.mer; const orden = Object.fromEntries(S.cats.map((c, i) => [c.id, i]));
  const top = `<button class="back" data-act="tview" data-v="home">← Inicio</button><div><h1>Reportar merma</h1></div>`;
  const recientes = [...S.t.queue.filter(x => x.tipo === 'mer').map(x => ({ ...x.local, estado: 'sin_enviar' })), ...(S.t.mermas || [])];
  const hist = recientes.length ? `<section class="mer-hist"><h3>Reportadas estos días</h3>${recientes.map(r => `<div class="mer-li"><div><b>${r.cantidad} × ${h(tProd(r.producto_id).nombre)}</b><span class="muted small">${MOT_MERMA[r.motivo] || ''} · ${h(r.reportado_por)} · ${fCuando(r.reportado_en)}</span>${r.estado === 'rechazada' && r.nota_revision ? `<span class="small" style="color:var(--terra)">Rechazada: ${h(r.nota_revision)}</span>` : ''}</div>${PILL_MER[r.estado] || ''}</div>`).join('')}</section>` : '';
  if (!m.pid) {
    const rel = new Set(S.t.relevantes || []);
    const ver = S.t.prods.filter(p => m.buscar ? norm(p.nombre).includes(norm(m.buscar)) : rel.has(p.id))
      .sort((a, b) => (orden[a.categoria_id] ?? 99) - (orden[b.categoria_id] ?? 99) || a.nombre.localeCompare(b.nombre));
    return top + `<div class="mer-paso"><span class="mer-num">1</span><b>¿Qué producto?</b></div>
     <input id="merbuscar" data-buscar="mer" class="vt-search" value="${h(m.buscar)}" placeholder="Buscar producto…" autocomplete="off" aria-label="Buscar producto">
     <div class="mer-grid">${ver.slice(0, 60).map(p => `<button class="mer-prod" data-act="merProd" data-v="${p.id}">${thumb(p)}<span>${h(p.nombre)}</span></button>`).join('') || `<div class="note">${m.buscar ? 'No hay productos con ese nombre.' : 'Escriba el nombre del producto para buscarlo.'}</div>`}</div>${hist}`;
  }
  const p = tProd(m.pid);
  return top + `
   <div class="mer-sel">${thumb(p)}<b>${h(p.nombre)}</b><button class="linkbtn" data-act="merProd" data-v="">Cambiar</button></div>
   <div class="mer-paso"><span class="mer-num">2</span><b>¿Cuántas unidades?</b></div>
   <div class="stepper grande"><button data-act="merCant" data-v="-1" aria-label="Una menos" ${m.cant > 1 ? '' : 'disabled'}>−</button><input id="mercant" inputmode="numeric" value="${m.cant}" aria-label="Unidades"><button data-act="merCant" data-v="1" aria-label="Una más">+</button></div>
   <div class="mer-paso"><span class="mer-num">3</span><b>¿Qué pasó?</b></div>
   <div class="mer-motivos" role="radiogroup" aria-label="Motivo">${Object.entries(MOT_MERMA).map(([k, t]) => `<button role="radio" aria-checked="${m.motivo === k}" class="mer-mot ${m.motivo === k ? 'on' : ''}" data-act="merMotivo" data-v="${k}">${t}</button>`).join('')}</div>
   <div class="field"><label for="mernota">Explique qué pasó (obligatorio)</label><textarea id="mernota" rows="3" placeholder="${m.motivo === 'cortesia' ? 'Ej. cliente frecuente, lo autorizó la encargada' : 'Ej. venció el 9/12, se encontró al ordenar la vitrina'}">${h(m.nota)}</textarea></div>
   ${m.err ? `<div class="err">${h(m.err)}</div>` : ''}
   <div class="sticky-foot"><button class="tbtn ghost" data-act="tview" data-v="home">Cancelar</button><button class="tbtn primary" data-act="merEnviar" style="margin-left:auto">Enviar con mi PIN</button></div>${hist}`;
}

/* ---------- foto de la cinta ---------- */
// Cada línea leída se puede corregir: a qué producto va y cuántos. Lo vendido cambia al momento
const cintaProds = () => S.t.prods.filter(p => !esMP(p) && !esLibre(p)).slice().sort((a, b) => a.nombre.localeCompare(b.nombre));
const cintaProd = pid => pid == null ? null : S.t.prods.find(p => p.id === pid && !esMP(p) && !esLibre(p)) || null;
function buscarProdTablet(t) {
  const n = norm(t).trim(); if (!n) return null; const ps = cintaProds(); const ig = ps.find(p => norm(p.nombre) === n); if (ig) return ig;
  const parte = ps.filter(p => norm(p.nombre).includes(n)); return parte.length === 1 ? parte[0] : null;
}
const cintaFila = (x, i) => { const p = cintaProd(x.producto_id); return `<div class="cl-f${p ? ' ok' : ''}" data-clf="${i}"><span class="cl-t">${h(x.texto)}</span><input list="cl-prods" data-cl="p|${i}" value="${h(p?.nombre || '')}" placeholder="Buscar producto…" autocomplete="off" aria-label="Producto para ${h(x.texto)}"><input data-cl="q|${i}" inputmode="numeric" value="${x.cantidad ?? ''}" placeholder="?" aria-label="Cantidad de ${h(x.texto)}"></div>`; };
function cintaCambio(d, el) {
  const cd = S.t.cd; const [c, i] = d.split('|'); const x = cd?.lectura?.items?.[+i]; if (!x) return;
  const mueve = signo => { const p = cintaProd(x.producto_id); const n = +x.cantidad || 0; if (!p || x.cantidad == null) return;
    cd.auto[p.id] = (cd.auto[p.id] || 0) + signo * n; const v = Math.max(0, vendido(cd, p.id) + signo * n); cd.vend[p.id] = v ? String(v) : '';
    if (!cd.lectura.items.some(y => y.producto_id === p.id && y.cantidad != null && (signo > 0 || y !== x))) { delete cd.auto[p.id]; if (!v) delete cd.vend[p.id]; } };
  if (c === 'q') { const v = el.value.replace(/\D/g, '').slice(0, 4); el.value = v; const n = v === '' ? null : +v; if (n === x.cantidad) return; mueve(-1); x.cantidad = n; x.manual = true; mueve(1); }
  else { const p = buscarProdTablet(el.value);
    if (!p && el.value.trim()) { toast('Elija un producto de la lista.'); el.value = cintaProd(x.producto_id)?.nombre || ''; return; }
    if ((p?.id ?? null) === x.producto_id) { el.value = p?.nombre || ''; return; }
    mueve(-1); x.producto_id = p ? p.id : null; x.manual = true; mueve(1); el.value = p?.nombre || ''; el.closest('.cl-f')?.classList.toggle('ok', !!p);
    if (p && x.cantidad == null) el.parentNode.querySelector('[data-cl^="q|"]')?.focus(); }
}
function cintaBox(cd) {
  const L = cd.lectura; const fotos = cd.fotosLocal || [];
  const lineas = (L?.items || []).map((x, i) => ({ x, i })); const con = ({ x }) => cintaProd(x.producto_id);
  const sinProducto = lineas.filter(l => !con(l)), conProducto = lineas.filter(con);
  const fechaMal = L?.fecha && L.fecha !== cdF(cd); const fechaSirve = fechaMal && !cd.correccion && esFecha(L.fecha) && L.fecha <= hoy() && L.fecha >= addDays(hoy(), -31);
  return `<div class="panel stack cinta-box">
   <div class="row" style="justify-content:space-between;align-items:flex-start"><div><h3>Cinta de la caja</h3>${DEMO ? '' : '<span class="muted small">Tome foto del <b>cierre de día</b> y del <b>reporte de ventas de items</b>. Si la cinta es larga, tome varias fotos. Es opcional: también puede anotar todo a mano.</span>'}</div>
   <div class="row"><label class="tbtn primary" for="fcam" style="display:inline-flex;align-items:center">Tomar foto</label></div></div>
   <input type="file" id="fcam" accept="image/*" capture="environment" hidden>
   ${fotos.length ? `<div class="thumbs">${fotos.map((f, i) => `<div class="th"><img src="${f.url}" alt="Foto ${i + 1} de la cinta">${cd.leyendo || cd.lectura ? '' : `<button data-act="fotoDel" data-v="${i}" aria-label="Quitar foto">×</button>`}</div>`).join('')}</div>` : ''}
   ${fotos.length && !cd.leyendo && !cd.lectura ? `<div><button class="tbtn primary" data-act="leerCinta">Leer cinta (${fotos.length} ${fotos.length === 1 ? 'foto' : 'fotos'})</button></div>` : ''}
   ${cd.leyendo ? '<div class="flash warn">Leyendo la cinta… tarda unos segundos.</div>' : ''}
   ${cd.cintaErr ? `<div class="err">${h(cd.cintaErr)}</div>` : ''}
   ${L ? `<div class="stack" style="gap:8px">
     ${!L.legible ? '<div class="err">No se pudo leer la cinta. Tome la foto más de cerca, con buena luz, o anote los datos a mano.</div>' : ''}
     ${fechaMal ? `<div class="err">Ojo: la cinta es del ${h(L.fecha.split('-').reverse().join('/'))} y el cierre es del ${cdF(cd).split('-').reverse().join('/')}.${fechaSirve ? ` <button class="linkbtn" data-act="cdFechaCinta">Usar la fecha de la cinta</button>` : ''}</div>` : ''}
     <div class="row" style="gap:18px">${L.total != null ? `<span>Total de la cinta: <b>$${(+L.total).toFixed(2)}</b></span>` : ''}${(L.pagos || []).map(p => `<span class="muted small">${h(p.forma)}: ${p.monto != null ? '$' + (+p.monto).toFixed(2) : '?'}</span>`).join('')}</div>
     ${lineas.length ? `<div class="cl" id="cintalineas">
       ${sinProducto.length ? `<div class="cl-h"><b>Sin reconocer</b><span class="muted small">${sinProducto.length}</span></div><div class="cl-l">${sinProducto.map(({ x, i }) => cintaFila(x, i)).join('')}</div>` : ''}
       ${conProducto.length ? `<details ${sinProducto.length ? '' : 'open'}><summary class="cl-h"><b>Reconocidos</b><span class="muted small">${conProducto.length}</span></summary><div class="cl-l">${conProducto.map(({ x, i }) => cintaFila(x, i)).join('')}</div></details>` : ''}
       <datalist id="cl-prods">${cintaProds().map(p => `<option value="${h(p.nombre)}">`).join('')}</datalist></div>` : ''}
     ${(L.anulados || []).length ? `<span class="small muted">Anulados: ${L.anulados.map(a => h(a.producto) + (a.cantidad ? ' (' + a.cantidad + ')' : '')).join(', ')}</span>` : ''}
     ${L.observaciones ? `<span class="small muted">Nota de la lectura: ${notaCorta(L.observaciones)}</span>` : ''}
     <div><button class="btn" data-act="cintaOtra">Tomar otra foto y volver a leer</button></div></div>` : ''}
  </div>`;
}
async function comprimir(file, max = 2200, calidad = 0.85) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = url; });
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const dataUrl = c.toDataURL('image/jpeg', calidad);
    return { url: dataUrl, data: dataUrl.split(',')[1], media_type: 'image/jpeg' };
  } finally { URL.revokeObjectURL(url); }
}
/* Cámara dentro de la app: en Android, abrir la cámara del equipo puede cerrar el navegador por falta de memoria */
const camaraPropia = () => !!navigator.mediaDevices?.getUserMedia && matchMedia('(pointer: coarse)').matches && !/iPhone|iPad|Macintosh/.test(navigator.userAgent);
let FOTO = null;
function cerrarFoto() { if (!FOTO) return; FOTO.stream?.getTracks().forEach(t => t.stop()); if (FOTO.url) URL.revokeObjectURL(FOTO.url); FOTO.el.remove(); FOTO = null; }
async function abrirFoto(id) {
  cerrarFoto();
  const el = document.createElement('div'); el.className = 'fotocam'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Tomar foto');
  const F = FOTO = { id, el, stream: null, url: null, blob: null }; document.body.appendChild(el);
  const pie = html => `<div class="fotocam-pie"><button class="tbtn" data-fc="cerrar">Cancelar</button>${html}</div>`;
  const enVivo = async () => {
    el.innerHTML = `<div class="fotocam-v"><span>Iniciando cámara…</span></div>${pie('')}`;
    try {
      const st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 2560 }, height: { ideal: 1920 } }, audio: false });
      if (FOTO !== F) { st.getTracks().forEach(t => t.stop()); return; }
      F.stream = st; const v = document.createElement('video'); v.playsInline = true; v.muted = true; v.setAttribute('playsinline', ''); v.srcObject = st; F.v = v;
      await v.play(); if (FOTO !== F) return;
      el.innerHTML = `<div class="fotocam-v"></div>${pie('<button class="tbtn primary" data-fc="tomar">Tomar foto</button>')}`; el.firstChild.appendChild(v);
    } catch (e) {
      if (FOTO !== F) return; F.stream?.getTracks().forEach(t => t.stop()); F.stream = null;
      el.innerHTML = `<div class="fotocam-v"><div class="camoff"><b>No se pudo abrir la cámara</b><span>${/Permission|NotAllowed/i.test(e.name + e.message) ? 'Permita el acceso a la cámara en el navegador.' : h(errMsg(e))}</span></div></div>${pie(`<label class="tbtn" for="${id}" data-nativa>Cámara del equipo</label><button class="tbtn primary" data-fc="otra">Reintentar</button>`)}`;
    }
  };
  el.addEventListener('click', async ev => {
    ev.stopPropagation(); if (ev.target.closest('[data-nativa]')) { setTimeout(cerrarFoto, 0); return; }
    const a = ev.target.closest('[data-fc]')?.dataset.fc; if (!a) return;
    if (a === 'cerrar') return cerrarFoto();
    if (a === 'otra') { if (F.url) URL.revokeObjectURL(F.url); F.url = F.blob = null; return enVivo(); }
    if (a === 'tomar') {
      const v = F.v; if (!v?.videoWidth || F.busy) return; F.busy = true;
      const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext('2d').drawImage(v, 0, 0);
      const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .92)); c.width = c.height = 0; F.busy = false; if (FOTO !== F) return;
      if (!b) { toast('No se pudo tomar la foto.'); return; }
      F.stream.getTracks().forEach(t => t.stop()); F.stream = F.v = null; F.blob = b; F.url = URL.createObjectURL(b);
      el.innerHTML = `<div class="fotocam-v"><img src="${F.url}" alt="Foto tomada"></div>${pie('<button class="tbtn" data-fc="otra">Repetir</button><button class="tbtn primary" data-fc="usar">Usar foto</button>')}`; return;
    }
    if (a === 'usar') {
      const inp = $(id); const b = F.blob; cerrarFoto(); if (!inp || !b) { toast('No se pudo agregar la foto. Tómela otra vez.'); return; }
      const dt = new DataTransfer(); dt.items.add(new File([b], 'foto.jpg', { type: 'image/jpeg' })); inp.files = dt.files; inp.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });
  await enVivo();
}
document.addEventListener('click', ev => {
  const l = ev.target.closest?.('label[for]'); if (!l || l.hasAttribute('data-nativa')) return;
  const inp = $(l.htmlFor); if (inp?.type !== 'file' || inp.getAttribute('capture') !== 'environment' || inp.disabled || !camaraPropia()) return;
  ev.preventDefault(); ev.stopPropagation(); abrirFoto(inp.id);
}, true);
// Un ingrediente no se vende suelto, y la comida que tiene receta se descuenta por sus ingredientes: esas líneas son platos
function cintaAPlatos(items) {
  for (const it of items || []) { const p = S.t.prods.find(p => p.id === it.producto_id); if (!p) continue;
    if (esMP(p) || esLibre(p) || (p.categoria_id === 'coc' && S.t.recOk && S.t.recetas?.[clavePlato(it.texto)]?.items?.length)) it.producto_id = null; }
}
async function leerCinta() {
  const cd = S.t.cd; cd.leyendo = true; cd.cintaErr = ''; render();
  try {
    const { data, error } = await sb.functions.invoke('leer-cinta', { body: { fecha: cdF(cd), imagenes: cd.fotosLocal.map(f => ({ data: f.data, media_type: f.media_type })) } });
    if (error) throw error;
    cd.fotos = data.fotos || [];
    if (data.error) { cd.cintaErr = data.error; }
    else {
      const L = data.lectura; cd.lectura = L; cd.auto = {}; cd.recetas = data.recetas || {};
      if (L.total != null) cd.cinta = String(L.total);
      pagosDeLectura(cd, L);
      cintaAPlatos(L.items);
      const ids = new Set(S.t.prods.map(p => p.id));
      for (const it of L.items || []) if (it.producto_id != null && ids.has(it.producto_id) && it.cantidad != null) cd.auto[it.producto_id] = (cd.auto[it.producto_id] || 0) + it.cantidad;
      for (const [pid, n] of Object.entries(cd.auto)) cd.vend[pid] = String(n);
    }
  } catch (e) {
    cd.cintaErr = esRed(e) ? 'Sin internet no se puede leer la cinta. Anote los datos a mano.' : 'No se pudo leer la cinta: ' + errMsg(e) + '. Anote los datos a mano.';
  }
  cd.leyendo = false; render();
}

function tablet() {
  const views = { home: tHome, recibir: tRecibir, scan: tScan, qr: tQr, rc: tRc, cierre: tCierre, hecho: tHecho, asis: tAsis, merma: tMerma, gasto: tGasto, tras: tTras };
  return `<header class="top"><div class="top-in"><span class="brand">${LOGO}<span class="sep"></span><span class="app">Operación</span></span>${DEMO ? '<span class="proto">Demo</span>' : ''}<div class="me"><span><b>${h(S.perfil?.nombre || 'Tablet')}</b><br><span class="muted small">Sucursal</span></span><button class="btn" data-act="logoutTablet">Salir</button></div></div></header>
  <div class="tab-stage"><div class="device"><div class="t-top"><span class="who">${h(sucNombre(S.perfil?.sucursal_id) || S.perfil?.nombre)}</span><span class="sub">Tablet de sucursal</span><span class="net ${S.t.online ? '' : 'off'}" id="net"></span></div>
  <div class="t-body">${views[S.t.view]()}</div></div></div>`;
}
function renderNet() { const n = $('net'); if (!n) return; n.className = 'net' + (S.t.online ? '' : ' off'); n.innerHTML = `<i></i>${S.t.online ? (S.t.syncing ? 'Enviando…' : 'En línea') : 'Sin internet'}${S.t.queue.length ? ` · ${S.t.queue.length} en espera` : ''}`; }

/* ---------- cola sin internet ---------- */
function encolar(item) { item.suc = S.t.suc; S.t.queue.push(item); guardarCola(); }
async function ejecutar(item) { if (item.tipo === 'as') await subirFotoAsis(item); if (item.tipo === 'gas') await subirFotoGasto(item); return rpcConPagos(item.rpc, item.args); }
async function flushQueue() {
  if (S.mode !== 'tablet' || S.t.syncing || !S.t.queue.length) return;
  S.t.syncing = true; renderNet(); let enviados = 0;
  for (const item of [...S.t.queue]) {
    if (S.mode !== 'tablet' || item.suc !== S.t.suc) break;
    try { await ejecutar(item); S.t.queue = S.t.queue.filter(x => x !== item); enviados++; }
    catch (e) { if (esRed(e)) { S.t.online = false; break; } item.error = errMsg(e); }
  }
  guardarCola(); S.t.syncing = false;
  if (enviados) { toast(`Se enviaron ${enviados} registro(s) a oficina central`); cargarTablet(); } else if (S.t.view === 'home') render(); else renderNet();
}

/* ---------- PIN de firma en la tablet ---------- */
function pedirFirma(titulo, accion) { S.modal = { tipo: 'firma', titulo, user: S.t.personal[0], pin: '', err: '', busy: false, accion }; renderModal(); }
function confirmar(titulo, texto, okLabel, accion, peligro) { S.modal = { tipo: 'confirm', titulo, texto, okLabel, accion, peligro, err: '', busy: false }; renderModal(); }
/* Detalle de un cierre: tenía + entró − vendió = debía quedar, contra lo contado */
const sinConteo = det => det.length > 0 && det.every(r => r.contado == null);
function detalleCierreHTML(det) {
  const own = isOwner(); const primero = det.some(r => r.primer_cierre);
  const c$ = pid => S.costos[pid] || 0;
  if (sinConteo(det)) {
    const rows = det.filter(r => r.tenia || r.entro || r.vendio || r.esperado);
    const t = { vend: sum(rows.map(r => r.vendio)), entro: sum(rows.map(r => r.entro)), queda: sum(rows.map(r => r.esperado)), valor: sum(rows.map(r => r.esperado * c$(r.producto_id))) };
    return `<div class="stack" style="gap:10px">
     <div class="kpis det-kpis"><div class="kpi"><span class="muted">Vendió</span><b class="num">${t.vend}</b><span class="muted">unidades</span></div><div class="kpi"><span class="muted">Entró</span><b class="num">${t.entro}</b><span class="muted">unidades recibidas</span></div><div class="kpi"><span class="muted">Queda (calculado)</span><b class="num">${t.queda}</b><span class="muted">unidades${own ? ' · ' + money(t.valor) : ''}</span></div></div>
     <input id="detbuscar" data-buscar="cdet" placeholder="Buscar producto…" autocomplete="off">
     <div class="tbl-wrap" style="max-height:42vh;overflow:auto" id="det-tabla">${detalleFilas(rows, '')}</div>
     </div>`;
  }
  const conDatos = det.filter(r => r.tenia || r.entro || r.vendio || r.contado);
  const t = { vend: sum(conDatos.map(r => r.vendio)), quedan: sum(conDatos.map(r => r.contado)), valor: sum(conDatos.map(r => r.contado * c$(r.producto_id))), fu: 0, su: 0, fv: 0, sv: 0 };
  conDatos.forEach(r => { if (r.esperado == null) return; const d = r.contado - r.esperado; if (d < 0) { t.fu += d; t.fv += d * c$(r.producto_id); } else if (d > 0) { t.su += d; t.sv += d * c$(r.producto_id); } });
  return `<div class="stack" style="gap:10px">
   <div class="kpis det-kpis"><div class="kpi"><span class="muted">Vendió</span><b class="num">${t.vend}</b><span class="muted">unidades</span></div><div class="kpi"><span class="muted">Quedó</span><b class="num">${t.quedan}</b><span class="muted">unidades${own ? ' · ' + money(t.valor) : ''}</span></div>
    ${primero ? '' : `<div class="kpi ${t.fu < 0 ? 'bad' : ''}"><span class="muted">Faltante</span><b class="num">${t.fu}</b><span class="muted">${own ? money(t.fv) : 'unidades'}</span></div><div class="kpi"><span class="muted">Sobrante</span><b class="num" style="color:var(--olive)">+${t.su}</b><span class="muted">${own ? moneyS(t.sv) : 'unidades'}</span></div>`}</div>
   <input id="detbuscar" data-buscar="cdet" placeholder="Buscar producto…" autocomplete="off">
   <div class="tbl-wrap" style="max-height:42vh;overflow:auto" id="det-tabla">${detalleFilas(conDatos, '')}</div></div>`;
}
function detalleFilas(rows, buscar) {
  const own = isOwner(); const primero = rows.some(r => r.primer_cierre);
  if (sinConteo(rows)) {
    const lista = rows.filter(r => !buscar || norm(S.P[r.producto_id]?.nombre).includes(norm(buscar))).sort((a, b) => b.vendio - a.vendio || a.producto_id - b.producto_id);
    return `<table><thead><tr><th>Producto</th><th class="r">Tenía</th><th class="r">Entró</th><th class="r">Vendió</th><th class="r">Queda</th>${own ? '<th class="r">Valor</th>' : ''}</tr></thead><tbody>
     ${lista.map(r => `<tr><td>${h(S.P[r.producto_id]?.nombre || 'Producto ' + r.producto_id)}</td><td class="r">${r.tenia}</td><td class="r">${r.entro || '<span class="muted">0</span>'}</td><td class="r"><b>${r.vendio || '<span class="muted">0</span>'}</b></td><td class="r ${r.esperado < 0 ? 'neg' : ''}">${r.esperado}</td>${own ? `<td class="r">${money(r.esperado * (S.costos[r.producto_id] || 0))}</td>` : ''}</tr>`).join('') || '<tr><td colspan="6" class="muted">Sin productos.</td></tr>'}</tbody></table>`;
  }
  const lista = rows.filter(r => !buscar || norm(S.P[r.producto_id]?.nombre).includes(norm(buscar)))
    .sort((a, b) => ((a.esperado == null ? 0 : a.contado - a.esperado) - (b.esperado == null ? 0 : b.contado - b.esperado)) || a.producto_id - b.producto_id);
  return `<table><thead><tr><th>Producto</th>${primero ? '' : '<th class="r">Tenía</th><th class="r">Entró</th>'}<th class="r">Vendió</th>${primero ? '' : '<th class="r">Debía quedar</th>'}<th class="r">Contaron</th>${primero ? (own ? '<th class="r">Valor</th>' : '') : `<th class="r">Dif.</th>${own ? '<th class="r">Dif. $</th>' : ''}`}</tr></thead><tbody>
   ${lista.map(r => { const d = r.esperado == null ? 0 : r.contado - r.esperado; const cls = d < 0 ? 'neg' : d > 0 ? 'pos' : ''; const c = S.costos[r.producto_id] || 0;
     return `<tr><td>${h(S.P[r.producto_id]?.nombre || 'Producto ' + r.producto_id)}</td>${primero ? '' : `<td class="r">${r.tenia}</td><td class="r">${r.entro || '<span class="muted">0</span>'}</td>`}<td class="r">${r.vendio || '<span class="muted">0</span>'}</td>${primero ? '' : `<td class="r">${r.esperado}</td>`}<td class="r"><b>${r.contado}</b></td>${primero ? (own ? `<td class="r">${money(r.contado * c)}</td>` : '') : `<td class="r ${cls}">${d ? (d > 0 ? '+' : '') + d : '<span class="muted">0</span>'}</td>${own ? `<td class="r ${cls}">${d ? moneyS(d * c) : '<span class="muted">—</span>'}</td>` : ''}`}</tr>`; }).join('') || '<tr><td colspan="8" class="muted">Sin productos.</td></tr>'}
  </tbody></table>`;
}
async function verCierre(id) {
  let c = S.cierres.find(x => x.id === +id) || (S.sem.cierres || []).find(x => x.id === +id);
  if (!c || !('cinta_lectura' in c)) { try { c = await q(sb.from('cierres').select('*').eq('id', +id).single()); } catch (e) { toast('No se pudo abrir el cierre: ' + h(errMsg(e))); return; } }
  let corrs = []; try { corrs = await q(sb.from('correcciones').select('por,en,motivo').eq('cierre_id', c.id).order('en')); } catch { }
  let det = null; try { det = await q(sb.rpc('detalle_cierre', { p_cierre: c.id })); } catch { }
  const I = await insumosDe(c.id).catch(() => null);
  const L = c.cinta_lectura || null; const fotos = L?.fotos || (c.foto_cinta ? [c.foto_cinta] : []);
  const body = () => `<p class="muted" style="margin:0">${h(sucNombre(c.sucursal_id))} · ${fFecha(c.fecha)} · firmó ${h(c.firmado_por)} a las ${fHora(c.cerrado_en)}</p>
   <div class="row" style="gap:18px"><span>Total registrado: <b>$${(+c.cinta_total || 0).toFixed(2)}</b></span>${L?.total != null && Math.abs(+L.total - +c.cinta_total) > 0.009 ? `<span class="neg">La cinta leída dice $${(+L.total).toFixed(2)}</span>` : ''}</div>
   ${pagosCierreHTML(c)}${isOwner() ? `<div><button class="btn" data-act="pcmAbrir" data-v="${c.id}">Corregir pagos</button></div>` : ''}
   ${L?.pagos?.length ? `<table><tbody>${L.pagos.map(p => `<tr><td>${h(p.forma)}${p.transacciones != null ? ` <span class="muted small">(${p.transacciones})</span>` : ''}</td><td class="r">${p.monto != null ? money(+p.monto) : '?'}</td></tr>`).join('')}</tbody></table>` : ''}
   ${L?.anulados?.length ? `<div class="small"><b>Anulados:</b> ${L.anulados.map(a => `${h(a.producto)} (${a.cantidad ?? '?'}) ${a.monto != null ? money(+a.monto) : ''}`).join(' · ')}</div>` : ''}
   ${L?.items?.length ? `<div class="small muted">${L.items.filter(i => i.producto_id != null).length} productos de inventario y ${L.items.filter(i => i.producto_id == null).length} artículos del menú leídos de la cinta.</div>` : ''}
   ${corrs.length ? `<div class="flash warn small">Corregido: ${corrs.map(x => h(x.por) + ' · ' + fCuando(x.en) + (x.motivo ? ' · ' + h(x.motivo) : '')).join('<br>')}</div>` : ''}
   ${isOwner() ? `<div><button class="btn primary" data-act="ccAbrir" data-v="${c.id}">Corregir este cierre</button></div>` : ''}
   ${insumosHTML(c, I)}
   ${det ? detalleCierreHTML(det) : '<div class="note small">Para ver el detalle por producto, corra el SQL 11 en Supabase.</div>'}
   ${fotos.length ? `<div class="thumbs big" id="cfotos">${fotos.map(() => '<div class="th"><span class="muted small">Cargando foto…</span></div>').join('')}</div>` : '<div class="note">Este cierre se registró sin foto de la cinta.</div>'}`;
  S.modal = { tipo: 'info', titulo: 'Cierre del día', html: body(), det }; renderModal();
  if (fotos.length) {
    const urls = await Promise.all(fotos.map(p => sb.storage.from('cintas').createSignedUrl(p, 600).then(r => r.data?.signedUrl).catch(() => null)));
    const box = $('cfotos'); if (box) box.innerHTML = urls.map((u, i) => u ? `<a class="th" href="${u}" target="_blank" rel="noopener"><img src="${u}" alt="Foto ${i + 1} de la cinta"></a>` : '<div class="th"><span class="muted small">No se pudo cargar</span></div>').join('');
  }
}
async function abrirCorreccion(id) {
  let c; try { c = await q(sb.from('cierres').select('*').eq('id', +id).single()); } catch (e) { toast('No se pudo abrir: ' + h(errMsg(e))); return; }
  const its = await q(sb.from('cierre_items').select('producto_id,vendidos,quedan').eq('cierre_id', c.id));
  const items = {}; its.forEach(r => { items[r.producto_id] = { vendidos: String(r.vendidos), quedan: r.quedan == null ? '' : String(r.quedan) }; });
  S.modal = { tipo: 'corregir', c, items, cinta: c.cinta_total == null ? '' : String(c.cinta_total), motivo: '', buscar: '', err: '', busy: false }; renderModal();
}
function htmlCorregir(m) {
  const lista = S.prods.filter(p => (p.activo || m.items[p.id]) && (!m.buscar || norm(p.nombre).includes(norm(m.buscar))));
  return `<div class="overlay"><div class="modal wide" role="dialog" aria-modal="true" aria-label="Corregir cierre"><div class="row" style="justify-content:space-between"><h2>Corregir cierre</h2><button class="btn" data-act="mCancel">Cancelar</button></div>
   <p class="muted" style="margin:0">${h(sucNombre(m.c.sucursal_id))} · ${fFecha(m.c.fecha)} · firmó ${h(m.c.firmado_por)}. La corrección queda registrada con su nombre, el motivo y cómo estaba antes.</p>
   <div class="row" style="align-items:flex-end"><div class="field" style="flex:2;min-width:220px"><label for="ccmotivo">Motivo (obligatorio)</label><input id="ccmotivo" value="${h(m.motivo)}" placeholder="Ej. La cinta decía 12 aguas, no 2"></div>
    <div class="field" style="width:150px"><label for="cccinta">Total cinta ($)</label><input id="cccinta" inputmode="decimal" value="${h(m.cinta)}"></div></div>
   <input id="ccbuscar" data-buscar="cc" value="${h(m.buscar)}" placeholder="Buscar producto…" autocomplete="off">
   <div class="tbl-wrap" style="max-height:46vh;overflow:auto"><table><thead><tr><th>Producto</th><th class="r">Vendidos</th>${m.c.conto === false ? '' : '<th class="r">Quedan</th>'}</tr></thead><tbody>
   ${lista.map(p => `<tr><td>${h(p.nombre)}</td><td class="r"><input class="pack-in" data-cc="${p.id}|vendidos" inputmode="numeric" value="${h(m.items[p.id]?.vendidos ?? '')}"></td>${m.c.conto === false ? '' : `<td class="r"><input class="pack-in" data-cc="${p.id}|quedan" inputmode="numeric" value="${h(m.items[p.id]?.quedan ?? '')}"></td>`}</tr>`).join('')}
   </tbody></table></div>
   ${m.err ? `<div class="err">${h(m.err)}</div>` : ''}
   <div class="row" style="justify-content:flex-end"><button class="btn primary" data-act="ccGuardar" ${m.busy ? 'disabled' : ''}>${m.busy ? 'Guardando…' : 'Guardar corrección'}</button></div></div></div>`;
}
function renderModal() {
  const m = S.modal; const el = $('modal'); if (!m) { el.innerHTML = ''; return; }
  if (m.tipo === 'corregir') { el.innerHTML = htmlCorregir(m); return; }
  if (m.tipo === 'platos') { el.innerHTML = htmlPlatos(m); return; }
  if (m.tipo === 'factura') { el.innerHTML = htmlFactura(m); return; }
  if (m.tipo === 'gasto') { el.innerHTML = htmlGasto(m); return; }
  if (m.tipo === 'lista') { const y = el.querySelector('.lista-tbl')?.scrollTop || 0; el.innerHTML = htmlLista(m); const w = el.querySelector('.lista-tbl'); if (w) w.scrollTop = y; return; }
  if (m.tipo === 'cintaSem') { el.innerHTML = htmlCintaSem(m); return; }
  if (m.tipo === 'cocina') { const y = el.querySelector('.lista-tbl')?.scrollTop || 0; el.innerHTML = htmlCocina(m); const w = el.querySelector('.lista-tbl'); if (w) w.scrollTop = y; return; }
  if (m.tipo === 'edEnv') { el.innerHTML = htmlEdEnv(m); return; }
  if (m.tipo === 'tras') { el.innerHTML = htmlTras(m); return; }
  if (m.tipo === 'edIng') { el.innerHTML = htmlEdIng(m); return; }
  if (m.tipo === 'editar') { el.innerHTML = htmlEditar(m); return; }
  if (m.tipo === 'pagosCorr') { el.innerHTML = htmlPagosCorr(m); return; }
  if (m.tipo === 'cobro') { el.innerHTML = htmlCobro(m); return; }
  if (m.tipo === 'info') { el.innerHTML = `<div class="overlay" data-act="mCancelBg"><div class="modal wide" role="dialog" aria-modal="true" aria-label="${h(m.titulo)}"><div class="row" style="justify-content:space-between"><h2>${h(m.titulo)}</h2><button class="btn" data-act="mCancel">Cerrar</button></div>${m.html}</div></div>`; return; }
  if (m.tipo === 'confirm') { el.innerHTML = `<div class="overlay" data-act="mCancelBg"><div class="modal" role="dialog" aria-modal="true" aria-label="${h(m.titulo)}"><h2>${h(m.titulo)}</h2><p class="muted" style="margin:0">${m.texto}</p>${m.err ? `<div class="err">${h(m.err)}</div>` : ''}<div class="row" style="justify-content:flex-end"><button class="btn" data-act="mCancel">Cancelar</button><button class="btn ${m.peligro ? 'danger' : 'primary'}" data-act="mOk" ${m.busy ? 'disabled' : ''}>${m.busy ? 'Guardando…' : h(m.okLabel)}</button></div></div></div>`; return; }
  el.innerHTML = `<div class="overlay" data-act="mCancelBg"><div class="modal" role="dialog" aria-modal="true" aria-label="${h(m.titulo)}"><h2>${h(m.titulo)}</h2>
   ${m.aviso ? `<div class="flash warn">${h(m.aviso)}</div>` : ''}
   <div class="field"><label>¿Quién es?</label><div class="users">${S.t.personal.map(u => `<button data-act="fUser" data-v="${h(u)}" aria-pressed="${m.user === u}">${h(u)}</button>`).join('') || '<span class="muted">No hay personal cargado. Conéctese a internet una vez.</span>'}</div></div>
   ${pinPad('fpin', 4, m.pin.length, 'PIN de 4 dígitos', m.busy)}${m.err ? `<div class="err">${h(m.err)}</div>` : ''}
   <button class="btn" data-act="mCancel">Cancelar</button></div></div>`;
}
async function correrModal() {
  const m = S.modal; m.busy = true; m.err = ''; renderModal();
  try { const r = await m.accion(m); S.modal = null; renderModal(); if (r !== false) render(); }
  catch (e) { m.busy = false; m.pin = ''; m.err = errMsg(e); renderModal(); }
}

/* =================== impresión de etiquetas =================== */
function imprimir(paquetes) {
  if (!paquetes.length) return;
  const w = window.open('', '_blank'); if (!w) { toast('Permita las ventanas emergentes para imprimir etiquetas.'); return; }
  const lbl = pk => { const p = S.P[pk.producto_id]; return `<div class="l"><div class="t"><span>GREEN &amp; RED TOMATOES</span><span>${pk.indice} de ${pk.de_total}</span></div><div class="n">${h(p?.nombre)}</div><div class="u">${pk.unidades} unidades · ${fFecha(isoLocal(new Date(pk.creado_en || Date.now())))}</div><svg data-code="${pk.codigo}"></svg><div class="c">${pk.codigo}</div></div>`; };
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Etiquetas</title><style>@page{size:2.25in 1.25in;margin:0}body{margin:0;font-family:Arial,sans-serif}.l{width:2.25in;height:1.25in;box-sizing:border-box;padding:.06in .1in;page-break-after:always;display:flex;flex-direction:column;overflow:hidden}.t{display:flex;justify-content:space-between;font-size:7pt;font-weight:bold}.n{font-size:11pt;font-weight:bold;line-height:1.1}.u{font-size:7pt}svg{width:100%;height:.45in}.c{font:8pt monospace;text-align:center}</style>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/jsbarcode/3.11.6/JsBarcode.all.min.js"><\/script></head><body>${paquetes.map(lbl).join('')}
  <script>window.onload=function(){document.querySelectorAll('svg[data-code]').forEach(function(s){JsBarcode(s,s.dataset.code,{format:'CODE128',displayValue:false,margin:0,height:40,width:1.6})});setTimeout(function(){window.print()},300)}<\/script></body></html>`);
  w.document.close();
}

/* =================== render =================== */
// Al recargar la página se vuelve a la misma pantalla (solo en esta pestaña del navegador)
const POS_K = 'grt-pos';
function posGuardar() {
  if (S.mode !== 'office' || !S.uid) return;
  try { sessionStorage.setItem(POS_K, JSON.stringify({ uid: S.uid, view: S.view, y: window.scrollY,
    dist: { vista: S.dist.vista, cat: S.dist.cat, prov: S.dist.prov, suc: S.dist.suc, prod: S.dist.prod, fecha: S.dist.fecha }, armF: S.arm.fecha, envF: S.envF, ingCat: S.ing.cat, ing: { compra: S.ing.compra, prov: S.ing.prov, qty: S.ing.qty } })); } catch { }
}
function posLeer(uid) { S.uid = uid; try { const p = JSON.parse(sessionStorage.getItem(POS_K) || 'null'); return p && p.uid === uid ? p : null; } catch { return null; } }
function posAplicar(p) {
  if (typeof p.view === 'string') S.view = p.view;
  const d = p.dist || {}; for (const k of ['vista', 'cat', 'prov', 'suc', 'prod']) if (d[k] != null) S.dist[k] = d[k];
  if (esFecha(d.fecha) && (d.fecha >= hoy() || DIST_EDITABLE)) S.dist.fecha = d.fecha;
  if (p.armF === 'pend' || (esFecha(p.armF) && p.armF >= hoy())) S.arm.fecha = p.armF;
  if (esFecha(p.envF)) S.envF = p.envF; if (p.ingCat) S.ing.cat = p.ingCat;
  if (p.ing?.qty && typeof p.ing.qty === 'object') { S.ing.qty = Object.fromEntries(Object.entries(p.ing.qty).filter(([k, n]) => /^\d+$/.test(k) && +n > 0)); if (p.ing.compra != null) S.ing.compra = p.ing.compra; if (p.ing.prov != null) S.ing.prov = p.ing.prov; }
}
addEventListener('pagehide', posGuardar);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') posGuardar(); });
function render() {
  queueMicrotask(() => { const b = document.querySelector(".bar"); if (b) document.documentElement.style.setProperty("--bar-h", b.offsetHeight + "px"); });
  if (S.mode !== 'tablet' || (S.t.view !== 'scan' && S.t.view !== 'qr')) pararCam();
  if (S.met.charts.length && (S.mode !== 'office' || S.view !== 'metricas')) { S.met.charts.forEach(c => c.destroy()); S.met.charts = []; }
  if (!asisFoto()) pararSelfie();
  const app = $('app');
  if (S.mode === 'boot') app.innerHTML = CARGA();
  else if (S.mode === 'login') { app.innerHTML = vLogin(); if (!S.login.busy) ($('luser').value ? $('lpass') : $('luser')).focus(); }
  else if (S.mode === 'office') app.innerHTML = office();
  else app.innerHTML = tablet();
  if (window.JsBarcode) document.querySelectorAll('#app svg[data-code]').forEach(s => { try { JsBarcode(s, s.dataset.code, { format: 'CODE128', displayValue: false, margin: 0, height: 60, width: 2, background: '#ffffff', lineColor: '#111111' }); } catch { } });
  renderModal();
  posGuardar();
  if (CAM && !CAM.v.isConnected) pararCam();
  if (S.mode === 'office' && S.view === 'metricas') dibujarMetricas();
  if (S.mode === 'office' && asisFoto()) iniciarSelfie();
  if (S.mode === 'tablet') { renderNet(); if (S.t.view === 'qr') iniciarCam(); if (S.t.view === 'scan' && S.t.scan && !S.t.scan.confirm) { renderScanParts(); iniciarCam(); } if (S.t.view === 'asis' && S.t.as?.paso === 'foto' && !S.t.as.foto) iniciarSelfie(); }
}

/* =================== acciones =================== */
async function rpc(nombre, args) { return q(sb.rpc(nombre, args)); }
// Al tocar una cantidad se selecciona entera para escribir encima
document.addEventListener('focusin', ev => { if (ev.target.dataset?.ped) setTimeout(() => { try { ev.target.select(); } catch {} }, 0); });
document.addEventListener('click', async ev => {
  const b = ev.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act, v = b.dataset.v;
  if (a === 'mCancelBg' && ev.target !== b) return;
  try {
    switch (a) {
      /* entrada */
      case 'lshow': { const i = $('lpass'); i.type = i.type === 'password' ? 'text' : 'password'; b.textContent = i.type === 'password' ? 'Ver' : 'Ocultar'; return; }
      case 'logout': await salir(); return;
      case 'logoutTablet': confirmar('Cerrar sesión de la tablet', 'Para volver a entrar necesitará el usuario y la contraseña de la tablet. Los registros pendientes de enviar se conservan.', 'Cerrar sesión', async () => { await salir(); return false; }); return;
      /* oficina: navegación */
      case 'view': if (v === 'recetas') S.rec = null; S.view = v; S.modal = null; S.npVer = false; if (v === 'pagos') S.pag.datos = null; S.volver = null; window.scrollTo(0, 0); if (v === 'cierres') S.cd.datos = null; if (v === 'mermas') S.mer.hist = null; if (v === 'semana') { S.sem.rows = null; } if (v === 'metas') Object.assign(S.metas, { lunes: null, data: null, err: '', errG: '', vals: {} }); if (v === 'metricas') { S.met.data = null; S.met.err = ''; } break;
      case 'metaSem': Object.assign(S.metas, { lunes: addDays(S.metas.lunes || lunesDe(hoy()), +v), data: null, err: '', errG: '', vals: {} }); break;
      case 'metaGuardar': await guardarMetas(); return;
      case 'inc': case 'dec': { const k = b.dataset.key; let x = +(getKey(k) || 0) + (a === 'inc' ? 1 : -1); if (x < 0) x = 0; setKey(k, String(x)); b.parentNode.querySelector('input').value = x; despues(k); if (k.startsWith('oc.qty') && x === 0) render(); return; }
      case 'ingcat': S.ing.cat = v; S.ing.buscar = ''; break;
      case 'listaPoner': listaPoner(); return;
      case 'cocGuardar': await cocGuardar(); return;
      case 'cocVer': ev.preventDefault(); S.modal.ver = S.modal.ver === +v ? null : +v; renderModal(); return;
      case 'cocMas': S.modal.filas.push({ nom: '', pid: '', receta: '', q: {}, dud: {}, usar: false }); renderModal(); return;
      case 'cocFecha': { const m = S.modal; m.F = m.fecha; if (!S.pedCargados[m.F]) await releerPedidos(m.F); if (S.modal === m) renderModal(); return; }
      case 'invGrupo': S.inv.grupo = v; break;
      case 'ingQuitar': delete S.ing.qty[v]; break;
      case 'facDel': S.ing.fac.fotos.splice(+v, 1); break;
      case 'facLeer': await facLeer(); return;
      case 'pkSug': { const [d, i, p] = v.split('|'); const it = pickItem(d, i); if (it) { pickPoner(d, it, +p); pickRef(d); } return; }
      case 'pkCrear': { const [d, i] = v.split('|'); await pickCrear(d, i); return; }
      case 'facNo': { const it = pickItem('fac', v); if (it) { it.ignorar = !it.ignorar; facRefrescar(); } return; }
      case 'facForma': S.ing.fac.forma = v; break;
      case 'facVer': await facAbrir(+v); return;
      case 'facQuitar': { const m = S.modal; confirmar('Quitar de bodega', `Se quitan de bodega los productos que entraron con la factura <b>${h(m.f.numero || 'sin número')}</b>.`, 'Quitar de bodega', async () => { const neg = await facQuitarRpc(m.f.id); toast('Quitado de bodega.' + neg); await cargarOficina(); }, true); return; }
      case 'facAccion': S.modal.accion = S.modal.accion === v ? null : v; S.modal.err = ''; if (v === 'pagar') S.modal.con = S.modal.f.forma_pago === 'transferencia' ? 'transferencia' : (S.modal.f.forma_pago === 'efectivo' ? 'efectivo' : ''); renderModal(); return;
      case 'facCon': S.modal.con = v; renderModal(); return;
      case 'facAprobar': await facEjecutar(() => rpc('validar_factura', { p_id: S.modal.f.id, p_aprobar: true, p_motivo: null }), 'Factura aprobada'); return;
      case 'facOk': await facConfirmar(); return;
      case 'facF': S.facF = v; break;
      case 'pagPer': S.pag.per = v; S.pag.datos = null; break;
      case 'pagVer': S.pag.ver = v; break;
      case 'ctaAbrir': { const [id, acc] = v.split('|'); const cta = S.pag.datos.cuentas.find(x => x.id === +id); S.modal = { tipo: 'cobro', cta, accion: acc, con: '', ref: '', motivo: '', err: '', busy: false }; renderModal(); return; }
      case 'ctaCon': S.modal.con = v; renderModal(); return;
      case 'ctaOk': await guardarCobro(); return;
      case 'pcmAbrir': await abrirPagosCorr(v); return;
      case 'pcmAdd': S.modal.pcob.push({ cliente: '', monto: '' }); renderModal(); return;
      case 'pcmDel': S.modal.pcob.splice(+v, 1); renderModal(); return;
      case 'pcmOk': await guardarPagosCorr(); return;
      case 'closeIng': {
        const items = Object.entries(S.ing.qty).filter(([, n]) => +n > 0).map(([pid, n]) => ({ producto_id: +pid, unidades: +n }));
        const comp = S.compras.find(c => c.id === +S.ing.compra); const provId = comp ? comp.proveedor_id : +S.ing.prov;
        const prov = S.provs.find(p => p.id === provId);
        let aviso = '';
        if (comp) { const rec = recibidoCompra(comp); const falta = comp.compra_items.filter(i => (rec[i.producto_id] || 0) + (+S.ing.qty[i.producto_id] || 0) < i.cantidad);
          if (falta.length) aviso = `<br><br><span class="neg">Quedan pendientes ${falta.length} producto(s) del pedido ${h(comp.codigo)}: ${falta.slice(0, 5).map(i => h(S.P[i.producto_id]?.nombre)).join(', ')}${falta.length > 5 ? '…' : ''}.</span>`; }
        confirmar('Cerrar ingreso', `${items.length} productos, ${sum(items.map(i => i.unidades))} unidades de <b>${h(prov?.nombre)}</b>${comp ? ' (pedido ' + h(comp.codigo) + ')' : ''}. Queda registrado a nombre de ${h(S.perfil.nombre)}.${pideFactura() ? facResumen() : ''}${aviso}`, 'Cerrar ingreso', async () => {
          if (S.facturasOk) await rpc('cerrar_ingreso_factura', { p_proveedor: provId, p_items: items, p_compra: comp?.id ?? null, p_factura: pideFactura() ? facPayload() : null });
          else await rpc('cerrar_ingreso', comp ? { p_proveedor: provId, p_items: items, p_compra: comp.id } : { p_proveedor: provId, p_items: items });
          const Fc = S.ing.fac; let nc = 0; if (isOwner() && Fc?.lectura && pideFactura()) nc = await aplicarPrecios(preciosCambios(Fc.lectura, Fc.precios || {})).catch(() => 0);
          S.ing.qty = {}; S.ing.compra = ''; S.ing.fac = facVacia(); toast('Ingreso cerrado. Bodega actualizada.' + (nc ? ` ${nc} ${nc === 1 ? 'costo actualizado' : 'costos actualizados'}.` : '')); await cargarOficina(); });
        return;
      }
      case 'occat': S.oc.cat = v; S.oc.buscar = ''; break;
      case 'ocSel': S.oc.sel = v ? +v : null; S.oc.buscar = ''; S.oc.pbus = ''; S.oc.otros = false; break;
      case 'ocOtros': S.oc.otros = v === '1'; S.oc.buscar = ''; break;
      case 'ppVer': S.ppVer = S.ppVer === +v ? null : +v; S.ppBuscar = ''; break;
      case 'ppAdd': { const [pv, pid] = v.split('|'); await ligarProd(pv, pid); break; }
      case 'ppQuitar': { const [pv, pid] = v.split('|'); const { error } = await sb.from('proveedor_productos').delete().eq('proveedor_id', +pv).eq('producto_id', +pid); if (error) { toast('No se pudo quitar: ' + h(errMsg(error))); return; } S.pp = S.pp.filter(x => !(x.proveedor_id === +pv && x.producto_id === +pid)); break; }
      case 'ocNuevo': S.np = { ...S.np, name: S.oc.buscar || '', cat: S.oc.cat, prov: S.oc.sel || S.np.prov }; S.volver = 'compras'; S.npVer = true; S.view = 'productos'; render(); window.scrollTo(0, 0); setTimeout(() => $('npn')?.focus(), 50); return;
      case 'provIr': S.volver = 'compras'; S.view = 'proveedores'; render(); setTimeout(() => $('provnom')?.focus(), 50); return;
      case 'volver': { const to = S.volver || 'compras'; S.volver = null; S.view = to; window.scrollTo(0, 0); break; }
      case 'provCrear': { const nombre = ($('provnom')?.value || '').trim(); if (!nombre) { toast('Escriba el nombre del proveedor.'); return; }
        if (S.provs.some(p => norm(p.nombre) === norm(nombre))) { toast('Ese proveedor ya existe.'); return; }
        const row = await q(sb.from('proveedores').insert({ nombre }).select().single());
        await cargarOficina();
        if (S.volver === 'compras') { S.oc.prov = row.id; S.volver = null; S.view = 'compras'; toast(h(nombre) + ' agregado y elegido en el pedido.'); render(); return; }
        toast(h(nombre) + ' agregado.'); return; }
      case 'provQuitar': { const p = S.provs.find(x => x.id === +v);
        confirmar('Quitar ' + p.nombre, 'Se quita de la lista de proveedores. Si ya tiene ingresos o pedidos registrados no se puede quitar (para no perder el historial).', 'Quitar', async () => {
          const { error } = await sb.from('proveedores').delete().eq('id', p.id);
          if (error) throw new Error(/foreign|violates/i.test(error.message) ? 'Tiene ingresos o pedidos registrados: no se puede quitar. Puede cambiarle el nombre.' : error.message);
          toast(h(p.nombre) + ' quitado.'); await cargarOficina(); }, true); return; }
      case 'ocAdd': { S.oc.qty[v] = '1'; S.oc.provDe ??= {}; if (S.ppOk && S.oc.sel) { S.oc.provDe[v] = String(S.oc.sel); ligarProd(S.oc.sel, v); } if (!S.oc.provDe[v]) { const c = S.compras.find(c => c.estado !== 'cancelada' && c.compra_items.some(i => i.producto_id === +v)); if (c) S.oc.provDe[v] = String(c.proveedor_id); } break; }
      case 'ocQuitar': delete S.oc.qty[v]; delete S.oc.provDe?.[v]; break;
      case 'ocEditar': { const c = S.compras.find(x => x.id === +v); S.oc = { ...S.oc, editando: c.id, prov: c.proveedor_id, esperada: c.fecha_esperada || '', nota: c.nota || '', buscar: '', qty: Object.fromEntries(c.compra_items.map(i => [i.producto_id, String(i.cantidad)])) };
        render(); $('ocform')?.scrollIntoView({ block: 'start' }); return; }
      case 'ocEditNo': S.oc = { ...S.oc, editando: null, qty: {}, provDe: {}, nota: '', esperada: '', buscar: '' }; break;
      case 'ocVer': S.ocAbierta = S.ocAbierta === +v ? null : +v; break;
      case 'ocRecibir': S.ing.compra = String(v); S.ing.qty = {}; S.ing.buscar = ''; S.view = 'ingreso'; window.scrollTo(0, 0); break;
      case 'ocReactivar': { const c = S.compras.find(x => x.id === +v);
        confirmar('Reactivar ' + c.codigo, `El pedido a <b>${h(c.proveedores?.nombre)}</b> vuelve a estar pendiente de recibir.`, 'Reactivar', async () => {
          await q(sb.from('compras').update({ estado: 'pedida' }).eq('id', c.id)); await rpc('_actualizar_compra', { p_compra: c.id }).catch(() => {}); toast(h(c.codigo) + ' reactivado.'); await cargarOficina(); }); return; }
      case 'ocCancelar': { const c = S.compras.find(x => x.id === +v);
        confirmar('Cancelar ' + c.codigo, `El pedido a <b>${h(c.proveedores?.nombre)}</b> queda cancelado y ya no aparece en Ingreso a bodega.`, 'Cancelar pedido', async () => {
          await q(sb.from('compras').update({ estado: 'cancelada' }).eq('id', c.id)); toast(h(c.codigo) + ' cancelado.'); await cargarOficina(); }, true); return; }
      case 'ocCrear': { const O = S.oc; const items = Object.entries(O.qty).filter(([, n]) => +n > 0).map(([pid, n]) => ({ producto_id: +pid, cantidad: +n }));
        const nomP = id => S.provs.find(p => p.id === +id)?.nombre || '';
        const lleg = O.esperada ? ', llega el ' + fFecha(O.esperada) : '';
        if (O.editando) { const c = S.compras.find(x => x.id === O.editando);
          confirmar('Guardar cambios', `${items.length} productos, ${sum(items.map(i => i.cantidad))} unidades a <b>${h(nomP(O.prov))}</b>${lleg}.`, 'Guardar cambios', async () => {
            await q(sb.from('compras').update({ proveedor_id: +O.prov, fecha_esperada: O.esperada || null, nota: (O.nota || '').trim() || null }).eq('id', c.id));
            await q(sb.from('compra_items').delete().eq('compra_id', c.id)); if (items.length) await q(sb.from('compra_items').insert(items.map(i => ({ compra_id: c.id, ...i }))));
            if (c.estado !== 'cancelada') await rpc('_actualizar_compra', { p_compra: c.id }).catch(() => {});
            S.oc = { ...S.oc, editando: null, qty: {}, provDe: {}, nota: '', esperada: '', buscar: '' }; toast(h(c.codigo) + ' guardado.'); await cargarOficina(); });
          return; }
        if (items.some(i => !O.provDe?.[i.producto_id])) { toast('Elija el proveedor de cada producto.'); return; }
        const grupos = {}; for (const i of items) (grupos[O.provDe[i.producto_id]] ??= []).push(i);
        const lista = Object.entries(grupos).sort((a, b) => nomP(a[0]).localeCompare(nomP(b[0])));
        const n = lista.length;
        confirmar(n > 1 ? `Guardar ${n} pedidos` : 'Guardar pedido', (n > 1 ? `Se hará un pedido para cada proveedor${lleg}:` : `Pedido${lleg}:`) + `<ul style="margin:8px 0 0;padding-left:18px">${lista.map(([p, its]) => `<li><b>${h(nomP(p))}</b>: ${its.length} ${its.length === 1 ? 'producto' : 'productos'}, ${sum(its.map(i => i.cantidad))} ${sum(its.map(i => i.cantidad)) === 1 ? 'unidad' : 'unidades'}</li>`).join('')}</ul>`, n > 1 ? `Guardar ${n} pedidos` : 'Guardar pedido', async () => {
          const hechos = [];
          try { for (const [p, its] of lista) { hechos.push(await rpc('crear_compra', { p_proveedor: +p, p_fecha_esperada: O.esperada || null, p_nota: O.nota || '', p_items: its })); for (const i of its) { delete O.qty[i.producto_id]; delete O.provDe[i.producto_id]; } } }
          finally { if (hechos.length) { if (!Object.keys(O.qty).length) S.oc = { ...S.oc, nota: '', esperada: '', buscar: '' }; toast(hechos.map(h).join(', ') + (hechos.length > 1 ? ' guardados.' : ' guardado.')); await cargarOficina(); } }
        });
        return; }
      case 'genPk': {
        const p = S.P[S.pk.pid]; const n = +S.pk.n;
        confirmar('Armar paquetes', `${n} paquetes de <b>${h(p.nombre)}</b> (${n * p.por_paquete} unidades). Después podrá imprimir las etiquetas.`, 'Armar', async () => {
          S.pk.last = await rpc('armar_paquetes', { p_producto: p.id, p_cantidad: n }); toast(`${n} paquetes armados. Ya puede imprimir las etiquetas.`); await cargarOficina(); });
        return;
      }
      case 'printLast': imprimir(S.pk.last); return;
      case 'printPid': imprimir(S.paqBodega.filter(x => x.producto_id === +v)); return;
      case 'envsuc': S.env.suc = v; break;
      case 'envAdd': { const pk = S.paqBodega.find(x => x.producto_id === +v && !S.env.codes.includes(x.codigo)); if (pk) S.env.codes.push(pk.codigo); break; }
      case 'envDel': { const i = S.env.codes.map(c => S.paqBodega.find(x => x.codigo === c)?.producto_id).lastIndexOf(+v); if (i >= 0) S.env.codes.splice(i, 1); break; }
      case 'envScan': { const c = (S.env.scan || '').trim().toUpperCase(); S.env.scan = ''; const pk = S.paqBodega.find(x => x.codigo === c);
        if (!pk) toast('Ese código no está en bodega (no existe o ya salió).'); else if (S.env.codes.includes(c)) toast('Ese paquete ya está en este envío.'); else S.env.codes.push(c); break; }
      case 'despachar': confirmar('Despachar envío extra', `${S.env.codes.length} paquetes a <b>${h(sucNombre(S.env.suc))}</b>. Sale de bodega a nombre de ${h(S.perfil.nombre)}.`, 'Despachar', async () => {
        const cod = await rpc('despachar', { p_sucursal: S.env.suc, p_codigos: S.env.codes, p_origen: 'extra' }); S.env.codes = []; toast(`${cod} en camino. Ya aparece en la tablet de la sucursal.`); await cargarOficina(); }); return;
      case 'dtab': S.dist.tab = v; break;
      case 'setFecha': setKey(b.dataset.k, v); if (b.dataset.k === 'cd.fecha') { S.cd.datos = null; break; } if (b.dataset.k !== 'envF') asegurarPedidos(v); break;
      case 'irArmar': S.arm.fecha = v >= hoy() ? 'pend' : v; S.view = 'armado'; asegurarPedidos(v); window.scrollTo(0, 0); break;
      case 'irDist': S.dist.fecha = v; S.dist.tab = 'pedido'; S.view = 'distribucion'; asegurarPedidos(v); window.scrollTo(0, 0); break;
      case 'irEnvios': S.envF = v; S.view = 'envios'; window.scrollTo(0, 0); break;
      case 'armAbrir': S.arm.abierta = v; break;
      case 'armCerrar': S.arm.abierta = null; break;
      case 'armListo': { const K = v; const [F, su] = K.split('~');
        const items = Object.keys(S.pedidos[F]?.[su] || {}).map(pid => ({ producto_id: +pid, cantidad: +(S.arm.qty[K]?.[pid] ?? 0) || 0 })).filter(i => i.cantidad > 0);
        const cambios = Object.entries(S.pedidos[F]?.[su] || {}).filter(([pid, n]) => (+(S.arm.qty[K]?.[pid] ?? n) || 0) !== n).length;
        confirmar('Envío de ' + sucNombre(su) + ' armado', `${items.length} productos, ${sum(items.map(i => i.cantidad))} unidades para el ${fFecha(F)}. Queda a nombre de ${h(S.perfil.nombre)}.${cambios ? `<br><br><span class="neg">${cambios} producto(s) van con una cantidad distinta a la distribución.</span>` : ''} La comida de cocina queda registrada como producción.`, 'Envío armado', async () => {
          const cod = await rpc('armar_envio', { p_sucursal: su, p_fecha: F, p_items: items });
          delete S.arm.qty[K]; delete S.arm.chk[K]; S.arm.abierta = null; toast(`${h(cod)} armado. Cuando salga, márquelo en Envíos.`); await cargarOficina(); });
        return; }
      case 'extAbrir': S.ext = { abierto: true, suc: '', buscar: '', qty: {}, motivo: '' }; break;
      case 'extCerrar': S.ext.abierto = false; break;
      case 'extAdd': S.ext.qty[v] = ''; S.ext.buscar = ''; render(); { const el = document.querySelector(`[data-ext="${v}"]`); el?.focus(); } return;
      case 'extArmar': { const X = S.ext; const F = S.envF || hoy(); const dir = S.envOk; const items = Object.entries(X.qty).filter(([, n]) => +n > 0).map(([pid, n]) => ({ producto_id: +pid, cantidad: +n }));
        if (!items.length || !X.suc) return;
        confirmar(dir ? 'Enviar extra' : 'Armar envío extra', `Para <b>${h(sucNombre(X.suc))}</b> · ${fFecha(F)}:<ul style="margin:8px 0 0;padding-left:18px">${items.map(i => `<li>${h(S.P[i.producto_id]?.nombre)} <b>×${i.cantidad}</b></li>`).join('')}</ul><p class="muted small" style="margin:8px 0 0">Motivo: ${h(X.motivo.trim())}. ${dir ? 'Baja de bodega y le entra a la sucursal.' : 'Queda armado en bodega; después márquelo como salido y muestre el QR a la sucursal.'}</p>`, dir ? 'Enviar' : 'Armar envío extra', async () => {
          const cod = await rpc(dir ? 'enviar_extra' : 'armar_envio_extra', { p_sucursal: X.suc, p_fecha: F, p_items: items, p_motivo: X.motivo.trim() });
          S.ext = { abierto: false, suc: '', buscar: '', qty: {}, motivo: '' }; toast(dir ? `${h(cod)} enviado.` : `${h(cod)} armado. Cuando salga, márquelo aquí y muestre el QR.`); await cargarOficina(); });
        return; }
      case 'dcat': S.dist.cat = v; S.dist.buscar = ''; S.dist.prov = ''; S.dist.elegido = true; break;
      case 'dprovT': S.dist.elegido = true; S.dist.prov = String(v); S.dist.buscar = ''; S.dist.prod = null; S.dist.vista = 'camiones'; break;
      case 'dProd': S.dist.prod = +v; break;
      case 'dVerCam': S.dist.ver = S.dist.ver === v ? null : v; break;
      case 'dMas': case 'dMenos': { const F = S.dist.fecha, pid = b.dataset.p ? +b.dataset.p : S.dist.prod; if (pid == null || (F < hoy() && !DIST_EDITABLE) || !puedeDistribuir()) return;
        if (DIST_EDITABLE ? (!envioDe(v, F) && S.listaOk && listoDe(F, v)) : (envioDe(v, F) || (S.listaOk && listoDe(F, v)))) return;
        const o = pedidoDe(F, v); const nv = (+o[pid] || 0) + (a === 'dMas' ? 1 : -1); if (nv < 0) return;
        if (a === 'dMas' && !S.negOk && !esCocina(pid) && (F >= hoy() || DIST_EDITABLE) && nv > libreBodega(pid, F, v)) { sacudirCamion(v); toast('Ya no queda ' + h(S.P[pid]?.nombre) + ' libre en bodega.'); return; }
        if (nv) o[pid] = nv; else delete o[pid];
        const inp = document.querySelector(`[data-ped="${v}|${pid}"]`); if (inp) inp.value = nv || '';
        refrescarTotalesPedido(v, pid); if (a === 'dMas') { cargaCamion(v); const c = b.closest('.paso-n'); if (c && camMover()) c.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 220 }); } guardarLuego(F, v, pid); return; }
      case 'dEdEnv': abrirEdEnv(v, b.dataset.f); return;
      case 'eiAbrir': eiAbrir(); return;
      case 'facEditar': facEditar(); return;
      case 'facIva': { const L = v === 'fac' ? S.modal?.f?.lectura : S.ing.fac?.lectura; if (!L) return; L.iva = !conIva(L);
        if (v === 'fac') { S.modal.precios = {}; renderModal(); } else { S.ing.fac.precios = {}; facRefrescar(); } return; }
      case 'facPrecios': { const m = S.modal; const c = preciosCambios(m.f.lectura, m.precios || {}); if (!c.length) { toast('Los costos ya están al día.'); return; }
        m.busy = true; renderModal(); try { const n = await aplicarPrecios(c); toast(n + (n === 1 ? ' costo actualizado.' : ' costos actualizados.')); m.precios = {}; } catch (e) { m.err = errMsg(e); }
        m.busy = false; if (S.modal === m) renderModal(); return; }
      case 'merEditar': merEditar(v); return;
      case 'gasEditar': gasEditar(); return;
      case 'edGuardar': await edGuardar(); return;
      case 'edVolver': { const m = S.modal; if (m.atras) await m.atras(); else { S.modal = null; renderModal(); } return; }
      case 'eiVolver': await facAbrir(S.modal.f.id); return;
      case 'eiGuardar': await eiGuardar(); return;
      case 'eiFactura': { const m = S.modal; for (const p in m.fac) m.q[p] = Math.round(m.fac[p]); renderModal(); return; }
      case 'eiMas': case 'eiMenos': { const m = S.modal; m.q[v] = Math.max(0, (+m.q[v] || 0) + (a === 'eiMas' ? 1 : -1)); renderModal(); return; }
      case 'eiAdd': { const m = S.modal; m.nuevos.push(+v); m.q[v] = 1; m.buscar = ''; renderModal(); const el = document.querySelector(`[data-ei="${v}"]`); el?.focus(); el?.select(); el?.closest('.ee-fila')?.scrollIntoView({ block: 'nearest' }); return; }
      case 'eeMas': case 'eeMenos': { const [k, p] = v.split('|'); const E = S.modal?.envs?.[+k]; if (!E) return; E.q[p] = Math.max(0, (+E.q[p] || 0) + (a === 'eeMas' ? 1 : -1)); renderModal(); return; }
      case 'eeCompleto': { const E = S.modal?.envs?.[+v]; if (!E) return; Object.keys(E.r0).forEach(p => { E.r[p] = +E.q[p] || 0; }); renderModal(); return; }
      case 'eeGuardar': await eeGuardar(v); return;
      case 'eeAdd': { const [k, p] = v.split('|'); const E = S.modal?.envs?.[+k]; if (!E) return; (E.nuevos ||= []).push(+p); E.q[p] = 1; E.buscar = ''; renderModal();
        const el = document.querySelector(`[data-ee="${k}|${p}"]`); el?.focus(); el?.select(); el?.closest('.ee-fila')?.scrollIntoView({ block: 'nearest' }); return; }
      case 'dReg': { const F = S.dist.fecha; const ent = b.dataset.e === '1'; const u = sum(Object.values(S.miBorr[F]?.[v] || {}));
        confirmar(ent ? 'Ya se entregó' : 'Armar envío ahora', ent
          ? `Se registra que <b>${h(sucNombre(v))}</b> ya recibió estas <b>${u} unidades</b> el ${fFecha(F)}. Se descuentan de bodega. No se le vuelven a sumar a la sucursal si ya las contó en su cierre.`
          : `Se arma un envío de <b>${u} unidades</b> para <b>${h(sucNombre(v))}</b>. Después se marca que salió y la sucursal lo recibe con el QR, como siempre.`, ent ? 'Registrar' : 'Armar', async () => {
          try { const cod = await rpc('registrar_distribucion', { p_fecha: F, p_sucursal: v, p_entregado: ent }); toast(h(cod) + (ent ? ' quedó registrado como entregado.' : ' armado. Márquelo cuando salga, en Envíos.')); }
          catch (e) { if (/registrar_distribucion|function|404/i.test(errMsg(e))) { toast('Falta correr el SQL 29 en Supabase.'); return; } throw e; }
          await cargarOficina(); });
        return; }
      case 'dMandar': { const F = S.dist.fecha;
        if (!S.listaOk) { toast('Falta correr el SQL 16 en Supabase.'); return; }
        const yaLista = S.borrOk && listoDe(F, v);
        const falta = yaLista || S.negOk ? [] : Object.entries(S.pedidos[F]?.[v] || {}).filter(([pid, n]) => !esCocina(+pid) && +n > libreBodega(+pid, F, v)).map(([pid]) => h(S.P[pid]?.nombre));
        if (falta.length) { sacudirCamion(v); toast('No alcanza en bodega: ' + falta.join(', ') + '.'); return; }
        if (!pedidoUnidades(F, v) && !yaLista) return;
        const t = $(`camt-${v}`); if (t && camMover()) { t.classList.add('va'); await new Promise(r => setTimeout(r, 850)); }
        if (S.borrOk) { try { await rpc('mandar_a_armar', { p_fecha: F, p_sucursales: [v] }); } catch (e) { t?.classList.remove('va'); throw e; }
          await releerPedidos(F); toast(h(sucNombre(v)) + ' quedó lista para armar.'); break; }
        const row = { fecha: F, sucursal_id: v, listo_por: S.perfil.nombre, listo_en: new Date().toISOString() };
        try { await q(sb.from('distribucion_lista').upsert(row)); } catch (e) { t?.classList.remove('va'); throw e; }
        (S.listos[F] ||= {})[v] = row; toast(h(sucNombre(v)) + ' quedó lista para armar.'); break; }
      case 'dsuc': S.dist.suc = v; S.dist.vista = 'suc'; break;
      case 'dvista': S.dist.vista = v; break;
      case 'dTanda': { const F = S.dist.fecha; tandaMarcar(F, v); const hc = tandasHechas(F);
        const sig = S.ppOk ? provsConBodega(F).find(x => !hc.includes(String(x.id))) : null;
        toast('✓ ' + h(tandaNombre(v)) + ' listo');
        if (sig) { S.dist.prov = String(sig.id); S.dist.elegido = true; S.dist.prod = null; S.dist.buscar = ''; } else S.dist.vista = 'revisar';
        break; }
      case 'dEnviar': pedirEnviar(S.dist.fecha, [v]); return;
      case 'hojaEmp': hojaEmpacar(v); return;
      case 'dListoTodas': { const F = S.dist.fecha; if (S.envOk) { pedirEnviar(F, S.suc.map(x => x.id)); return; }
        if (!S.listaOk) { toast('Falta correr el SQL 16 en Supabase.'); return; }
        const van = porMandar(F); if (!van.length) return;
        const nada = S.suc.filter(x => !pedidoUnidades(F, x.id) && !envioDe(x.id, F)).map(x => x.nombre);
        confirmar('Mandar a armar', `Bodega va a poder armar estas sucursales para el ${fFecha(F)}:<ul style="margin:8px 0 0;padding-left:18px">${van.map(x => `<li><b>${h(x.nombre)}</b>: ${pedidoUnidades(F, x.id)} unidades</li>`).join('')}</ul>${nada.length ? `<p class="muted small" style="margin:8px 0 0">Sin nada para enviar: ${nada.map(h).join(', ')}.</p>` : ''}`, 'Mandar a armar', async () => {
          if (S.borrOk) { await rpc('mandar_a_armar', { p_fecha: F, p_sucursales: van.map(x => x.id) }); await releerPedidos(F); }
          else { const rows = van.map(x => ({ fecha: F, sucursal_id: x.id, listo_por: S.perfil.nombre, listo_en: new Date().toISOString() }));
          await q(sb.from('distribucion_lista').upsert(rows)); rows.forEach(r => { (S.listos[F] ||= {})[r.sucursal_id] = r; }); } 
          toast(van.length === 1 ? h(van[0].nombre) + ' quedó lista para armar.' : van.length + ' sucursales quedaron listas para armar.'); render(); });
        return; }
      case 'dEditar': { const F = S.dist.fecha;
        if (S.borrOk) { await rpc('volver_a_editar', { p_fecha: F, p_sucursal: v }); await releerPedidos(F); toast('La distribución de ' + h(sucNombre(v)) + ' volvió a su borrador. Solo usted la ve hasta que la mande otra vez.'); break; }
        await q(sb.from('distribucion_lista').delete().eq('fecha', F).eq('sucursal_id', v)); delete S.listos[F]?.[v]; break; }
      case 'hojaCocina': hojaCocina(); return;
      case 'printEnv': { const e = S.envios.find(x => x.id === +v); if (!e) return;
        S.modal = { tipo: 'info', titulo: 'Etiquetas de ' + e.codigo, html: `<p class="muted" style="margin:0">${h(sucNombre(e.sucursal_id))} · ${e.paquetes.length} paquete(s). Péguelas en cada paquete o bandeja. Para probar sin impresora, la sucursal puede escanear el código directo de esta pantalla.</p>
          <div class="labels">${e.paquetes.map(labelHTML).join('')}</div>
          <div class="row" style="justify-content:flex-end"><button class="btn primary" data-act="printEnvGo" data-v="${e.id}">Imprimir</button><button class="btn" data-act="mCancel">Cerrar</button></div>` };
        renderModal(); dibujarCodigos(); return; }
      case 'printEnvGo': { const e = S.envios.find(x => x.id === +v); if (e) imprimir(e.paquetes); return; }
      case 'anularEnv': { const e = S.envios.find(x => x.id === +v); if (!e) return;
        confirmar('Anular ' + e.codigo, `El envío a <b>${h(sucNombre(e.sucursal_id))}</b> se cancela y lo armado regresa a bodega. Úselo si se armó por error o dos veces. Queda registrado en la actividad. Después se puede volver a armar.`, 'Anular envío', async () => {
          await rpc('anular_envio', { p_codigo: e.codigo, p_motivo: 'Anulado desde Envíos' }); toast(e.codigo + ' anulado. Los paquetes regresaron a bodega.'); await cargarOficina(); }, true); return; }
      case 'llenarBase': { if (!S.dist.disponible) { toast('Falta correr el SQL 06 en Supabase.'); return; }
        const F = S.dist.fecha; const dia = diaSemana(F); const filas = [];
        for (const su of S.suc) { const pl = S.plan[su.id]; const toca = pl.days.includes(dia); if (envioDe(su.id, F) || listoDe(F, su.id)) continue;
          for (const [pid, n] of Object.entries(pl.items)) { const p = S.P[pid]; if (!p?.activo || !(n > 0)) continue;
            if (p.categoria_id !== 'coc' && !toca) continue;
            if (S.pedidos[F]?.[su.id]?.[pid] != null) continue;
            const u = p.categoria_id === 'coc' ? +n : +n * p.por_paquete;
            pedidoDe(F, su.id)[pid] = u; filas.push({ fecha: F, sucursal_id: su.id, producto_id: +pid, unidades: u }); } }
        if (filas.length) await q(S.borrOk ? sb.from('distribucion_borrador').upsert(filas.map(x => ({ ...x, user_id: S.uid }))) : sb.from('pedidos_dia').upsert(filas));
        { const ss = [...new Set(filas.map(x => x.sucursal_id))]; setTimeout(() => ss.forEach((x, i) => setTimeout(() => cargaCamion(x), i * 120)), 60); }
        toast(filas.length ? 'Se llenaron ' + filas.length + ' casillas con el pedido base. Ajuste lo que haga falta.' : 'Ya estaba todo lleno.'); break; }
      case 'salirEnv': { const e = S.envios.find(x => x.id === +v); confirmar('Sale ' + e.codigo, `El envío sale de bodega hacia <b>${h(sucNombre(e.sucursal_id))}</b> a nombre de ${h(S.perfil.nombre)}. Desde ahora la sucursal lo puede recibir.`, 'Salió', async () => {
        await rpc('salir_envio', { p_envio: e.id }); toast(h(e.codigo) + ' en camino. Al llegar, muestre el QR a la sucursal.'); await cargarOficina(); }); return; }
      case 'qrEnv': await mostrarQR(+v); return;
      case 'qrWa': await compartirQR(+v); return;
      case 'dEntr': { const e = S.envios.find(x => x.id === +v); confirmar('Marcar entregado', `${e.codigo} quedó en ${h(sucNombre(e.sucursal_id))}. Después la sucursal debe escanear los paquetes.`, 'Entregado', async () => {
        await rpc('marcar_entregado', { p_envio: +v }); toast('Entrega registrada.'); await cargarOficina(); }); return; }
      case 'pday': { const s = b.dataset.s, d = +v; const on = S.plan[s].days.includes(d);
        if (on) await q(sb.from('plan_dias').delete().eq('sucursal_id', s).eq('dia', d)); else await q(sb.from('plan_dias').insert({ sucursal_id: s, dia: d }));
        S.plan[s].days = on ? S.plan[s].days.filter(x => x !== d) : [...S.plan[s].days, d].sort(); break; }
      case 'planEdit': S.planEdit = v; break;
      case 'planDone': { const s = S.planEdit; const it = S.plan[s].items; const keep = Object.entries(it).filter(([, n]) => +n > 0);
        await q(sb.from('plan_items').delete().eq('sucursal_id', s));
        if (keep.length) await q(sb.from('plan_items').insert(keep.map(([pid, n]) => ({ sucursal_id: s, producto_id: +pid, paquetes: +n }))));
        S.plan[s].items = Object.fromEntries(keep.map(([pid, n]) => [pid, +n])); S.planEdit = null; toast('Pedido base guardado'); break; }
      case 'wsuc': S.sem.suc = v; S.sem.rows = null; break;
      case 'wmode': S.sem.modo = v; break;
      case 'semPrev': S.sem.lunes = addDays(S.sem.lunes, -7); S.sem.rows = null; break;
      case 'semNext': S.sem.lunes = addDays(S.sem.lunes, 7); S.sem.rows = null; break;
      case 'vStart': { const pool = activos().filter(p => !esLibre(p) && (!isOwner() || S.costos[p.id] != null)); const pick = [];
        while (pick.length < 3 && pick.length < pool.length) { const p = pool[Math.floor(Math.random() * pool.length)].id; if (!pick.includes(p)) pick.push(p); }
        S.visit = { suc: v, res: {}, notes: {}, conteo: pick, counts: {} }; break; }
      case 'vCancel': S.visit = null; break;
      case 'ck': S.visit.res[b.dataset.i] = v; break;
      case 'vFinish': { const V = S.visit; confirmar('Terminar visita', `Visita a <b>${h(sucNombre(V.suc))}</b> a nombre de ${h(S.perfil.nombre)}.`, 'Guardar visita', async () => {
        await rpc('registrar_visita', { p_sucursal: V.suc, p_respuestas: S.checklist.map(c => ({ item: c.texto, ok: V.res[c.id] === 'ok', nota: V.notes[c.id] || '' })), p_conteos: V.conteo.map(pid => ({ producto_id: +pid, contado: +V.counts[pid] || 0 })) });
        S.visit = null; toast('Visita guardada.'); await cargarOficina(); }); return; }
      case 'ckDel': await q(sb.from('checklist_items').update({ activo: false }).eq('id', +v)); S.checklist = S.checklist.filter(c => c.id !== +v); break;
      case 'ckAdd': { const t = (S.newItem || '').trim(); if (!t) return; const row = await q(sb.from('checklist_items').insert({ texto: t, orden: S.checklist.length + 1 }).select().single()); S.checklist.push(row); S.newItem = ''; break; }
      case 'pf': S.pf = v; break;
      case 'npAbrir': { S.npVer = !S.npVer; if (S.npVer) { // toma la categoría del filtro y lo que buscó sin encontrar
        const b = (S.pbuscar || '').trim(); if (S.cats.some(c => c.id === S.pf)) S.np.cat = S.pf; if (b && !S.prods.some(p => norm(p.nombre).includes(norm(b)))) S.np.name = b.charAt(0).toUpperCase() + b.slice(1); }
        render(); if (S.npVer) { window.scrollTo(0, 0); $('npn')?.focus(); } return; }
      case 'npLibre': S.np.libre = !S.np.libre; break;
      case 'plibre': { const p = S.P[v]; if (!('libre' in p)) { toast('Falta correr el SQL 37.'); break; } await q(sb.from('productos').update({ libre: !p.libre }).eq('id', p.id)); p.libre = !p.libre; toast(p.libre ? h(p.nombre) + ': libre, ya no se cuenta en sucursales' : h(p.nombre) + ': se cuenta otra vez'); break; }
      case 'pact': { const p = S.P[v]; await q(sb.from('productos').update({ activo: !p.activo }).eq('id', p.id)); p.activo = !p.activo; toast(p.activo ? h(p.nombre) + ' activo de nuevo' : h(p.nombre) + ' desactivado: ya no aparece en tablets ni en ingresos'); break; }
      case 'padd': { const N = S.np; const name = (N.name || '').trim(); if (!name) { toast('Escriba el nombre del producto.'); return; }
        if (S.prods.some(p => norm(p.nombre) === norm(name))) { toast('Ya existe un producto con ese nombre.'); return; }
        const cost = parseFloat(N.cost); const id = await rpc('crear_producto', { p_nombre: name, p_categoria: N.cat, p_por_paquete: parseInt(N.pack) || S.cats.find(c => c.id === N.cat)?.paquete_default || 10, p_costo: isNaN(cost) ? null : cost });
        if (N.libre) { const { error } = await sb.from('productos').update({ libre: true }).eq('id', id); if (error) toast('Se agregó, pero falta correr el SQL 37 para marcarlo libre.'); }
        if (N.prov && S.ppOk) await ligarProd(N.prov, id);
        S.np = { name: '', cat: N.cat, cost: '', pack: '', prov: N.prov }; S.pf = N.cat; S.pbuscar = ''; S.npVer = false; await cargarOficina();
        if (S.volver === 'compras') { S.volver = null; S.view = 'compras'; S.oc.buscar = name; S.oc.qty[id] = '1'; toast(h(name) + ' agregado al catálogo y al pedido. Ajuste la cantidad.'); render(); window.scrollTo(0, 0); return; }
        toast(h(name) + ' agregado en ' + h(S.cats.find(c => c.id === N.cat)?.nombre || 'el catálogo')); return; }
      case 'resetDemo': confirmar('Reiniciar la demo', 'Se borra toda la operación (envíos, cierres, visitas, ingresos) y se vuelve a simular 4 semanas. Los productos, costos y usuarios se conservan.', 'Reiniciar', async () => {
        const r = await rpc('reiniciar_demo', {}); toast(h(r)); await cargarOficina(); }, true); return;
      /* modales */
      case 'mOk': await correrModal(); return;
      case 'mCancel': case 'mCancelBg': S.modal = null; renderModal(); return;
      case 'fUser': S.modal.user = v; S.modal.err = ''; renderModal(); return;
      case 'fpin': { const m = S.modal; if (m.busy) return; m.pin += v; if (m.pin.length >= 4) { await correrModal(); return; } renderModal(); return; }
      case 'fpinDel': S.modal.pin = S.modal.pin.slice(0, -1); renderModal(); return;
      /* tablet */
      case 'tview': S.t.view = v; if (v === 'cierre' && !S.t.cd) S.t.cd = nuevoCd(); if (v === 'recibir') cargarTablet(); if (v === 'qr') { S.t.qrMsg = null; ultimoCodigo = { c: '', t: 0 }; } break;
      case 'tReload': await cargarTablet(); return;
      case 'sync': S.t.queue.forEach(x => delete x.error); await flushQueue(); return;
      case 'startScan': S.t.scan = { envio: +v, scanned: [], damaged: [], msg: null }; S.t.view = 'scan'; break;
      case 'rcAbrir': await abrirRecepcion(v); return;
      case 'qrManual': { const c = $('qrcode')?.value || ''; if (!c.trim()) return; await abrirRecepcion(/^\d+$/.test(c.trim()) ? 'ENV-' + c.trim() : c); return; }
      case 'rcCero': { S.t.rc.cnt[v] = '0'; const i = document.querySelector(`[data-rc="${v}"]`); if (i) i.value = '0'; rcProgreso(); return; }
      case 'rcAprobar': { const rc = S.t.rc;
        const sumario = rc.pids.filter(pid => +rc.cnt[pid] === 0).map(pid => tProd(pid).nombre);
        pedirFirma('Aprobar recepción de ' + rc.codigo, async m => {
          const item = { tipo: 'rc', rpc: 'recibir_envio_conteo', codigo: rc.codigo, args: { p_envio: rc.envio, p_items: rc.pids.map(pid => ({ producto_id: pid, recibido: +rc.cnt[pid] || 0 })), p_firma: m.user, p_pin: m.pin, p_en: new Date().toISOString() } };
          try { const r = await ejecutar(item); toast(r === 'con_diferencia' ? 'Recepción guardada. Oficina central revisará lo que no cuadró.' : 'Recepción aprobada. Oficina central ya la ve.'); }
          catch (err) { if (!esRed(err)) throw err; encolar(item); S.t.online = false; toast('Sin internet: la recepción quedó guardada en la tablet y se enviará sola.'); }
          S.t.envios = S.t.envios.filter(x => x.id !== rc.envio); store.set('envios', S.t.envios); S.t.rc = null; S.t.view = 'home';
        });
        if (sumario.length) { S.modal.titulo = 'Aprobar recepción de ' + rc.codigo; S.modal.aviso = `No llegó: ${sumario.join(', ')}`; renderModal(); }
        return; }
      case 'manScan': onScan($('mancode')?.value); if ($('mancode')) $('mancode').value = ''; return;
      case 'dmg': { const sc = S.t.scan; const i = sc.damaged.indexOf(v); i >= 0 ? sc.damaged.splice(i, 1) : sc.damaged.push(v); renderScanParts(); return; }
      case 'finishScan': S.t.scan.confirm = true; break;
      case 'scanBack': S.t.scan.confirm = false; break;
      case 'approveRec': { const sc = S.t.scan; const e = S.t.envios.find(x => x.id === sc.envio);
        pedirFirma('Aprobar recepción de ' + e.codigo, async m => {
          const item = { tipo: 'rec', rpc: 'recibir_envio', codigo: e.codigo, args: { p_envio: e.id, p_escaneados: sc.scanned, p_danados: sc.damaged, p_firma: m.user, p_pin: m.pin, p_en: new Date().toISOString() } };
          try { await ejecutar(item); toast('Recepción aprobada. Oficina central ya la ve.'); }
          catch (err) { if (!esRed(err)) throw err; encolar(item); S.t.online = false; toast('Sin internet: la recepción quedó guardada en la tablet y se enviará sola.'); }
          S.t.envios = S.t.envios.filter(x => x.id !== e.id); store.set('envios', S.t.envios); S.t.scan = null; S.t.view = 'home';
        }); return; }
      case 'cdcat': S.t.cd.cat = v; break;
      case 'fotoDel': S.t.cd.fotosLocal.splice(+v, 1); break;
      case 'leerCinta': await leerCinta(); return;
      case 'cintaOtra': { const cd = S.t.cd; for (const pid of Object.keys(cd.auto || {})) delete cd.vend[pid]; cd.lectura = null; cd.auto = {}; cd.fotos = []; cd.cintaErr = ''; break; }
      case 'verCierre': await verCierre(v); return;
      case 'ccAbrir': await abrirCorreccion(v); return;
      case 'ccGuardar': { const m = S.modal; m.motivo = $('ccmotivo')?.value || ''; m.cinta = $('cccinta')?.value || '';
        if (!m.motivo.trim()) { m.err = 'Escriba el motivo de la corrección.'; renderModal(); return; }
        const items = m.c.conto === false
          ? Object.entries(m.items).filter(([, it]) => it.vendidos !== undefined && it.vendidos !== '').map(([pid, it]) => ({ producto_id: +pid, vendidos: +it.vendidos || 0 }))
          : Object.entries(m.items).filter(([, it]) => it.quedan !== undefined && it.quedan !== '').map(([pid, it]) => ({ producto_id: +pid, vendidos: +it.vendidos || 0, quedan: +it.quedan }));
        m.busy = true; m.err = ''; renderModal();
        try { await rpc('corregir_cierre_oficina', { p_cierre: m.c.id, p_motivo: m.motivo, p_cinta: m.cinta === '' ? null : +m.cinta, p_items: items }); S.modal = null; renderModal(); toast('Cierre corregido. Quedó registrado con el motivo.'); S.sem.rows = null; await cargarOficina(); }
        catch (e) { m.busy = false; m.err = errMsg(e); renderModal(); }
        return; }
      case 'nada': return;
      case 'asIr': S.t.as = nuevaMarca(); S.t.view = 'asis'; break;
      case 'asSalir': S.t.as = null; S.t.view = 'home'; break;
      case 'asTecla': { const x = S.t.as; if (x.busy) return; x.err = ''; if (v === 'borrar') x.codigo = x.codigo.slice(0, -1); else if (x.codigo.length < 5) x.codigo += v;
        if (x.codigo.length === 5) { await asBuscar(); return; } break; }
      case 'asFoto': if (!SELFIE) { toast('La cámara no está abierta. Toque Reintentar o use la cámara del teléfono.'); return; } tomarSelfie(); return;
      case 'camRetry': pararSelfie(); pararCam(); render(); return;
      case 'asRepetir': S.t.as.foto = null; S.t.as.item = null; S.t.as.fotoPath = null; S.t.as.cli = null; break;
      case 'asMotivo': S.t.as.motivoDet = $('asdet')?.value || ''; S.t.as.motivoTipo = v; S.t.as.err = ''; break;
      case 'asMotivoIr': S.t.as.paso = 'motivo'; S.t.as.err = ''; break;
      case 'asMotivoOk': { const x = S.t.as; const det = ($('asdet')?.value || '').trim(); x.motivoDet = det;
        if (!x.motivoTipo) { x.err = 'Elija el motivo.'; break; }
        if (x.motivoTipo === 'Otro' && !det) { x.err = 'Escriba el motivo.'; break; }
        x.motivo = x.motivoTipo === 'Otro' ? det : x.motivoTipo + (det ? ': ' + det : ''); x.err = ''; x.paso = 'foto'; break; }
      case 'asGuardar': await asGuardar(); return;
      case 'asPer': S.asis.periodo = v; S.asis.dia = S.asis.emp = S.asis.mes = S.asis.lun = S.asis.rd = S.asis.rh = null; S.asis.buscar = ''; S.asis.rows = null; break;
      case 'asSem': if (v > lunesDe(hoy())) return; S.asis.lun = v; S.asis.rows = null; break;
      case 'asEmp': S.asis.mes = v && S.asis.periodo !== 'emp' ? rangoAsis().desde.slice(0, 7) : null; if (!v || S.asis.periodo !== 'rango') S.asis.rd = S.asis.rh = null; else { const x = rangoAsis(); S.asis.rd = x.desde; S.asis.rh = addDays(x.hasta, -1); } S.asis.periodo = 'emp'; S.asis.emp = v || null; S.asis.buscar = ''; S.asis.rows = null; window.scrollTo(0, 0); break;
      case 'asMes': if (v > hoy().slice(0, 7)) return; S.asis.mes = v; S.asis.rd = S.asis.rh = null; S.asis.rows = null; break;
      case 'asDia': if (v > hoy()) return; S.asis.dia = v; S.asis.rows = null; break;
      case 'metDias': S.met.dias = +v; S.met.data = null; S.met.err = ''; break;
      case 'asSuc': S.asis.suc = v; break;
      case 'empNuevo': { const nom = $('empnom')?.value || '', suc = $('empsuc')?.value, pue = $('emppue')?.value || '';
        if (!nom.trim()) { toast('Escriba el nombre del empleado.'); return; }
        let r; try { r = (await q(sb.rpc('crear_empleado', { p_nombre: nom, p_sucursal: suc || null, p_puesto: pue })))[0]; } catch (e) { if (!suc && /null value|not-null/i.test(errMsg(e) + (e?.message || ''))) { toast('Falta correr el SQL 50 en Supabase.'); return; } throw e; }
        await cargarOficina(); mostrarCredenciales('Empleado agregado', nom, r.codigo, suc ? r.pin : null); return; }
      case 'empCodigo': { const p = S.personal.find(x => x.id === +v); confirmar('Nuevo código para ' + p.nombre, 'El código anterior deja de funcionar. Úselo si lo olvidó o si otra persona lo conoce.', 'Generar código', async () => {
          const c = await q(sb.rpc('regenerar_codigo', { p_id: +v })); await cargarOficina(); setTimeout(() => mostrarCredenciales('Nuevo código', p.nombre, c, null), 0); }); return; }
      case 'empPin': { const p = S.personal.find(x => x.id === +v); confirmar('Nuevo PIN para ' + p.nombre, 'El PIN anterior deja de funcionar para firmar recepciones y cierres.', 'Generar PIN', async () => {
          const c = await q(sb.rpc('regenerar_pin', { p_id: +v })); setTimeout(() => mostrarCredenciales('Nuevo PIN', p.nombre, null, c), 0); }); return; }
      case 'empActivo': { const p = S.personal.find(x => x.id === +v); await q(sb.from('personal_sucursal').update({ activo: !p.activo }).eq('id', p.id)); toast(p.activo ? h(p.nombre) + ' dado de baja: ya no puede marcar ni firmar.' : h(p.nombre) + ' reactivado.'); await cargarOficina(); return; }
      case 'cdPaso': platosSync(S.t.cd); S.t.cd.paso = +v; S.t.cd.buscar = ''; window.scrollTo(0, 0); break;
      case 'gasIr': S.t.gas = nuevoGasto(); S.t.view = 'gasto'; window.scrollTo(0, 0); break;
      case 'gasEnviar': gasEnviar(); return;
      case 'gasFotoDel': S.t.gas.monto = $('gasmonto')?.value ?? S.t.gas.monto; S.t.gas.concepto = $('gascon')?.value ?? S.t.gas.concepto; S.t.gas.foto = null; break;
      case 'gasVer': await gasAbrir(v); return;
      case 'gasRev': await gasRevisar(v === '1'); return;
      case 'trAbrir': abrirTras(); return;
      case 'trEditar': abrirTras(v); return;
      case 'trIr': S.t.tr = nuevoTr(); S.t.view = 'tras'; window.scrollTo(0, 0); break;
      case 'trSuc': S.t.tr.a = v; S.t.tr.err = ''; break;
      case 'trAdd': { const m = trM(); if (!m) return; m.items.push({ pid: +v, cant: '1' }); m.buscar = ''; trPinta(); const el = document.querySelector(`[data-tr="q|${v}"]`); el?.focus(); el?.select(); return; }
      case 'trQuitar': { const m = trM(); if (!m) return; m.items = m.items.filter(i => i.pid !== +v); trPinta(); return; }
      case 'trMas': case 'trMenos': { const i = trM()?.items.find(x => x.pid === +v); if (!i) return; i.cant = String(Math.min(99999, Math.max(1, (+i.cant || 0) + (a === 'trMas' ? 1 : -1)))); trPinta(); return; }
      case 'trGuardar': { const m = S.modal; if (m?.tipo !== 'tras' || m.busy || !trVale(m)) return; m.busy = true; m.err = ''; renderModal();
        try { const cod = await rpc('guardar_traslado', { p_id: m.id, p_de: m.de, p_a: m.a, p_fecha: m.fecha, p_items: trItems(m) }); if (S.modal === m) { S.modal = null; renderModal(); } toast(`${h(cod)}: ${h(sucNombre(m.de))} → ${h(sucNombre(m.a))}.`); S.sem.rows = null; await cargarOficina(); }
        catch (e) { m.busy = false; m.err = errMsg(e); if (S.modal === m) renderModal(); } return; }
      case 'trAnular': { const x = S.tras.find(z => z.id === +v); if (!x) return;
        confirmar('Anular ' + x.codigo, `<b>${h(sucNombre(x.de))} → ${h(sucNombre(x.a))}</b>. El producto regresa a ${h(sucNombre(x.de))} en el inventario.`, 'Anular', async () => { await rpc('anular_traslado', { p_id: x.id }); toast(h(x.codigo) + ' anulada.'); S.sem.rows = null; await cargarOficina(); }, true); return; }
      case 'trEnviar': { const m = S.t.tr; if (!trVale(m)) return; m.err = '';
        pedirFirma('Dar a ' + (S.t.sucs.find(s => s.id === m.a)?.nombre || 'otra sucursal'), async f => {
          const en = new Date().toISOString(); const its = trItems(m);
          const item = { tipo: 'tr', rpc: 'transferir_desde_tablet', args: { p_client: m.client, p_a: m.a, p_items: its, p_firma: f.user, p_pin: f.pin, p_en: en }, local: { a: m.a, por: f.user, en, traslado_items: its } };
          try { const cod = await ejecutar(item); S.t.tras = [{ ...item.local, id: cod, codigo: cod }, ...(S.t.tras || [])]; store.set('tras', S.t.tras); toast('Guardado.'); }
          catch (err) { if (!esRed(err)) throw err; encolar(item); S.t.online = false; toast('Sin internet: quedó guardado y se enviará solo.'); }
          S.t.tr = nuevoTr(); S.t.view = 'tras';
        }); return; }
      case 'merIr': S.t.mer = nuevaMerma(); S.t.view = 'merma'; window.scrollTo(0, 0); break;
      case 'merProd': S.t.mer.pid = v ? +v : null; S.t.mer.buscar = ''; S.t.mer.err = ''; window.scrollTo(0, 0); break;
      case 'merCant': { const m = S.t.mer; m.nota = $('mernota')?.value ?? m.nota; m.cant = Math.min(999, Math.max(1, (+m.cant || 1) + +v)); break; }
      case 'merMotivo': { const m = S.t.mer; m.nota = $('mernota')?.value ?? m.nota; m.motivo = v; m.err = ''; break; }
      case 'merEnviar': { const m = S.t.mer; m.nota = ($('mernota')?.value ?? m.nota); m.cant = +m.cant || 0;
        if (m.cant < 1) { m.err = 'Anote cuántas unidades.'; break; }
        if (!m.motivo) { m.err = 'Elija qué pasó.'; break; }
        if (m.nota.trim().length < 3) { m.err = 'Escriba una nota que explique qué pasó.'; break; }
        m.err = '';
        pedirFirma('Reportar merma', async f => {
          const en = new Date().toISOString();
          const item = { tipo: 'mer', rpc: 'reportar_merma', args: { p_client: m.client, p_producto: m.pid, p_cantidad: m.cant, p_motivo: m.motivo, p_nota: m.nota.trim(), p_firma: f.user, p_pin: f.pin, p_en: en },
            local: { producto_id: m.pid, cantidad: m.cant, motivo: m.motivo, reportado_por: f.user, reportado_en: en } };
          try { await ejecutar(item); S.t.mermas = [{ ...item.local, estado: 'pendiente' }, ...(S.t.mermas || [])]; store.set('mermas', S.t.mermas); toast('Merma enviada. Oficina central la revisará.'); }
          catch (err) { if (!esRed(err)) throw err; encolar(item); S.t.online = false; toast('Sin internet: la merma quedó guardada y se enviará sola.'); }
          S.t.mer = nuevaMerma(); S.t.view = 'merma';
        }); return; }
      case 'merTab': S.mer.tab = v; break;
      case 'merDias': S.mer.dias = +v; S.mer.hist = null; break;
      case 'merAprobar': { const m = S.mer.pend.find(x => x.id === +v); if (!m) return;
        await rpc('revisar_merma', { p_id: m.id, p_aprobar: true }); toast(`Merma aprobada: ${m.cantidad} × ${h(S.P[m.producto_id]?.nombre || '')} se descuenta de ${h(sucNombre(m.sucursal_id))}.`);
        S.mer.pend = S.mer.pend.filter(x => x.id !== m.id); S.merPend = S.mer.pend.length; S.mer.hist = null; await cargarOficina(); return; }
      case 'merRechazar': { const m = S.mer.pend.find(x => x.id === +v); if (!m) return;
        S.modal = { tipo: 'info', titulo: 'Rechazar merma', html: `<p class="muted" style="margin:0">${h(sucNombre(m.sucursal_id))} · ${m.cantidad} × ${h(S.P[m.producto_id]?.nombre || '')} · ${MOT_MERMA[m.motivo] || ''}</p><blockquote class="mer-nota">${h(m.nota)}</blockquote>
          <div class="field"><label for="rechnota">¿Por qué la rechaza? (obligatorio)</label><input id="rechnota" placeholder="Ej. No hay foto ni aviso a la encargada"></div><div id="recherr"></div>
          <div class="row" style="justify-content:flex-end"><button class="btn danger" data-act="merRechOk" data-v="${m.id}">Rechazar merma</button></div>` }; renderModal(); setTimeout(() => $('rechnota')?.focus(), 50); return; }
      case 'merRechOk': { const nota = ($('rechnota')?.value || '').trim(); if (!nota) { $('recherr').innerHTML = '<div class="err">Escriba por qué la rechaza.</div>'; return; }
        await rpc('revisar_merma', { p_id: +v, p_aprobar: false, p_nota: nota }); S.modal = null; renderModal(); toast('Merma rechazada.');
        S.mer.pend = S.mer.pend.filter(x => x.id !== +v); S.merPend = S.mer.pend.length; S.mer.hist = null; await cargarOficina(); return; }
      case 'invSuc': S.inv.suc = v; S.inv.neg = false; S.inv.vals = {}; S.inv.buscar = ''; break;
      case 'invNeg': S.inv.neg = !S.inv.neg; break;
      case 'csAbrir': csAbrir(false); return;
      case 'csVer': csAbrir(true); return;
      case 'csFotoDel': S.modal.fotos.splice(+v, 1); renderModal(); return;
      case 'csLeer': await csLeer(); return;
      case 'csGuardar': await csGuardar(false); return;
      case 'csQuitar': await csGuardar(true); return;
      case 'csRecalc': { const n = await rpc('recalcular_semana', { p_sucursal: S.sem.suc, p_lunes: S.sem.lunes }); toast(n ? `Listo. Quedan ${n} sin receta.` : 'Listo, todo descuenta.'); S.sem.rows = null; cargarOficina(); break; }
      case 'csReceta': { const p = S.sem.cie.pendientes[+v]; S.view = 'recetas'; S.modal = null; window.scrollTo(0, 0); await cargarRecetas(); const clave = clavePlato(p.nombre); let j = S.rec.pl.findIndex(x => x.clave === clave);
        if (j < 0) { S.rec.pl.push({ clave, nombre: p.nombre, n: 0, manual: true, ...deReceta(null) }); j = S.rec.pl.length - 1; } plRender(`[data-pl="add|${j}"]`); return; }
      case 'ctAbrir': ctAbrir(); return;
      case 'semTab': S.sem.tab = v; break;
      case 'semGrupo': S.sem.grupo = v; S.sem.buscar = ''; break;
      case 'semPend': S.sem.pend = !S.sem.pend; break;
      case 'semDet': S.sem.det = { ...S.sem.det, [v]: !S.sem.det?.[v] }; break;
      case 'ctQuitarFila': S.modal.items.splice(+v, 1); renderModal(); return;
      case 'ctGuardar': await ctGuardar(false); return;
      case 'ctBorrar': await ctGuardar(true); return;
      case 'invTodos': S.inv.todos = v === '1'; break;
      case 'invGuardar': { const I = S.inv; const conteos = Object.entries(I.vals).filter(([, x]) => x !== '').map(([pid, x]) => ({ producto_id: +pid, cantidad: +x }));
        if (!conteos.length) return; if (!I.motivo.trim()) { toast('Escriba el motivo del ajuste.'); $('invmotivo')?.focus(); return; }
        confirmar('Ajustar inventario de ' + h(sucNombre(I.suc)), `Se fija lo contado en ${conteos.length} producto(s). Desde ahora el sistema calcula a partir de estos números. Queda en la bitácora con su nombre.`, 'Guardar ajuste', async () => {
          await rpc('ajustar_inventario', { p_sucursal: I.suc, p_conteos: conteos, p_motivo: I.motivo }); I.vals = {}; I.motivo = ''; await cargarOficina(); toast('Inventario ajustado.'); }); return; }
      case 'vtMas': { const [pid, d] = v.split('|'); const cd = S.t.cd; const n = Math.max(0, vendido(cd, pid) + +d); cd.vend[pid] = n ? String(n) : ''; refrescarVenta(pid); return; }
      case 'plIgn': { const p = plLista()[+v]; p.ignora = !p.ignora; p.cambio = true; plRender(); return; }
      case 'plQuitar': plLista().splice(+v, 1); plRender(); return;
      case 'plMenos': { const [i, k] = v.split('|'); const p = plLista()[+i]; p.items.splice(+k, 1); p.cambio = true; plRender(); return; }
      case 'insAbrir': await abrirInsumos(v); return;
      case 'insGuardar': { const m = S.modal; if (m.busy) return; m.busy = true; m.err = ''; plRender();
        try { await rpc('corregir_insumos_cierre', { p_cierre: m.c.id, p_platos: plEnviar(m.pl) }); S.modal = null; renderModal(); toast('Ingredientes corregidos.'); S.sem.rows = null; await cargarOficina(); }
        catch (e) { m.busy = false; m.err = errMsg(e); if (S.modal === m) plRender(); } return; }
      case 'recGuardar': { const p = S.rec.pl[+v]; const x = plEnviar([p])[0]; await rpc('guardar_receta_venta', { p_clave: x.clave, p_nombre: x.nombre, p_ignora: x.ignora, p_items: x.items }); p.cambio = false; toast('Receta guardada: ' + h(p.nombre)); plRender(); return; }
      case 'recBorrar': { const p = S.rec.pl[+v]; confirmar('Borrar receta', `Se borra la receta de <b>${h(p.nombre)}</b>. Los cierres ya hechos no cambian.`, 'Borrar', async () => { await rpc('borrar_receta_venta', { p_clave: p.clave }); S.rec.pl = S.rec.pl.filter(y => y !== p); toast('Receta borrada.'); }, true); return; }
      case 'cdFechaCinta': { const cd = S.t.cd; cd.fecha = cd.lectura.fecha === hoy() ? null : cd.lectura.fecha; break; }
      case 'cdOtro': S.t.cd = { ...nuevoCd(), fecha: addDays(hoy(), -1) }; S.t.view = 'cierre'; window.scrollTo(0, 0); break;
      case 'cdIr': { const cd = S.t.cd; cd.paso = 2; cd.buscar = tProd(+v).nombre; window.scrollTo(0, 0); break; }
      case 'cdCorregir': { const u = S.t.ultimo; if (!puedeCorregir()) { toast('Pasaron más de 15 minutos. Pida a oficina central que lo corrija.'); return; }
        S.t.cd = { ...nuevoCd(), vend: { ...u.vend }, cinta: u.cinta, pef: u.pef || '', pta: u.pta || '', pco: cobCd(u), client: u.client, pl: (u.pl || []).map(p => ({ ...p, items: p.items.map(i => ({ ...i })) })), paso: pasoFin(), correccion: true }; S.t.view = 'cierre'; break; }
      case 'cdConfirm': S.t.cd.confirm = true; break;
      case 'cdBack': S.t.cd.confirm = false; break;
      case 'approveCd': { const cd = S.t.cd;
        const items = () => [...new Set([...ordenCierre().map(p => p.id), ...Object.keys(cd.vend).map(Number)])].map(pid => ({ producto_id: pid, vendidos: vendido(cd, pid) }));
        const guardarUltimo = (firma, en) => { S.t.ultimo = { client: cd.client, fecha: hoy(), firmado_por: firma, cerrado_en: en, vend: { ...cd.vend }, cinta: cd.cinta, pef: cd.pef, pta: cd.pta, pco: cobCd(cd), pl: (cd.pl || []).map(p => ({ ...p, manual: true })) }; store.set('ultimo-' + S.t.suc, S.t.ultimo); };
        if (cd.correccion) {
          pedirFirma('Guardar corrección', async m => {
            const enCola = S.t.queue.find(x => x.tipo === 'cd' && x.args.p_client === cd.client);
            if (enCola) { enCola.args.p_items = items(); enCola.args.p_cinta = +cd.cinta || 0; enCola.args.p_pagos = pagosCd(cd); guardarCola(); toast('Corrección guardada. Se enviará junto con el cierre.'); }
            else {
              const item = { tipo: 'cc', rpc: 'corregir_cierre', args: { p_client: cd.client, p_firma: m.user, p_pin: m.pin, p_cinta: +cd.cinta || 0, p_items: items(), p_pagos: pagosCd(cd), p_en: new Date().toISOString() } };
              try { await rpcConPagos('corregir_cierre', { p_client: cd.client, p_firma: m.user, p_pin: m.pin, p_cinta: +cd.cinta || 0, p_items: items(), p_pagos: pagosCd(cd) }); toast('Corrección guardada. Oficina central ya la ve.'); }
              catch (err) { if (!esRed(err)) throw err; delete item.args.p_en; encolar(item); S.t.online = false; toast('Sin internet: la corrección se enviará sola.'); }
            }
            await enviarInsumos(cd, m);
            guardarUltimo(S.t.ultimo?.firmado_por || m.user, S.t.ultimo?.cerrado_en || new Date().toISOString()); S.t.hechoF = null; S.t.cd = null; S.t.view = 'hecho';
          }); return;
        }
        const F = cdF(cd); if (F === hoy() && S.t.cerrado) { toast('El cierre de hoy ya está hecho. Escoja otra fecha.'); return; }
        pedirFirma(F === hoy() ? 'Cerrar el día' : 'Cierre del ' + fFecha(F), async m => {
          const en = cdEn(F);
          const item = { tipo: 'cd', rpc: 'cerrar_dia', args: { p_client: cd.client, p_fecha: F, p_firma: m.user, p_pin: m.pin, p_cinta: +cd.cinta || 0, p_en: en,
            p_items: items(), p_pagos: pagosCd(cd) }, local: { firmado_por: m.user, cerrado_en: en } };
          if (cd.fotos?.length) { item.args.p_foto = cd.fotos[0]; item.args.p_lectura = { ...(cd.lectura || {}), fotos: cd.fotos }; }
          try { await ejecutar(item); if (F === hoy()) S.t.cerrado = item.local; }
          catch (err) { if (/cierres_sucursal_id_fecha|duplicate key/i.test(errMsg(err))) throw new Error('Ya hay un cierre de esta sucursal del ' + fFecha(F) + '. Se corrige desde oficina, en Cierres diarios.'); if (!esRed(err)) throw err; encolar(item); S.t.online = false; toast('Sin internet: el cierre quedó guardado en la tablet y se enviará solo.'); }
          await enviarInsumos(cd, m);
          if (F === hoy()) guardarUltimo(m.user, item.local.cerrado_en); S.t.hechoF = F === hoy() ? null : { fecha: F, firma: m.user }; S.t.cd = null; S.t.view = 'hecho';
        }); return; }
    }
    render();
  } catch (e) { console.error(e); toast('No se pudo completar: ' + h(errMsg(e))); }
});
function despues(k) {
  if (k === 'mer.suc') { render(); return; }
  if (k === 'ext.suc' || k === 'ext.motivo') { const b = $('extbtn'); if (b) b.outerHTML = extBoton(); return; }
  if (k.startsWith('t.cd.quedan')) { const prods = S.t.prods; const done = prods.filter(p => S.t.cd.quedan[p.id] !== undefined && S.t.cd.quedan[p.id] !== '').length;
    const pr = $('cdprog'); if (pr) pr.textContent = `${done} de ${prods.length}`; const bar = $('cdbar'); if (bar) bar.style.width = done / prods.length * 100 + '%';
    document.querySelector(`[data-row="${k.split('.')[3]}"]`)?.classList.toggle('done', getKey(k) !== '');
    const go = $('cdgo'); if (go) { go.disabled = done < prods.length; go.textContent = done < prods.length ? `Faltan ${prods.length - done} por contar` : 'Revisar y cerrar'; }
    document.querySelectorAll('[data-act="cdcat"]').forEach(c => { const ps = prods.filter(p => p.categoria_id === c.dataset.v); c.textContent = `${S.cats.find(x => x.id === c.dataset.v)?.nombre} · ${ps.filter(p => S.t.cd.quedan[p.id] !== undefined && S.t.cd.quedan[p.id] !== '').length}/${ps.length}`; }); }
  if (k.startsWith('ing.qty')) { const tot = sum(Object.values(S.ing.qty)), cnt = Object.values(S.ing.qty).filter(v => +v > 0).length; $('ingtot').textContent = `${cnt} productos · ${tot} unidades`; facRefrescar(); refrescarCarro(k.split('.')[2]); }
  if (k.startsWith('ing.fac.')) facRefrescar();
  if (k === 't.cd.pef' || k === 't.cd.pta' || k === 't.cd.pco' || k === 't.cd.cinta') { const d = $('cdpsum'); if (d) d.innerHTML = pagosEstado(S.t.cd); }
  if (k.startsWith('oc.qty')) { const el = Object.entries(S.oc.qty).filter(([, n]) => +n > 0); const est = sum(el.map(([pid, n]) => +n * (S.costos[pid] || 0)));
    const t = $('octot'); if (t) t.textContent = `${sum(el.map(([, n]) => +n))} unidades${est ? ' · aprox. ' + money(est) : ''}`; const b = $('ocbtn'); if (b) b.disabled = !el.length; }
  if (k.startsWith('arm.qty')) { const [, , su] = k.split('.'); const t = $('armtot-' + su); if (t) t.textContent = sum(Object.values(S.arm.qty[su] || {}).map(x => +x || 0)) + ' unidades'; }
  if (k === 'pk.n' || k.startsWith('visit.counts') || k.startsWith('plan.')) render();
}
document.addEventListener('input', ev => {
  if (ev.target.dataset?.pl) { plEscribe(ev.target.dataset.pl, ev.target); return; }
  if (/^(q|rec)\|/.test(ev.target.dataset?.coc || '') && S.modal?.tipo === 'cocina') { cocCambio(ev.target.dataset.coc, ev.target); return; }
  if (ev.target.dataset?.precio) { const [k, pid] = ev.target.dataset.precio.split('|'); const v = ev.target.value.replace(/[^\d.,]/g, '');
    if (k === 'ing' && S.ing.fac) (S.ing.fac.precios ||= {})[pid] = v; else if (k === 'fac' && S.modal?.tipo === 'factura') (S.modal.precios ||= {})[pid] = v; return; }
  if (ev.target.dataset?.ed != null && S.modal?.tipo === 'editar') { const c = S.modal.campos[+ev.target.dataset.ed]; c.v = ev.target.value; const b = document.querySelector('[data-act=edGuardar]'); if (c.t === 'select' || !b) renderModal(); else { const val = Object.fromEntries(S.modal.campos.map(x => [x.k, x.v])); const n = S.modal.campos.filter(x => (!x.si || x.si(val)) && String(x.v).trim() !== String(x.orig)).length; b.disabled = !n; b.textContent = n ? 'Guardar' : 'Sin cambios'; } return; }
  if (ev.target.dataset?.eibus != null && S.modal?.tipo === 'edIng') { const pos = ev.target.selectionStart; S.modal.buscar = ev.target.value; renderModal(); const el = $('eibus'); if (el) { el.focus(); try { el.setSelectionRange(pos, pos); } catch { } } return; }
  if (ev.target.dataset?.tr && trM()) { const m = trM(), k = ev.target.dataset.tr, v = ev.target.value;
    if (k === 'bus') { const pos = ev.target.selectionStart; m.buscar = v; trPinta(); const el = $('trbus'); if (el) { el.focus(); try { el.setSelectionRange(pos, pos); } catch { } } }
    else if (k.startsWith('q|')) { const n = v.replace(/\D/g, '').slice(0, 5); if (n !== v) ev.target.value = n; const i = m.items.find(x => x.pid === +k.slice(2)); if (i) i.cant = n; const b = $('trbtn'); if (b) b.disabled = !trVale(m); }
    return; }
  if (ev.target.dataset?.eebus != null && S.modal?.tipo === 'edEnv') { const k = ev.target.dataset.eebus; const E = S.modal.envs[+k]; if (!E) return; const pos = ev.target.selectionStart;
    E.buscar = ev.target.value; renderModal(); const el = $('eebus-' + k); if (el) { el.focus(); try { el.setSelectionRange(pos, pos); } catch { } } return; }
  if (ev.target.dataset.buscar) {
    const t = ev.target.dataset.buscar, v = ev.target.value, id = ev.target.id, pos = ev.target.selectionStart;
    if (t === 'cdet') { const box = $('det-tabla'); if (box && S.modal?.det) box.innerHTML = detalleFilas(S.modal.det.filter(r => r.tenia || r.entro || r.vendio || r.contado || r.esperado), v); return; }
    if (t === 'cd') S.t.cd.buscar = v; else if (t === 'mer') S.t.mer.buscar = v; else if (t === 'inv') S.inv.buscar = v; else if (t === 'sem') S.sem.buscar = v; else if (t === 'asis') S.asis.buscar = v; else if (t === 'ing') S.ing.buscar = v; else if (t === 'dist') S.dist.buscar = v; else if (t === 'prod') S.pbuscar = v; else if (t === 'oc') S.oc.buscar = v; else if (t === 'ocp') S.oc.pbus = v; else if (t === 'pp') S.ppBuscar = v; else if (t === 'ext') S.ext.buscar = v;
    else if (t === 'cc') { S.modal.buscar = v; renderModal(); } if (t !== 'cc') render();
    const el = $(id); if (el) { el.focus(); try { el.setSelectionRange(pos, pos); } catch { } } return;
  }
  if (['asdia', 'asrd', 'asrh'].includes(ev.target.id)) { // espera a que termine de escribir la fecha
    const id = ev.target.id; clearTimeout(asGuardar.f); asGuardar.f = setTimeout(() => { const el = $(id), d = el?.value; if (S.view !== 'asistencia' || !esFecha(d) || d < '2020-01-01' || d > hoy()) return;
      if (id === 'asdia') S.asis.dia = d; else { const x = rangoAsis(), fin = addDays(x.hasta, -1), a = id === 'asrd' ? d : x.desde, b = id === 'asrh' ? d : fin > hoy() ? hoy() : fin; S.asis.rd = id === 'asrh' && a > b ? b : a; S.asis.rh = id === 'asrd' && a > b ? a : b; }
      S.asis.rows = null; render(); }, 600); return; }
  if (ev.target.id === 'ccmotivo') { S.modal.motivo = ev.target.value; return; }
  if (ev.target.id === 'facmotivo') { S.modal.motivo = ev.target.value; if (/duplic/i.test(ev.target.value) && S.modal.ing?.length && !S.modal.quitarTocado) { S.modal.quitar = true; renderModal(); } return; }
  if (ev.target.id === 'facquitar') { S.modal.quitar = ev.target.checked; S.modal.quitarTocado = true; return; }
  if (ev.target.id === 'facref') { S.modal.ref = ev.target.value; return; }
  if (ev.target.dataset.pcm) { S.modal[ev.target.dataset.pcm] = ev.target.value; return; }
  if (ev.target.dataset.pcmc) { const [i, c] = ev.target.dataset.pcmc.split('|'); S.modal.pcob[+i][c] = ev.target.value; return; }
  if (ev.target.dataset.cta) { S.modal[ev.target.dataset.cta] = ev.target.value; return; }
  if (ev.target.dataset.cs) { const k = ev.target.dataset.cs, v = ev.target.value; if (k === 'total') S.modal.total = v; else { const n = v.replace(',', '.').replace(/[^\d.]/g, ''); if (n !== v) ev.target.value = n; S.modal.items[+k].cantidad = isNaN(+n) ? '' : n; } return; }
  if (ev.target.id === 'cccinta') { S.modal.cinta = ev.target.value; return; }
  if (ev.target.dataset.inv) { const pid = ev.target.dataset.inv; const v = ev.target.value.replace(/\D/g, '').slice(0, 5); ev.target.value = v; const I = S.inv; if (v === '') delete I.vals[pid]; else I.vals[pid] = v;
    const n = S.exist[I.suc]?.[pid] || 0; const d = v === '' ? null : +v - n; const c1 = $('invd-' + pid); if (c1) c1.innerHTML = difInv(d); const c2 = $('invv-' + pid); if (c2) c2.innerHTML = d ? moneyS(d * (S.costos[pid] || 0)) : '<span class="muted">—</span>';
    const k = Object.keys(I.vals).length; const b = $('invbtn'); if (b) { b.disabled = !k; b.textContent = k ? `Guardar ajuste (${k} ${k === 1 ? 'producto' : 'productos'})` : 'Anote lo contado para ajustar'; } return; }
  if (ev.target.dataset.ext) { const pid = ev.target.dataset.ext; const v = ev.target.value.replace(/\D/g, '').slice(0, 4); ev.target.value = v; S.ext.qty[pid] = v;
    ev.target.classList.toggle('over', !esCocina(+pid) && +v > (S.stock[pid]?.sueltas ?? 0)); const a = $('extaviso'); if (a) a.innerHTML = extAviso(); const b = $('extbtn'); if (b) b.outerHTML = extBoton(); return; }
  if (ev.target.id === 'mernota') { S.t.mer.nota = ev.target.value; return; }
  if (ev.target.id === 'mercant') { const v = ev.target.value.replace(/\D/g, '').slice(0, 3); ev.target.value = v; S.t.mer.cant = v; return; }
  if (ev.target.dataset.vend) { const v = ev.target.value.replace(/\D/g, '').slice(0, 4); ev.target.value = v; S.t.cd.vend[ev.target.dataset.vend] = v; refrescarVenta(ev.target.dataset.vend, true); return; }
  if (ev.target.dataset.rc) { const v = ev.target.value.replace(/\D/g, '').slice(0, 4); ev.target.value = v; S.t.rc.cnt[ev.target.dataset.rc] = v; rcProgreso(); return; }
  if (ev.target.dataset.cc) { const [pid, campo] = ev.target.dataset.cc.split('|'); const v = ev.target.value.replace(/\D/g, ''); ev.target.value = v; const it = (S.modal.items[pid] ||= {}); it[campo] = v; return; }
  if (ev.target.dataset.ped) { const [su, pid] = ev.target.dataset.ped.split('|'); const v = ev.target.value.replace(/\D/g, ''); ev.target.value = v; const o = pedidoDe(S.dist.fecha, su); if (v === '' || +v === 0) delete o[pid]; else o[pid] = +v; refrescarTotalesPedido(su, pid); return; }
  const k = ev.target.dataset.key; if (!k || k === 'planAdd') return; let v = ev.target.value; if (ev.target.inputMode === 'numeric') { v = v.replace(/\D/g, ''); ev.target.value = v; } setKey(k, v); if (k !== 'pk.n' && !k.startsWith('visit.counts') && !k.startsWith('plan.')) despues(k); });
document.addEventListener('change', async ev => {
  if (ev.target.dataset?.tr && S.modal?.tipo === 'tras') { const k = ev.target.dataset.tr, v = ev.target.value; if (k === 'fecha') { if (esFecha(v) && v <= hoy()) S.modal.fecha = v; } else if (k === 'de' || k === 'a') S.modal[k] = v; else return; renderModal(); return; }
  if (ev.target.dataset?.pl) { plElige(ev.target.dataset.pl, ev.target); return; }
  if (ev.target.id === 'cdfecha') { const v = ev.target.value; const mal = !esFecha(v) || v > hoy() || v < addDays(hoy(), -31); if (mal) toast('Escoja una fecha de los últimos 31 días.'); S.t.cd.fecha = mal || v === hoy() ? null : v; render(); return; }
  if (ev.target.dataset?.cl && S.mode === 'tablet') { cintaCambio(ev.target.dataset.cl, ev.target); return; }
  if (ev.target.id === 'cdagregar') { if (!ev.target.value.trim()) return; const pid = buscarProdTablet(ev.target.value)?.id; if (!pid) { toast('Elija un producto de la lista.'); return; } const cd = S.t.cd; (cd.extra ||= []).push(pid);
    cd.vend[pid] ??= ''; cd.buscar = ''; render(); const inp = document.querySelector(`[data-vend="${pid}"]`); if (inp) { inp.scrollIntoView({ block: 'center' }); inp.focus(); } return; }
  if (ev.target.id === 'gasfoto') { const f = ev.target.files?.[0]; ev.target.value = ''; if (!f) return; const g = S.t.gas; g.monto = $('gasmonto')?.value ?? g.monto; g.concepto = $('gascon')?.value ?? g.concepto; try { g.foto = await comprimir(f, 1600, 0.8); g.err = ''; } catch { toast('No se pudo abrir la foto.'); } render(); return; }
  if (ev.target.id === 'asfile') { const f = ev.target.files?.[0]; ev.target.value = ''; if (!f) return; try { const r = await comprimir(f, 640, 0.75); S.t.as.foto = { url: r.url, data: r.data, en: new Date().toISOString() }; pararSelfie(); render(); } catch { toast('No se pudo abrir la foto.'); } return; }
  if (ev.target.dataset?.ei && S.modal?.tipo === 'edIng') { S.modal.q[ev.target.dataset.ei] = Math.max(0, parseInt(ev.target.value.replace(/\D/g, '') || '0', 10)); renderModal(); return; }
  if (ev.target.dataset?.eer && S.modal?.tipo === 'edEnv') { const [k, p] = ev.target.dataset.eer.split('|'); const E = S.modal.envs[+k]; if (E) { E.r[p] = Math.max(0, parseInt(ev.target.value.replace(/\D/g, '') || '0', 10)); renderModal(); } return; }
  if (ev.target.dataset?.ee && S.modal?.tipo === 'edEnv') { const [k, p] = ev.target.dataset.ee.split('|'); const E = S.modal.envs[+k]; if (E) { E.q[p] = Math.max(0, parseInt(ev.target.value.replace(/\D/g, '') || '0', 10)); renderModal(); } return; }
  if (ev.target.id === 'invfoto' || ev.target.id === 'invfotocam') { const files = [...(ev.target.files || [])]; ev.target.value = ''; if (files.length) await leerLista(files, 'inv'); return; }
  if (ev.target.id === 'ctfoto' || ev.target.id === 'ctcam') { const files = [...(ev.target.files || [])]; ev.target.value = ''; const m = S.modal; // el lector recibe 4 por vez: se leen todas, por tandas
    for (let i = 0; i < files.length && S.modal === m && !(i && m.err); i += 4) { m.van = files.length > 4 ? `Fotos ${i + 1} a ${Math.min(i + 4, files.length)} de ${files.length}. ` : ''; await leerLista(files.slice(i, i + 4), 'sem'); }
    if (m?.err && m.van && S.modal === m) { m.err = m.van + m.err + ' Suba otra vez desde esa foto.'; renderModal(); } return; }
  if (ev.target.dataset?.ct && S.modal?.destino === 'sem') { const m = S.modal, x = ev.target.value.trim();
    if (ev.target.dataset.ct === 'fecha') { m.fecha = x; return; }
    if (!x) return; const p = activos().find(p => norm(p.nombre) === norm(x)) || (l => l.length === 1 ? l[0] : null)(activos().filter(p => norm(p.nombre).includes(norm(x))));
    if (!p) { toast('Elija un producto de la lista.'); return; } if (m.suc === 'soho' && esMP(p)) { toast('La materia prima de Soho se cuenta en Cascadas.'); ev.target.value = ''; return; }
    let i = m.items.findIndex(it => +it.pid === p.id); if (i < 0) { m.items.unshift({ texto: '', detalle: '', pid: p.id, cant: '', usar: true }); i = 0; }
    renderModal(); document.querySelector(`[data-li="cant|${i}"]`)?.focus(); return; }
  if (ev.target.id === 'csfoto' || ev.target.id === 'csfotocam') { const files = [...(ev.target.files || [])]; ev.target.value = ''; if (files.length) await csFotos(files); return; }
  if (ev.target.id === 'cocfoto' || ev.target.id === 'cocfotocam') { const files = [...(ev.target.files || [])]; ev.target.value = ''; if (files.length) await leerCocina(files); return; }
  if (ev.target.dataset?.coc && S.modal?.tipo === 'cocina') { await cocCambio(ev.target.dataset.coc, ev.target); return; }
  if (ev.target.id === 'inglista' || ev.target.id === 'inglistacam') { const files = [...(ev.target.files || [])]; ev.target.value = ''; if (files.length) await leerLista(files); return; }
  if (ev.target.dataset?.li && S.modal?.tipo === 'lista') { const [c, i] = ev.target.dataset.li.split('|'); const it = S.modal.items[+i]; if (!it) return;
    if (c === 'usar' && ev.target.checked && !it.pid) { ev.target.checked = false; toast('Primero elija el producto o toque Crear.'); ev.target.closest('tr')?.querySelector('.li-prod')?.focus(); return; }
    if (c === 'pid') { pickEscrito('li', i, ev.target.value); return; }
    if (c === 'cant' && S.modal.destino === 'sem') { const x = ev.target.value.trim(); if (x && !/^\d{1,6}$/.test(x)) toast('Escriba un número entero.'); it.cant = /^\d{1,6}$/.test(x) ? String(+x) : ''; ev.target.value = it.cant; // sin redibujar, para seguir con la siguiente
      const b = $('listabtn'); if (b) { b.textContent = ctBoton(S.modal); b.disabled = !S.modal.items.some(ctVale); } return; }
    if (c === 'usar') it.usar = ev.target.checked; else it.cant = ev.target.value.replace(/[^\d.]/g, '');
    renderModal(); return; }
  if (ev.target.dataset?.facit != null && S.ing.fac?.lectura) { pickEscrito('fac', ev.target.dataset.facit, ev.target.value); return; }
  if (ev.target.id === 'faccam' || ev.target.id === 'facarch') { const files = [...(ev.target.files || [])]; ev.target.value = ''; if (files.length) await facSubir(files); return; }
  if (ev.target.id === 'fcam' || ev.target.id === 'fgal') {
    const files = [...(ev.target.files || [])]; ev.target.value = ''; if (!files.length) return;
    const cd = S.t.cd; cd.fotosLocal ||= [];
    for (const f of files.slice(0, 6 - cd.fotosLocal.length)) { try { cd.fotosLocal.push(await comprimir(f)); } catch { toast('No se pudo abrir una de las fotos.'); } }
    render(); return;
  }
  if (ev.target.dataset.provnom) { const id = +ev.target.dataset.provnom, nombre = ev.target.value.trim(); const p = S.provs.find(x => x.id === id);
    if (!nombre || nombre === p.nombre) { ev.target.value = p.nombre; return; }
    if (S.provs.some(x => x.id !== id && norm(x.nombre) === norm(nombre))) { toast('Ya hay un proveedor con ese nombre.'); ev.target.value = p.nombre; return; }
    try { await q(sb.from('proveedores').update({ nombre }).eq('id', id)); p.nombre = nombre; toast('Nombre actualizado'); } catch (e) { toast('No se pudo guardar: ' + h(errMsg(e))); ev.target.value = p.nombre; } return; }
  if (ev.target.dataset.armchk) { const [su, pid] = ev.target.dataset.armchk.split('|'); (S.arm.chk[su] ||= {})[pid] = ev.target.checked; render(); return; }
  if (ev.target.dataset.fecha) { const k = ev.target.dataset.fecha, f = ev.target.value; if (!f) return; setKey(k, f); if (k === 'cd.fecha') S.cd.datos = null; render(); if (k !== 'envF') asegurarPedidos(f); return; }
  if (ev.target.dataset.ped) { const [su, pid] = ev.target.dataset.ped.split('|'); try { await guardarPedido(su, pid, +(ev.target.value || 0)); } catch (e) { toast('No se pudo guardar: ' + h(errMsg(e))); } return; }
  if (ev.target.dataset.receta) { const pid = +ev.target.dataset.receta; const t = ev.target.value.trim(); const F = S.dist.fecha; (S.recetas[F] ||= {})[pid] = t;
    try { if (t) await q(sb.from('recetas_dia').upsert({ fecha: F, producto_id: pid, receta: t })); else await q(sb.from('recetas_dia').delete().eq('fecha', F).eq('producto_id', pid)); } catch (e) { toast('No se pudo guardar la receta: ' + h(errMsg(e))); } return; }
  const pr = ev.target.dataset.prod;
  if (pr) { const p = S.P[pr];
    try {
      if (ev.target.dataset.field === 'cost') { const val = parseFloat(ev.target.value); const nv = isNaN(val) ? null : Math.round(val * 10000) / 10000;
        if (nv !== S.costos[p.id]) { const antes = S.costos[p.id]; await rpc('cambiar_costo', { p_producto: p.id, p_costo: nv }); S.costos[p.id] = nv; S.costLog[p.id] = { cambiado_por: S.perfil.nombre, cambiado_en: new Date().toISOString(), costo_anterior: antes ?? null }; toast('Costo de ' + h(p.nombre) + ' actualizado'); } }
      else if (ev.target.dataset.field === 'nombre') { const nombre = ev.target.value.trim().replace(/\s+/g, ' ');
        if (!nombre || nombre === p.nombre) { ev.target.value = p.nombre; return; }
        if (S.prods.some(x => x.id !== p.id && norm(x.nombre) === norm(nombre))) { toast('Ya hay un producto con ese nombre.'); ev.target.value = p.nombre; return; }
        await q(sb.from('productos').update({ nombre }).eq('id', p.id)); p.nombre = nombre; toast('Nombre actualizado'); }
      else if (ev.target.dataset.field === 'cat') { const c = ev.target.value; if (c && c !== p.categoria_id) { await q(sb.from('productos').update({ categoria_id: c }).eq('id', p.id)); p.categoria_id = c; toast('Categoría actualizada'); } }
      else { const n = parseInt(ev.target.value); if (n > 0 && n !== p.por_paquete) { await q(sb.from('productos').update({ por_paquete: n }).eq('id', p.id)); p.por_paquete = n; toast('Tamaño de paquete actualizado'); } }
    } catch (e) { toast('No se pudo guardar: ' + h(errMsg(e))); }
    render(); return; }
  const k = ev.target.dataset.key; if (!k) return;
  if (k === 'pk.pid') { S.pk.pid = +ev.target.value; S.pk.last = []; render(); }
  if (k === 'pk.n') { if (!(+S.pk.n > 0)) S.pk.n = '1'; render(); }
  if (k.startsWith('oc.qty') || k === 'oc.prov' || k.startsWith('oc.provDe')) { render(); return; }
  if (k === 'ing.prov') { render(); return; }
  if (k === 'dist.cat') { if (!S.dist.cat) S.dist.cat = 'coc'; S.dist.prov = ''; S.dist.buscar = ''; S.dist.prod = null; render(); return; }
  if (k === 'dist.prov') { S.dist.prod = null; S.dist.buscar = ''; S.dist.vista = 'camiones'; render(); return; }
  if (k === 'np.cat' || k === 'ing.compra') { if (k === 'ing.compra') { S.ing.qty = {}; S.ing.buscar = ''; } render(); }
  if (k === 'planAdd' && ev.target.value) { S.plan[S.planEdit].items[ev.target.value] = 1; render(); }
  if (k.startsWith('visit.counts') || k.startsWith('plan.')) render();
});
document.addEventListener('keydown', ev => {
  if (S.mode === 'office' && S.view === 'miasis' && S.t.as?.cod && S.t.as.paso === 'codigo' && !S.modal && !ev.ctrlKey && !ev.altKey && !ev.metaKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName)) {
    const t = /^\d$/.test(ev.key) ? ev.key : ev.key === 'Backspace' ? 'borrar' : ''; if (t) { ev.preventDefault(); document.querySelector(`[data-act="asTecla"][data-v="${t}"]`)?.click(); return; }
  }
  const cd = S.t.cd;
  if (ev.key !== 'Enter') return; const id = ev.target.id;
  if (id === 'envscan') { ev.preventDefault(); document.querySelector('[data-act="envScan"]')?.click(); }
  if (id === 'mancode') document.querySelector('[data-act="manScan"]')?.click();
  if (id === 'qrcode') document.querySelector('[data-act="qrManual"]')?.click();
  if (ev.target.dataset?.rc) { const ins = [...document.querySelectorAll('[data-rc]')]; const i = ins.indexOf(ev.target); if (ins[i + 1]) ins[i + 1].focus(); else ev.target.blur(); }
  if (id === 'newitem') document.querySelector('[data-act="ckAdd"]')?.click();
  if (id === 'provnom') document.querySelector('[data-act="provCrear"]')?.click();
  if (ev.target.dataset?.provnom) ev.target.blur();
});
/* ---------- Aviso de versión nueva ---------- */
const MI_VERSION = new URL(import.meta.url).searchParams.get('v');
// Un solo aviso aunque se publiquen varios cambios seguidos: se avisa cuando la versión nueva
// lleva 10 minutos sin cambiar, y el botón siempre lleva a la última.
const VER_QUIETA = 10 * 60000;
let verNueva = null, verDesde = 0, verUltima = null, verTimer = null;
async function revisarVersion() {
  if (!MI_VERSION) return;
  try {
    const r = await fetch('./index.html?nc=' + Date.now(), { cache: 'no-store' });
    const v = ((await r.text()).match(/app\.js\?v=(\d+)/) || [])[1];
    if (!v || v === MI_VERSION) return;
    if (v !== verNueva) { verNueva = v; verDesde = Date.now(); }
    // Si se publicó hace rato (fecha del archivo o el número de versión), no hace falta esperar
    const pub = Math.max(Date.parse(r.headers.get('last-modified') || '') || 0, +v * 1000 < Date.now() ? +v * 1000 : 0);
    const quieta = Date.now() - Math.min(verDesde, pub || verDesde) >= VER_QUIETA;
    if (!quieta) { clearTimeout(verTimer); verTimer = setTimeout(revisarVersion, VER_QUIETA - (Date.now() - Math.min(verDesde, pub || verDesde)) + 2000); return; }
    verUltima = v;
    if (!document.getElementById('btnactualizar')) { const b = document.createElement('div'); b.className = 'nueva-version'; b.innerHTML = 'Hay una versión nueva de la app <button class="btn primary" id="btnactualizar">Actualizar</button>'; document.body.appendChild(b);
      document.getElementById('btnactualizar').onclick = () => location.replace(location.pathname + '?v=' + verUltima); }
  } catch { }
}
setInterval(revisarVersion, 5 * 60000);
// Para abrir la app sin internet (tablets). Solo en https o localhost.
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  const regSW = () => navigator.serviceWorker.register('./sw.js').catch(() => {});
  if (document.readyState === 'complete') regSW(); else window.addEventListener('load', regSW);
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') revisarVersion(); });
setTimeout(revisarVersion, 15000);
document.addEventListener('visibilitychange', () => {
  if (S.mode !== 'tablet') return;
  if (document.visibilityState === 'hidden') { pararSelfie(); pararCam(); return; }
  if ((S.t.view === 'asis' && S.t.as?.paso === 'foto' && !S.t.as.foto) || (S.t.view === 'scan' && S.t.scan && !S.t.scan.confirm) || S.t.view === 'qr') render();
});
setInterval(() => { if (S.mode === 'tablet' && navigator.onLine && S.t.queue.length) flushQueue(); }, 30000);

boot().catch(e => { console.error(e); $('app').innerHTML = `<div class="boot">No se pudo iniciar: ${h(errMsg(e))}</div>`; });
