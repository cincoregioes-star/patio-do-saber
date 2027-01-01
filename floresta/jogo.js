const $=i=>document.getElementById(i),emb=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);
let S={nome:'',mudo:false,livres:[],mus:true,fx:true,volM:70,volF:90,fases:{2:[],5:[],9:[]},cor:0};
try{Object.assign(S,JSON.parse(localStorage.getItem('floresta')||'{}'))}catch{}
if(S.mudo){S.mus=S.fx=false;delete S.mudo}
const salvar=()=>{try{localStorage.setItem('floresta',JSON.stringify(S))}catch{}};
/* Duas músicas de fundo (cartas e floresta): cada uma continua de onde parou, mesmo entre fases e visitas. */
function trilha(arq,chave,vol){const a=new Audio('som/'+arq+'.mp3');a.loop=true;a.volume=vol;a.preload='auto';let pronto=false;
 a.addEventListener('loadedmetadata',()=>{const t=+S[chave]||0;if(t<a.duration-1)a.currentTime=t;pronto=true},{once:true});
 a.addEventListener('timeupdate',()=>{if(pronto&&Math.abs(a.currentTime-(S[chave]||0))>2){S[chave]=a.currentTime;salvar()}});return a}
const musica=trilha('musica-fundo','tCartas',.3),musicaMata=trilha('musica-floresta','tMata',.4);
let jogando=false;
function fundo(){const m=$('mata').classList.contains('on'),quer=!S.mus||document.hidden?null:m?musicaMata:jogando?musica:null;
 musica.volume=.45*S.volM/100;musicaMata.volume=.6*S.volM/100;[musica,musicaMata].forEach(a=>{if(a!==quer)a.pause()});if(quer&&quer.paused)quer.play().catch(()=>{})}
document.addEventListener('visibilitychange',fundo);
function toca(n,v=.8){if(!S.fx)return;const a=new Audio('som/'+n+'.mp3');a.volume=v*S.volF/100;a.play().catch(()=>{})}
/* Som de cada animal: basta colocar som/bichos/<id>.mp3 */
const voz=id=>toca('bichos/'+id,1);
function ir(t){document.querySelectorAll('.tela').forEach(e=>e.classList.toggle('on',e.id===t));$('aviso').style.display='none';if(t==='t0')jogando=false;fundo();if(t==='t1')mapa();scrollTo(0,0)}
function quadro(el,id,k){const [f,l]=FOLHA[id];el.style.backgroundImage=`url(img/f${f}.webp)`;el.style.backgroundSize='400% 400%';el.style.backgroundPosition=`${k*100/3}% ${l*100/3}%`}
let ano=2,fase=0,aberta=[],faltam=0,erros=0,seguidos=0,pontos=0,trava=false;
const PARES=[6,7,6,7],INI=[0,12,26,38];
function mapa(){$('tit').textContent=ano+'º ano';$('fases').innerHTML=Q[ano].map((f,i)=>{const e=S.fases[ano][i]||0,ok=i===0||S.fases[ano][i-1];return `<button class="bt" data-f="${i}" ${ok?'':'disabled'}>${ok?'':'🔒 '}Fase ${i+1}: ${f.m}<br><small>${f.h.replace(/ \(.*/,'')} · ${'★'.repeat(e)}${'☆'.repeat(3-e)}</small></button><br>`}).join('')}
function jogar(i){fase=i;aberta=[];erros=seguidos=pontos=0;trava=false;faltam=PARES[i];
 const pares=emb(Q[ano][i].p).slice(0,PARES[i]),bichos=ANIMAIS.slice(INI[i],INI[i]+PARES[i]*2);
 let cartas=[];pares.forEach(([p,r],n)=>{cartas.push({n,t:'Pergunta',x:p},{n,t:'Resposta',x:r})});
 cartas.forEach((c,k)=>c.a=bichos[k]);
 $('mesa').innerHTML='';emb(cartas).forEach(c=>{const b=document.createElement('button');b.className='carta';b.setAttribute('aria-label','Carta fechada');
  b.innerHTML=`<span class="in"><span class="c"></span><span class="f"><small>${c.t}</small><b>${c.x}</b><i></i><small>${c.a.n}</small></span></span>`;
  quadro(b.querySelector('i'),c.a.id,0);const im=b.querySelector('i');im.style.aspectRatio='4/3';im.style.height='auto';im.style.width='74%';
  b.onclick=()=>virar(b,c);$('mesa').appendChild(b)});
 $('hab').textContent=Q[ano][i].h;placar();ir('t2');arruma();jogando=true;fundo();toca('abrir')}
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
  let m=`🐾 ${c1.a.n} e ${c2.a.n} estão livres na floresta!`;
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
 +(fase<3?`<button class="bt" data-f="${fase+1}">Próxima fase ▶</button>`:'')+`<button class="bt" data-f="${fase}">Jogar de novo</button><button class="bt" data-mata>🌳 Ver a floresta</button><button class="bt" data-ir="t1">Fases</button>`;ir('t3')}
