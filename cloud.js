'use strict';
// URL and publishable key are public client configuration, not admin credentials.
const CLOUD_URL = 'https://tsomomutquorvwzgrpgp.supabase.co';
const CLOUD_KEY = 'sb_publishable_QKyJK_7lBuCBZF7VymJhqg_31TECs2E';
const CLOUD_TABLE = '/rest/v1/seguimiento_tablero_2027';
const CLOUD_QUERY = '?id=eq.gestion-2027&select=id,revision,datos,actualizado';
let cloudSession = null, cloudRevision = null, cloudReady = false;
let cloudBusy = false, cloudLoading = false, cloudGeneration = 0;
let cloudPending = null, cloudLocal = null, cloudRefreshingToken = null, cloudLast = '';
let cloudReadingFile = false;
const cloudEl = id => document.getElementById(id);
function cloudError(msg, code = '') { const e = new Error(msg); e.code = code; return e; }
async function cloudRequest(path, opts = {}, token = '') {
  let res;
  try {
    const headers = {'apikey': CLOUD_KEY, 'Accept':'application/json', ...opts.headers};
    if (token) headers.Authorization = 'Bearer ' + token;
    if (opts.body !== undefined) headers['Content-Type'] = 'application/json';
    res = await fetch(CLOUD_URL + path, {
      method: opts.method || 'GET', headers,
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
      cache: 'no-store', signal: AbortSignal.timeout(20000)
    });
  } catch {
    throw cloudError('No fue posible contactar Supabase. Comprueba internet y que el proyecto esté activo.', 'network');
  }
  const txt = await res.text();
  let data = null;
  if (txt) { try { data = JSON.parse(txt); } catch { throw cloudError('Respuesta no válida de Supabase.', 'response'); } }
  if (!res.ok) {
    const code = data?.error_code || data?.code || '';
    if (code === 'invalid_credentials') throw cloudError('El correo o la contraseña no son correctos.', code);
    if (code === 'email_not_confirmed') throw cloudError('La cuenta no tiene el correo confirmado. Verifica el usuario en Supabase.', code);
    if (res.status === 401 || res.status === 403) throw cloudError('No tienes acceso o tu sesión venció. Verifica tu usuario y permisos.', String(res.status));
    if (res.status === 404 || code === 'PGRST205' || code === '42P01') throw cloudError('La base de datos aún no está configurada. Ejecuta el SQL de instalación.', code || '404');
    if (code === '23505') throw cloudError('El tablero ya se inicializó desde otro dispositivo. Consulta la versión en la nube.', 'conflict');
    throw cloudError('Supabase rechazó la operación (' + res.status + (code ? ' · '+code : '') + ').', code);
  }
  return data;
}
function cloudSetSession(data) {
  if (!data?.access_token || !data?.refresh_token || !data?.user?.id) throw cloudError('Respuesta de autenticación incompleta.');
  cloudSession = {access: data.access_token, refresh: data.refresh_token, user: data.user,
    expires: Date.now() + (Number(data.expires_in) || 3600)*1000};
}
async function cloudToken() {
  if (!cloudSession) throw cloudError('Inicia sesión para continuar.', '401');
  if (cloudSession.expires > Date.now()+60000) return cloudSession.access;
  if (!cloudRefreshingToken) {
    const old = cloudSession;
    cloudRefreshingToken = (async () => {
      const data = await cloudRequest('/auth/v1/token?grant_type=refresh_token', {
        method:'POST', body:{refresh_token:old.refresh}
      });
      if (cloudSession !== old) throw cloudError('La sesión cambió.', '401');
      cloudSetSession(data);
      return cloudSession.access;
    })().finally(() => { cloudRefreshingToken = null; });
  }
  return cloudRefreshingToken;
}
async function cloudAuthorized(path, opts = {}) {
  return cloudRequest(path, opts, await cloudToken());
}
async function cloudCheckMember() {
  const id = cloudSession.user.id;
  const rows = await cloudAuthorized('/rest/v1/seguimiento_usuarios_2027?select=user_id&user_id=eq.'+encodeURIComponent(id));
  if (!Array.isArray(rows) || !rows.some(row=>row.user_id===id)) {
    throw cloudError('Tu cuenta existe, pero todavía no está autorizada para este tablero. Agrega tu usuario a seguimiento_usuarios_2027.', 'membership');
  }
}
async function cloudReadBoard() {
  const rows = await cloudAuthorized(CLOUD_TABLE+CLOUD_QUERY);
  if (!Array.isArray(rows)) throw cloudError('No se pudo leer el tablero.');
  if (!rows.length) return null;
  const row=rows[0];
  if (!Number.isSafeInteger(row.revision)||row.revision<1) throw cloudError('Versión de datos inválida.');
  return {revision:row.revision, state:parseState(row.datos), updated:row.actualizado};
}
function cloudStateMessage(message, warn=false) {
  cloudEl('cloud-status').textContent=message;
  cloudEl('cloud-status').classList.toggle('cloud-warning', warn);
  cloudEl('cloud-sidebar-label').textContent=warn?'Revisar conexión':'Almacenamiento en la nube';
  cloudEl('cloud-sidebar-detail').textContent=message;
  if (cloudEl('cloud-current')) cloudEl('cloud-current').textContent=message;
}
function cloudPanel(panel) {
  const dashboard = panel==='dashboard';
  cloudEl('cloud-gate').hidden=dashboard;
  cloudEl('dashboard-layout').hidden=!dashboard;
  cloudEl('cloud-login').hidden=panel!=='login';
  cloudEl('cloud-setup').hidden=panel!=='setup';
  cloudEl('cloud-problem').hidden=panel!=='problem';
  if (!dashboard) { if (modal.open) closeModal(); cloudEl('page').replaceChildren(); }
}
function cloudSetBusy(value) {
  cloudBusy=value;
  cloudEl('dashboard-layout').inert=value;
  for(const b of document.querySelectorAll('#cloud-gate button, #cloud-gate input')) b.disabled=value;
}
function cloudShowDashboard(row) {
  state=row.state; cloudRevision=row.revision; cloudReady=true;
  cloudPending=null; cloudLast=row.updated||new Date().toISOString();
  selected=new Set([...selected].filter(id=>state.tasks.some(t=>t.id===id)));
  cloudEl('cloud-account').textContent=cloudSession?.user?.email||'Cuenta autorizada';
  cloudPanel('dashboard');
  cloudStateMessage('Sincronizado con la nube');
  render();
}
function cloudInitialData() {
  cloudLocal=null; legacy=null;
  try {
    const raw=localStorage.getItem(KEY);
    if(raw) cloudLocal=parseState(JSON.parse(raw));
    for(const k of LEGACY_KEYS) {
      const old=localStorage.getItem(k);
      if(old) {const val=JSON.parse(old);if(val?.version===1&&Array.isArray(val.tasks)&&val.tasks.length){legacy=val;break}}
    }
  } catch { /* No se toca el almacenamiento original. El respaldo externo es la otra vía. */ }
}
function cloudShowSetup() {
  cloudReady=false; cloudRevision=null; cloudPending=null;
  cloudInitialData();
  cloudEl('cloud-local').hidden=!cloudLocal;
  cloudEl('cloud-local-count').textContent=cloudLocal?'Se encontraron '+cloudLocal.tasks.length+' actividades y la configuración de este navegador.':'';
  cloudEl('cloud-legacy').hidden=!!cloudLocal||!legacy;
  cloudEl('cloud-setup-message').textContent='';
  cloudPanel('setup');
}
function cloudShowProblem(message, conflict=false) {
  cloudReady=false;
  cloudEl('cloud-problem-message').textContent=message;
  cloudEl('cloud-retry').hidden=conflict||!cloudPending;
  cloudEl('cloud-draft').hidden=!cloudPending;
  cloudEl('cloud-problem-detail').textContent=cloudPending?
    'Tus cambios siguen en memoria en esta pestaña. Descarga una copia antes de cerrarla o recargarla.':
    'No se harán cambios hasta que se pueda volver a consultar el tablero.';
  cloudPanel('problem');
}
async function cloudOpenBoard() {
  await cloudCheckMember();
  const row=await cloudReadBoard();
  if (row) cloudShowDashboard(row); else cloudShowSetup();
}
async function cloudRefresh(manual=false) {
  if (!cloudReady||cloudBusy||cloudLoading||cloudReadingFile||modal.open||document.hidden) {
    if(manual && modal.open) toast('Cierra el formulario antes de actualizar.');
    return;
  }
  cloudLoading=true;
  const gen=cloudGeneration;
  try {
    const row=await cloudReadBoard();
    if(gen!==cloudGeneration||cloudBusy||cloudReadingFile||modal.open||!cloudReady) return;
    if(!row) {
      cloudShowProblem('No se encontró el tablero. Verifica que tu usuario siga autorizado.');
      return;
    }
    if(row.revision!==cloudRevision) {
      cloudShowDashboard(row);
      toast('Se actualizaron los datos desde la nube.');
    } else {
      cloudStateMessage('Sincronizado con la nube');
      if(manual) toast('Ya tienes la información más reciente.');
    }
  } catch(err) {
    if(gen===cloudGeneration&&cloudReady) {
      cloudStateMessage('No se pudo verificar la nube · los cambios requieren conexión',true);
      if(manual) toast(err.message);
    }
  } finally { cloudLoading=false; }
}
async function cloudWrite(next,message,base=cloudRevision) {
  if(cloudBusy) return;
  const draft={next:parseState(next),message,base};
  cloudPending=draft;
  cloudGeneration++;
  cloudSetBusy(true);
  cloudStateMessage('Guardando en Supabase…');
  cloudEl('cloud-setup-message').textContent='Guardando en Supabase…';
  try {
    const res=base===null?
      await cloudAuthorized(CLOUD_TABLE+'?select=id,revision,datos,actualizado',{
        method:'POST', headers:{Prefer:'return=representation'},body:{id:'gestion-2027',datos:draft.next}
      }):
      await cloudAuthorized(CLOUD_TABLE+CLOUD_QUERY+'&revision=eq.'+encodeURIComponent(base),{
        method:'PATCH',headers:{Prefer:'return=representation'},body:{datos:draft.next}
      });
    if(!Array.isArray(res)||res.length!==1) throw cloudError('Otro dispositivo actualizó los datos, o tu acceso fue retirado. No se sobrescribió la información de la nube.', 'conflict');
    const r=res[0];
    if(!Number.isSafeInteger(r.revision)||r.revision<1) throw cloudError('No se pudo confirmar la versión guardada.');
    cloudShowDashboard({state:parseState(r.datos),revision:r.revision,updated:r.actualizado});
    cloudLocal=null; if(base===null)legacy=null;
    toast(message+' · Guardado en la nube.');
  } catch(err) {
    cloudPending=draft;
    cloudShowProblem(err.message,err.code==='conflict');
  } finally { cloudSetBusy(false); }
}
async function cloudLogout(force=false) {
  if(cloudBusy) return;
  if(cloudPending&&!force&&!confirm('Hay un cambio sin confirmar. Descarga el respaldo antes de cerrar sesión. ¿Cerrar de todos modos?'))return;
  const token=cloudSession?.access;
  cloudGeneration++; cloudReady=false; cloudRevision=null; cloudPending=null; cloudLocal=null; cloudSession=null; legacy=null;
  state=clone(published); $('#modal-body').replaceChildren(); $('#form-error').textContent=''; $('#modal-title').textContent=''; $('#modal-subtitle').textContent=''; editing=null; selected.clear(); filters={q:'',line:'',macro:'',owner:'',status:'',archive:'active'};
  cloudEl('cloud-account').textContent=''; cloudEl('cloud-problem-message').textContent='';
  cloudEl('cloud-password').value=''; cloudEl('cloud-login-message').textContent='';
  cloudPanel('login');
  if(token) { try {await cloudRequest('/auth/v1/logout?scope=local',{method:'POST'},token)}catch{} }
}
function cloudInit() {
  cloudPanel('login');
  cloudEl('cloud-login-form').addEventListener('submit',async e=>{
    e.preventDefault(); if(cloudBusy)return;
    cloudSetBusy(true);
    cloudEl('cloud-login-message').textContent='Validando cuenta y permisos…';
    try {
      const mail=cloudEl('cloud-email').value.trim(), pass=cloudEl('cloud-password').value;
      const data=await cloudRequest('/auth/v1/token?grant_type=password',{method:'POST',body:{email:mail,password:pass}});
      cloudSetSession(data);
      cloudEl('cloud-password').value='';
      await cloudOpenBoard();
      cloudEl('cloud-login-message').textContent='';
    } catch(err) {
      cloudSession=null;cloudReady=false;
      cloudEl('cloud-login-message').textContent=err.message;
    } finally {cloudSetBusy(false)}
  });
  cloudEl('cloud-use-local').addEventListener('click',()=>{
    if(cloudLocal&&confirm('¿Migrar las '+cloudLocal.tasks.length+' actividades y la configuración de este navegador al tablero privado de Supabase?')) {
      cloudWrite(cloudLocal,'Migración completada',null);
    }
  });
  cloudEl('cloud-use-legacy').addEventListener('click',()=>{
    if(!legacy)return;try {
      state=clone(published);const next=migrateV1(legacy);
      if(confirm('¿Migrar '+next.tasks.length+' actividades de la versión anterior?'))cloudWrite(next,'Migración completada',null);
    }catch(err){cloudEl('cloud-setup-message').textContent=err.message;}
  });
  cloudEl('cloud-start-empty').addEventListener('click',()=>{
    if(confirm('¿Crear un tablero sin actividades? Si tienes un respaldo, usa Cargar respaldo en su lugar.'))cloudWrite(published,'Tablero inicializado',null);
  });
  cloudEl('cloud-upload').addEventListener('click',()=>cloudEl('cloud-backup').click());
  cloudEl('cloud-backup').addEventListener('change',async e=>{
    const f=e.target.files[0];if(!f)return;
    cloudSetBusy(true); let next;
    try{
      if(f.size>12*1024*1024)throw cloudError('El respaldo excede 12 MB.');
      const raw=JSON.parse(await f.text());
      state=clone(published); next=raw.version===1?migrateV1(raw):parseState(raw);
    }catch(err){cloudEl('cloud-setup-message').textContent='No se pudo leer el respaldo: '+err.message;}
    finally{e.target.value='';cloudSetBusy(false);}
    if(next&&confirm('¿Migrar '+next.tasks.length+' actividades y su configuración a Supabase?'))cloudWrite(next,'Respaldo migrado',null);
  });
  cloudEl('cloud-retry').addEventListener('click',()=>{if(cloudPending){const d=cloudPending;cloudWrite(d.next,d.message,d.base)}});
  cloudEl('cloud-draft').addEventListener('click',()=>{
    if(cloudPending)download('respaldo-cambio-sin-confirmar-2027.json',JSON.stringify(cloudPending.next,null,2),'application/json');
  });
  cloudEl('cloud-reload').addEventListener('click',async()=>{
    if(cloudBusy)return;
    if(cloudPending&&!confirm('¿Consultar la información actual de Supabase y descartar el cambio local sin confirmar? Descarga primero el respaldo si lo necesitas.'))return;
    cloudSetBusy(true);cloudPending=null;cloudGeneration++;
    try{await cloudOpenBoard()}catch(err){cloudShowProblem(err.message)}
    finally{cloudSetBusy(false)}
  });
  for(const b of document.querySelectorAll('[data-cloud-logout]'))b.addEventListener('click',()=>cloudLogout());
  cloudEl('cloud-refresh').addEventListener('click',()=>cloudRefresh(true));
  window.addEventListener('focus',()=>cloudRefresh());
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)cloudRefresh()});
  window.addEventListener('online',()=>cloudRefresh());
  setInterval(()=>cloudRefresh(),20000);
  window.addEventListener('beforeunload',e=>{if(cloudPending||cloudBusy&&cloudReady){e.preventDefault();e.returnValue=''}});
}
