const $=i=>document.getElementById(i),emb=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);
let S={nome:'',mudo:false,livres:[],mus:true,fx:true,volM:70,volF:90,fases:{2:[],5:[],9:[]},cor:0};
try{Object.assign(S,JSON.parse(localStorage.getItem('floresta')||'{}'))}catch{}
if(S.mudo){S.mus=S.fx=false;delete S.mudo}
const salvar=()=>{try{localStorage.setItem('floresta',JSON.stringify(S))}catch{}};
/* Uma só música: continua de onde parou, nas cartas, na floresta e mesmo depois de fechar o jogo. */
const musica=new Audio('som/musica.mp3');musica.loop=true;musica.preload='auto';let pronto=false,comecou=false;
musica.addEventListener('loadedmetadata',()=>{const t=+S.tMus||0;if(t<musica.duration-1)musica.currentTime=t;pronto=true},{once:true});
musica.addEventListener('timeupdate',()=>{if(pronto&&Math.abs(musica.currentTime-(S.tMus||0))>2){S.tMus=musica.currentTime;salvar()}});
function fundo(){musica.volume=.5*S.volM/100;if(!S.mus||document.hidden||!comecou)musica.pause();else if(musica.paused)musica.play().catch(()=>{})}
document.addEventListener('click',()=>{comecou=true;fundo()},true);
document.addEventListener('visibilitychange',fundo);
function toca(n,v=.8){if(!S.fx)return;const a=new Audio('som/'+n+'.mp3');a.volume=v*S.volF/100;a.play().catch(()=>{})}
/* Som de cada animal: basta colocar som/bichos/<id>.mp3 */
const SONS=[]; /* ids que já têm arquivo em som/bichos */
const voz=id=>{if(SONS.includes(id))toca('bichos/'+id,1)};
/* tela inicial: progresso e alguns animais passeando */
function inicio(){$('prog').textContent=`🐾 ${S.livres.length} de 52 animais livres`;$('barraP').style.width=S.livres.length/.52+'%'}
const DESFILE=['elefante','girafa','leao','zebra','onca','capivara'];
function ir(t){document.querySelectorAll('.tela').forEach(e=>e.classList.toggle('on',e.id===t));$('aviso').style.display='none';if(t==='t1')mapa();if(t==='t0')inicio();scrollTo(0,0)}
function quadro(el,id,k){const [f,l]=FOLHA[id];el.style.backgroundImage=`url(img/f${f}.webp)`;el.style.backgroundSize='400% 400%';el.style.backgroundPosition=`${k*100/3}% ${l*100/3}%`}
let ano=2,fase=0,aberta=[],faltam=0,erros=0,seguidos=0,pontos=0,trava=false;
const PARES=[6,7,6,7],INI=[0,12,26,38];
function mapa(){$('tit').textContent=ano+'º ano';$('fases').innerHTML=Q[ano].map((f,i)=>{const e=S.fases[ano][i]||0,ok=i===0||S.fases[ano][i-1];return `<button class="bt" data-f="${i}" ${ok?'':'disabled'}>${ok?'':'🔒 '}Fase ${i+1}: ${f.m}<br><small>${f.h.replace(/ \(.*/,'')} · ${'★'.repeat(e)}${'☆'.repeat(3-e)}</small></button><br>`}).join('')}
let revisao=[];
function jogar(i){revisao=[];fase=i;aberta=[];erros=seguidos=pontos=0;trava=false;faltam=PARES[i];
 const pares=emb(Q[ano][i].p).slice(0,PARES[i]),bichos=ANIMAIS.slice(INI[i],INI[i]+PARES[i]*2);
 let cartas=[];pares.forEach(([p,r],n)=>{cartas.push({n,t:'Pergunta',x:p},{n,t:'Resposta',x:r})});
 cartas.forEach((c,k)=>c.a=bichos[k]);
 $('mesa').innerHTML='';emb(cartas).forEach(c=>{const b=document.createElement('button');b.className='carta';b.setAttribute('aria-label','Carta fechada');
  b.innerHTML=`<span class="in"><span class="c"></span><span class="f"><small>${c.t}</small><b>${c.x}</b><i></i><small>${c.a.n}</small></span></span>`;
  quadro(b.querySelector('i'),c.a.id,0);const im=b.querySelector('i');im.style.aspectRatio='4/3';im.style.height='auto';im.style.width='74%';
  b.onclick=()=>virar(b,c);$('mesa').appendChild(b)});
 $('hab').textContent=Q[ano][i].h;placar();ir('t2');arruma();comecou=true;fundo();toca('abrir')}
