'use strict';
/* OlindArt — JavaScript puro: carrossel 3D horizontal (motor próprio), detalhes dos espaços, menu e formulário.
   Os DADOS dos museus ficam em js/data.js (carregado antes deste arquivo). */
const $=(s,c=document)=>c.querySelector(s);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine=matchMedia('(hover: hover) and (pointer: fine)').matches;
const EASE='cubic-bezier(.2,.7,.2,1)';

/* ---------- Imagens ----------
   Tenta assets/images/<id>.jpg. Se não existir, mostra um espaço reservado
   identificado como ilustrativo (nunca uma foto de outro local). */
function placeholder(box,alt,label,tone){
  box.innerHTML='';const d=document.createElement('span');d.className='ph '+(tone||'');d.setAttribute('role','img');
  d.setAttribute('aria-label',alt+' (imagem ilustrativa, foto a ser inserida)');
  const s=document.createElement('span');s.textContent=label+' · imagem ilustrativa';d.appendChild(s);box.appendChild(d);
}
function setPhoto(box,url,alt,fallback){
  const im=new Image();im.alt=alt;im.draggable=false;im.decoding='async';
  im.onerror=fallback||(()=>{});im.src=url;box.innerHTML='';box.appendChild(im);
}
function mountImg(box,idOrPath,alt,label,tone,eager){ // caminho (contém '/') ou id (assets/images/<id>.jpg); vazio → espaço reservado
  if(!idOrPath){placeholder(box,alt,label,tone);return}
  const im=new Image();im.alt=alt;im.draggable=false;im.loading=eager?'eager':'lazy';im.decoding='async';
  im.onerror=()=>placeholder(box,alt,label,tone);im.src=idOrPath.includes('/')?idOrPath:'assets/images/'+idOrPath+'.jpg';box.innerHTML='';box.appendChild(im);
}
document.querySelectorAll('.img[data-src]').forEach(b=>mountImg(b,b.dataset.src,b.dataset.alt,b.dataset.label));
$('#year').textContent=new Date().getFullYear();

/* ---------- Galeria 3D ----------
   Cena CSS 3D real (perspective + preserve-3d), sem biblioteca: a câmera fica no centro de uma esfera/cilindro
   e as obras olham para ela. Três distribuições (esfera, cilindro, horizontal) com transição contínua
   entre elas. Motor próprio: alvo + suavização + inércia. */
const track=$('#track'),scene=$('#scene'),world=$('#world'),back=$('#back'),live=$('#live'),cursor=$('#cursor'),cap=$('#cap');
const prev=$('#prev'),next=$('#next');
const TAU=Math.PI*2;
let items=[],plates=[],P=800,L={},from=[],to=[],dims=[];
const S={ry:0,rx:0,pan:0,tRy:0,tRx:0,tPan:0,mx:0,my:0,tmx:0,tmy:0,b:1,Cf:0,mode:'flat',raf:0,last:0,drag:false,restoring:false,cur:-1,panMin:0,panMax:0};
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const wrapPi=a=>((a+Math.PI)%TAU+TAU)%TAU-Math.PI;

function buildPlates(){ // um cartão por espaço, a partir de SPACES (js/data.js)
  world.innerHTML='';plates=[];
  items=SPACES.map((_,si)=>({si}));
  items.forEach((it,i)=>{
    const s=SPACES[it.si],el=document.createElement('div');el.className='plate';el.setAttribute('role','listitem');el.style.setProperty('--i',i);
    el.innerHTML=`<button type="button" data-i="${i}" aria-haspopup="dialog" aria-label="Ver detalhes: ${s.n}"><span class="bob" style="--dur:${6+(i%3)*1.2}s;--dl:-${(i*1.9).toFixed(1)}s"><span class="frame"><span class="img"></span></span></span><span class="label"><span class="n">Nº ${String(it.si+1).padStart(2,'0')}</span><strong>${s.n}</strong><small>${s.loc}</small></span></button>`;
    const box=$('.img',el);if(s.imagePos)box.style.setProperty('--pos',s.imagePos);
    mountImg(box,s.image,'Imagem de '+s.n,s.n,s.tone);
    world.appendChild(el);plates.push({el,btn:$('button',el),lab:$('.label',el),it});
  });
}

