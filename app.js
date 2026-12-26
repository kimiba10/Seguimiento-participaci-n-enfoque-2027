'use strict';
const DEFAULT_DATA = {
  "version": 2,
  "year": 2027,
  "lines": [
    {
      "id": "l01",
      "name": "Participación ciudadana",
      "color": "#16697A",
      "archived": false
    },
    {
      "id": "l02",
      "name": "Grupos étnicos",
      "color": "#489FB5",
      "archived": false
    },
    {
      "id": "l03",
      "name": "Rutas diferenciales",
      "color": "#82C0CC",
      "archived": false
    },
    {
      "id": "l04",
      "name": "Planes de acción",
      "color": "#C58122",
      "archived": false
    },
    {
      "id": "l05",
      "name": "Socializaciones",
      "color": "#6F9E9A",
      "archived": false
    },
    {
      "id": "l06",
      "name": "Reportes",
      "color": "#6B83A7",
      "archived": false
    },
    {
      "id": "l07",
      "name": "Reuniones institucionales",
      "color": "#A68FBC",
      "archived": false
    },
    {
      "id": "l08",
      "name": "Plan Institucional de Capacitación",
      "color": "#779EAA",
      "archived": false
    },
    {
      "id": "l09",
      "name": "Sensibilizaciones y capacitaciones equipos",
      "color": "#B48570",
      "archived": false
    },
    {
      "id": "l10",
      "name": "Revisión documental",
      "color": "#7C928B",
      "archived": false
    },
    {
      "id": "l11",
      "name": "Tareas coyunturales",
      "color": "#B39F84",
      "archived": false
    }
  ],
  "macros": [
    {
      "id": "l01m01",
      "lineId": "l01",
      "name": "Diálogos ciudadanos",
      "archived": false
    },
    {
      "id": "l01m02",
      "lineId": "l01",
      "name": "Rendición de cuentas",
      "archived": false
    },
    {
      "id": "l02m01",
      "lineId": "l02",
      "name": "Afrocolombianos",
      "archived": false
    },
    {
      "id": "l02m02",
      "lineId": "l02",
      "name": "Raizales",
      "archived": false
    },
    {
      "id": "l02m03",
      "lineId": "l02",
      "name": "Palenqueros",
      "archived": false
    },
    {
      "id": "l02m04",
      "lineId": "l02",
      "name": "Pueblos indígenas",
      "archived": false
    },
    {
      "id": "l02m05",
      "lineId": "l02",
      "name": "Gitanos o Rrom",
      "archived": false
    },
    {
      "id": "l03m01",
      "lineId": "l03",
      "name": "Personas con discapacidad",
      "archived": false
    },
    {
      "id": "l03m02",
      "lineId": "l03",
      "name": "Víctimas del conflicto armado",
      "archived": false
    },
    {
      "id": "l04m01",
      "lineId": "l04",
      "name": "Mesa SOFIA",
      "archived": false
    },
    {
      "id": "l04m02",
      "lineId": "l04",
      "name": "TRI",
      "archived": false
    },
    {
      "id": "l04m03",
      "lineId": "l04",
      "name": "ALI",
      "archived": false
    },
    {
      "id": "l04m04",
      "lineId": "l04",
      "name": "Sello en igualdad",
      "archived": false
    },
    {
      "id": "l08m01",
      "lineId": "l08",
      "name": "Enfoque diferencial",
      "archived": false
    },
    {
      "id": "l09m01",
      "lineId": "l09",
      "name": "Estrategia interna",
      "archived": false
    },
    {
      "id": "l11m01",
      "lineId": "l11",
      "name": "Control interno de gestión",
      "archived": false
    },
    {
      "id": "l11m02",
      "lineId": "l11",
      "name": "Políticas públicas",
      "archived": false
    },
    {
      "id": "l11m03",
      "lineId": "l11",
      "name": "Respuestas jurídicas",
      "archived": false
    },
    {
      "id": "l11m04",
      "lineId": "l11",
      "name": "Reportes internos",
      "archived": false
    },
    {
      "id": "l11m05",
      "lineId": "l11",
      "name": "Reportes externos",
      "archived": false
    }
  ],
  "team": [
    {
      "id": "p01",
      "name": "Liderazgo del equipo",
      "role": "Líder del equipo",
      "color": "#16697A",
      "archived": false
    },
    {
      "id": "p02",
      "name": "Participación y rendición de cuentas",
      "role": "Profesional participación y rendición de cuentas",
      "color": "#489FB5",
      "archived": false
    },
    {
      "id": "p03",
      "name": "Enfoque diferencial",
      "role": "Profesional enfoque diferencial",
      "color": "#C58122",
      "archived": false
    }
  ],
  "tasks": []
};
const $=s=>document.querySelector(s);
const namespace=location.pathname.replace(/index\.html$/,'');
const KEY='seguimiento-gestion.v2:'+namespace;
const LEGACY_KEYS=['gestion2027.v1:'+namespace,'gestion2027.v1'];
const STATUS=['Pendiente','En ejecución','En revisión','Finalizada'];
const PRIORITY=['Baja','Media','Alta'];
const STATUS_COLORS=['#c1d1d4','#489FB5','#FFA62B','#6eb69d'];
const MONTHS=['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
const VIEWS=['panel','actividades','cronograma','equipo','indicadores','configuracion','datos'];
let state=JSON.parse(JSON.stringify(DEFAULT_DATA)), published=state, view='panel', configTab='lines', year=2027, period='all', editing=null, importMode='backup', storageOK=true, legacy=null, selected=new Set(), toastTimer;
let filters={q:'',line:'',macro:'',owner:'',status:'',archive:'active'};
const clone=x=>JSON.parse(JSON.stringify(x));
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=x=>String(x??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Bogota',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const dateValid=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&!isNaN(Date.parse(x+'T00:00:00Z'))&&new Date(x+'T00:00:00Z').toISOString().slice(0,10)===x;
const fmt=x=>dateValid(x)?x.slice(8)+'/'+x.slice(5,7)+'/'+x.slice(0,4):'—';
const colorValid=x=>typeof x==='string'&&/^#[0-9a-f]{6}$/i.test(x);
const get=(key,id)=>state[key].find(x=>x.id===id);
const lineName=t=>get('lines',t.lineId)?.name||'Sin línea';
const macroName=t=>get('macros',t.macroId)?.name||'Sin macrotarea';
const ownerName=t=>get('team',t.ownerId)?.name||'Sin asignar';
const activeTasks=()=>state.tasks.filter(t=>!t.archived);
const isLate=t=>!t.archived&&t.status!=='Finalizada'&&!!t.due&&t.due<today();
const count=(a,s)=>a.filter(t=>t.status===s).length;
const mean=a=>a.length?Math.round(a.reduce((sum,t)=>sum+t.progress,0)/a.length):0;
const pct=(a,b)=>b?Math.round(a/b*100):0;
const uid=()=>globalThis.crypto?.randomUUID?.()||'id-'+Date.now()+'-'+Math.random().toString(36).slice(2);
function urlValid(x){if(!x)return true;try{return ['http:','https:'].includes(new URL(x).protocol)}catch{return false}}
function textField(x,label,max,required=false){if(x==null)x='';if(typeof x!=='string')throw Error(label+' debe ser texto.');const v=x.trim();if(required&&!v)throw Error('Completa '+label+'.');if(v.length>max)throw Error(label+' excede '+max+' caracteres.');return v}
function checkedId(x,label){return textField(x,label,100,true)}
function parseState(raw){
 if(!raw||raw.version!==2||!['lines','macros','team','tasks'].every(k=>Array.isArray(raw[k])))throw Error('El archivo no es compatible con la versión 2 del tablero.');
 if(raw.tasks.length>5000||raw.lines.length>300||raw.macros.length>1500||raw.team.length>300)throw Error('El archivo supera el límite permitido de registros.');
 const result={version:2,year:2027,lines:[],macros:[],team:[],tasks:[]};
 const ids=(arr,label)=>{const set=new Set();for(const x of arr){if(!x||typeof x!=='object'||set.has(checkedId(x.id,'identificador')))throw Error('Identificador inválido o duplicado en '+label+'.');set.add(x.id)}return set};
 const li=ids(raw.lines,'líneas'),mi=ids(raw.macros,'macrotareas'),pi=ids(raw.team,'equipo');ids(raw.tasks,'actividades');
 const seen=new Set();
 for(const x of raw.lines){const name=textField(x.name,'nombre de línea',120,true),key=norm(name);if(seen.has(key))throw Error('Línea repetida: '+name);seen.add(key);if(!colorValid(x.color))throw Error('Color inválido.');result.lines.push({id:x.id,name,color:x.color,archived:!!x.archived})}
 seen.clear();
 for(const x of raw.macros){const name=textField(x.name,'nombre de macrotarea',160,true);if(!li.has(x.lineId))throw Error('Una macrotarea pertenece a una línea inexistente.');const key=x.lineId+'|'+norm(name);if(seen.has(key))throw Error('Macrotarea repetida: '+name);seen.add(key);result.macros.push({id:x.id,lineId:x.lineId,name,archived:!!x.archived})}
 seen.clear();
 for(const x of raw.team){const name=textField(x.name,'nombre del integrante',120,true);if(seen.has(norm(name)))throw Error('Integrante repetido: '+name);seen.add(norm(name));if(!colorValid(x.color))throw Error('Color de integrante inválido.');result.team.push({id:x.id,name,role:textField(x.role,'rol',160),color:x.color,archived:!!x.archived})}
 for(const x of raw.tasks){const t={id:x.id,title:textField(x.title,'actividad',200,true),lineId:checkedId(x.lineId,'línea'),macroId:textField(x.macroId,'macrotarea',100),ownerId:textField(x.ownerId,'responsable',100),priority:x.priority,status:x.status,start:textField(x.start,'fecha de inicio',10),due:textField(x.due,'fecha de entrega',10),progress:x.progress,product:textField(x.product,'producto',300),reference:textField(x.reference,'referencia',240),evidence:textField(x.evidence,'enlace',1000),notes:textField(x.notes,'observaciones',3000),archived:!!x.archived,updated:textField(x.updated,'actualización',40)};
  if(!li.has(t.lineId))throw Error('Línea inexistente en '+t.title);
  if(t.macroId&&(!mi.has(t.macroId)||result.macros.find(m=>m.id===t.macroId).lineId!==t.lineId))throw Error('Macrotarea no válida en '+t.title);
  if(t.ownerId&&!pi.has(t.ownerId))throw Error('Responsable inexistente en '+t.title);
  if(!STATUS.includes(t.status)||!PRIORITY.includes(t.priority)||!Number.isInteger(t.progress)||t.progress<0||t.progress>100)throw Error('Estado, prioridad o avance inválido en '+t.title);
  if((t.status==='Finalizada')!==(t.progress===100)||(t.status==='Pendiente'&&t.progress!==0))throw Error('El estado y avance no coinciden en '+t.title);
  if((t.start&&!dateValid(t.start))||(t.due&&!dateValid(t.due))||(t.start&&t.due&&t.start>t.due))throw Error('Fechas inválidas en '+t.title);
  if(!urlValid(t.evidence))throw Error('El enlace de evidencia debe usar http o https.');
  result.tasks.push(t);
 }
 return result;
}
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('visible'),4600)}
function save(next,message){state=parseState(next);try{localStorage.setItem(KEY,JSON.stringify(state));storageOK=true;toast(message+' · Guardado en este navegador.')}catch{storageOK=false;toast(message+' · No se pudo guardar localmente. Descarga un respaldo.')}selected=new Set([...selected].filter(id=>state.tasks.some(t=>t.id===id)));render()}
function heading(title,subtitle,actions=''){return '<div class="page-head"><div><h1>'+esc(title)+'</h1><p>'+esc(subtitle)+'</p></div><div class="actions">'+actions+'</div></div>'}
function btn(action,label,cls='secondary',extra=''){return '<button class="btn '+cls+'" data-action="'+action+'" '+extra+'>'+esc(label)+'</button>'}
function option(v,label,sel){return '<option value="'+esc(v)+'"'+(v===sel?' selected':'')+'>'+esc(label)+'</option>'}
function opts(arr,sel,placeholder){return option('',placeholder,sel)+arr.map(o=>option(o.id,o.name+(o.archived?' (archivado)':''),sel)).join('')}
function byName(a){return [...a].sort((x,y)=>x.name.localeCompare(y.name,'es'))}
function activeOptions(key,selectedId){return byName(state[key].filter(x=>!x.archived||x.id===selectedId))}
function macrosFor(line,selectedId,all=false){return byName(state.macros.filter(x=>(!line||x.lineId===line)&&(all||!x.archived||x.id===selectedId)))}
function bar(v,color='#489FB5'){return '<div class="track" role="img" aria-label="'+v+' %"><span style="width:'+v+'%;background:'+esc(color)+'"></span></div>'}
function badge(t){const c={'En ejecución':'running','En revisión':'review','Finalizada':'done'}[t.status]||'';return '<span class="badge '+c+'">'+esc(t.status)+'</span>'+(isLate(t)?' <span class="badge late">Vencida</span>':'')+(t.archived?' <span class="badge archived">Archivada</span>':'')}
function metric(label,value,hint,cls='',icon=''){return '<article class="card metric '+cls+'"><span class="metric-icon" aria-hidden="true">'+esc(icon)+'</span><span class="metric-label">'+esc(label)+'</span><strong>'+esc(value)+'</strong><small>'+esc(hint)+'</small></article>'}
function metrics(a){return '<div class="metrics">'+metric('Actividades',a.length,'Registros activos','','☷')+metric('Finalizadas',count(a,'Finalizada'),pct(count(a,'Finalizada'),a.length)+' % del total','green','✓')+metric('En ejecución y revisión',count(a,'En ejecución')+count(a,'En revisión'),count(a,'Pendiente')+' pendientes','','↗')+metric('Vencidas',a.filter(isLate).length,'Sin finalizar y fuera de plazo','red','!')+'</div>'}
function empty(title,detail,action=''){return '<div class="empty"><b>'+esc(title)+'</b>'+esc(detail)+(action?'<div>'+action+'</div>':'')+'</div>'}
function lineBars(a){const ls=state.lines.filter(l=>!l.archived||a.some(t=>t.lineId===l.id));return ls.map(l=>{const rows=a.filter(t=>t.lineId===l.id),v=mean(rows);return '<div class="bar-row"><div class="bar-name"><span><i class="dot" style="background:'+l.color+'"></i> '+esc(l.name)+'</span><strong>'+(rows.length?v+' %':'—')+'</strong></div>'+bar(v,l.color)+'<span class="bar-hint">'+count(rows,'Finalizada')+' de '+rows.length+' finalizadas</span></div>'}).join('')||empty('Sin líneas activas','Crea una línea de trabajo desde Configuración.')}
function donut(a){let end=0;const slices=STATUS.map((s,i)=>{let start=end;end+=a.length?count(a,s)/a.length*100:0;return STATUS_COLORS[i]+' '+start+'% '+end+'%'});
 return '<div class="donut-block"><div class="donut" style="background:'+(a.length?'conic-gradient('+slices.join(',')+')':'#e7eff0')+';" role="img" aria-label="Distribución de actividades por estado"><div class="donut-center"><b>'+a.length+'</b><span>actividades</span></div></div><div class="legend">'+STATUS.map((s,i)=>'<div class="legend-row"><span class="dot" style="background:'+STATUS_COLORS[i]+'"></span>'+s+'<b>'+count(a,s)+'</b></div>').join('')+'</div></div>'}