/* duas fileiras na tela deitada; em pé, o arranjo com as maiores cartas sem precisar rolar */
function arruma(){const m=$('mesa'),n=m.children.length;if(!n||!$('t2').classList.contains('on'))return;
 const g=8,L=document.documentElement.clientWidth-16,A=innerHeight-m.getBoundingClientRect().top-scrollY-g;
 const larg=c=>Math.floor(Math.min((L-g*(c-1))/c,(A-g*(Math.ceil(n/c)-1))/Math.ceil(n/c)*.75,260));
 let c=Math.ceil(n/2);if(innerHeight>innerWidth)[3,4].forEach(k=>{if(larg(k)>larg(c))c=k});
 m.style.gridTemplateColumns=`repeat(${c},${Math.max(56,larg(c))}px)`
 /* texto comprido diminui até caber; se preciso, o desenho do animal encolhe */
 m.querySelectorAll('.f').forEach(f=>{const t=f.querySelector('b'),i=f.querySelector('i'),cabe=()=>f.scrollHeight<=f.clientHeight+1&&f.scrollWidth<=f.clientWidth+1;
  t.style.fontSize='';i.style.width='74%';for(let s=parseFloat(getComputedStyle(t).fontSize);!cabe()&&s>9;)t.style.fontSize=(--s)+'px';for(let w=74;!cabe()&&w>30;)i.style.width=(w-=8)+'%'})}