/* Layouts: cada obra recebe {x,y,th,ph,R}; transform = translate3d(x,y,0) rotateY(th) rotateX(ph) translateZ(-R) scale(R/P).
   Tamanhos são "aparentes": o scale(R/P) compensa a distância para a obra ter o mesmo tamanho em qualquer modo. */
function layouts(){
  const sw=track.clientWidth,sh=track.clientHeight,N=items.length;
  P=sw<600?560:820;
  const base=clamp(Math.min(sw*(sw<600?.5:.2),sh*.4),130,280);
  dims=items.map(it=>{const rn=SPACES[it.si].rn;return rn>=1?{w:base*1.12,h:base*1.12/rn}:{h:base*1.12,w:base*1.12*rn}});
  const aw=dims.reduce((a,d)=>a+d.w,0)/N,ah=dims.reduce((a,d)=>a+d.h,0)/N;
  // horizontal: faixa com desníveis e profundidades variáveis (paralaxe)
  const gp=base*.55,jit=[0,.4,-.25,.5,-.4,.15];let cx=0;
  const flat=items.map((_,i)=>{const d=SPACES[items[i].si].d,R=P*(1-(d-1)*.18),k=R/P;
    if(i)cx+=(dims[i-1].w+dims[i].w)/2+gp;const xa=cx,ya=jit[i%6]*ah*.35;
    return{x:xa*k,y:ya*k,th:0,ph:0,R,yw:0,xa}});
  flat.forEach(f=>{f.x=(f.xa-cx/2)*(f.R/P);f.yw=-Math.atan((f.xa-cx/2)/P)*.35});
  L={flat,C:{flat:0}};
  // limites: a primeira obra encosta à esquerda e a última à direita (sem vazio excessivo nas pontas)
  const edge=Math.max(sw*.07,24),f0=flat[0],fN=flat[N-1];
  S.panMin=f0.x+(sw/2-edge-dims[0].w/2)*(f0.R/P);S.panMax=fN.x-(sw/2-edge-dims[N-1].w/2)*(fN.R/P);
  if(S.panMin>S.panMax)S.panMin=S.panMax=(f0.x+fN.x)/2;
}
function sizePlates(){plates.forEach((p,i)=>{const d=dims[i];Object.assign(p.el.style,{width:d.w+'px',height:d.h+'px',marginLeft:-d.w/2+'px',marginTop:-d.h/2+'px'});p.lab.style.fontSize=''})}
function lerpState(a,b,t){return{x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,th:a.th+wrapPi(b.th-a.th)*t,ph:a.ph+(b.ph-a.ph)*t,R:a.R+(b.R-a.R)*t,yw:a.yw+(b.yw-a.yw)*t}}
const Cnow=()=>S.b>=1?L.C[S.mode]:S.Cf+(L.C[S.mode]-S.Cf)*ease(S.b);
const states=()=>S.b>=1?to:to.map((t,i)=>lerpState(from[i],t,ease(S.b)));
/* centro da obra no espaço do mundo e direção em relação à câmera (para fade e "obra atual") */
function facing(st,ry,rx,pan,C){
  const y1=st.R*Math.sin(st.ph),z1=-st.R*Math.cos(st.ph),x2=z1*Math.sin(st.th),z2=z1*Math.cos(st.th);
  let x=st.x+x2-pan,y=st.y+y1,z=z2;
  const x3=x*Math.cos(ry)+z*Math.sin(ry),z3=-x*Math.sin(ry)+z*Math.cos(ry);
  const y4=y*Math.cos(rx)-z3*Math.sin(rx),z4=y*Math.sin(rx)+z3*Math.cos(rx);
  const zc=z4-C;return -zc/Math.hypot(x3,y4,zc); // câmera atrás do centro (z = +C)
}
function render(){
  const sts=states(),C=Cnow(),tx=S.mx*.05,ty=S.my*.035;
  world.style.transform=`translateZ(${(P-C).toFixed(2)}px) rotateX(${(S.rx+ty).toFixed(5)}rad) rotateY(${(S.ry+tx).toFixed(5)}rad) translate3d(${(-S.pan).toFixed(2)}px,0,0)`;
  back.style.transform=`translate3d(${(-(S.ry*P*.4+S.pan*.3)%1200).toFixed(1)}px,0,0)`;
  let best=-2,bi=0;
  plates.forEach((p,i)=>{
    const s=sts[i],f=facing(s,S.ry,S.rx,S.pan,C);
    p.el.style.transform=`translate3d(${s.x.toFixed(2)}px,${s.y.toFixed(2)}px,0) rotateY(${s.th.toFixed(5)}rad) rotateX(${s.ph.toFixed(5)}rad) translateZ(${(-s.R).toFixed(2)}px) rotateY(${s.yw.toFixed(5)}rad) scale(${((s.R+C)/P).toFixed(4)})`;
    p.el.style.opacity=clamp((f-.45)/.3,0,1).toFixed(3);
    p.lab.style.opacity=clamp((f-.62)/.2,0,1).toFixed(3);
    p.el.style.pointerEvents=f<.5?'none':'auto';
    if(f>best){best=f;bi=i}
  });
  if(bi!==S.cur){S.cur=bi;const it=items[bi],s=SPACES[it.si];cap.innerHTML=`<span class="n">Nº ${String(it.si+1).padStart(2,'0')} / ${String(SPACES.length).padStart(2,'0')}</span><strong>${s.n}</strong><small>${s.loc}</small>`}
}
function clampTargets(){
  S.tPan=clamp(S.tPan,S.panMin,S.panMax);S.tRx=0;S.tRy=0;
}
function kick(){if(!S.raf){S.last=performance.now();S.raf=requestAnimationFrame(tick)}}
function tick(){
  S.raf=0;
  const now=performance.now(),dt=clamp(now-S.last,1,48);S.last=now;
  if(reduce){S.ry=S.tRy;S.rx=S.tRx;S.pan=S.tPan;S.b=1;S.mx=S.my=0;render();return}
  const k=1-Math.pow(1-(S.drag?.4:.1),dt/16.67),km=1-Math.pow(1-.07,dt/16.67);
  S.ry+=(S.tRy-S.ry)*k;S.rx+=(S.tRx-S.rx)*k;S.pan+=(S.tPan-S.pan)*k;
  S.mx+=(S.tmx-S.mx)*km;S.my+=(S.tmy-S.my)*km;
  if(S.b<1)S.b=Math.min(1,S.b+dt/1200);
  const busy=Math.abs(S.tRy-S.ry)>2e-4||Math.abs(S.tRx-S.rx)>2e-4||Math.abs(S.tPan-S.pan)>.05||Math.abs(S.tmx-S.mx)>.003||Math.abs(S.tmy-S.my)>.003||S.b<1;
  if(!busy){S.ry=S.tRy;S.rx=S.tRx;S.pan=S.tPan}
  render();if(busy)kick();
}
const nearestAngle=(a,ref)=>ref+wrapPi(a-ref);
function aimAt(i,m){ // alvos da câmera para deixar a obra i de frente, no modo m
  const s=L[m][i];
  const n=items.length;S.tRy=0;S.tRx=0;S.tPan=i===0?S.panMin:i===n-1?S.panMax:s.x;clampTargets(); // pontas encostam nas bordas; as demais ficam centralizadas
}
function currentIdx(){let b=-2,bi=0;L[S.mode].forEach((s,i)=>{const f=facing(s,S.tRy,S.tRx,S.tPan,L.C[S.mode]);if(f>b){b=f;bi=i}});return bi}
function goTo(i,announce){
  const n=items.length;i=clamp(i,0,n-1);aimAt(i,S.mode);kick();
  if(announce)live.textContent=`Obra ${i+1} de ${n}: ${SPACES[items[i].si].n}`;
}
function relayout(){
  const i0=S.cur<0?0:currentIdx();layouts();scene.style.perspective=P+'px';sizePlates();to=L[S.mode];from=to;S.b=1;
  aimAt(i0,S.mode);S.ry=S.tRy;S.rx=S.tRx;S.pan=S.tPan;render();
}

