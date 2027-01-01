const $=i=>document.getElementById(i),emb=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);
let S={nome:'',mudo:false,livres:[],fases:{2:[],5:[],9:[]},cor:0};
try{Object.assign(S,JSON.parse(localStorage.getItem('floresta')||'{}'))}catch{}
const salvar=()=>{try{localStorage.setItem('floresta',JSON.stringify(S))}catch{}};
const musica=new Audio('som/musica-fundo.mp3');musica.loop=true;musica.volume=.25;
function toca(n,v=.8){if(S.mudo)return;const a=new Audio('som/'+n+'.mp3');a.volume=v;a.play().catch(()=>{})}
/* Som de cada animal: basta colocar som/bichos/<id>.mp3 */
const voz=id=>toca('bichos/'+id,1);
function ir(t){document.querySelectorAll('.tela').forEach(e=>e.classList.toggle('on',e.id===t));$('aviso').style.display='none';if(t==='t1')mapa();scrollTo(0,0)}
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
 $('hab').textContent=Q[ano][i].h;placar();ir('t2');musica.muted=S.mudo;musica.play().catch(()=>{});toca('abrir')}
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
/* ---------- floresta: arrastar e animais andando ---------- */
const W=2400,H=1350,vivos=[];let cx=0,cy=0,esc=1,anim=0,arr=null;
const REG=[[120,120],[1250,120],[120,720],[1250,720]];
function lugar(i){const [x,y]=REG[i/13|0],k=i%13;return [x+(k%4)*260+(k>7?90:30),y+(k/4|0)*140+90]}
function limita(){esc=Math.max(innerWidth/W,innerHeight/H,.5);cx=Math.min(0,Math.max(innerWidth-W*esc,cx));cy=Math.min(0,Math.max(innerHeight-H*esc,cy));$('mundo').style.transformOrigin='0 0';$('mundo').style.transform=`translate(${cx}px,${cy}px) scale(${esc})`}
function abrirMata(foco){$('mundo').innerHTML='';vivos.length=0;
 ANIMAIS.forEach((a,i)=>{if(!S.livres.includes(a.id))return;const [x,y]=lugar(i),b=document.createElement('button');b.className='bicho';b.innerHTML=`<i></i><span>${a.n}</span>`;b.setAttribute('aria-label',a.n);
  const v={a,b,i:b.firstChild,x,y,x0:x,dir:Math.random()<.5?-1:1,vel:12+Math.random()*16,gesto:0,prox:2000+Math.random()*6000,f:0};
  b.onclick=()=>{if(arr&&arr.mexeu)return;v.gesto=1800;voz(a.id);const d=$('ficha');d.querySelector('h2').textContent=a.n;const p=d.querySelectorAll('p');p[0].textContent='Origem: '+a.o;p[1].textContent=a.c;d.showModal()};
  $('mundo').appendChild(b);vivos.push(v)});
 $('cont').textContent=`${vivos.length} de 52 livres`;$('mata').classList.add('on');
 const i=foco?ANIMAIS.findIndex(a=>a.id===foco):S.livres.length?ANIMAIS.findIndex(a=>a.id===S.livres.at(-1)):0,[x,y]=lugar(i);
 esc=Math.max(innerWidth/W,innerHeight/H,.5);cx=innerWidth/2-x*esc;cy=innerHeight/2-y*esc;limita();
 cancelAnimationFrame(anim);let t0=performance.now();
 (function passo(t){const dt=Math.max(0,Math.min(60,t-t0));t0=t;vivos.forEach(v=>{v.prox-=dt;if(v.prox<0){v.gesto=1600;v.prox=5000+Math.random()*8000}
   let k=3;if(v.gesto>0)v.gesto-=dt;else{v.x+=v.dir*v.vel*dt/1000;if(Math.abs(v.x-v.x0)>90){v.dir=Math.sign(v.x0-v.x)}v.f+=dt;k=(v.f/230|0)%3}
   quadro(v.i,v.a.id,k);v.b.style.left=v.x+'px';v.b.style.top=v.y+'px';v.i.style.transform=`scaleX(${v.dir})`});anim=requestAnimationFrame(passo)})(t0)}
const M=$('mata');
M.addEventListener('pointerdown',e=>{arr={x:e.clientX-cx,y:e.clientY-cy,sx:e.clientX,sy:e.clientY,on:true,mexeu:false}});
addEventListener('pointermove',e=>{if(!arr||!arr.on)return;if(Math.hypot(e.clientX-arr.sx,e.clientY-arr.sy)>8)arr.mexeu=true;cx=e.clientX-arr.x;cy=e.clientY-arr.y;limita()});
['pointerup','pointercancel'].forEach(t=>addEventListener(t,()=>{if(arr)arr.on=false}));
addEventListener('resize',()=>{if(M.classList.contains('on'))limita()});
$('sair').onclick=()=>{M.classList.remove('on');cancelAnimationFrame(anim);placar()};
$('ficha').querySelector('button').onclick=()=>$('ficha').close();
$('verm').onclick=$('verm2').onclick=()=>abrirMata();
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.ano){ano=+b.dataset.ano;S.nome=$('nome').value.trim();salvar();ir('t1')}
 if(b.dataset.f!==undefined)jogar(+b.dataset.f);if(b.dataset.ir)ir(b.dataset.ir);if(b.dataset.mata!==undefined)abrirMata()});
const btSom=()=>{$('som').textContent=S.mudo?'🔇 Som desligado':'🔊 Som ligado';musica.muted=S.mudo};
$('som').onclick=()=>{S.mudo=!S.mudo;salvar();btSom()};btSom();$('nome').value=S.nome;
