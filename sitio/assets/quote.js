(function(){

'use strict';
const $=id=>document.getElementById(id), state={service:'',type:'',treatment:[],recipe:'',branch:'',origin:''};
const exclusiveTreatments=['Sin tratamiento adicional'];
const branchLabels={bravo:'Plaza Bravo · Veracruz Centro',maryn:'Plaza Maryn · Costa Verde, Boca del Río'};
const branchInfo={
 bravo:{title:'Plaza Bravo',address:'Nicolás Bravo 823, locales 21 y 22, Centro, Veracruz, Ver., C. P. 91700',map:'https://maps.app.goo.gl/qEdNR856177v6irj7'},
 maryn:{title:'Plaza Maryn',address:'Calzada Costa Verde 563, local 112, Costa Verde, Boca del Río, Ver., C. P. 94294',map:'https://maps.app.goo.gl/KXN5MRW8hSvubKDEA'}
};
let pendingBranch='', branchTrigger=null;
function previewBranch(key,trigger){
 const b=branchInfo[key]; if(!b)return;
 pendingBranch=key;branchTrigger=trigger;
 $('branchGuideTitle').textContent=b.title;
 $('branchAddress').textContent=b.address;
 $('branchMap').href=b.map;
 $('branchGuide').showModal();
}
$('chooseBranch').addEventListener('click',()=>{
 if(pendingBranch&&state.branch!==pendingBranch){state.branch=pendingBranch;stale();render();}
 $('branchGuide').close();
});
$('closeBranchGuide').addEventListener('click',()=>$('branchGuide').close());
$('branchGuide').addEventListener('close',()=>{if(branchTrigger)branchTrigger.focus();pendingBranch='';branchTrigger=null;});
const choices=[['esfera','Esfera'],['cilindro','Cilindro'],['eje','Eje'],['adicion','Adición']];
for(const [eye,name] of [['od','Ojo derecho (OD)'],['oi','Ojo izquierdo (OI)']]){
 const fs=document.createElement('fieldset'), lg=document.createElement('legend'); lg.textContent=name;fs.append(lg);
 for(const [key,label] of choices){const l=document.createElement('label'),inp=document.createElement('input'); l.textContent=label;inp.id=eye+'-'+key;inp.type='text';inp.inputMode=key==='eje'?'numeric':'decimal';inp.autocomplete='off';inp.maxLength=8;l.append(inp);fs.append(l);}
 $('eyes').append(fs);
}
function stale(){$('summary').hidden=true;$('simulation').hidden=true;$('error').hidden=true;}
function render(){
 for(const btn of document.querySelectorAll('[data-group]')){const {group,value}=btn.dataset;const on=group==='treatment'?state.treatment.includes(value):state[group]===value;btn.setAttribute('aria-pressed',String(on));}
 $('type').hidden=!state.service;$('treatment').hidden=!state.type;$('recipe').hidden=!state.treatment.length;$('branch').hidden=!state.treatment.length;$('rx').hidden=state.recipe!=='yes'||!state.treatment.length;
 $('serviceHint').hidden=!state.service;$('serviceHint').textContent=state.service==='Lentes completos'?'Paquete con armazón y micas. El precio se confirma al cotizar.':'Cambiar micas conservando tu armazón, sujeto a revisión.';
 for(const eye of ['od','oi'])$(eye+'-adicion').parentElement.hidden=!['Bifocal','Progresivo'].includes(state.type);
 $('branchHint').hidden=!state.origin||state.origin!==state.branch;$('branchHint').textContent='Conservamos la sucursal de origen; puedes cambiarla.';
 $('reviewActions').hidden=!state.treatment.length;
}
document.querySelectorAll('[data-group]').forEach(btn=>btn.addEventListener('click',()=>{const {group,value}=btn.dataset;if(group==='branch'){previewBranch(value,btn);return;}if(group==='treatment'){
 const picks=state.treatment;
 state.treatment=picks.includes(value)?picks.filter(t=>t!==value):exclusiveTreatments.includes(value)?[value]:[...picks.filter(t=>!exclusiveTreatments.includes(t)),value];
 }else{if(state[group]===value)return;state[group]=value;}stale();render();}));
function addRow(k,v){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v;$('details').append(dt,dd);}
$('review').addEventListener('click',()=>{
 if(!state.branch){$('error').textContent='Elige Plaza Bravo o Plaza Maryn para continuar.';$('error').hidden=false;return;}
 $('details').replaceChildren();
 for(const [k,v] of [['Servicio',state.service],['Lente',state.type],['Tratamientos',state.treatment.join(' · ')],['Receta',({yes:'Tengo receta',help:'Necesito orientación'})[state.recipe]||'Por confirmar']])addRow(k,v);
 if(state.recipe==='yes'){for(const [eye,name] of [['od','Ojo derecho'],['oi','Ojo izquierdo']]){const v=choices.filter(([k])=>k!=='adicion'||['Bifocal','Progresivo'].includes(state.type)).map(([k,l])=>[l,$(eye+'-'+k).value.trim()]).filter(x=>x[1]);if(v.length)addRow(name,v.map(x=>x.join(' ')).join(' · '));}}
 if(state.recipe==='yes'&&rxFiles.length)addRow('Archivos',rxFiles.length+' '+(rxFiles.length===1?'archivo seleccionado':'archivos seleccionados')+' (no enviados)');
 addRow('Sucursal',branchLabels[state.branch]);$('error').hidden=true;$('summary').hidden=false;$('summary').focus();
});
$('whatsapp').addEventListener('click',()=>{
 if($('summary').hidden)return;
 const lines=['Hola, me gustaría cotizar en MX Óptica.',
  'Servicio: '+state.service,'Tipo de lente: '+state.type,
  'Tratamientos: '+state.treatment.join(', '),'Sucursal: '+branchLabels[state.branch]];
 document.dispatchEvent(new CustomEvent('mx:quote-whatsapp'));
 window.open('https://wa.me/522294090925?text='+encodeURIComponent(lines.join('\n')),'_blank','noopener,noreferrer');
 if(state.recipe==='yes')$('simulation').hidden=false;
});
$('edit').addEventListener('click',()=>{stale();document.querySelector('#service button').focus()});
$('eyes').addEventListener('input',stale);
let rxFiles=[];
function showRxFiles(message=''){
 const count=rxFiles.length, status=$('rxFileStatus');
 status.textContent=message||(count?count+' '+(count===1?'archivo seleccionado.':'archivos seleccionados.'):'');
 status.hidden=!status.textContent;
 $('clearRxFiles').hidden=!count;
 stale();
}
$('rxFiles').addEventListener('change',()=>{
 const picks=[...$('rxFiles').files];
 rxFiles=picks.filter(f=>f.type.startsWith('image/')||f.type==='application/pdf'||/\.(pdf|jpe?g|png|webp|heic|heif)$/i.test(f.name));
 showRxFiles(picks.length!==rxFiles.length?'Elige solo fotos o archivos PDF. Los demás no se agregaron.':'');
});
$('clearRxFiles').addEventListener('click',()=>{$('rxFiles').value='';rxFiles=[];showRxFiles();$('rxFiles').focus();});

$('lensHelp').addEventListener('click',()=>$('lensGuide').showModal());
$('closeLensGuide').addEventListener('click',()=>$('lensGuide').close());
$('lensGuide').addEventListener('close',()=>$('lensHelp').focus());
$('treatmentHelp').addEventListener('click',()=>$('treatmentGuide').showModal());
$('closeTreatmentGuide').addEventListener('click',()=>$('treatmentGuide').close());
$('treatmentGuide').addEventListener('close',()=>$('treatmentHelp').focus());

const context=new URLSearchParams(location.search);
if(context.get('servicio')==='cambio-micas')state.service='Solo micas';
const entry={'plaza-bravo':'bravo','plaza-maryn':'maryn'}[context.get('sucursal')];
if(entry==='bravo'||entry==='maryn'){state.origin=entry;state.branch=entry;}
const serviceCard=$('service');
function pulseStart(){
 serviceCard.classList.remove('mx-start-pulse');
 void serviceCard.offsetWidth;
 serviceCard.classList.add('mx-start-pulse');
}
for(const link of document.querySelectorAll('a[href="#cotizador"], a[href="index.html#cotizador"]'))link.addEventListener('click',pulseStart);
if('IntersectionObserver' in window){
 const firstView=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){firstView.disconnect();if(!serviceCard.classList.contains('mx-start-pulse'))pulseStart();}},{threshold:.5});
 firstView.observe(serviceCard);
}else if(location.hash==='#cotizador')pulseStart();
render();

})();