/* ---------- floresta: quatro habitats lado a lado, arrastar, zoom e animais andando ---------- */
const W=4640,H=2520,vivos=[];let cx=0,cy=0,esc=1,zoom=1,anim=0,arr=null;
const REG=[[0,0],[2240,0],[0,1180],[2240,1180]];
/* largura de cada animal no cenário, em proporção ao tamanho real (suavizada para os pequenos aparecerem) */
const TAM={onca:270,tatupeba:140,tamandua:280,capivara:230,guara:250,tatubola:120,ema:290,sagui:105,asabranca:95,veado:240,teiu:190,jacare:330,tuiuiu:250,preguica:170,caninde:140,tucano:125,anta:310,aranha:210,sucuri:370,jabuti:140,ariranha:230,harpia:190,queixada:200,sucuarana:270,uacari:160,jacamim:140,leao:340,elefante:580,girafa:590,zebra:350,rinoceronte:440,hipopotamo:420,gorila:280,chimpanze:220,avestruz:360,guepardo:290,hiena:250,suricato:110,crocodilo:440,panda:270,tigre:360,orangotango:250,pavao:210,camelo:420,canguru:280,coala:140,ornitorrinco:115,komodo:310,urso:400,pinguim:180,lobo:260,raposa:180};
/* três fileiras em profundidade; a ordem espalha grandes e pequenos */
const POS=[[.10,.52],[.35,.50],[.62,.53],[.86,.50],[.17,.70],[.34,.74],[.50,.69],[.69,.73],[.87,.70],[.12,.92],[.37,.94],[.63,.91],[.86,.94]];
function lugar(i){const [x,y]=REG[i/13|0],[px,py]=POS[(i%13)*5%13];return [x+px*2400,y+py*1340]}
const minimo=()=>Math.max(innerWidth/W,innerHeight/H);
function limita(){esc=Math.min(1.4,Math.max(minimo(),Math.max(innerWidth/1900,innerHeight/1700)*zoom));cx=Math.min(0,Math.max(innerWidth-W*esc,cx));cy=Math.min(0,Math.max(innerHeight-H*esc,cy));$('mundo').style.transform=`translate(${cx}px,${cy}px) scale(${esc})`}
function centra(x,y){limita();cx=innerWidth/2-x*esc;cy=innerHeight/2-y*esc;limita()}
function aproxima(f){const x=(innerWidth/2-cx)/esc,y=(innerHeight/2-cy)/esc;zoom=Math.min(2,Math.max(.4,zoom*f));centra(x,y)}
function abrirMata(foco){$('mundo').innerHTML='';vivos.length=0;
 ANIMAIS.forEach((a,i)=>{if(!S.livres.includes(a.id))return;const [x,y]=lugar(i),fundo_=((i%13)*5%13),p=POS[fundo_][1],w=TAM[a.id]*(.45+.65*p),h=w*.75;
  const b=document.createElement('button');b.className='bicho';b.innerHTML=`<i></i><span>${a.n}</span>`;b.setAttribute('aria-label',a.n);
  Object.assign(b.style,{width:w+'px',height:h+'px',margin:`${-h*.96}px 0 0 ${-w/2}px`,zIndex:Math.round(y)});
  const v={a,b,i:b.firstChild,x,y,x0:x,dir:Math.random()<.5?-1:1,vel:w*(.08+Math.random()*.08),gesto:0,prox:2000+Math.random()*6000,f:0};
  b.onclick=()=>{if(arr&&arr.mexeu)return;v.gesto=1800;voz(a.id);const d=$('ficha');d.querySelector('h2').textContent=a.n;const p=d.querySelectorAll('p');p[0].textContent='Origem: '+a.o;p[1].textContent=a.c;d.showModal()};
  $('mundo').appendChild(b);vivos.push(v)});
 $('cont').textContent=`${vivos.length} de 52 livres`;$('mata').classList.add('on');fundo();
 const i=foco?ANIMAIS.findIndex(a=>a.id===foco):S.livres.length?ANIMAIS.findIndex(a=>a.id===S.livres.at(-1)):0,[x,y]=lugar(i);
 zoom=1;centra(x,y-150);
 cancelAnimationFrame(anim);let t0=performance.now();
 (function passo(t){const dt=Math.max(0,Math.min(60,t-t0));t0=t;vivos.forEach(v=>{v.prox-=dt;if(v.prox<0){v.gesto=1600;v.prox=5000+Math.random()*8000}
   let k=3;if(v.gesto>0)v.gesto-=dt;else{v.x+=v.dir*v.vel*dt/1000;if(Math.abs(v.x-v.x0)>130){v.dir=Math.sign(v.x0-v.x)}v.f+=dt;k=(v.f/230|0)%3}
   quadro(v.i,v.a.id,k);v.b.style.left=v.x+'px';v.b.style.top=v.y+'px';v.i.style.transform=`scaleX(${v.dir})`});anim=requestAnimationFrame(passo)})(t0)}