/* Arraste (mouse e toque): a cena acompanha o dedo; soltar gera inércia discreta */
const THRESH=6;let tracking=false,moved=false,pid=null,sx=0,sy=0,r0=0,x0=0,p0=0,samples=[];
const rubber=(v,a,b)=>v<a?a+(v-a)*.32:v>b?b+(v-b)*.32:v;
track.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse'&&e.button!==0)return;
  tracking=true;moved=false;pid=e.pointerId;sx=e.clientX;sy=e.clientY;samples=[{x:e.clientX,y:e.clientY,t:e.timeStamp}];
});
addEventListener('pointermove',e=>{
  if(!tracking||e.pointerId!==pid)return;
  const dx=e.clientX-sx,dy=e.clientY-sy;
  if(!moved){
    if(Math.hypot(dx,dy)<THRESH)return;
    if(e.pointerType!=='mouse'&&Math.abs(dy)>Math.abs(dx)){tracking=false;return} // gesto vertical: a página rola
    moved=true;S.drag=true;S.tRy=S.ry;S.tRx=S.rx;S.tPan=S.pan;track.classList.add('drag');sx=e.clientX;sy=e.clientY;x0=S.ry;r0=S.rx;p0=S.pan;
    try{track.setPointerCapture(pid)}catch(_){}
    return;
  }
  const ddx=e.clientX-sx,ddy=e.clientY-sy;
  S.tPan=rubber(p0-ddx,S.panMin,S.panMax);
  samples.push({x:e.clientX,y:e.clientY,t:e.timeStamp});while(samples.length>2&&e.timeStamp-samples[0].t>100)samples.shift();
  kick();
});
function endDrag(e){
  if(!tracking||e.pointerId!==pid)return;tracking=false;if(!moved)return;
  S.drag=false;track.classList.remove('drag');
  let vx=0,vy=0;if(e.type==='pointerup'&&samples.length>1){const a=samples[0],b=samples[samples.length-1];if(b.t>a.t){vx=(b.x-a.x)/(b.t-a.t);vy=(b.y-a.y)/(b.t-a.t)}}
  S.tPan-=vx*260;
  clampTargets();setTimeout(()=>{moved=false},0);kick();
}
addEventListener('pointerup',endDrag);addEventListener('pointercancel',endDrag);
track.addEventListener('click',e=>{if(moved){e.preventDefault();e.stopPropagation()}},true);
track.addEventListener('touchmove',e=>{if(S.drag&&e.cancelable)e.preventDefault()},{passive:false}); // arrastando a cena: a página não rola junto
track.addEventListener('dragstart',e=>e.preventDefault());
track.addEventListener('scroll',()=>{track.scrollLeft=0});
track.addEventListener('wheel',e=>{ // só o gesto horizontal (ou Shift+roda); a rolagem vertical segue na página
  if(e.ctrlKey)return;
  let d=e.deltaX;if(!d&&e.shiftKey)d=e.deltaY;
  if(!d||(!e.shiftKey&&Math.abs(e.deltaX)<Math.abs(e.deltaY)))return;
  e.preventDefault();if(e.deltaMode===1)d*=16;
  S.tPan+=d;
  clampTargets();kick();
},{passive:false});
if(fine){
  track.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse')return;
    const r=track.getBoundingClientRect();
    S.tmx=reduce?0:((e.clientX-r.left)/r.width-.5)*2;S.tmy=reduce?0:((e.clientY-r.top)/r.height-.5)*2;
    cursor.style.transform=`translate3d(${e.clientX-r.left+18}px,${e.clientY-r.top+18}px,0)`;
    const over=!!e.target.closest('.plate');cursor.textContent=over?'Abrir':'Arraste';cursor.classList.toggle('open',over);cursor.classList.add('on');kick();
  });
  track.addEventListener('pointerleave',()=>{S.tmx=S.tmy=0;cursor.classList.remove('on');kick()});
}else $('#hint').textContent='↔ deslize';
prev.onclick=()=>goTo(currentIdx()-1,true);
next.onclick=()=>goTo(currentIdx()+1,true);
track.addEventListener('keydown',e=>{
  const b=e.target.closest&&e.target.closest('.plate button'),at=b?+b.dataset.i:currentIdx();let i=null;
  if(e.key==='ArrowRight')i=at+1;else if(e.key==='ArrowLeft')i=at-1;else if(e.key==='Home')i=0;else if(e.key==='End')i=items.length-1;
  if(i===null)return;e.preventDefault();goTo(i,true);
  const n=items.length,j=clamp(i,0,n-1);if(b)plates[j].btn.focus({preventScroll:true});
});
world.addEventListener('focusin',e=>{ // Tab traz a obra para a frente; clique do mouse nunca move a cena
  const b=e.target.closest('.plate button');if(!b||S.restoring||!b.matches(':focus-visible'))return;
  const i=+b.dataset.i;if(facing(L[S.mode][i],S.tRy,S.tRx,S.tPan,L.C[S.mode])<.95)goTo(i,true);
});
addEventListener('resize',()=>{if(plates.length)relayout()});

