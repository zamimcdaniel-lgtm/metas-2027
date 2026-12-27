// Sonidos (sintetizados, sin archivos), vibración, partículas y celebraciones.
{
const quieto=matchMedia('(prefers-reduced-motion:reduce)');
let on=true,ac,bus,ruidoB,r=1;
try{on=localStorage.getItem('metas-sonido')!=='no'}catch{}
// iPhone solo permite audio si se activa durante un toque.
function despierta(){
  if(!on)return;
  try{
    if(!ac){
      ac=new (window.AudioContext||window.webkitAudioContext)();
      const n=ac.sampleRate,sala=ac.createBuffer(2,n*1.9|0,n),rev=ac.createConvolver(),g=ac.createGain(),lim=ac.createDynamicsCompressor();
      for(let c=0;c<2;c++){const d=sala.getChannelData(c);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**3.2}
      ruidoB=ac.createBuffer(1,n,n);{const d=ruidoB.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1}
      rev.buffer=sala;g.gain.value=.3;
      bus=ac.createGain();bus.gain.value=.55;
      bus.connect(lim);bus.connect(rev);rev.connect(g);g.connect(lim);lim.connect(ac.destination);
    }
    if(ac.state!=='running')ac.resume();
  }catch{}
}
addEventListener('pointerdown',despierta,true);addEventListener('pointerup',despierta,true);addEventListener('keydown',despierta,true);
const listo=()=>on&&ac&&ac.state==='running';
function sobre(v,t,d,ataque=.006){
  const g=ac.createGain(),a=ac.currentTime+t;
  g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(v,a+ataque);g.gain.exponentialRampToValueAtTime(.0001,a+d);
  g.connect(bus);return g;
}
function nota(f,t=0,d=.5,v=.25,tipo='sine',hasta=0){
  if(!listo())return;
  const o=ac.createOscillator(),a=ac.currentTime+t;
  o.type=tipo;o.frequency.setValueAtTime(f,a);if(hasta)o.frequency.exponentialRampToValueAtTime(hasta,a+d*.7);
  o.connect(sobre(v,t,d));o.start(a);o.stop(a+d+.05);
}
function ruido(t,d,v,de,a,q=1,tipo='bandpass'){
  if(!listo())return;
  const s=ac.createBufferSource(),f=ac.createBiquadFilter(),i=ac.currentTime+t;
  s.buffer=ruidoB;s.loop=true;f.type=tipo;f.Q.value=q;f.frequency.setValueAtTime(de,i);f.frequency.exponentialRampToValueAtTime(a,i+d);
  s.connect(f).connect(sobre(v,t,d,Math.min(.05,d/3)));s.start(i,Math.random());s.stop(i+d+.05);
}
// Campana de verdad: una onda modula a la otra y el brillo se apaga antes que la nota.
function campana(f,t=0,d=1.2,v=.2){
  if(!listo())return;
  const o=ac.createOscillator(),m=ac.createOscillator(),i=ac.createGain(),a=ac.currentTime+t;
  o.frequency.value=f;m.frequency.value=f*3.5;i.gain.setValueAtTime(f*1.6,a);i.gain.exponentialRampToValueAtTime(1,a+d*.45);
  m.connect(i).connect(o.frequency);o.connect(sobre(v,t,d));
  for(const x of [o,m]){x.start(a);x.stop(a+d+.05)}
}
const marimba=(f,t=0,v=.28)=>{nota(f,t,.45,v);nota(f*3.95,t,.1,v*.3);nota(f*9.2,t,.04,v*.1)};
function acorde(fs,t,d,v=.05){
  if(!listo())return;
  const a=ac.currentTime+t,lp=ac.createBiquadFilter(),g=ac.createGain();
  lp.type='lowpass';lp.frequency.setValueAtTime(350,a);lp.frequency.linearRampToValueAtTime(2600,a+d*.4);lp.frequency.linearRampToValueAtTime(500,a+d);
  g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(v,a+d*.25);g.gain.linearRampToValueAtTime(0,a+d);
  lp.connect(g).connect(bus);
  for(const f of fs)for(const c of [-7,7]){const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=c;o.connect(lp);o.start(a);o.stop(a+d+.05)}
}
const bombo=(t=0,v=.8)=>{nota(170,t,.5,v,'sine',42);ruido(t,.05,v*.2,1800,400)};
const vibra=p=>{if(on)try{navigator.vibrate?.(p)}catch{}};
const penta=[262,294,330,392,440,523,587,659,784,880,1047];
const sonar={
  toque(){marimba(523*r,0,.14)},
  elegir(i=0){marimba(penta[(4+i)%11]*r,0,.2);vibra(6)},
  abrir(){ruido(0,.32,.09,350,2800);marimba(392*r,.06,.13);marimba(587*r,.13,.13)},
  cerrar(){ruido(0,.24,.06,2200,300);marimba(330*r,.03,.1)},
  paso(v){marimba(penta[Math.round(v/10)]*r,0,.24);vibra(8)},
  avance(){campana(659*r,0,.8,.13);campana(988*r,.09,1,.13);vibra(15)},
  moneda(){campana(988*r,0,.4,.16);campana(1319*r,.08,1.1,.18);vibra([12,30,12])},
  gota(k=.5){nota(340+k*520,0,.2,.25,'sine',(340+k*520)*2.1);vibra(6)},
  pop(i=0){nota(420+i*70,0,.09,.12,'sine',900+i*90)},
  error(){marimba(220,0,.2);marimba(196,.12,.2);vibra([30,40,30])},
  guardar(){ruido(0,.5,.07,300,5000);[523,659,784,1047].forEach((f,i)=>campana(f*r,i*.085,1.4,.16));acorde([131*r,196*r,330*r],.05,1.8,.03);vibra([20,50,30])},
  cumplir(){
    bombo(0,.9);ruido(0,.7,.12,5000,700);
    [392,523,659,784].forEach((f,i)=>marimba(f*r,i*.085,.26));
    acorde([131*r,196*r,262*r,330*r,392*r],.34,2.8,.045);bombo(.36,.7);
    [523,659,784,1047].forEach(f=>campana(f*r,.36,2.2,.1));
    [1568,2093,2637,3136].forEach((f,i)=>campana(f*r,.75+i*.11,.9,.035));
    vibra([40,60,40,60,140]);
  },
  racha(n=1){
    ruido(0,.55,.13,250,1900,.7);const k=Math.min(8,2+n);
    for(let i=0;i<k;i++)marimba(penta[Math.min(10,2+i)]*r,.05+i*.065,.2);
    campana(penta[Math.min(10,1+k)]*r,.08+k*.065,1.4,.16);vibra([15,30,25]);
  },
  reaccion(){bombo(0,.45);bombo(.2,.6);[659,784,988].forEach((f,i)=>campana(f*r,.3+i*.1,1.2,.12));vibra([30,120,50])},
  gira(){for(let i=0;i<9;i++){const t=i*.1+Math.random()*.04;ruido(t,.05,.16,1500+Math.random()*1500,900,4);nota(700+Math.random()*500,t,.05,.05,'triangle')}vibra([12,60,12,60,12])},
  balota(i=0,mia=false){nota(900,0,.12,.14,'sine',240);marimba(penta[i%11]*2,.09,.24);ruido(.09,.04,.12,2600,1200);if(mia){bombo(.3,.55);campana(penta[(i+4)%11]*2,.32,1.1,.12)}vibra(mia?[10,180,35]:10)},
  sello(){ruido(0,.3,.08,2500,600);bombo(.3,1);ruido(.3,.09,.25,900,200);campana(196*r,.34,2.4,.16);campana(294*r,.5,2.2,.1);vibra([0,300,70])},
  carta(){ruido(0,.5,.1,1200,4500,2);acorde([175,262,330,440],.2,4.5,.035);[523,659,880,1047,1319].forEach((f,i)=>campana(f,.35+i*.16,2,.09))},
  cohete(){nota(500,0,.75,.05,'sine',1900)},
  estallido(){bombo(0,.55);ruido(0,.8,.2,1500,150,.6);for(let i=0;i<7;i++)ruido(.25+Math.random()*.7,.03,.07,4500,3000,4);vibra(25)},
  gala(){
    [[131,262,330,392],[98,247,294,392],[110,262,330,440],[87,262,349,440],[131,262,392,523]].forEach((a,i)=>{acorde(a,i*1.5,i===4?4:1.9,.045);bombo(i*1.5,.6);a.slice(1).forEach((f,j)=>campana(f*2,i*1.5+j*.19,1.5,.1))});
  },
  // Suena mientras se mantiene presionado; devuelve la función que lo detiene.
  carga(seg){
    if(!listo())return ()=>{};
    const o=ac.createOscillator(),g=ac.createGain(),lp=ac.createBiquadFilter(),a=ac.currentTime;
    o.type='triangle';lp.type='lowpass';lp.frequency.value=1800;
    o.frequency.setValueAtTime(165*r,a);o.frequency.exponentialRampToValueAtTime(784*r,a+seg);
    g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(.2,a+seg);
    o.connect(lp).connect(g).connect(bus);o.start(a);vibra([10,90,10,70,14,50,18,40,22]);
    return ()=>{const b=ac.currentTime;g.gain.cancelScheduledValues(b);g.gain.setTargetAtTime(0,b,.03);o.stop(b+.2);vibra(0)};
  }
};

// Partículas: confeti con las cifras del año, cintas, fuegos artificiales, emojis y gotas.
const cv=document.getElementById('papel'),cx=cv.getContext('2d');
const colores=['#ff6a5c','#ffc526','#2f5bff','#ffffff'],azar=(a,b)=>a+Math.random()*(b-a);
let ps=[],raf=0,antes=0;
function anima(){
  const e=Math.min(devicePixelRatio||1,2);
  if(cv.width!==(innerWidth*e|0)||cv.height!==(innerHeight*e|0)){cv.width=innerWidth*e|0;cv.height=innerHeight*e|0}
  cx.setTransform(e,0,0,e,0,0);cv.hidden=false;cv.classList.remove('sale');
  if(!raf){antes=performance.now();raf=requestAnimationFrame(cuadro)}
}
const pon=p=>{if(ps.length<700)ps.push(p)};
function lanza(n){
  if(quieto.matches)return;
  const W=innerWidth,H=innerHeight,col=[...colores,getComputedStyle(document.body).getPropertyValue('--on').trim()];
  for(let i=0;i<n;i++){
    const lado=i%2?1:-1;
    pon({k:['n','o','c','c'][i%4],x:W/2-lado*W*.5,y:H*.82,vx:lado*azar(90,90+W*.95),vy:-H*azar(.65,1.6),g:H*1.5,f:.9,a:azar(0,6),va:azar(-4.5,4.5),s:azar(12,34),c:col[i%col.length],t:'2027'[(i>>2)%4],z:azar(5,12)});
  }
  anima();
}
function estalla(x,y,c,n=54,fz=1){
  if(quieto.matches)return;
  const aro=Math.random()<.35;
  for(let i=0;i<n;i++){const a=i/n*6.283,v=(aro?300:azar(60,360))*fz;pon({k:'s',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:150,f:1.5,l:azar(.8,1.6),L:1.6,c:i%5?c:'#ffffff'})}
  anima();
}
const centro=el=>{const b=el.getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2]};
const color=()=>getComputedStyle(document.body).getPropertyValue('--acc').trim()||'#fff';
function chispa(el,n=22,c){const [x,y]=centro(el);estalla(x,y,c||colores[Math.floor(Math.random()*3)],n,.55)}
function cohete(){
  if(quieto.matches)return;
  const H=innerHeight,alto=azar(.5,.86)*H,g=H*.9;
  pon({k:'r',x:innerWidth*azar(.15,.85),y:H,vx:azar(-40,40),vy:-Math.sqrt(2*g*alto),g,f:0,c:colores[Math.floor(Math.random()*3)]});
  sonar.cohete();anima();
}
let show=[];
function fuegos(seg){
  parar();
  if(quieto.matches){sonar.estallido();return}
  for(let t=0;t<seg*1000;t+=azar(260,620))show.push(setTimeout(cohete,t));
}
function parar(){show.forEach(clearTimeout);show=[]}
function emojis(lista,n=22){
  if(quieto.matches)return;
  for(let i=0;i<n;i++)pon({k:'e',t:lista[i%lista.length],x:innerWidth*azar(.05,.95),y:innerHeight+azar(20,420),vx:0,vy:-azar(190,380),g:0,f:0,a:azar(0,6),va:azar(1.5,3),s:azar(24,52)});
  for(let i=0;i<5;i++)setTimeout(()=>sonar.pop(i),i*110);
  anima();
}
function gotas(x,y){
  if(quieto.matches)return;
  const c=getComputedStyle(document.body).getPropertyValue('--on').trim();
  for(let i=0;i<16;i++)pon({k:'o',x,y,vx:azar(-170,170),vy:-azar(120,420),g:1100,f:.3,a:0,va:0,s:azar(10,30),c});
  anima();
}
function cuadro(ahora){
  const d=Math.min(.04,(ahora-antes)/1000),H=innerHeight;antes=ahora;
  cx.clearRect(0,0,innerWidth,H);cx.textAlign='center';cx.textBaseline='middle';cx.lineCap='round';
  const revienta=[];
  ps=ps.filter(p=>p.k==='e'?p.y>-60:p.l!==undefined?p.l>0:p.k==='r'?!p.fin:p.y<H+50||p.vy<0);
  for(const p of ps){
    p.vy+=p.g*d;const q=1-p.f*d;p.vx*=q;if(p.k==='s')p.vy*=q;
    p.x+=p.vx*d;p.y+=p.vy*d;p.a+=p.va*d||0;
    if(p.k==='s'||p.k==='r'){
      if(p.k==='s')p.l-=d;else if(p.vy>-70){p.fin=1;revienta.push(p)}
      cx.globalAlpha=p.k==='s'?Math.max(0,Math.min(1,p.l/p.L*1.6)):1;cx.strokeStyle=p.c;cx.lineWidth=p.k==='s'?2.6:3.4;
      cx.beginPath();cx.moveTo(p.x,p.y);cx.lineTo(p.x-p.vx*.045,p.y-p.vy*.045);cx.stroke();cx.globalAlpha=1;continue;
    }
    cx.save();cx.fillStyle=p.c||'#000';
    if(p.k==='e'){cx.translate(p.x+Math.sin(p.a)*16,p.y);cx.rotate(Math.sin(p.a)*.25);cx.font=p.s+'px system-ui,sans-serif';cx.fillText(p.t,0,0)}
    else{
      cx.translate(p.x,p.y);cx.rotate(p.a);
      if(p.k==='o'){cx.beginPath();cx.arc(0,0,p.s*.24,0,7);cx.fill()}
      else if(p.k==='c'){cx.scale(1,Math.cos(ahora/1000*p.z));cx.fillRect(-p.s*.3,-p.s*.17,p.s*.6,p.s*.34)}
      else{cx.font=`800 ${p.s}px Unbounded,sans-serif`;cx.fillText(p.t,0,0)}
    }
    cx.restore();
  }
  raf=0;
  for(const p of revienta){estalla(p.x,p.y,p.c,64);sonar.estallido()}
  if(ps.length){if(!raf)raf=requestAnimationFrame(cuadro)}else{if(raf)cancelAnimationFrame(raf);raf=0;cv.hidden=true}
}