const M=$('mata');
M.addEventListener('pointerdown',e=>{if(e.target.closest('#topo,#habitats'))return;arr={x:e.clientX-cx,y:e.clientY-cy,sx:e.clientX,sy:e.clientY,on:true,mexeu:false};M.classList.add('pegando')});
M.addEventListener('dragstart',e=>e.preventDefault());
addEventListener('pointermove',e=>{if(!arr||!arr.on)return;if(Math.hypot(e.clientX-arr.sx,e.clientY-arr.sy)>8)arr.mexeu=true;cx=e.clientX-arr.x;cy=e.clientY-arr.y;limita()});
['pointerup','pointercancel'].forEach(t=>addEventListener(t,()=>{if(arr)arr.on=false;M.classList.remove('pegando')}));
M.addEventListener('wheel',e=>{e.preventDefault();if(e.ctrlKey){aproxima(e.deltaY>0?.92:1.08);return}cx-=e.shiftKey?e.deltaY:e.deltaX;cy-=e.shiftKey?0:e.deltaY;limita()},{passive:false});
addEventListener('keydown',e=>{if(!M.classList.contains('on'))return;const d={ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(d){e.preventDefault();cx+=d[0]*90;cy+=d[1]*90;limita()}});
$('habitats').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.z){aproxima(+b.dataset.z);return}const [x,y]=REG[+b.dataset.h];centra(x+1200,y+900)};
addEventListener('resize',()=>{if(M.classList.contains('on'))limita()});
$('sair').onclick=()=>{M.classList.remove('on');cancelAnimationFrame(anim);fundo();placar()};
$('ficha').querySelector('button').onclick=()=>$('ficha').close();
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