/* ---------- Detalhes dos espaços ----------
   Um <dialog> nativo com DUAS visualizações (apresentação e obras) + ampliação de imagem.
   Regras que evitam o antigo "abre e fecha":
   • fechar só por intenção explícita: botão ×, Esc, ou clique/toque que COMEÇA e TERMINA na área escura;
   • cliques na área escura são ignorados nos primeiros 600 ms e quando são o 2º de um duplo clique;
   • toda a limpeza fica em restoreDetail(), idempotente, chamada por qualquer caminho de fechamento;
   • entrada/saída por transição CSS (sem clones, sem promessas de animação). */
const dlg=$('#dlg'),stage=$('#stage'),sheet=$('#sheet'),dImg=$('#d-img');
const vIntro=$('#v-intro'),vWorks=$('#v-works'),wGrid=$('#w-grid');
const lb=$('#lb'),lbImg=$('#lb-img'),lbCap=$('#lb-cap');
const PEND_TXT='Texto pendente de edição.',PEND_WORK='Descrição pendente de edição.';
let cur=null; // {pi,btn,view:'intro'|'works',lb:null|k,t0,closing,timer,st}

/* Diagnóstico: abra o site com ?debug (ou localStorage.olindartDebug=1) para ver cada evento no console.
   O registro dos últimos eventos fica sempre em window.__olindartLog. */