const caja=document.getElementById('fiesta');
let fin,otra,ult={},avisa=null;
const frases={
  guardar:['Ya está escrita. Ahora vas por ella.','El primer paso ya lo diste.','Un día a la vez y la logras.','Tu 2027 acaba de crecer.'],
  cumplir:['Lo dijiste y lo hiciste.','Esto lo lograste tú.','Qué orgullo. Celébralo hoy.','Tanto esfuerzo valió la pena.'],
  racha:['Así se construye un hábito.','Cada día cuenta, y este ya cuenta.','Tu constancia se nota.'],
  otro:['Hazle saber que lo viste.'],amor:['Tu familia está contigo.']
};
const dibujo={guardar:'M4 13l5.5 5.5L20 7',cumplir:'M4 13l5.5 5.5L20 7',otro:'M4 13l5.5 5.5L20 7',racha:'M12 3c1 3.5 5 5 5 10a5 5 0 0 1-10 0c0-2 .8-3 1.8-4 .3 1.6 1 2.4 1.9 2.6C10.400 8.500 10.500 5.500 12 3z',amor:'M12 20S3.500 15 3.500 8.800A4.600 4.600 0 0 1 12 6.400a4.600 4.600 0 0 1 8.500 2.400C20.500 15 12 20 12 20z'};
function cierra(){
  if(caja.hidden||caja.classList.contains('sale'))return;
  clearTimeout(fin);clearTimeout(otra);
  caja.classList.add('sale');cv.classList.add('sale');
  fin=setTimeout(()=>{caja.hidden=true;caja.textContent='';ps=[];const a=avisa;avisa=null;a?.()},quieto.matches?0:450);
}
caja.onclick=e=>{if(!e.target.closest('button,input,form'))cierra()};
addEventListener('keydown',e=>{if(e.key==='Escape')cierra()});
// botones: [[texto, función]]; extra: elemento propio. Con cualquiera de los dos espera a la persona.
function celebra({tipo,titulo='',grande,frase,who,botones=[],extra}){
  clearTimeout(fin);clearTimeout(otra);{const a=avisa;avisa=null;a?.()}
  caja.classList.remove('sale');cv.classList.remove('sale');ps=[];
  const l=frases[tipo];ult[tipo]=((ult[tipo]??Math.floor(Math.random()*l.length))+1)%l.length;
  caja.dataset.who=who||document.body.dataset.who;caja.dataset.tipo=tipo;
  caja.innerHTML=`<i class="aro"></i><i class="aro"></i><i class="aro"></i><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path pathLength="30" d="${dibujo[tipo]}"/></svg><p class="big"></p><p class="cual"></p><p class="frase"></p><div class="hacer"></div>`;
  const q=s=>caja.querySelector(s);
  q('.big').textContent=grande;q('.cual').textContent=titulo;q('.frase').textContent=frase||l[ult[tipo]];
  if(extra)q('.hacer').append(extra);
  for(const [t,f] of botones){const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=()=>{cierra();f?.()};q('.hacer').append(b)}
  caja.hidden=false;
  const s={guardar:'guardar',cumplir:'cumplir',racha:'racha',otro:'cumplir',amor:'reaccion'}[tipo];sonar[s](9);
  if(tipo!=='amor')lanza(tipo==='cumplir'?120:tipo==='otro'?80:48);
  if(tipo==='cumplir'&&!quieto.matches)otra=setTimeout(()=>{estalla(innerWidth*.25,innerHeight*.2,'#ffffff');estalla(innerWidth*.78,innerHeight*.27,colores[1]);lanza(60)},650);
  if(!botones.length&&!extra)fin=setTimeout(cierra,tipo==='guardar'?2600:3600);
  return new Promise(ok=>avisa=ok);
}
// Voz del celular para cantar las balotas. Sin voz en español, se quedan los sonidos.
const habla=window.speechSynthesis;
habla?.getVoices();
function di(t,v=1){
  if(!on||!habla)return;
  try{
    const vs=habla.getVoices(),voz=['es-CO','es-MX','es-US','es'].map(l=>vs.find(x=>x.lang.replace('_','-').startsWith(l))).find(Boolean);
    if(vs.length&&!voz)return;
    const u=new SpeechSynthesisUtterance(t);
    u.lang=voz?.lang||'es-MX';if(voz)u.voice=voz;u.volume=v;u.pitch=1.1;habla.speak(u);
  }catch{}
}
const calla=()=>{try{habla?.cancel()}catch{}};
window.Fiesta={sonar,di,calla,celebra,cierra,quieto,lanza,chispa,estalla,fuegos,parar,emojis,gotas,tono:x=>{r=x},get abierta(){return !caja.hidden},get sonido(){return on},alternar(){
  on=!on;try{localStorage.setItem('metas-sonido',on?'si':'no')}catch{}
  if(on){despierta();setTimeout(sonar.avance,60)}else calla();
  return on;
}};
}