function dueList(a){return a.filter(t=>t.status!=='Finalizada'&&t.due).sort((x,y)=>x.due.localeCompare(y.due)).slice(0,6).map(t=>'<div class="delivery-row"><div class="date-tile"><b>'+esc(t.due.slice(8))+'</b><small>'+MONTHS[Number(t.due.slice(5,7))-1]+'</small></div><div class="delivery-info"><button data-action="edit-task" data-id="'+esc(t.id)+'">'+esc(t.title)+'</button><small>'+esc(ownerName(t))+' · '+fmt(t.due)+'</small></div>'+badge(t)+'</div>').join('')||empty('Sin entregas próximas','Registra actividades con fechas de finalización.')}
function dashboard(){const a=activeTasks();return '<section class="hero"><div class="hero-copy"><h1>Seguimiento y gestión</h1><p>Participación ciudadana y enfoque diferencial</p><div class="hero-detail">Gerencia de Estrategia · Vigencia 2027</div></div><img src="logo.webp" alt="Tu voz, nuestra hoja de ruta. Atenea y los cerros de Bogotá" width="1850" height="1046"></section>'+(!a.length?'<div class="notice"><strong>Tu estructura está lista.</strong> '+state.lines.filter(x=>!x.archived).length+' líneas de trabajo, '+state.macros.filter(x=>!x.archived).length+' macrotareas y '+state.team.filter(x=>!x.archived).length+' integrantes o roles. Registra la primera actividad. '+btn('new-task','Crear actividad','secondary')+'</div>':'')+metrics(a)+'<div class="grid2"><section class="card"><h2>Avance por línea de trabajo</h2><p class="sub">Promedio simple de los avances de las actividades activas.</p><div class="bar-list">'+lineBars(a)+'</div></section><div><section class="card" style="margin-bottom:16px"><h2>Distribución por estado</h2><p class="sub">Actividades registradas.</p>'+donut(a)+'</section><section class="card"><div class="section-header"><h2>Próximos compromisos</h2><button class="small-btn" data-action="nav" data-view="actividades">Ver todas</button></div>'+dueList(a)+'</section></div></div>'}
function matchingTasks(){const q=norm(filters.q);return state.tasks.filter(t=>(filters.archive==='all'||(filters.archive==='archived'?t.archived:!t.archived))&&(!filters.line||filters.line===t.lineId)&&(!filters.macro||filters.macro===t.macroId)&&(!filters.owner||(filters.owner==='__none'?!t.ownerId:t.ownerId===filters.owner))&&(!filters.status||(filters.status==='Vencida'?isLate(t):t.status===filters.status))&&(!q||norm([t.title,lineName(t),macroName(t),ownerName(t),t.product,t.reference,t.notes].join(' ')).includes(q))).sort((a,b)=>(a.due||'9999').localeCompare(b.due||'9999')||a.title.localeCompare(b.title,'es'))}
function activities(){return heading('Actividades','Consulta, crea, edita y archiva las microtareas de cada línea de trabajo.',btn('csv-filter','↓ Exportar vista')+btn('new-task','＋ Nueva actividad','primary'))+'<div class="toolbar"><input type="search" id="search" aria-label="Buscar actividad" placeholder="Buscar actividad, producto o responsable..." value="'+esc(filters.q)+'"><select id="filter-line" aria-label="Línea">'+opts(byName(state.lines),filters.line,'Todas las líneas')+'</select><select id="filter-macro" aria-label="Macrotarea">'+opts(macrosFor(filters.line,filters.macro,true),filters.macro,'Todas las macrotareas')+'</select><select id="filter-owner" aria-label="Responsable">'+opts([{id:'__none',name:'Sin asignar'},...byName(state.team)],filters.owner,'Todos los responsables')+'</select><select id="filter-status" aria-label="Estado">'+option('','Todos los estados',filters.status)+[...STATUS,'Vencida'].map(x=>option(x,x,filters.status)).join('')+'</select><select id="filter-archive" aria-label="Archivo">'+option('active','Activas',filters.archive)+option('archived','Archivadas',filters.archive)+option('all','Todas',filters.archive)+'</select>'+btn('clear-filters','Limpiar')+'</div><section class="card table-card" id="table-area"></section>'}
function activityRows(a){return a.map(t=>'<tr><td class="checkcell"><input type="checkbox" data-check="'+esc(t.id)+'" aria-label="Seleccionar '+esc(t.title)+'" '+(selected.has(t.id)?'checked':'')+'></td><td><button class="task-name" data-action="edit-task" data-id="'+esc(t.id)+'">'+esc(t.title)+'</button><small>'+esc(lineName(t))+' · '+esc(macroName(t))+'</small>'+(t.reference?'<small>'+esc(t.reference)+'</small>':'')+'</td><td>'+esc(ownerName(t))+'</td><td>'+esc(t.product||'—')+(t.evidence?'<small><a href="'+esc(t.evidence)+'" target="_blank" rel="noopener noreferrer">Evidencia ↗</a></small>':'')+'</td><td><small>Inicio: '+fmt(t.start)+'</small><b>'+fmt(t.due)+'</b></td><td>'+badge(t)+'</td><td><div class="progress-cell">'+t.progress+' %'+bar(t.progress)+'</div></td><td><span class="badge '+(t.priority==='Alta'?'high':'')+'">'+t.priority+'</span></td><td><button class="small-btn" data-action="edit-task" data-id="'+esc(t.id)+'">Editar</button><button class="small-btn" data-action="toggle-archive" data-id="'+esc(t.id)+'">'+(t.archived?'Restaurar':'Archivar')+'</button><button class="small-btn red" data-action="delete-task" data-id="'+esc(t.id)+'">Eliminar</button></td></tr>').join('')}
function drawTable(){const a=matchingTasks(),visibleIds=new Set(a.map(t=>t.id));selected=new Set([...selected].filter(id=>visibleIds.has(id)));const c=selected.size,all=a.length>0&&a.every(t=>selected.has(t.id));$('#table-area').innerHTML='<div class="table-count"><span>'+a.length+' actividades'+(c?' · '+c+' seleccionadas':'')+'</span><div class="actions">'+(c?btn('bulk-archive','Archivar selección')+btn('bulk-restore','Restaurar selección')+btn('bulk-delete','Eliminar selección','danger'):'')+'</div></div>'+(a.length?'<div class="table-scroll"><table><thead><tr><th><input type="checkbox" id="select-all" aria-label="Seleccionar todas" '+(all?'checked':'')+'></th><th>Actividad / macrotarea</th><th>Responsable</th><th>Producto</th><th>Fechas</th><th>Estado</th><th>Avance</th><th>Prioridad</th><th>Acciones</th></tr></thead><tbody>'+activityRows(a)+'</tbody></table></div>':empty('Sin actividades en esta vista','Crea una actividad o modifica los filtros.',btn('new-task','＋ Nueva actividad','primary')))}
function timeline(){const a=activeTasks().filter(t=>t.start&&t.due&&t.start<=year+'-12-31'&&t.due>=year+'-01-01').sort((a,b)=>a.start.localeCompare(b.start));const years=[...new Set([2027,...activeTasks().flatMap(t=>[t.start,t.due].filter(Boolean).map(d=>+d.slice(0,4)))])].sort((a,b)=>a-b);let html=heading('Cronograma','Distribución temporal de las actividades con fechas de inicio y entrega.','<select id="year" class="btn secondary" aria-label="Año">'+years.map(y=>option(String(y),y,String(year))).join('')+'</select>')+'<section class="card"><h2>Programación '+year+'</h2><p class="sub">Las barras representan los meses de ejecución. El tramo oscuro señala el avance registrado.</p>';if(!a.length)return html+empty('No hay actividades con fechas en '+year,'Agrega fechas de inicio y entrega para verlas en el cronograma.',btn('new-task','Crear actividad','primary'))+'</section>';html+='<div class="timeline-scroll"><div class="timeline"><div class="timeline-head">Actividad</div>'+MONTHS.map(m=>'<div class="timeline-month">'+m+'</div>').join('');for(const t of a){const s=t.start<year+'-01-01'?1:+t.start.slice(5,7),e=t.due>year+'-12-31'?12:+t.due.slice(5,7);html+='<button class="timeline-title" data-action="edit-task" data-id="'+esc(t.id)+'">'+esc(t.title)+'<small>'+esc(ownerName(t))+' · '+fmt(t.start)+' – '+fmt(t.due)+'</small></button><div class="timeline-lane"><div class="timeline-bar '+(isLate(t)?'late':t.status==='Finalizada'?'done':'')+'" style="grid-column:'+s+'/'+(e+1)+'" title="'+esc(t.title)+'"><span style="width:'+t.progress+'%"></span><b>'+t.progress+' %</b></div></div>'}return html+'</div></div></section>'}
function initials(name){return name.split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase()}
function teamPage(){const a=activeTasks();return heading('Equipo','Carga de trabajo, avances y responsabilidades por integrante.',btn('new-team','＋ Agregar integrante','primary'))+'<div class="team-grid">'+state.team.filter(p=>!p.archived).map(p=>{const own=a.filter(t=>t.ownerId===p.id);return '<article class="card team-card"><div class="team-title"><div class="avatar" style="background:'+p.color+'">'+esc(initials(p.name))+'</div><div><h2>'+esc(p.name)+'</h2><small>'+esc(p.role)+'</small></div></div><div class="bar-name"><span>Avance promedio</span><strong>'+(own.length?mean(own)+' %':'—')+'</strong></div>'+bar(mean(own),p.color)+'<div class="team-stats"><div><b>'+own.length+'</b><span>Asignadas</span></div><div><b>'+count(own,'Finalizada')+'</b><span>Finalizadas</span></div><div><b>'+own.filter(isLate).length+'</b><span>Vencidas</span></div></div><div class="actions">'+btn('owner-tasks','Ver actividades','secondary','data-id="'+esc(p.id)+'"')+btn('edit-team','Editar','soft','data-id="'+esc(p.id)+'"')+'</div></article>'}).join('')+(!state.team.some(p=>!p.archived)?empty('No hay integrantes activos','Agrega un integrante para asignarle actividades.',btn('new-team','Agregar','primary')):'')+'</div>'}
function periodTasks(a){if(period==='all')return a;const [y,kind,value]=period.split('-'),start=kind==='m'?+value:+value*3-2,end=kind==='m'?+value:+value*3;return a.filter(t=>t.due&&t.due.slice(0,4)===y&&+t.due.slice(5,7)>=start&&+t.due.slice(5,7)<=end)}
function indicators(){const a=periodTasks(activeTasks()),n=a.length;return heading('Indicadores','Seguimiento del cumplimiento, avance y registros con evidencia.','<select class="btn secondary" id="period" aria-label="Periodo">'+option('all','Todas las actividades',period)+[1,2,3,4].map(q=>option('2027-q-'+q,'Trimestre '+q+' · 2027',period)).join('')+MONTHS.map((m,i)=>option('2027-m-'+(i+1),m+' · 2027',period)).join('')+'</select>'+btn('csv-indicators','↓ Exportar actividades'))+'<div class="notice">Los meses y trimestres se calculan según la fecha de entrega prevista de cada actividad. El promedio de avance no está ponderado.</div><div class="metrics">'+metric('Cumplimiento',pct(count(a,'Finalizada'),n)+' %','Finalizadas / registradas','green','✓')+metric('Avance promedio',mean(a)+' %','Promedio simple de actividad','','↗')+metric('Vencimiento',pct(a.filter(isLate).length,n)+' %','Vencidas / registradas','red','!')+metric('Con evidencia',pct(a.filter(t=>t.evidence).length,n)+' %','Con enlace / registradas','','↗')+'</div><section class="card table-card"><div class="table-count"><strong>Consolidado por línea de trabajo</strong></div><div class="table-scroll"><table class="report-table"><thead><tr><th>Línea</th><th class="num">Total</th><th class="num">Finalizadas</th><th class="num">Vencidas</th><th class="num">Avance promedio</th></tr></thead><tbody>'+state.lines.filter(l=>!l.archived||a.some(t=>t.lineId===l.id)).map(l=>{const rows=a.filter(t=>t.lineId===l.id);return '<tr><td><span class="dot" style="background:'+l.color+'"></span> '+esc(l.name)+'</td><td class="num">'+rows.length+'</td><td class="num">'+count(rows,'Finalizada')+'</td><td class="num">'+rows.filter(isLate).length+'</td><td class="num">'+(rows.length?mean(rows)+' %':'—')+'</td></tr>'}).join('')+'</tbody></table></div></section>'}
function configActions(key,x){const type={lines:'line',macros:'macro',team:'team'}[key];return '<div class="config-actions"><button class="small-btn" data-action="edit-'+type+'" data-id="'+esc(x.id)+'">Editar</button><button class="small-btn" data-action="archive-entity" data-kind="'+key+'" data-id="'+esc(x.id)+'">'+(x.archived?'Restaurar':'Archivar')+'</button><button class="small-btn red" data-action="delete-entity" data-kind="'+key+'" data-id="'+esc(x.id)+'">Eliminar</button></div>'}
function configRow(key,x,subtitle){return '<div class="config-row">'+(x.color?'<span class="color-swatch" style="background:'+x.color+'"></span>':'')+'<div class="config-name"><strong>'+esc(x.name)+'</strong><small>'+esc(subtitle)+'</small></div>'+(x.archived?'<span class="badge archived">Archivado</span>':'')+configActions(key,x)+'</div>'}
function config(){const tabs=[['lines','Líneas de trabajo'],['macros','Macrotareas'],['team','Integrantes']];let html=heading('Configuración','Administra la estructura del tablero sin modificar el código.')+'<div class="config-tabs">'+tabs.map(([key,label])=>'<button data-action="config-tab" data-tab="'+key+'" class="'+(configTab===key?'active':'')+'">'+label+'</button>').join('')+'</div><div class="notice">Puedes archivar elementos asociados a actividades sin perder su histórico. La eliminación solo está disponible si no tienen registros vinculados.</div>';
 if(configTab==='lines'){html+='<section class="card"><div class="section-header"><h2>Líneas de trabajo · '+state.lines.length+'</h2>'+btn('new-line','＋ Nueva línea','primary')+'</div><div class="config-list">'+state.lines.map(x=>configRow('lines',x,state.macros.filter(m=>m.lineId===x.id&&!m.archived).length+' macrotareas activas · '+activeTasks().filter(t=>t.lineId===x.id).length+' actividades activas')).join('')+'</div></section>'}
 if(configTab==='macros'){html+='<div class="actions" style="margin-bottom:14px">'+btn('new-macro','＋ Nueva macrotarea','primary')+'</div>'+state.lines.map(l=>'<section class="card macro-group"><div class="group-header"><h3><span class="dot" style="background:'+l.color+'"></span>'+esc(l.name)+(l.archived?' (archivada)':'')+'</h3>'+(!l.archived?btn('new-macro','＋ Añadir','secondary','data-line="'+esc(l.id)+'"'):'')+'</div><div class="config-list">'+(state.macros.filter(m=>m.lineId===l.id).map(x=>configRow('macros',x,activeTasks().filter(t=>t.macroId===x.id).length+' actividades activas')).join('')||'<p class="sub" style="margin:0">Sin macrotareas definidas.</p>')+'</div></section>').join('')}
 if(configTab==='team'){html+='<section class="card"><div class="section-header"><h2>Integrantes · '+state.team.length+'</h2>'+btn('new-team','＋ Agregar integrante','primary')+'</div><div class="config-list">'+state.team.map(x=>configRow('team',x,x.role+' · '+activeTasks().filter(t=>t.ownerId===x.id).length+' actividades activas')).join('')+'</div></section>'}
 return html;
}
function dataPage(){return heading('Datos y respaldos','Carga, descarga y conserva tu información de seguimiento.')+'<div class="notice '+(!storageOK?'warn':'')+'"><strong>Almacenamiento local:</strong> '+(storageOK?'Los cambios de esta versión se guardan en este navegador. Descarga respaldos periódicos.':'El navegador no permite guardar. Descarga un respaldo inmediatamente.')+' <b>Los cambios no se sincronizan con el equipo.</b></div><div class="notice warn"><strong>Protege la información institucional.</strong> No subas respaldos con nombres, evidencias, datos personales o información interna a un repositorio público.</div>'+(legacy?'<div class="notice"><b>Se detectó una versión anterior del tablero.</b> Puedes importar las actividades antiguas sin reemplazar las actuales. '+btn('legacy','Revisar versión anterior')+'</div>':'')+'<div class="data-grid">'+[
 ['Respaldo completo','Descarga líneas, macrotareas, integrantes, actividades e histórico en un archivo JSON.',btn('json','↓ Descargar respaldo','primary')],
 ['Restaurar respaldo','Importa un JSON de esta versión para reemplazar los datos locales. También puedes importar un respaldo de la versión anterior para añadir sus actividades.',btn('import-backup','↑ Cargar JSON')],
 ['Configurar equipo','Carga el archivo de integrantes privados. Actualiza nombres y roles por identificador sin eliminar actividades ni publicar información.',btn('import-team','↑ Cargar equipo','primary')],
 ['Plantilla para Excel','Descarga una plantilla CSV compatible con Excel. Escribe las actividades y guárdala como CSV UTF-8.',btn('csv-template','↓ Descargar plantilla')],
 ['Carga masiva','Importa un CSV de actividades. Las líneas, macrotareas y responsables deben existir o estar vacíos cuando sean opcionales. Se añadirán registros; no reemplaza los actuales.',btn('import-csv','↑ Cargar CSV')],
 ['Reporte de gestión','Descarga un CSV de todas las actividades, incluidas las archivadas.',btn('csv-all','↓ Exportar reporte')],
 ['Restablecer estructura','Reemplaza los datos locales por la configuración inicial publicada. Descarga un respaldo primero.',btn('reset','Restablecer','danger')],
 ['Vaciar actividades','Conserva las líneas, macrotareas y el equipo; elimina las actividades activas y archivadas.',btn('clear-tasks','Vaciar actividades','danger')]
 ].map(([title,desc,action])=>'<article class="card"><h2>'+title+'</h2><p>'+desc+'</p>'+action+'</article>').join('')+'</div>'}