addEventListener('resize',arruma);
function placar(){$('placar').textContent=`Pontos ${pontos} · Faltam ${faltam}`;$('coringa').textContent=`🃏 ${S.cor}`;$('coringa').disabled=!S.cor}
function virar(b,c){if(trava||b.classList.contains('v'))return;b.classList.add('v');b.setAttribute('aria-label',c.t+': '+c.x);toca('clique');aberta.push([b,c]);if(aberta.length<2)return;
 const [[b1,c1],[b2,c2]]=aberta;aberta=[];
 if(c1.n===c2.n&&c1.t!==c2.t){seguidos++;pontos+=100*Math.min(seguidos,4);faltam--;b1.classList.add('ok');b2.classList.add('ok');toca('certo');
  [c1.a,c2.a].forEach((a,k)=>{solta(a.id);setTimeout(()=>voz(a.id),400+k*900)});
  const p=c1.t==='Pergunta'?c1:c2,r=p===c1?c2:c1,liga=Q[ano][fase].m==='Matemática'&&/^[\d√∛(]/.test(p.x)?' = ':' → ';revisao.push([p.x,liga,r.x]);
  let m=`✔ <b>${p.x}${liga}${r.x}</b><br>🐾 ${c1.a.n} e ${c2.a.n} estão livres!`;
  if(seguidos%3===0){S.cor++;m+='<br><b>🃏 Combo! Você ganhou um coringa.</b>';toca('surpresa')}
  avisar(m);salvar();placar();if(!faltam)setTimeout(vencer,1600)}
 else{seguidos=0;erros++;trava=true;toca('erro',.5);placar();setTimeout(()=>{[b1,b2].forEach(e=>{e.classList.remove('v');e.setAttribute('aria-label','Carta fechada')});trava=false},2200)}}
let ta;function avisar(m){const a=$('aviso');a.innerHTML=m;a.style.display='block';clearTimeout(ta);ta=setTimeout(()=>a.style.display='none',3200)}
function solta(id){if(!S.livres.includes(id)){S.livres.push(id);salvar()}}
$('coringa').onclick=()=>{const presos=ANIMAIS.filter(a=>!S.livres.includes(a.id));if(!S.cor)return;if(!presos.length){avisar('Todos os animais já estão livres!');return}
 const a=presos[Math.random()*presos.length|0];S.cor--;solta(a.id);salvar();placar();toca('brilho');setTimeout(()=>voz(a.id),600);abrirMata(a.id)};
function vencer(){const e=erros<=PARES[fase]?3:erros<=PARES[fase]*2?2:1;S.fases[ano][fase]=Math.max(e,S.fases[ano][fase]||0);salvar();
 const fim=Q[ano].every((_,i)=>S.fases[ano][i]);toca(fim?'vitoria':'fase');if(fim)setTimeout(()=>toca('fogos'),900);
 const nome=(S.nome||'Explorador(a)').replace(/[<>&]/g,'');
 $('fim').innerHTML=(fim&&fase===3?`<div id="cert"><h2 style="color:#8a5e06">Certificado de Guardião da Floresta</h2><p><b>${nome}</b> completou a Floresta do Saber do <b>${ano}º ano</b>, com ${S.livres.length} animais livres.</p><p><small>Criador: Prof. Carlos Tavares</small></p></div><button class="bt" onclick="print()">Imprimir</button>`:`<h2>Fase concluída! ${'★'.repeat(e)}${'☆'.repeat(3-e)}</h2><p>${pontos} pontos · ${S.livres.length} de 52 animais na floresta</p>`)
 +`<div id="rev"><h3>📘 O que você aprendeu</h3><ul>${revisao.map(([p,l,r])=>`<li>${p}${l}<b>${r}</b></li>`).join('')}</ul></div>`
 +(fase<3?`<button class="bt" data-f="${fase+1}">Próxima fase ▶</button>`:'')+`<button class="bt" data-f="${fase}">Jogar de novo</button><button class="bt" data-mata>🌳 Ver a floresta</button><button class="bt" data-ir="t1">Fases</button>`;ir('t3')}
/* ---------- floresta: passeio lateral por 8 habitats, cada animal no seu ambiente ---------- */
const HAB=[
 ['Caatinga e Cerrado','none',['ema','guara','veado','tamandua','sucuarana','teiu','tatupeba','tatubola','sagui','asabranca']],
 ['Pantanal','none',['onca','jacare','capivara','tuiuiu','ariranha','sucuri']],
 ['Amazônia','brightness(.93) saturate(.95)',['anta','queixada','aranha','preguica','harpia','uacari','jabuti','jacamim','caninde','tucano']],
 ['Savana africana','sepia(.08)',['elefante','girafa','rinoceronte','zebra','leao','avestruz','guepardo','hiena','suricato']],
 ['Rios e matas da África','brightness(.95)',['hipopotamo','crocodilo','gorila','chimpanze']],
 ['Ásia','none',['camelo','tigre','panda','komodo','orangotango','pavao']],
 ['Austrália','sepia(.08) brightness(1.03)',['canguru','coala','ornitorrinco']],
 ['Regiões polares','brightness(1.08) saturate(.85)',['urso','lobo','pinguim','raposa']]];
/* largura de cada animal, em proporção ao tamanho real (suavizada para os pequenos aparecerem) */
const TAM={onca:260,tatupeba:130,tamandua:270,capivara:220,guara:240,tatubola:115,ema:260,sagui:110,asabranca:105,veado:230,teiu:180,jacare:340,tuiuiu:230,preguica:160,caninde:135,tucano:120,anta:300,aranha:200,sucuri:340,jabuti:135,ariranha:220,harpia:185,queixada:190,sucuarana:260,uacari:165,jacamim:140,leao:310,elefante:500,girafa:520,zebra:310,rinoceronte:400,hipopotamo:390,gorila:260,chimpanze:205,avestruz:310,guepardo:270,hiena:230,suricato:110,crocodilo:420,panda:250,tigre:330,orangotango:230,pavao:200,camelo:380,canguru:270,coala:135,ornitorrinco:125,komodo:290,urso:360,pinguim:165,lobo:240,raposa:170};
const HL=[2333,2333,2333,2333,2333,2333,2333,2333],EMENDA=380,ALT=1000,INICIO=HL.map((w,i)=>HL.slice(0,i).reduce((s,v)=>s+v-EMENDA,0)),LARG=INICIO[7]+HL[7];
const vivos=[];let cx=0,cy=0,esc=1,anim=0,arr=null,vel=0;
/* lugar fixo de cada animal: os grandes na fila de trás, os pequenos na da frente, intercalados */
Object.keys(TAM).forEach(k=>TAM[k]=Math.round(TAM[k]*(TAM[k]<200?1.4:1.22)));
const LUGAR={};HAB.forEach(([,,ids],h)=>{const o=[...ids].sort((a,b)=>TAM[b]-TAM[a]),n=o.length,meio=Math.ceil(n/2),usa=HL[h]-EMENDA-120;
 o.forEach((id,k)=>{const tras=k<meio,vaga=tras?2*k:2*(k-meio)+1;LUGAR[id]={h,x:INICIO[h]+EMENDA+60+usa*(vaga+.5)/n,y:tras?775:895,s:tras?.86:1}})});
function limita(){esc=Math.min(innerHeight/ALT,innerWidth/600);cx=Math.min(0,Math.max(innerWidth-LARG*esc,cx));cy=(innerHeight-ALT*esc)/2;$('mundo').style.transform=`translate(${cx}px,${cy}px) scale(${esc})`;
 const meio=(innerWidth/2-cx)/esc;let at=0;INICIO.forEach((x,i)=>{if(meio>=x+EMENDA/2)at=i});
 document.querySelectorAll('#habitats [data-h]').forEach(b=>{const on=+b.dataset.h===at;if(on&&!b.classList.contains('on'))b.parentNode.scrollLeft=b.offsetLeft-b.parentNode.clientWidth/2+b.offsetWidth/2;b.classList.toggle('on',on)})}
function centra(x){esc=Math.min(innerHeight/ALT,innerWidth/600);cx=innerWidth/2-x*esc;vel=0;limita()}
const meioHab=h=>INICIO[h]+(HL[h]+EMENDA)/2;
function abrirMata(foco){const mundo=$('mundo');mundo.innerHTML='';vivos.length=0;mundo.style.width=LARG+'px';
 HAB.forEach(([nome,filtro,ids],h)=>{const f=document.createElement('div');f.className='fundo'+(h?' emenda':'');f.style.cssText=`left:${INICIO[h]}px;width:${HL[h]}px;background-image:url(img/hab/h${h}.webp)`;mundo.appendChild(f);
  const p=document.createElement('div');p.className='placa';p.textContent=`${nome} · ${ids.filter(i=>S.livres.includes(i)).length} de ${ids.length}`;p.style.left=meioHab(h)+'px';mundo.appendChild(p)});
 const alvo=foco||S.livres.at(-1);
 ANIMAIS.forEach(a=>{const l=LUGAR[a.id],w=TAM[a.id]*l.s,alt=w*.75;
  if(!S.livres.includes(a.id)){const q=document.createElement('button');q.className='oculto';q.setAttribute('aria-label','Animal ainda preso');q.innerHTML='<i></i><b>?</b>';
   Object.assign(q.style,{width:w+'px',height:alt+'px',margin:`${-alt*.967}px 0 0 ${-w/2}px`,left:l.x+'px',top:l.y+'px',zIndex:l.y});quadro(q.firstChild,a.id,0);
   q.onclick=()=>{if(arr&&arr.mexeu)return;avisar('🔒 Este animal ainda está escondido. Acerte os pares nas cartas ou use um coringa.')};mundo.appendChild(q);return}
  const b=document.createElement('button');b.className='bicho'+(a.id===foco?' novo':'');b.innerHTML=`<i></i><span>${a.n}</span>`;b.setAttribute('aria-label',a.n);
  Object.assign(b.style,{width:w+'px',height:alt+'px',margin:`${-alt*.967}px 0 0 ${-w/2}px`,left:l.x+'px',top:l.y+'px',zIndex:l.y});
  const v={a,b,i:b.querySelector('i'),x:l.x,x0:l.x,w,dir:Math.random()<.5?-1:1,e:'parado',t:500+Math.random()*4000,f:0,k:-1};
  v.i.style.filter=HAB[l.h][1];
  b.onclick=()=>{if(arr&&arr.mexeu)return;v.e='gesto';v.t=1800;ficha(a.id)};
  mundo.appendChild(b);vivos.push(v)});
 $('cont').textContent=`${vivos.length} de 52 livres`;$('mata').classList.add('on');fundo();
 centra(alvo?LUGAR[alvo].x:meioHab(0));
 cancelAnimationFrame(anim);let t0=performance.now();
 (function passo(t){const dt=Math.max(0,Math.min(60,t-t0));t0=t;
   if(vel&&(!arr||!arr.on)){cx+=vel*dt;vel*=Math.pow(.995,dt);if(Math.abs(vel)<.02)vel=0;limita()}
   vivos.forEach(v=>{v.t-=dt;if(v.t<0){if(v.e==='parado'){if(Math.random()<.6){v.e='anda';v.t=1500+Math.random()*2500;v.dir=Math.abs(v.x-v.x0)>50?Math.sign(v.x0-v.x):(Math.random()<.5?-1:1)}else{v.e='gesto';v.t=1600}}else{v.e='parado';v.t=2000+Math.random()*5000}}
    let k=0,sy=1;if(v.e==='anda'){v.x+=v.dir*v.w*.17*dt/1000;if(Math.abs(v.x-v.x0)>70){v.x=v.x0+70*v.dir;v.e='parado';v.t=1500}v.f+=dt;k=(v.f/210|0)%3;v.b.style.left=v.x+'px'}
    else if(v.e==='gesto')k=3;else sy=1+.012*Math.sin(t/520+v.x0);
    if(k!==v.k){v.k=k;quadro(v.i,v.a.id,k)}v.i.style.transform=`scale(${v.dir},${sy})`});
   anim=requestAnimationFrame(passo)})(t0)}
const M=$('mata');
M.addEventListener('pointerdown',e=>{if(e.target.closest('#topo,#habitats'))return;vel=0;arr={x:e.clientX-cx,sx:e.clientX,sy:e.clientY,ux:e.clientX,ut:e.timeStamp,on:true,mexeu:false};M.classList.add('pegando')});
M.addEventListener('dragstart',e=>e.preventDefault());
addEventListener('pointermove',e=>{if(!arr||!arr.on)return;if(Math.hypot(e.clientX-arr.sx,e.clientY-arr.sy)>8)arr.mexeu=true;cx=e.clientX-arr.x;const d=e.timeStamp-arr.ut;if(d>0)vel=(e.clientX-arr.ux)/d;arr.ux=e.clientX;arr.ut=e.timeStamp;limita()});
['pointerup','pointercancel'].forEach(t=>addEventListener(t,e=>{if(arr&&arr.on){arr.on=false;if(!arr.mexeu||e.timeStamp-arr.ut>80)vel=0;vel=Math.max(-3,Math.min(3,vel))}M.classList.remove('pegando')}));
M.addEventListener('wheel',e=>{e.preventDefault();vel=0;cx-=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;limita()},{passive:false});
addEventListener('keydown',e=>{if(!M.classList.contains('on')||$('ficha').open)return;const d={ArrowLeft:1,ArrowRight:-1}[e.key];if(d){e.preventDefault();vel=0;cx+=d*140;limita()}});
$('habitats').innerHTML=HAB.map((x,i)=>`<button data-h="${i}">${x[0]}</button>`).join('');
$('habitats').onclick=e=>{const b=e.target.closest('button');if(b)centra(meioHab(+b.dataset.h))};
addEventListener('resize',()=>{if(M.classList.contains('on'))limita()});
$('sair').onclick=()=>{M.classList.remove('on');cancelAnimationFrame(anim);fundo();placar()};
/* ficha completa, com o animal se mexendo e setas para passear pelos que já estão livres */
let fId='',fT=0;
function ficha(id){const a=ANIMAIS.find(x=>x.id===id),d=$('ficha');fId=id;voz(id);
 $('fNome').textContent=a.n;$('fSci').textContent=a.s;$('fOnde').textContent=HAB[LUGAR[id].h][0]+' · '+a.g;$('fDest').textContent=a.c;$('fMais').textContent=a.x;
 $('fDados').innerHTML=[['🌍 Origem',a.o],['🍽️ Alimentação',a.d],['📏 Tamanho e peso',a.t],['⏳ Tempo de vida',a.v],['🛡️ Situação na natureza',a.e]].map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('');
 const s=$('fBicho');let n=0;clearInterval(fT);quadro(s,id,0);fT=setInterval(()=>quadro(s,id,++n%12<9?n%3:3),220);
 if(!d.open)d.showModal();d.scrollTop=0}
function outro(p){const l=HAB.flatMap(x=>x[2]).filter(i=>S.livres.includes(i));const id=l[(l.indexOf(fId)+p+l.length)%l.length];ficha(id);if(M.classList.contains('on'))centra(LUGAR[id].x)}
$('fAnt').onclick=()=>outro(-1);$('fProx').onclick=()=>outro(1);$('fFechar').onclick=()=>$('ficha').close();
$('ficha').addEventListener('close',()=>clearInterval(fT));
$('verm').onclick=$('verm2').onclick=()=>abrirMata();
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.ano){ano=+b.dataset.ano;S.nome=$('nome').value.trim();salvar();ir('t1')}
 if(b.dataset.f!==undefined)jogar(+b.dataset.f);if(b.dataset.ir)ir(b.dataset.ir);if(b.dataset.mata!==undefined)abrirMata()});
