// Sonidos (sintetizados, sin archivos), vibración y celebraciones.
{
const quieto=matchMedia('(prefers-reduced-motion:reduce)');
let on=true,ac,bus;
try{on=localStorage.getItem('metas-sonido')!=='no'}catch{}
// iPhone solo permite audio si se activa durante un toque.
function despierta(){
  if(!on)return;
  try{
    if(!ac){
      ac=new (window.AudioContext||window.webkitAudioContext)();
      const eco=ac.createDelay(1),r=ac.createGain(),lim=ac.createDynamicsCompressor();
      bus=ac.createGain();bus.gain.value=.5;
      eco.delayTime.value=.19;r.gain.value=.28;
      bus.connect(lim);bus.connect(eco);eco.connect(r);r.connect(eco);r.connect(lim);lim.connect(ac.destination);
    }
    if(ac.state!=='running')ac.resume();
  }catch{}
}
addEventListener('pointerup',despierta,true);addEventListener('keydown',despierta,true);
function nota(f,t=0,d=.5,v=.25,tipo='sine'){
  if(!on||!ac||ac.state!=='running')return;
  const o=ac.createOscillator(),g=ac.createGain(),a=ac.currentTime+t;
  o.type=tipo;o.frequency.value=f;
  g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(v,a+.008);g.gain.exponentialRampToValueAtTime(.0001,a+d);
  o.connect(g).connect(bus);o.start(a);o.stop(a+d+.05);
}
const campana=(f,t,d=1,v=.25)=>{nota(f,t,d,v);nota(f*2,t,d*.6,v*.3);nota(f*3.01,t,d*.25,v*.12)};
const vibra=p=>{try{navigator.vibrate?.(p)}catch{}};
const penta=[262,294,330,392,440,523,587,659,784,880,1047];
const sonar={
  toque(){nota(520,0,.09,.12,'triangle')},
  paso(v){nota(penta[Math.round(v/10)],0,.22,.2,'triangle');vibra(8)},
  avance(){campana(659,0,.5,.18);campana(880,.09,.7,.18);vibra(15)},
  guardar(){[523,659,784,1047].forEach((f,i)=>campana(f,i*.09,1.1,.24));vibra([20,50,30])},
  cumplir(){
    nota(98,0,.5,.6);nota(196,0,.35,.25,'triangle');
    [392,523,659,784].forEach((f,i)=>campana(f,i*.1,.7,.22));
    [523,659,784,1047].forEach(f=>campana(f,.46,2,.17));
    [1568,2093,2637].forEach((f,i)=>nota(f,.75+i*.1,.6,.07));
    vibra([40,60,40,60,120]);
  }
};

// Confeti hecho con las cifras del año.
const cv=document.getElementById('papel'),cx=cv.getContext('2d');
let ps=[],raf=0,antes=0;
function lanza(n){
  if(quieto.matches)return;
  const e=Math.min(devicePixelRatio||1,2),W=innerWidth,H=innerHeight,on=getComputedStyle(document.body).getPropertyValue('--on').trim();
  cv.width=W*e;cv.height=H*e;cx.setTransform(e,0,0,e,0,0);cv.hidden=false;
  const col=['#ff6a5c','#ffc526','#2f5bff','#ffffff',on];
  for(let i=0;i<n;i++){
    const lado=i%2?1:-1;
    ps.push({x:W/2-lado*W*.5,y:H*.82,vx:lado*(90+Math.random()*W*.95),vy:-H*(.65+Math.random()*.95),g:H*1.5,a:Math.random()*6,va:(Math.random()-.5)*9,s:12+Math.random()*22,c:col[i%col.length],t:'2027'[i%4],punto:i%3===0});
  }
  if(!raf){antes=performance.now();raf=requestAnimationFrame(cuadro)}
}
function cuadro(ahora){
  const d=Math.min(.04,(ahora-antes)/1000);antes=ahora;
  cx.clearRect(0,0,innerWidth,innerHeight);cx.textAlign='center';cx.textBaseline='middle';
  ps=ps.filter(p=>p.y<innerHeight+50||p.vy<0);
  for(const p of ps){
    p.vy+=p.g*d;p.vx*=1-.9*d;p.x+=p.vx*d;p.y+=p.vy*d;p.a+=p.va*d;
    cx.save();cx.translate(p.x,p.y);cx.rotate(p.a);cx.fillStyle=p.c;
    if(p.punto){cx.beginPath();cx.arc(0,0,p.s*.24,0,7);cx.fill()}
    else{cx.font=`800 ${p.s}px Unbounded,sans-serif`;cx.fillText(p.t,0,0)}
    cx.restore();
  }
  raf=ps.length?requestAnimationFrame(cuadro):0;
  if(!raf)cv.hidden=true;
}

const caja=document.getElementById('fiesta');
let fin,otra,ult={};
const frases={
  guardar:['Ya está escrita. Ahora vas por ella.','El primer paso ya lo diste.','Un día a la vez y la logras.','Tu 2027 acaba de crecer.'],
  cumplir:['Lo dijiste y lo hiciste.','Esto lo lograste tú.','Qué orgullo. Celébralo hoy.','Tanto esfuerzo valió la pena.']
};
function cierra(){
  if(caja.hidden||caja.classList.contains('sale'))return;
  clearTimeout(fin);clearTimeout(otra);
  caja.classList.add('sale');cv.classList.add('sale');
  fin=setTimeout(()=>{caja.hidden=true;ps=[]},quieto.matches?0:450);
}
caja.onclick=cierra;
addEventListener('keydown',e=>{if(e.key==='Escape')cierra()});
function celebra(tipo,titulo,grande,frase){
  clearTimeout(fin);clearTimeout(otra);caja.classList.remove('sale');cv.classList.remove('sale');ps=[];
  const l=frases[tipo];ult[tipo]=((ult[tipo]??Math.floor(Math.random()*l.length))+1)%l.length;
  caja.innerHTML='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5.5 5.5L20 7"/></svg><p class="big"></p><p class="cual"></p><p class="frase"></p>';
  caja.children[1].textContent=grande;caja.children[2].textContent=titulo;caja.children[3].textContent=frase||l[ult[tipo]];
  caja.hidden=false;
  sonar[tipo]();
  lanza(tipo==='cumplir'?110:44);
  if(tipo==='cumplir'&&!quieto.matches)otra=setTimeout(()=>lanza(70),650);
  fin=setTimeout(cierra,tipo==='cumplir'?4200:2600);
}
window.Fiesta={sonar,celebra,quieto,get sonido(){return on},alternar(){
  on=!on;try{localStorage.setItem('metas-sonido',on?'si':'no')}catch{}
  if(on){despierta();setTimeout(sonar.avance,60)}
  return on;
}};
}