let DEBUG=/[?&]debug\b/.test(location.search);try{DEBUG=DEBUG||localStorage.getItem('olindartDebug')==='1'}catch(_){}
const LOG=window.__olindartLog=[];
function log(ev,info){LOG.push({t:Math.round(performance.now()),ev,...(info||{})});if(LOG.length>80)LOG.shift();if(DEBUG)console.log('[OlindArt]',ev,info||'')}
if(DEBUG){const c0=dlg.close.bind(dlg);dlg.close=function(...a){log('dlg.close()',{stack:new Error().stack.split('\n').slice(2,5).join(' | ')});return c0(...a)}}
document.addEventListener('click',e=>{if(cur&&performance.now()-cur.t0<1500){const t=e.target;log('clique logo após abrir',{alvo:(t.id||t.className||t.tagName)+'',detail:e.detail,trusted:e.isTrusted})}},true);

const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function pendingOr(el,txt,pend){if(txt){el.textContent=txt;el.classList.remove('pend')}else{el.textContent=pend;el.classList.add('pend')}}

function fillIntro(s){
  $('#d-type').textContent=s.type;$('#d-loc').textContent=s.loc||'';$('#d-title').textContent=s.n;
  pendingOr($('#d-desc'),s.desc,'Texto introdutório pendente de edição.');
  pendingOr($('#d-hist'),s.hist,PEND_TXT);
  const has=k=>s[k]&&s[k].length;
  const rows=[['Endereço','addr'],['Horários','hours'],['Entrada','price']];
  if(has('acc'))rows.push(['Acessibilidade','acc']);
  $('#d-facts').innerHTML=rows.map(([l,k])=>has(k)?`<div class="col facts__item"><dt>${l}</dt><dd>${esc(s[k])}</dd></div>`:`<div class="col facts__item"><dt>${l}</dt><dd class="pend">${OFICIAL}</dd></div>`).join('');
  const srcHtml=has('sources')?'<strong>Fontes:</strong> '+s.sources.map(x=>`<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.label)} ↗</a>`).join(' · '):'';
  const chkHtml=has('checked')?`<span class="sheet__checked">Conferido em ${esc(s.checked)}</span>`:'';
  const srcBox=$('#d-sources');
  srcBox.innerHTML=srcHtml+chkHtml;
  srcBox.hidden=!(srcHtml||chkHtml);
  const map=$('#d-map');map.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(s.n+' Olinda Pernambuco');
  map.setAttribute('aria-label','Ver '+s.n+' no mapa (abre em nova aba)');
  dImg.innerHTML='<div class="img"></div>';const box=$('.img',dImg);
  if(s.imagePos)dImg.style.setProperty('--pos',s.imagePos);else dImg.style.removeProperty('--pos');
  mountImg(box,s.image,'Imagem principal: '+s.n,s.n,s.tone,true);
  $('#d-works').hidden=!(s.works&&s.works.length);
}
function fillWorks(s){
  $('#w-title').textContent=s.n;wGrid.innerHTML='';
  (s.works||[]).forEach((w,k)=>{
    const li=document.createElement('li');li.className='col';
    const hasConfirmed=Boolean(w.confirmedTitle||w.artist||w.confirmedInfo);
    const bodyHtml=hasConfirmed
      ?`${w.confirmedTitle?`<span class="work__t">${esc(w.confirmedTitle)}</span>`:''}${w.artist?`<span class="work__d">${esc(w.artist)}</span>`:''}${w.confirmedInfo?`<span class="work__d">${esc(w.confirmedInfo)}</span>`:''}`
      :`<span class="work__tag">Encontrado neste museu</span>`;
    const aria=hasConfirmed?`Ampliar: ${esc(w.confirmedTitle||w.artist)}`:`Ampliar imagem encontrada em ${esc(s.n)}`;
    li.innerHTML=`<button type="button" class="work card h-100" data-k="${k}" aria-label="${aria}"><span class="work__img"></span><span class="work__txt">${bodyHtml}</span></button>`;
    mountImg($('.work__img',li),w.img,w.alt||('Peça encontrada em '+s.n),'Encontrado neste museu','',true);
    wGrid.appendChild(li);
  });
  $('#w-note').textContent=s.worksNote||'Peças apresentadas sem título oficial confirmado são exibidas apenas com indicação do espaço onde foram encontradas.';
}
function setView(name,focus=true){
  if(!cur)return;cur.view=name;
  vIntro.classList.toggle('on',name==='intro');vWorks.classList.toggle('on',name==='works');
  stage.scrollTop=0;
  if(focus)(name==='intro'?$('#d-title'):$('#w-title')).focus({preventScroll:true});
  log('view',{name});
}