function goto(v){if(!VIEWS.includes(v))return;view=v;if(location.hash!=='#'+v)location.hash=v;render();window.scrollTo(0,0)}
function render(){for(const b of document.querySelectorAll('#nav button')){const yes=b.dataset.view===view;b.classList.toggle('active',yes);if(yes)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')}$('#page').innerHTML=({panel:dashboard,actividades:activities,cronograma:timeline,equipo:teamPage,indicadores:indicators,configuracion:config,datos:dataPage})[view]();if(view==='actividades')drawTable()}
const form=$('#modal-form'),modal=$('#modal');
function label(name,title,input,full=false){return '<label class="'+(full?'full':'')+'">'+esc(title)+input+'</label>'}
function input(name,value='',required=false,type='text',max=200,extra=''){return '<input type="'+type+'" name="'+name+'" value="'+esc(value)+'" '+(required?'required ':'')+'maxlength="'+max+'" '+extra+'>'}
function select(name,content,required=false,extra=''){return '<select name="'+name+'" '+(required?'required ':'')+extra+'>'+content+'</select>'}
function openModal(kind,id='',line=''){
 const key=({task:'tasks',line:'lines',macro:'macros',team:'team'})[kind];
 const old=id?get(key,id):null;if(id&&!old)return;
 editing={kind,id};
 const titles={task:'actividad',line:'línea de trabajo',macro:'macrotarea',team:'integrante'};
 $('#modal-title').textContent=(old?'Editar ':'Crear ')+titles[kind];$('#modal-subtitle').textContent='Los cambios se conservarán localmente.';$('#form-error').textContent='';
 let html='';
 if(kind==='task'){
  const start=today().startsWith('2027')?today():'';
  const t=old||{title:'',lineId:line||'',macroId:'',ownerId:'',priority:'Media',status:'Pendiente',start,due:'',progress:0,product:'',reference:'',evidence:'',notes:''};
  if(!state.lines.some(x=>!x.archived)&&!old){toast('Primero crea una línea de trabajo en Configuración.');return}
  html=label('title','Actividad / microtarea',input('title',t.title,true,'text',200,'placeholder="Describe la actividad"'),true)
  +label('lineId','Línea de trabajo',select('lineId',opts(activeOptions('lines',t.lineId),t.lineId,'Seleccionar línea'),true))
  +label('macroId','Macrotarea',select('macroId',opts(t.lineId?macrosFor(t.lineId,t.macroId):[],t.macroId,'Sin macrotarea')))
  +label('ownerId','Responsable',select('ownerId',opts(activeOptions('team',t.ownerId),t.ownerId,'Sin asignar')))
  +label('priority','Prioridad',select('priority',PRIORITY.map(p=>option(p,p,t.priority)).join('')))
  +label('start','Fecha de inicio',input('start',t.start,false,'date'))
  +label('due','Fecha de entrega',input('due',t.due,false,'date'))
  +label('status','Estado',select('status',STATUS.map(p=>option(p,p,t.status)).join('')))
  +label('progress','Avance (%)',input('progress',t.progress,true,'number',3,'min="0" max="100" step="1"'))
  +label('product','Producto verificable',input('product',t.product,false,'text',300),true)
  +label('reference','Referencia / obligación contractual',input('reference',t.reference,false,'text',240),true)
  +label('evidence','Enlace a evidencia (opcional)',input('evidence',t.evidence,false,'url',1000,'placeholder="https://..."'),true)
  +label('notes','Observaciones','<textarea name="notes" rows="3" maxlength="3000">'+esc(t.notes)+'</textarea>',true)
 }else if(kind==='line'){html=label('name','Nombre de la línea',input('name',old?.name||'',true,'text',120),true)+label('color','Color',input('color',old?.color||'#16697A',true,'color'))}
 else if(kind==='macro'){const lid=old?.lineId||line;html=label('lineId','Línea de trabajo',select('lineId',opts(activeOptions('lines',lid),lid,'Seleccionar línea'),true),true)+label('name','Nombre de la macrotarea',input('name',old?.name||'',true,'text',160),true)}
 else {html=label('name','Nombre del integrante',input('name',old?.name||'',true,'text',120),true)+label('role','Rol',input('role',old?.role||'',false,'text',160),true)+label('color','Color',input('color',old?.color||'#489FB5',true,'color'))}
 $('#modal-body').innerHTML='<div class="form-grid">'+html+'</div>';modal.showModal();const first=form.querySelector('input:not([type=hidden]),select');if(first)first.focus();
}
function closeModal(){modal.close();editing=null}
form.addEventListener('submit',e=>{e.preventDefault();if(!editing)return;try{const {kind,id}=editing,key={task:'tasks',line:'lines',macro:'macros',team:'team'}[kind],next=clone(state),old=id?next[key].find(x=>x.id===id):null,raw=Object.fromEntries(new FormData(form));const entry={...old,...raw,id:id||uid(),archived:old?.archived||false};
 if(kind==='task'){entry.progress=Number(raw.progress);entry.updated=new Date().toISOString();if(entry.status==='Pendiente')entry.progress=0;if(entry.status==='Finalizada')entry.progress=100}
 if(kind==='macro'&&old&&old.lineId!==entry.lineId&&next.tasks.some(t=>t.macroId===id))throw Error('Esta macrotarea tiene actividades asociadas. Reasigna primero esas actividades o conserva la línea actual.');
 if(old)next[key][next[key].findIndex(x=>x.id===id)]=entry;else next[key].push(entry);
 parseState(next);closeModal();save(next,'Registro guardado')
 }catch(err){$('#form-error').textContent=err.message}});
form.addEventListener('change',e=>{if(!editing||editing.kind!=='task')return;const f=form.elements;if(e.target.name==='lineId')f.macroId.innerHTML=opts(macrosFor(f.lineId.value,''),'','Sin macrotarea');if(e.target.name==='status'){if(f.status.value==='Finalizada')f.progress.value=100;else if(f.status.value==='Pendiente')f.progress.value=0;else if(+f.progress.value===100)f.progress.value=99}if(e.target.name==='progress'){const p=+f.progress.value;if(p===100)f.status.value='Finalizada';else if(p>0&&['Pendiente','Finalizada'].includes(f.status.value))f.status.value='En ejecución';else if(p===0&&f.status.value==='Finalizada')f.status.value='Pendiente'}});
modal.addEventListener('close',()=>editing=null);
function entityAction(kind,id,del){const x=get(kind,id);if(!x)return;const next=clone(state),entry=next[kind].find(z=>z.id===id);
 if(del){const used=kind==='lines'?state.macros.some(m=>m.lineId===id)||state.tasks.some(t=>t.lineId===id):kind==='macros'?state.tasks.some(t=>t.macroId===id):state.tasks.some(t=>t.ownerId===id);if(used){toast('No se puede eliminar: tiene registros asociados. Archívalo o reasigna sus registros.');return}if(!confirm('¿Eliminar '+x.name+' de forma permanente?'))return;next[kind]=next[kind].filter(z=>z.id!==id);save(next,'Registro eliminado')}
 else{if(!entry.archived&&kind==='lines'&&next.macros.some(m=>m.lineId===id&&!m.archived)){if(!confirm('¿Archivar la línea y sus macrotareas? Las actividades existentes se conservan.'))return;next.macros.filter(m=>m.lineId===id).forEach(m=>m.archived=true)}if(entry.archived&&kind==='macros'&&next.lines.find(l=>l.id===entry.lineId)?.archived){toast('Restaura primero la línea de trabajo.');return}entry.archived=!entry.archived;save(next,entry.archived?'Registro archivado':'Registro restaurado')}
}
function taskAction(ids,mode){const a=state.tasks.filter(t=>ids.includes(t.id));if(!a.length)return;if(mode==='delete'&&!confirm('¿Eliminar '+a.length+' actividad(es) de forma permanente?'))return;const next=clone(state);if(mode==='delete')next.tasks=next.tasks.filter(t=>!ids.includes(t.id));else next.tasks.filter(t=>ids.includes(t.id)).forEach(t=>t.archived=mode==='archive');selected.clear();save(next,mode==='delete'?'Actividades eliminadas':mode==='archive'?'Actividades archivadas':'Actividades restauradas')}
function download(name,content,type){const url=URL.createObjectURL(new Blob([content],{type}));const el=document.createElement('a');el.href=url;el.download=name;document.body.appendChild(el);el.click();el.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);toast('Archivo descargado.')}
const csvCols=['Línea de trabajo','Macrotarea','Actividad','Responsable','Prioridad','Inicio','Entrega','Estado','Avance (%)','Producto verificable','Referencia contractual','Evidencia','Observaciones','Archivada'];
const csvCell=x=>{let s=String(x??'');if(/^\s*[=+@-]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
function exportCSV(a,template=false){const rows=template?[]:a.map(t=>[lineName(t),t.macroId?macroName(t):'',t.title,t.ownerId?ownerName(t):'',t.priority,t.start,t.due,t.status,t.progress,t.product,t.reference,t.evidence,t.notes,t.archived?'Sí':'No']);const content=[csvCols,...rows].map(row=>row.map(csvCell).join(';')).join('\r\n');download(template?'plantilla-actividades-2027.csv':'reporte-gestion-2027.csv','\ufeff'+content,'text/csv;charset=utf-8')}
function parseCSV(text){
 text=text.replace(/^\ufeff/,'');const first=text.split(/\r?\n/,1)[0];const delim=first.includes(';')?';':',';
 const rows=[];let row=[],cell='',quote=false;
 for(let i=0;i<text.length;i++){const c=text[i];if(c==='"'){if(quote&&text[i+1]==='"'){cell+='"';i++}else if(quote||cell===''){quote=!quote}else cell+=c}else if(!quote&&c===delim){row.push(cell);cell=''}else if(!quote&&(c==='\r'||c==='\n')){row.push(cell);rows.push(row);row=[];cell='';if(c==='\r'&&text[i+1]==='\n')i++}else cell+=c}
 if(quote)throw Error('El CSV tiene comillas sin cerrar.');if(cell||row.length){row.push(cell);rows.push(row)}return rows.filter(r=>r.some(c=>c.trim()));
}
function csvDate(d){if(!d)return '';d=d.trim();const m=d.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);if(m)return m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0');return d}
function csvImport(text){const rows=parseCSV(text);if(rows.length<2)throw Error('El archivo no contiene actividades.');const headers=rows.shift().map(norm);const required=['linea de trabajo','actividad'];for(const h of required)if(!headers.includes(h))throw Error('Falta una columna obligatoria: '+h);if(rows.length>5000)throw Error('El archivo contiene demasiadas actividades.');const next=clone(state);
 for(let i=0;i<rows.length;i++){const r=rows[i];const val=h=>String(r[headers.indexOf(norm(h))]||'').trim();const l=next.lines.find(x=>!x.archived&&norm(x.name)===norm(val('Línea de trabajo')));if(!l)throw Error('Fila '+(i+2)+': línea de trabajo no encontrada.');const mn=val('Macrotarea'),on=val('Responsable'),macro=mn?next.macros.find(m=>m.lineId===l.id&&!m.archived&&norm(m.name)===norm(mn)):null,owner=on?next.team.find(p=>!p.archived&&norm(p.name)===norm(on)):null;if(mn&&!macro)throw Error('Fila '+(i+2)+': macrotarea no encontrada en esa línea.');if(on&&!owner)throw Error('Fila '+(i+2)+': responsable no encontrado.');const progressText=val('Avance (%)').replace('%','').replace(',','.');const progress=progressText?Number(progressText):0;if(!Number.isInteger(progress)||progress<0||progress>100)throw Error('Fila '+(i+2)+': avance inválido (de 0 a 100).');let status=STATUS.find(x=>norm(x)===norm(val('Estado')))||(!val('Estado')?(progress===100?'Finalizada':progress>0?'En ejecución':'Pendiente'):val('Estado'));const priority=PRIORITY.find(x=>norm(x)===norm(val('Prioridad')))||val('Prioridad')||'Media';next.tasks.push({id:uid(),title:val('Actividad'),lineId:l.id,macroId:macro?.id||'',ownerId:owner?.id||'',priority,status,start:csvDate(val('Inicio')),due:csvDate(val('Entrega')),progress:status==='Finalizada'?100:status==='Pendiente'?0:progress,product:val('Producto verificable'),reference:val('Referencia contractual'),evidence:val('Evidencia'),notes:val('Observaciones'),archived:norm(val('Archivada'))==='si',updated:new Date().toISOString()})}
 return parseState(next);
}
function importRoster(raw){if(!raw||raw.version!==2||raw.type!=='team-configuration'||!Array.isArray(raw.team))throw Error('Selecciona el archivo de configuración privada del equipo.');const next=clone(state);for(const p of raw.team){const index=next.team.findIndex(x=>x.id===p.id);if(index>=0)next.team[index]={...next.team[index],...p};else next.team.push(p)}return parseState(next)}
function migrateV1(raw){if(!raw||raw.version!==1||!Array.isArray(raw.tasks))throw Error('El respaldo anterior no es compatible.');const next=clone(state);for(const t of raw.tasks){if(!t||typeof t.title!=='string')throw Error('Registro anterior inválido.');let l=next.lines.find(l=>norm(l.name)===norm(t.line));if(!l){l={id:uid(),name:t.line||'Sin línea anterior',color:'#489FB5',archived:false};next.lines.push(l)}let m=next.macros.find(m=>m.lineId===l.id&&norm(m.name)===norm(t.macro));if(!m&&t.macro){m={id:uid(),lineId:l.id,name:t.macro,archived:false};next.macros.push(m)}let p=next.team.find(p=>norm(p.name)===norm(t.owner));if(!p&&t.owner){p={id:uid(),name:t.owner,role:'Migrado de versión anterior',color:'#489FB5',archived:false};next.team.push(p)}next.tasks.push({...t,id:uid(),lineId:l.id,macroId:m?.id||'',ownerId:p?.id||'',archived:false})}return parseState(next)}
function pick(mode){importMode=mode;$('#import-file').accept=mode==='csv'?'.csv,text/csv':'.json,application/json';$('#import-file').click()}
$('#import-file').addEventListener('change',async e=>{const f=e.target.files[0];try{if(!f)return;if(f.size>12*1024*1024)throw Error('El archivo excede 12 MB.');const content=await f.text();let next,decision;if(importMode==='csv'){next=csvImport(content);decision='¿Añadir '+(next.tasks.length-state.tasks.length)+' actividades?'}else{const raw=JSON.parse(content);if(importMode==='team'){next=importRoster(raw);decision='¿Actualizar la configuración local del equipo?'}else if(raw.version===1){next=migrateV1(raw);decision='¿Añadir '+raw.tasks.length+' actividades de la versión anterior?'}else{next=parseState(raw);decision='¿Reemplazar por completo los datos guardados en este navegador?'}}if(confirm(decision)){filters={q:'',line:'',macro:'',owner:'',status:'',archive:'active'};selected.clear();save(next,'Datos importados')}}catch(err){toast('No se pudo importar: '+err.message)}finally{e.target.value=''}});
document.addEventListener('input',e=>{if(e.target.id==='search'){filters.q=e.target.value;drawTable()}});
document.addEventListener('change',e=>{const el=e.target;if(el.id==='year'){year=+el.value;render();return}if(el.id==='period'){period=el.value;render();return}const key=({'filter-line':'line','filter-macro':'macro','filter-owner':'owner','filter-status':'status','filter-archive':'archive'})[el.id];if(key){filters[key]=el.value;if(key==='line'){filters.macro='';$('#filter-macro').innerHTML=opts(macrosFor(filters.line,'',true),'','Todas las macrotareas')}drawTable();return}if(el.id==='select-all'){selected=el.checked?new Set(matchingTasks().map(t=>t.id)):new Set();drawTable();return}if(el.dataset.check){if(el.checked)selected.add(el.dataset.check);else selected.delete(el.dataset.check);drawTable()}});
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const {action,id,kind,tab,line}=b.dataset;if(!action&&b.dataset.view){goto(b.dataset.view);return}if(!action)return;
 if(action==='nav'){goto(b.dataset.view);return}
 if(action==='config-tab'){configTab=tab;render();return}
 if(action==='close-modal'){closeModal();return}
 if(/^(new|edit)-(task|line|macro|team)$/.test(action)){openModal(action.split('-')[1],id||'',line||'');return}
 if(action==='owner-tasks'){filters={q:'',line:'',macro:'',owner:id,status:'',archive:'active'};goto('actividades');return}
 if(action==='clear-filters'){filters={q:'',line:'',macro:'',owner:'',status:'',archive:'active'};selected.clear();render();return}
 if(action==='archive-entity'||action==='delete-entity'){entityAction(kind,id,action==='delete-entity');return}
 if(action==='toggle-archive'){taskAction([id],get('tasks',id)?.archived?'restore':'archive');return}
 if(action==='delete-task'){taskAction([id],'delete');return}
 if(action.startsWith('bulk-')){taskAction([...selected],action.split('-')[1]);return}
 if(action==='csv-all'){exportCSV(state.tasks);return}
 if(action==='csv-filter'){exportCSV(matchingTasks());return}
 if(action==='csv-indicators'){exportCSV(periodTasks(activeTasks()));return}
 if(action==='csv-template'){exportCSV([],true);return}
 if(action==='json'){download('respaldo-gestion-2027.json',JSON.stringify(state,null,2),'application/json');return}
 if(action==='import-backup'){pick('backup');return}
 if(action==='import-team'){pick('team');return}
 if(action==='import-csv'){pick('csv');return}
 if(action==='clear-tasks'){if(confirm('¿Eliminar todas las actividades activas y archivadas? Las líneas y los integrantes se conservarán.')){const next=clone(state);next.tasks=[];selected.clear();save(next,'Actividades eliminadas')}return}
 if(action==='reset'){if(confirm('¿Restablecer la configuración inicial? Se eliminarán los cambios y las actividades locales.')){try{published=await loadPublished();selected.clear();filters={q:'',line:'',macro:'',owner:'',status:'',archive:'active'};save(published,'Configuración restablecida')}catch(err){toast(err.message)}}return}
 if(action==='legacy'&&legacy){try{const next=migrateV1(legacy);if(confirm('Se añadirán '+legacy.tasks.length+' actividades anteriores. La versión anterior incluía datos de ejemplo; impórtalos solo si los necesitas.')){save(next,'Actividades anteriores importadas');legacy=null;render()}}catch(err){toast(err.message)}}
});
window.addEventListener('hashchange',()=>{const v=location.hash.slice(1);if(VIEWS.includes(v)&&v!==view){view=v;render()}});
async function loadPublished(){if(location.protocol==='file:')return parseState(DEFAULT_DATA);const res=await fetch('datos.json',{cache:'no-store'});if(!res.ok)throw Error('No se pudo cargar datos.json.');return parseState(await res.json())}
async function init(){try{published=await loadPublished()}catch{published=parseState(DEFAULT_DATA);toast('No se pudo leer datos.json. Se cargó la estructura incluida.')}state=published;try{const saved=localStorage.getItem(KEY);if(saved)state=parseState(JSON.parse(saved));for(const k of LEGACY_KEYS){const old=localStorage.getItem(k);if(old){const raw=JSON.parse(old);if(raw.version===1&&Array.isArray(raw.tasks)&&raw.tasks.length){legacy=raw;break}}}}catch{storageOK=false;toast('No se pudo leer el almacenamiento previo; revisa Datos y respaldos.')}view=VIEWS.includes(location.hash.slice(1))?location.hash.slice(1):'panel';render()}
init();
