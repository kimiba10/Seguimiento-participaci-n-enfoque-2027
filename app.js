'use strict';
const INITIAL_DATA = {
  "version": 1,
  "year": 2027,
  "demo": true,
  "tasks": [
    {"id":"DEMO-001","line":"Participación ciudadana","macro":"Planeación del PIPC","title":"Actualizar el plan institucional de participación","owner":"Equipo de participación","priority":"Alta","status":"En ejecución","start":"2027-01-12","due":"2027-02-12","progress":65,"product":"Plan de participación actualizado","reference":"PIPC 2027","evidence":"","notes":"Ejemplo de avance de formulación."},
    {"id":"DEMO-002","line":"Colaboración e innovación","macro":"Diálogos ciudadanos","title":"Preparar la ruta metodológica de diálogo territorial","owner":"Equipo de participación","priority":"Alta","status":"En revisión","start":"2027-02-01","due":"2027-03-05","progress":85,"product":"Ruta metodológica y herramientas","reference":"Hito de gestión","evidence":"","notes":""},
    {"id":"DEMO-003","line":"Colaboración e innovación","macro":"Diálogos ciudadanos","title":"Realizar el primer diálogo ciudadano","owner":"Equipo de participación","priority":"Media","status":"Pendiente","start":"2027-03-10","due":"2027-04-16","progress":0,"product":"Informe y registro de compromisos","reference":"","evidence":"","notes":""},
    {"id":"DEMO-004","line":"Enfoque diferencial","macro":"Concertación poblacional","title":"Consolidar la matriz de seguimiento a compromisos","owner":"Equipo diferencial","priority":"Alta","status":"En ejecución","start":"2027-01-15","due":"2027-02-26","progress":40,"product":"Matriz de compromisos actualizada","reference":"","evidence":"","notes":""},
    {"id":"DEMO-005","line":"Enfoque diferencial","macro":"Sensibilización","title":"Implementar la primera jornada de formación","owner":"Equipo diferencial","priority":"Media","status":"Pendiente","start":"2027-03-01","due":"2027-03-31","progress":0,"product":"Memoria de jornada y evaluación","reference":"","evidence":"","notes":""},
    {"id":"DEMO-006","line":"Rendición de cuentas","macro":"Rendición de cuentas local","title":"Identificar territorios, actores y temáticas","owner":"Liderazgo","priority":"Alta","status":"Finalizada","start":"2027-01-08","due":"2027-02-05","progress":100,"product":"Matriz de priorización territorial","reference":"Hito de gestión","evidence":"","notes":"Registro ilustrativo, no corresponde a una actividad ejecutada."},
    {"id":"DEMO-007","line":"Rendición de cuentas","macro":"Rendición de cuentas local","title":"Desarrollar el primer espacio local de rendición de cuentas","owner":"Equipo de participación","priority":"Alta","status":"Pendiente","start":"2027-04-01","due":"2027-05-28","progress":0,"product":"Informe de resultados y compromisos","reference":"","evidence":"","notes":""},
    {"id":"DEMO-008","line":"Seguimiento institucional","macro":"Monitoreo de la gestión","title":"Consolidar el seguimiento de actividades y productos","owner":"Liderazgo","priority":"Media","status":"En ejecución","start":"2027-01-15","due":"2027-03-31","progress":50,"product":"Reporte trimestral de gestión","reference":"Seguimiento interno","evidence":"","notes":""},
    {"id":"DEMO-009","line":"Enfoque diferencial","macro":"Mentorías académicas","title":"Revisar herramientas de acompañamiento a mentorías","owner":"Equipo diferencial","priority":"Media","status":"Finalizada","start":"2027-01-10","due":"2027-02-10","progress":100,"product":"Herramienta metodológica revisada","reference":"","evidence":"","notes":"Registro ilustrativo."},
    {"id":"DEMO-010","line":"Seguimiento institucional","macro":"Medición de gestión","title":"Preparar instrumento de percepción ciudadana","owner":"Liderazgo","priority":"Baja","status":"Pendiente","start":"2027-09-01","due":"2027-11-30","progress":0,"product":"Instrumento de medición","reference":"","evidence":"","notes":""}
  ]
};
const STORAGE_KEY='gestion2027.v1:'+location.pathname.replace(/index\.html$/,'');
const $=sel=>document.querySelector(sel);
const statuses=['Pendiente','En ejecución','En revisión','Finalizada'];
const priorities=['Baja','Media','Alta'];
const colors=['#b7c6d2','#0b888b','#e6ae53','#55a97d'];
const linesDefault=['Participación ciudadana','Enfoque diferencial','Rendición de cuentas','Colaboración e innovación','Seguimiento institucional'];
const ownersDefault=['Liderazgo','Equipo de participación','Equipo diferencial'];
const fieldLimits={title:180,line:100,macro:120,owner:80,product:250,reference:180,evidence:1000,notes:2000};
const viewNames=['panel','actividades','cronograma','equipo','indicadores','datos'];
const months=['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
let tasks=[],view='panel',filters={q:'',line:'',owner:'',status:''},timelineYear=2027,toastTimer;
let localAvailable=true, source='Datos de ejemplo', publishedData=INITIAL_DATA;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=x=>JSON.parse(JSON.stringify(x));
const normalize=x=>String(x??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const dateValid=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&!Number.isNaN(Date.parse(d+'T00:00:00Z'))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d;
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Bogota',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const fmt=d=>dateValid(d)?d.slice(8,10)+'/'+d.slice(5,7)+'/'+d.slice(0,4):'—';
const late=t=>t.status!=='Finalizada'&&t.due<today();
const avg=a=>a.length?Math.round(a.reduce((sum,t)=>sum+t.progress,0)/a.length):0;
const count=(a,s)=>a.filter(t=>t.status===s).length;
const unique=(arr)=>[...new Set(arr.filter(Boolean))].sort((a,b)=>a.localeCompare(b,'es'));
const lines=()=>unique(tasks.map(t=>t.line));
const owners=()=>unique(tasks.map(t=>t.owner));
const group=(key,value)=>tasks.filter(t=>t[key]===value);
const statusClass=s=>({'En ejecución':'running','En revisión':'review','Finalizada':'done'}[s]||'');
const badge=t=>'<span class="badge '+statusClass(t.status)+'">'+esc(t.status)+'</span>'+(late(t)?' <span class="badge late">Vencida</span>':'');
const bar=v=>'<div class="track" role="img" aria-label="'+v+' % de avance"><span style="width:'+v+'%"></span></div>';
const empty=html=>'<div class="no-data">'+(html||'Aún no hay actividades.')+'</div>';
const option=(value,label,current)=>'<option value="'+esc(value)+'"'+(value===current?' selected':'')+'>'+esc(label)+'</option>';
const opts=(items,current,label)=>option('',label,current)+items.map(x=>option(x,x,current)).join('');
function validUrl(v){if(!v)return true;try{return ['https:','http:'].includes(new URL(v).protocol)}catch{return false}}
function validate(data){
 if(!data||data.version!==1||!Array.isArray(data.tasks)||data.tasks.length>5000)throw Error('El archivo debe contener una lista de actividades (versión 1, hasta 5.000 registros).');
 const ids=new Set();
 return data.tasks.map((raw,i)=>{
  if(!raw||typeof raw!=='object')throw Error('Registro '+(i+1)+' no válido.');
  if(typeof raw.id!=='string'||!raw.id||raw.id.length>100||ids.has(raw.id))throw Error('Identificador no válido o duplicado en registro '+(i+1)+'.');
  ids.add(raw.id);
  const t={id:raw.id};
  for(const [k,max] of Object.entries(fieldLimits)){if(raw[k]!=null&&typeof raw[k]!=='string')throw Error('Campo '+k+' no válido en registro '+(i+1)+'.');t[k]=(raw[k]||'').trim();if(t[k].length>max)throw Error('Campo '+k+' demasiado largo.');}
  if(!t.title||!t.line||!t.macro||!t.owner)throw Error('Falta actividad, línea, macrotarea o responsable en registro '+(i+1)+'.');
  if(!dateValid(raw.start)||!dateValid(raw.due)||raw.start>raw.due)throw Error('Fechas inválidas en registro '+(i+1)+'.');
  if(!statuses.includes(raw.status)||!priorities.includes(raw.priority)||!Number.isInteger(raw.progress)||raw.progress<0||raw.progress>100)throw Error('Estado, prioridad o avance no válido en registro '+(i+1)+'.');
  if((raw.status==='Finalizada')!==(raw.progress===100)||(raw.status==='Pendiente'&&raw.progress!==0))throw Error('El estado y avance no coinciden en registro '+(i+1)+'.');
  if(!validUrl(t.evidence))throw Error('Enlace de evidencia no válido en registro '+(i+1)+'.');
  return {...t,start:raw.start,due:raw.due,status:raw.status,priority:raw.priority,progress:raw.progress,updated:typeof raw.updated==='string'?raw.updated:''};
 });
}
function notify(message){const el=$('#toast');el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),4000)}
function persist(){
 try{localStorage.setItem(STORAGE_KEY,JSON.stringify({version:1,year:2027,tasks,source}));localAvailable=true;return true}
 catch{localAvailable=false;notify('No se pudo guardar en este navegador. Descarga un respaldo JSON antes de cerrar.');return false}
}
function saveNotice(message){if(persist())notify(message+' · Guardado en este navegador.')}
function pageHead(title,subtitle,actions=''){return '<div class="page-head"><div><p class="eyebrow">SEGUIMIENTO A LA GESTIÓN · 2027</p><h1>'+esc(title)+'</h1><p>'+esc(subtitle)+'</p></div>'+ (actions?'<div class="actions">'+actions+'</div>':'')+'</div>'}
function metric(label,value,caption,cls,icon){return '<article class="card metric '+cls+'"><span class="symbol" aria-hidden="true">'+icon+'</span><div class="label">'+esc(label)+'</div><strong>'+esc(value)+'</strong><small>'+esc(caption)+'</small></article>'}
function metrics(a){
 const done=count(a,'Finalizada'), inProgress=count(a,'En ejecución')+count(a,'En revisión'), overdue=a.filter(late).length;
 return '<div class="metrics">'+metric('Actividades registradas',a.length,'Total en el tablero','','☷')+metric('Finalizadas',done,a.length?Math.round(done/a.length*100)+' % de cumplimiento':'Sin actividades','green','✓')+metric('En ejecución / revisión',inProgress,count(a,'Pendiente')+' pendientes','teal','↗')+metric('Vencidas',overdue,'Sin finalizar y fuera de plazo','red','!')+'</div>';
}
function lineBars(){
 return lines().map(name=>{const a=group('line',name),v=avg(a);return '<div class="bar-row"><div class="bar-label"><span>'+esc(name)+'</span><strong>'+v+' %</strong></div>'+bar(v)+'<span class="bar-detail">'+count(a,'Finalizada')+' de '+a.length+' finalizadas</span></div>'}).join('')||empty();
}
function stateRing(){
 let end=0;
 const parts=statuses.map((s,i)=>{let start=end;end+=tasks.length?count(tasks,s)/tasks.length*100:0;return colors[i]+' '+start+'% '+end+'%'});
 const background=tasks.length?'conic-gradient('+parts.join(',')+')':'#e8eef2';
 return '<div class="ring-layout"><div class="ring" style="background:'+background+'" role="img" aria-label="Distribución de estados"><div class="ring-center"><b>'+tasks.length+'</b><small>actividades</small></div></div><div class="legend">'+statuses.map((s,i)=>'<div class="legend-row"><span class="dot" style="background:'+colors[i]+'"></span><span>'+s+'</span><b>'+count(tasks,s)+'</b></div>').join('')+'</div></div>';
}
function taskSummary(a){
 return a.map(t=>'<div class="task-summary"><div class="date-tile"><strong>'+esc(t.due.slice(8))+'</strong><small>'+months[Number(t.due.slice(5,7))-1]+'</small></div><div class="task-info"><button data-edit="'+esc(t.id)+'">'+esc(t.title)+'</button><small>'+esc(t.owner)+' · '+esc(fmt(t.due))+'</small></div>'+badge(t)+'</div>').join('')||empty('No hay entregas pendientes.');
}
function dashboard(){
 const due=tasks.filter(t=>t.status!=='Finalizada').sort((a,b)=>a.due.localeCompare(b.due)).slice(0,5);
 return pageHead('Panel general','Visualiza los avances, compromisos y próximas entregas de tu equipo.','<button class="btn secondary" data-action="csv">↓ Exportar reporte</button>')+metrics(tasks)+'<div class="dashboard-grid"><section class="card"><h2>Avance por línea de trabajo</h2><p class="sub">Promedio simple del avance registrado por actividad.</p><div class="bar-list">'+lineBars()+'</div></section><section class="card"><h2>Estado de las actividades</h2><p class="sub">Distribución de actividades por estado.</p>'+stateRing()+'</section></div><section class="card"><div class="section-head"><h2>Entregas pendientes más próximas</h2><button class="mini-link" data-nav="actividades">Ver actividades →</button></div><div class="task-list">'+taskSummary(due)+'</div></section>';
}
function filtered(){
 const q=normalize(filters.q);
 return tasks.filter(t=>(!q||normalize([t.title,t.line,t.macro,t.owner,t.product,t.reference,t.notes].join(' ')).includes(q))&&(!filters.line||t.line===filters.line)&&(!filters.owner||t.owner===filters.owner)&&(!filters.status||(filters.status==='Vencida'?late(t):t.status===filters.status))).sort((a,b)=>a.due.localeCompare(b.due)||a.title.localeCompare(b.title,'es'));
}
function tableRows(a){
 return a.map(t=>'<tr><td><button class="task-name" data-edit="'+esc(t.id)+'">'+esc(t.title)+'</button><small>'+esc(t.macro)+' · '+esc(t.line)+'</small>'+ (t.reference?'<small>'+esc(t.reference)+'</small>':'')+'</td><td>'+esc(t.owner)+'</td><td>'+esc(t.product||'—')+(t.evidence?'<small><a href="'+esc(t.evidence)+'" target="_blank" rel="noopener noreferrer">Abrir evidencia ↗</a></small>':'')+'</td><td><small>Inicio: '+fmt(t.start)+'</small><strong>'+fmt(t.due)+'</strong></td><td>'+badge(t)+'</td><td><div class="smallprogress"><span>'+t.progress+' %</span>'+bar(t.progress)+'</div></td><td><span class="badge '+(t.priority==='Alta'?'priority-high':'')+'">'+esc(t.priority)+'</span></td><td><button class="mini-link" data-edit="'+esc(t.id)+'">Editar</button></td></tr>').join('');
}
function renderTaskTable(){
 const a=filtered();
 $('#taskTable').innerHTML='<div class="table-count">'+a.length+' de '+tasks.length+' actividades</div><div class="table-scroll"><table><thead><tr><th>Actividad / macrotarea</th><th>Responsable</th><th>Producto</th><th>Fechas</th><th>Estado</th><th>Avance</th><th>Prioridad</th><th>Acción</th></tr></thead><tbody>'+tableRows(a)+'</tbody></table></div>'+(!a.length?empty('No hay actividades con estos filtros.'): '');
}
function activities(){
 return pageHead('Actividades','Gestiona macrotareas, microtareas, responsables y productos.','<button class="btn secondary" data-action="csv-filter">↓ Exportar vista</button>')+'<div class="toolbar"><input id="searchTasks" type="search" placeholder="Buscar actividad, producto..." aria-label="Buscar actividades" value="'+esc(filters.q)+'"><select id="filterLine" aria-label="Filtrar línea">'+opts(lines(),filters.line,'Todas las líneas')+'</select><select id="filterOwner" aria-label="Filtrar responsable">'+opts(owners(),filters.owner,'Todos los responsables')+'</select><select id="filterStatus" aria-label="Filtrar estado">'+opts([...statuses,'Vencida'],filters.status,'Todos los estados')+'</select><button class="btn secondary" data-action="clear-filters">Limpiar</button></div><section class="card table-card" id="taskTable"></section>';
}
function timeline(){
 const y=timelineYear,first=y+'-01-01',last=y+'-12-31';
 const a=tasks.filter(t=>t.start<=last&&t.due>=first).sort((a,b)=>a.start.localeCompare(b.start));
 const years=unique(['2027',...tasks.flatMap(t=>[t.start.slice(0,4),t.due.slice(0,4)])]);
 let html=pageHead('Cronograma','Consulta la programación anual de actividades y fechas de entrega.','<select class="btn secondary" id="timelineYear" aria-label="Año">'+years.map(x=>option(x,x,String(y))).join('')+'</select>')+'<section class="card"><h2>Programación '+y+'</h2><p class="sub">Cada barra representa el intervalo mensual de la actividad. El tramo más oscuro indica el avance registrado.</p><div class="timeline-wrap"><div class="timeline"><div class="timeline-head">Actividad</div>'+months.map(m=>'<div class="timeline-month">'+m+'</div>').join('');
 for(const t of a){const start=t.start<first?1:Number(t.start.slice(5,7)),end=t.due>last?12:Number(t.due.slice(5,7));html+='<button class="timeline-title" data-edit="'+esc(t.id)+'">'+esc(t.title)+'<small>'+fmt(t.start)+' – '+fmt(t.due)+'</small></button><div class="timeline-grid"><div class="timeline-bar '+(late(t)?'late':t.status==='Finalizada'?'done':'')+'" style="grid-column:'+start+'/'+(end+1)+'" title="'+esc(t.title)+' · '+t.progress+' %"><span style="width:'+t.progress+'%"></span><b>'+t.progress+' %</b></div></div>'}
 return html+'</div></div>'+(!a.length?empty('No hay actividades programadas para este año.'):'')+'</section>';
}
function team(){
 return pageHead('Equipo','Consulta la carga de trabajo y el progreso por responsable.')+'<div class="team-grid">'+(owners().map(o=>{const a=group('owner',o),letter=o.split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();return '<article class="card"><div class="team-head"><div class="avatar">'+esc(letter)+'</div><div><h2>'+esc(o)+'</h2><p>Responsable de actividades</p></div></div><div class="bar-label"><span>Avance promedio</span><strong>'+avg(a)+' %</strong></div>'+bar(avg(a))+'<div class="team-stats"><div><strong>'+a.length+'</strong><span>Asignadas</span></div><div><strong>'+count(a,'Finalizada')+'</strong><span>Finalizadas</span></div><div><strong>'+a.filter(late).length+'</strong><span>Vencidas</span></div></div><button class="btn secondary" data-owner="'+esc(o)+'">Ver actividades</button></article>'}).join('')||empty())+'</div>';
}
function indicators(){
 const total=tasks.length,done=count(tasks,'Finalizada'),overdue=tasks.filter(late).length, evidence=tasks.filter(t=>t.evidence).length;
 return pageHead('Indicadores','Medición de la gestión basada en las actividades registradas.','<button class="btn secondary" data-action="csv">↓ Exportar reporte</button>')+'<div class="metrics">'+metric('Cumplimiento',total?Math.round(done/total*100)+' %':'0 %','Finalizadas / registradas','green','✓')+metric('Avance promedio',avg(tasks)+' %','Promedio simple de avance','teal','↗')+metric('Vencimiento',total?Math.round(overdue/total*100)+' %':'0 %','Vencidas / registradas','red','!')+metric('Con evidencia',total?Math.round(evidence/total*100)+' %':'0 %','Con enlace / registradas','','↗')+'</div><section class="card table-card"><div class="table-count"><strong>Consolidado por línea de trabajo</strong></div><div class="table-scroll"><table class="report-table"><thead><tr><th>Línea de trabajo</th><th class="num">Total</th><th class="num">Finalizadas</th><th class="num">Vencidas</th><th class="num">Avance medio</th></tr></thead><tbody>'+lines().map(l=>{const a=group('line',l);return '<tr><td>'+esc(l)+'</td><td class="num">'+a.length+'</td><td class="num">'+count(a,'Finalizada')+'</td><td class="num">'+a.filter(late).length+'</td><td class="num">'+avg(a)+' %</td></tr>'}).join('')+'</tbody></table></div>'+(!total?empty():'')+'</section>';
}
function dataPage(){
 return pageHead('Datos y respaldo','Administra el respaldo y la carga de archivos de seguimiento.')+'<div class="notice"><strong>Origen de los datos:</strong> '+esc(source)+'. '+tasks.length+' actividades. '+(localAvailable?'El tablero guarda los cambios en este navegador; no se sincronizan automáticamente con otras personas.':'No se puede confirmar el guardado local; descarga un respaldo.')+'</div><div class="notice warn"><strong>Privacidad:</strong> GitHub Pages es público por defecto. Publica únicamente datos ficticios o información expresamente autorizada. No publiques evidencias privadas, nombres de beneficiarios ni credenciales.</div><div class="data-grid"><article class="card"><h2>Descargar respaldo</h2><p>Descarga todas las actividades en formato JSON. Puedes cargar este archivo posteriormente para conservar los cambios.</p><button class="btn primary" data-action="json">↓ Descargar JSON</button></article><article class="card"><h2>Cargar respaldo</h2><p>Importa un archivo JSON generado por este tablero. La importación reemplaza las actividades actuales.</p><button class="btn secondary" data-action="import">↑ Importar JSON</button></article><article class="card"><h2>Exportar a Excel</h2><p>Descarga un CSV de las actividades, compatible con Excel, para hacer reportes y análisis adicionales.</p><button class="btn secondary" data-action="csv">↓ Descargar CSV</button></article><article class="card"><h2>Recargar datos publicados</h2><p>Reemplaza tus cambios locales por los datos de <code>datos.json</code> disponibles en el repositorio, o por los ejemplos incluidos si abriste el archivo sin servidor.</p><button class="btn secondary" data-action="published">Recargar datos</button></article><article class="card"><h2>Empezar desde cero</h2><p>Elimina todas las actividades de este navegador para configurar tu propio tablero. Te recomendamos descargar un respaldo antes.</p><button class="btn danger" data-action="clear-all">Vaciar tablero</button></article></div>';
}
function goto(v){if(!viewNames.includes(v))return;view=v;if(location.hash!=='#'+v)location.hash=v;render();window.scrollTo(0,0)}
function render(){
 for(const button of document.querySelectorAll('#nav button')){const active=button.dataset.view===view;button.classList.toggle('active',active);if(active)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current')}
 const f={panel:dashboard,actividades:activities,cronograma:timeline,equipo:team,indicadores:indicators,datos:dataPage};
 $('#page').innerHTML=f[view]();
 if(view==='actividades'){
  renderTaskTable();
  $('#searchTasks').addEventListener('input',e=>{filters.q=e.target.value;renderTaskTable()});
  for(const [id,key] of [['filterLine','line'],['filterOwner','owner'],['filterStatus','status']])$('#'+id).addEventListener('change',e=>{filters[key]=e.target.value;renderTaskTable()});
 }
 if(view==='cronograma')$('#timelineYear').addEventListener('change',e=>{timelineYear=Number(e.target.value);render()});
}
const form=$('#taskForm'),editor=$('#editor');
function openEditor(id){
 const found=id?tasks.find(t=>t.id===id):null;
 if(id&&!found)return;
 form.reset();$('#formError').textContent='';
 $('#modalTitle').textContent=found?'Editar actividad':'Nueva actividad';
 $('#deleteTask').hidden=!found;
 $('#lineOptions').innerHTML=unique([...linesDefault,...lines()]).map(x=>'<option value="'+esc(x)+'"></option>').join('');
 $('#ownerOptions').innerHTML=unique([...ownersDefault,...owners()]).map(x=>'<option value="'+esc(x)+'"></option>').join('');
 const start=today().startsWith('2027')?today():'2027-01-01';
 const t=found||{id:'',title:'',line:'',macro:'',owner:'',priority:'Media',status:'Pendiente',start,due:start,progress:0,product:'',reference:'',evidence:'',notes:''};
 for(const key of Object.keys(t))if(form.elements.namedItem(key))form.elements.namedItem(key).value=t[key]??'';
 editor.showModal();form.elements.title.focus();
}
function closeEditor(){editor.close()}
form.elements.status.addEventListener('change',()=>{if(form.elements.status.value==='Finalizada')form.elements.progress.value=100;else if(form.elements.status.value==='Pendiente')form.elements.progress.value=0;else if(Number(form.elements.progress.value)===100)form.elements.progress.value=99});
form.elements.progress.addEventListener('change',()=>{const n=Number(form.elements.progress.value);if(n===100)form.elements.status.value='Finalizada';else if(n>0&&['Pendiente','Finalizada'].includes(form.elements.status.value))form.elements.status.value='En ejecución';else if(n===0&&form.elements.status.value==='Finalizada')form.elements.status.value='Pendiente'});
form.addEventListener('submit',e=>{
 e.preventDefault();const raw=Object.fromEntries(new FormData(form));raw.id=raw.id||(globalThis.crypto?.randomUUID?.()||'ACT-'+Date.now()+'-'+Math.random().toString(36).slice(2));raw.progress=Number(raw.progress);raw.updated=new Date().toISOString();
 if(raw.status==='Finalizada')raw.progress=100;
 if(raw.status==='Pendiente')raw.progress=0;
 try{const t=validate({version:1,tasks:[raw]})[0];const i=tasks.findIndex(x=>x.id===t.id);if(i>=0)tasks[i]=t;else tasks.push(t);saveNotice('Actividad guardada');closeEditor();render()}catch(err){$('#formError').textContent=err.message}
});
$('#deleteTask').addEventListener('click',()=>{const id=form.elements.id.value;if(id&&confirm('¿Eliminar esta actividad? Esta acción no se puede deshacer sin un respaldo.')){tasks=tasks.filter(t=>t.id!==id);saveNotice('Actividad eliminada');closeEditor();render()}});
$('#newTask').addEventListener('click',()=>openEditor());
$('#closeModal').addEventListener('click',closeEditor);$('#cancelModal').addEventListener('click',closeEditor);
function download(name,content,type){const url=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
function exportJson(){download('datos.json',JSON.stringify({version:1,year:2027,demo:false,tasks},null,2),'application/json');notify('Respaldo JSON descargado.')}
const csvCell=value=>{let s=String(value??'');if(/^[\s]*[=+@-]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
function exportCSV(a){
 const cols=[['Línea','line'],['Macrotarea','macro'],['Actividad','title'],['Responsable','owner'],['Prioridad','priority'],['Inicio','start'],['Entrega','due'],['Estado','status'],['Avance (%)','progress'],['Producto','product'],['Referencia','reference'],['Evidencia','evidence'],['Observaciones','notes'],['Vencida',t=>late(t)?'Sí':'No']];
 const csv=[cols.map(x=>csvCell(x[0])).join(';'),...a.map(t=>cols.map(x=>csvCell(typeof x[1]==='function'?x[1](t):t[x[1]])).join(';'))].join('\r\n');
 download('reporte-gestion-2027.csv','\ufeff'+csv,'text/csv;charset=utf-8');notify('Reporte CSV descargado.');
}
async function getPublished(){
 if(location.protocol==='file:')return clone(INITIAL_DATA);
 const res=await fetch('datos.json',{cache:'no-store'});
 if(!res.ok)throw Error('No se pudo leer datos.json.');
 const data=await res.json();validate(data);return data;
}
$('#importFile').addEventListener('change',async e=>{
 const file=e.target.files[0];if(!file)return;
 try{if(file.size>10*1024*1024)throw Error('El archivo supera 10 MB.');const data=JSON.parse(await file.text()),validated=validate(data);if(confirm('El archivo tiene '+validated.length+' actividades. ¿Reemplazar las '+tasks.length+' actividades actuales?')){tasks=validated;source='Respaldo importado';filters={q:'',line:'',owner:'',status:''};saveNotice('Respaldo importado');render()}}catch(err){notify('No se pudo importar: '+err.message)}finally{e.target.value=''}
});
document.addEventListener('click',async e=>{
 const button=e.target.closest('button');if(!button)return;
 if(button.dataset.view){goto(button.dataset.view);return}
 if(button.dataset.nav){goto(button.dataset.nav);return}
 if(button.dataset.edit){openEditor(button.dataset.edit);return}
 if(button.dataset.owner){filters={q:'',line:'',owner:button.dataset.owner,status:''};goto('actividades');return}
 switch(button.dataset.action){
  case 'csv':exportCSV(tasks);break;
  case 'csv-filter':exportCSV(filtered());break;
  case 'json':exportJson();break;
  case 'import':$('#importFile').click();break;
  case 'clear-filters':filters={q:'',line:'',owner:'',status:''};render();break;
  case 'clear-all':if(confirm('¿Vaciar todas las actividades de este navegador? Descarga un respaldo antes de confirmar.')){tasks=[];source='Tablero local vacío';filters={q:'',line:'',owner:'',status:''};saveNotice('Tablero vaciado');render()}break;
  case 'published':if(confirm('¿Reemplazar todos los cambios locales por los datos publicados?')){try{publishedData=await getPublished();tasks=validate(publishedData);source=location.protocol==='file:'?'Ejemplos incluidos':'Archivo de datos publicado';filters={q:'',line:'',owner:'',status:''};saveNotice('Datos recargados');render()}catch(err){notify(err.message+' No se modificaron tus actividades.')}}break;
 }
});
window.addEventListener('hashchange',()=>{const next=location.hash.slice(1);if(viewNames.includes(next)&&next!==view){view=next;render()}});
async function init(){
 try{publishedData=await getPublished()}catch(err){publishedData=clone(INITIAL_DATA);notify('No se pudo leer el archivo publicado. Se muestran los ejemplos incluidos.')}
 let cached=null;
 try{const raw=localStorage.getItem(STORAGE_KEY);if(raw)cached=JSON.parse(raw)}catch{localAvailable=false;}
 try{if(cached){tasks=validate(cached);source=typeof cached.source==='string'?cached.source:'Datos guardados en este navegador'}else{tasks=validate(publishedData);source=publishedData.demo?'Datos de ejemplo':'Archivo de datos publicado'}}catch{tasks=validate(publishedData);source='Archivo inicial';notify('El respaldo local no era válido; se cargaron los datos iniciales.')}
 view=viewNames.includes(location.hash.slice(1))?location.hash.slice(1):'panel';render();
}
init();