function openDetail(pi,btn){
  if(cur||dlg.open)return; // já aberto: cliques repetidos são ignorados
  try{openDetailUnsafe(pi,btn)}catch(err){console.error('OlindArt: falha ao abrir os detalhes',err);restoreDetail()}
}
function openDetailUnsafe(pi,btn){
  const s=SPACES[pi];
  S.tRy=S.ry;S.tRx=S.rx;S.tPan=S.pan; // interrompe a inércia: a posição do carrossel fica exatamente onde estava
  cur={pi,btn,view:'intro',lb:null,t0:performance.now(),closing:false,timer:0,st:{ry:S.ry,rx:S.rx,pan:S.pan}};
  fillIntro(s);fillWorks(s);setView('intro',false);
  const r=btn.getBoundingClientRect();
  document.body.classList.add('lock');
  dlg.showModal();stage.scrollTop=0;
  const sr=sheet.getBoundingClientRect();
  sheet.style.setProperty('--ox',(r.left+r.width/2-sr.left)+'px');sheet.style.setProperty('--oy',(r.top+r.height/2-sr.top)+'px'); // a ficha "cresce" a partir do cartão
  void dlg.offsetWidth;dlg.classList.add('is-in');
  $('#d-title').focus({preventScroll:true});
  log('open',{pi,nome:s.n});
}