const C=$('cfg');
const ajusta=()=>{S.mus=$('cMus').checked;S.fx=$('cFx').checked;S.volM=+$('vMus').value;S.volF=+$('vFx').value;salvar();fundo()};
['cMus','cFx','vMus','vFx'].forEach(i=>$(i).oninput=ajusta);
$('vFx').onchange=()=>toca('certo');
function abreCfg(){$('cMus').checked=S.mus;$('cFx').checked=S.fx;$('vMus').value=S.volM;$('vFx').value=S.volF;
 const mata=M.classList.contains('on');C.querySelector('[data-op=floresta]').hidden=mata;C.querySelector('[data-op=repetir]').hidden=!$('t2').classList.contains('on');C.querySelector('[data-op=fases]').hidden=$('t0').classList.contains('on');C.showModal()}
document.addEventListener('click',e=>{if(e.target.closest('[data-cfg]')){abreCfg();return}const o=e.target.closest('[data-op]');if(!o)return;const op=o.dataset.op;C.close();
 if(op==='voltar')return;
 if(op==='tela'){const d=document;(d.fullscreenElement?d.exitFullscreen():d.documentElement.requestFullscreen?.())?.catch(()=>{});return}
 if(op==='sair'){location.href='../';return}
 if(op==='floresta'){abrirMata();return}
 if(M.classList.contains('on'))$('sair').click();
 if(op==='fases')ir('t1');if(op==='inicio')ir('t0');if(op==='repetir')jogar(fase)});
$('nome').value=S.nome;

$('desfile').innerHTML=DESFILE.map(()=>'<i></i>').join('');let passoT=0;
setInterval(()=>{if(!$('t0').classList.contains('on')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;passoT++;[...$('desfile').children].forEach((e,k)=>quadro(e,DESFILE[k],(passoT+k)%3))},230);
[...$('desfile').children].forEach((e,k)=>quadro(e,DESFILE[k],0));inicio();
$('como').onclick=()=>$('ajuda').showModal();$('ajuda').querySelector('button').onclick=()=>$('ajuda').close();
/* em computador da escola, cada aluno começa a sua floresta do zero (pede confirmação no segundo toque) */
let certeza=0;$('novo').onclick=()=>{const b=$('novo');if(!certeza){b.textContent='Toque de novo para apagar o progresso';certeza=setTimeout(()=>{certeza=0;b.textContent='👤 Novo jogador'},4000);return}
 clearTimeout(certeza);certeza=0;Object.assign(S,{nome:'',livres:[],fases:{2:[],5:[],9:[]},cor:0});salvar();$('nome').value='';b.textContent='👤 Novo jogador';inicio();avisar('Pronto! A floresta está esperando um novo explorador.')};