/* Fechamento: pedido → transição de saída → dlg.close() → restoreDetail(). */
function requestClose(reason){
  if(!cur||cur.closing)return;cur.closing=true;log('pedido de fechamento',{motivo:reason});
  if(lb.classList.contains('on'))closeLb(true);
  dlg.classList.remove('is-in');
  clearTimeout(cur.timer);cur.timer=setTimeout(()=>{if(dlg.open)dlg.close();else restoreDetail()},reduce?0:380);
}
/* Limpeza única e idempotente: segura de rodar várias vezes e por qualquer caminho. */
function restoreDetail(){
  const c=cur;cur=null;if(c)clearTimeout(c.timer);
  document.body.classList.remove('lock');dlg.classList.remove('is-in');lb.classList.remove('on');stage.inert=false;
  if(dlg.open)dlg.close();
  if(c){S.ry=S.tRy=c.st.ry;S.rx=S.tRx=c.st.rx;S.pan=S.tPan=c.st.pan;render();S.restoring=true;try{c.btn.focus({preventScroll:true})}catch(_){}S.restoring=false;kick()}
  log('restaurado',{tinhaFicha:!!c});
}
dlg.addEventListener('close',()=>{log('evento close');restoreDetail()});
new MutationObserver(()=>{if(!dlg.open&&cur)restoreDetail()}).observe(dlg,{attributes:true,attributeFilter:['open']});
dlg.addEventListener('cancel',e=>{e.preventDefault();log('cancel (Esc)');if(lb.classList.contains('on'))closeLb();else requestClose('esc')});

/* Ampliação de uma obra */
function showLb(){
  const s=SPACES[cur.pi],w=s.works[cur.lb];
  lbImg.src=w.img;lbImg.alt=w.alt||('Peça encontrada em '+s.n);lbCap.textContent='';
  if(w.confirmedTitle||w.artist||w.confirmedInfo){
    const t=document.createElement('strong');t.textContent=w.confirmedTitle||w.artist||'';
    const info=[w.confirmedTitle&&w.artist?w.artist:'',w.confirmedInfo||''].filter(Boolean).join(' · ');
    lbCap.append(t,document.createTextNode(info));
  }else{
    const t=document.createElement('strong');t.textContent='Encontrado neste museu';
    lbCap.append(t,document.createTextNode(s.n));
  }
}
function openLb(k){if(!cur||cur.closing)return;cur.lb=k;showLb();lb.classList.add('on');stage.inert=true;$('#lb-x').focus({preventScroll:true});log('ampliar',{k})}
function stepLb(d){const n=SPACES[cur.pi].works.length;cur.lb=(cur.lb+d+n)%n;showLb()}
function closeLb(silent){
  if(!cur||cur.lb===null)return;const k=cur.lb;cur.lb=null;lb.classList.remove('on');stage.inert=false;
  if(!silent){const b=wGrid.querySelector(`.work[data-k="${k}"]`);if(b)b.focus({preventScroll:true})}
}
wGrid.addEventListener('click',e=>{const b=e.target.closest('.work');if(b)openLb(+b.dataset.k)});
$('#lb-x').onclick=()=>closeLb();$('#lb-p').onclick=()=>stepLb(-1);$('#lb-n').onclick=()=>stepLb(1);
let lbDown=null;
lb.addEventListener('pointerdown',e=>{lbDown={x:e.clientX,t:e.target}});
lb.addEventListener('pointerup',e=>{if(lbDown&&e.pointerType!=='mouse'&&Math.abs(e.clientX-lbDown.x)>50)stepLb(e.clientX<lbDown.x?1:-1)});
lb.addEventListener('click',e=>{const ok=lbDown&&lbDown.t===lb&&e.target===lb;lbDown=null;if(ok&&e.detail<2)closeLb()});
dlg.addEventListener('keydown',e=>{if(!cur||!lb.classList.contains('on'))return;if(e.key==='ArrowLeft'){e.preventDefault();stepLb(-1)}else if(e.key==='ArrowRight'){e.preventDefault();stepLb(1)}});

/* Navegação interna e fechamento */
$('#d-works').onclick=()=>{if(cur&&!cur.closing)setView('works')};
$('#w-back').onclick=()=>{if(cur&&!cur.closing)setView('intro')};
$('#close').onclick=()=>requestClose('botão ×');
let downOnStage=false;
stage.addEventListener('pointerdown',e=>{downOnStage=e.target===stage});
stage.addEventListener('click',e=>{ // área escura: só fecha se o toque COMEÇOU e TERMINOU nela
  const ok=downOnStage&&e.target===stage;downOnStage=false;
  if(!ok||!cur)return;
  if(e.detail>1||performance.now()-cur.t0<600){log('clique na área escura ignorado',{detail:e.detail});return}
  requestClose('área escura');
});
world.addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(b)openDetail(+b.dataset.i,b)});

/* ---------- Inicialização ---------- */
buildPlates();layouts();scene.style.perspective=P+'px';sizePlates();
to=L[S.mode];from=to;aimAt(0,S.mode);S.ry=S.tRy;S.rx=S.tRx;S.pan=S.tPan;render();
new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting){scene.classList.add('in');o.disconnect()}}),{threshold:.2}).observe(track);

/* ---------- Menu, cabeçalho e seção ativa ---------- */
const burger=$('.burger'),menu=$('#menu'),topbar=$('.top');
const setMenu=o=>{menu.classList.toggle('open',o);burger.setAttribute('aria-expanded',o);burger.setAttribute('aria-label',o?'Fechar menu':'Abrir menu')};
burger.onclick=()=>setMenu(!menu.classList.contains('open'));
menu.addEventListener('click',e=>{if(e.target.tagName==='A')setMenu(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){setMenu(false);burger.focus()}});
addEventListener('scroll',()=>topbar.classList.toggle('solid',scrollY>8),{passive:true});topbar.classList.toggle('solid',scrollY>8); // o cabeçalho nunca se esconde
const links=[...menu.querySelectorAll('a')];
const so=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(a=>a.classList.toggle('on',a.hash==='#'+e.target.id))}),{rootMargin:'-45% 0px -50% 0px'});
document.querySelectorAll('main section[id]').forEach(s=>so.observe(s));
addEventListener('scroll',()=>{if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)links.forEach(a=>a.classList.toggle('on',a.hash==='#contato'))},{passive:true});
const ro=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');ro.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>ro.observe(el));

/* ---------- Formulário (modo demonstrativo) ---------- */
const form=$('#form'),status=$('#status');
const MSG={nome:'Informe seu nome (mínimo 2 caracteres).',email:'Informe um e-mail válido, como nome@exemplo.com.',assunto:'Informe o assunto (mínimo 3 caracteres).',msg:'Escreva uma mensagem com pelo menos 10 caracteres.'};
function check(f){
  const ok=f.checkValidity(),err=$('#e-'+f.id);
  f.setAttribute('aria-invalid',!ok);err.textContent=ok?'':(f.validity.valueMissing?'Este campo é obrigatório. ':'')+MSG[f.id];return ok;
}
const fields=[...form.querySelectorAll('input,textarea')];
fields.forEach(f=>{f.addEventListener('blur',()=>check(f));f.addEventListener('input',()=>f.getAttribute('aria-invalid')==='true'&&check(f))});
form.addEventListener('submit',e=>{
  e.preventDefault();status.textContent='';
  const bad=fields.filter(f=>!check(f));
  if(bad.length){bad[0].focus();status.textContent='Corrija os campos destacados.';return}
  /* PONTO DE INTEGRAÇÃO: envie new FormData(form) a um backend ou serviço de formulários aqui. */
  status.textContent='Modo demonstrativo: a mensagem NÃO foi enviada, pois ainda não há serviço de envio conectado.';
});
