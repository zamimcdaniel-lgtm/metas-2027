// Minijuegos por turnos para los tres. Cada partida es un registro compartido, como las metas.
window.Juegos=(A,X)=>{
const {tres,corto,icon,guarda,lee,aviso}=A,{sonar}=Fiesta;
// Puntos y cajas: 4 columnas por 5 filas. Primero las 24 líneas horizontales, después las 25 verticales.
const C=4,F=5,H=(F+1)*C,L=H+F*(C+1),DIA=864e5,ID="juego-1",nombre="Puntos y cajas";
const letra=w=>w[0],dueno=l=>tres.find(p=>p[0][0]===l)?.[0];
const lados=b=>{const r=Math.floor(b/C),c=b%C;return [b,b+C,H+r*(C+1)+c,H+r*(C+1)+c+1]};
const nueva=(n=1,ganadas={})=>({tipo:"juego",juego:"cajas",n,turno:null,lineas:".".repeat(L),cajas:".".repeat(C*F),ult:-1,mov:0,at:0,ganadas});
const acabo=x=>!x.cajas.includes(".");
const puntos=(x,w)=>x.cajas.split(letra(w)).length-1;
const sigue=w=>tres[(tres.findIndex(p=>p[0]===w)+1)%3][0];
const lideres=x=>{const m=Math.max(...tres.map(p=>puntos(x,p[0])));return tres.map(p=>p[0]).filter(w=>puntos(x,w)===m)};
const pon=(s,i,l)=>s.slice(0,i)+l+s.slice(i+1);
function juega(x,n,i,w){
  if(x.n!==n||acabo(x)||x.lineas[i]!=="."||(x.turno&&x.turno!==w))throw new Error("turno");
  const lineas=pon(x.lineas,i,letra(w));let cajas=x.cajas;
  for(let b=0;b<C*F;b++)if(cajas[b]==="."&&lados(b).every(k=>lineas[k]!=="."))cajas=pon(cajas,b,letra(w));
  const y={...x,lineas,cajas,ult:i,mov:x.mov+1,at:Date.now(),turno:cajas===x.cajas?sigue(w):w};
  if(acabo(y)){const g=lideres(y);if(g.length===1)y.ganadas={...x.ganadas,[g[0]]:(x.ganadas?.[g[0]]||0)+1}}
  return y;
}

// Lo último que se sabe: la jugada propia se ve de inmediato y el registro la confirma.
let propia=null,ocupado=false,ventana=null;
const guardado=()=>A.otros.find(o=>o.id===ID)||nueva();
const orden=x=>x.n*1000+x.mov;
const ahora=()=>{const g=guardado();return propia&&orden(propia)>orden(g)?propia:g};
async function manda(y,fn){
  propia=y;ocupado=true;ventana?.pinta();
  try{await A.db.doc("goals/"+ID).update(fn,nueva())}
  catch(e){
    propia=null;sonar.error();
    aviso(e.message==="turno"?"El tablero cambió. Míralo otra vez.":"No se guardó la jugada. Revisa tu conexión.",null,4000);
  }
  ocupado=false;ventana?.pinta();A.render();
}
const claveFin=x=>x.n+"-"+x.at;
const resumen=x=>tres.map(([w,n])=>`${n} ${puntos(x,w)}`).join(", ");
const ganador=x=>{const g=lideres(x);return g.length>1?null:g[0]};
const titulo=x=>{const g=ganador(x);return !g?"¡Empate!":g===A.yo?"¡Ganaste!":`¡Ganó ${corto(g)}!`};
function final(x){
  guarda("metas-juego-fin",claveFin(x));
  Fiesta.celebra({tipo:"cumplir",titulo:nombre,who:ganador(x)||"todos",grande:titulo(x),frase:resumen(x),botones:[["Otra partida",otra],["Ver el tablero"]]});
}
function otra(){
  const x=ahora();
  if(ocupado||!acabo(x))return;
  manda({...nueva(x.n+1,x.ganadas),at:Date.now()},z=>{if(z.n!==x.n)throw new Error("turno");return {...nueva(z.n+1,z.ganadas),at:Date.now()}});
}
function salta(){
  const x=ahora();
  if(ocupado||!x.turno)return;
  const f=z=>{if(z.n!==x.n||z.mov!==x.mov)throw new Error("turno");return {turno:sigue(z.turno),mov:z.mov+1,at:Date.now()}};
  manda({...x,...f(x)},f);
}
async function avisale(w){
  const text=`${corto(w)}, te toca en ${nombre}. Abre la app de las metas y haz tu jugada.`;
  try{
    if(navigator.share)await navigator.share({text});
    else{await navigator.clipboard.writeText(text);aviso("Mensaje copiado",null,2500)}
  }catch(e){if(e.name!=="AbortError")prompt("Copia el mensaje:",text)}
}

async function abre(){
  if(!A.yo&&!await X.quien())return;
  if(ventana)return;
  const lin=i=>{
    const h=i<H,r=Math.floor(h?i/C:(i-H)/(C+1)),c=h?i%C:(i-H)%(C+1);
    return `<button class="lin ${h?"h":"v"}" data-i="${i}" style="left:${c/C*100}%;top:${r/F*100}%"><i></i></button>`;
  };
  const cap=X.capa("capsula juego",nombre,"todos",`<div class="in">${X.cab(nombre)}
    <div class="marca">${tres.map(([w,n])=>`<div data-who="${w}"><b>0</b><span>${n}</span></div>`).join("")}</div>
    <p class="va" role="status"></p>
    <div class="mesa"><div class="tab">${Array.from({length:C*F},(_,b)=>`<span class="cj" style="left:${b%C/C*100}%;top:${Math.floor(b/C)/F*100}%"></span>`).join("")}${Array.from({length:L},(_,i)=>lin(i)).join("")}${Array.from({length:(C+1)*(F+1)},(_,p)=>`<i class="pt" style="left:${p%(C+1)/C*100}%;top:${Math.floor(p/(C+1))/F*100}%"></i>`).join("")}</div></div>
    <div class="pie"></div></div>`,()=>ventana=null);
  const el=cap.el,q=s=>el.querySelector(s),tab=q(".tab"),ls=[...tab.querySelectorAll(".lin")],cj=[...tab.querySelectorAll(".cj")],marca=[...q(".marca").children];
  let antes=null,mira=-1,pie="";
  const puede=x=>!ocupado&&!acabo(x)&&(!x.turno||x.turno===A.yo);
  const apunta=i=>{if(i===mira)return;ls[mira]?.classList.remove("mira");mira=i;if(i>=0){ls[i].classList.add("mira");sonar.pop(i%5)}};
  const cerca=e=>{
    const r=tab.getBoundingClientRect(),u=(e.clientX-r.left)/r.width*C,v=(e.clientY-r.top)/r.height*F;
    if(u<-.4||v<-.4||u>C+.4||v>F+.4)return -1;
    const c=Math.round(u),f=Math.round(v),tope=(n,m)=>Math.min(m,Math.max(0,Math.floor(n)));
    const i=Math.abs(v-f)<Math.abs(u-c)?Math.min(F,Math.max(0,f))*C+tope(u,C-1):H+tope(v,F-1)*(C+1)+Math.min(C,Math.max(0,c));
    return ahora().lineas[i]==="."?i:-1;
  };
  function traza(i){
    const x=ahora();
    if(ocupado)return;
    if(acabo(x))return;
    if(!puede(x)){sonar.error();q(".va").classList.remove("no");void q(".va").offsetWidth;q(".va").classList.add("no");return}
    if(x.lineas[i]!==".")return;
    const w=A.yo;
    manda(juega(x,x.n,i,w),z=>juega(z,x.n,i,w));
  }
  const mesa=q(".mesa");
  mesa.onpointerdown=e=>{
    if(e.button)return;
    if(!puede(ahora())){traza(-1);return}
    mesa.setPointerCapture(e.pointerId);apunta(cerca(e));
  };
  mesa.onpointermove=e=>{if(mesa.hasPointerCapture(e.pointerId))apunta(cerca(e))};
  mesa.onpointerup=()=>{const i=mira;apunta(-1);if(i>=0)traza(i)};
  mesa.onpointercancel=()=>apunta(-1);
  // Con teclado o lector de pantalla no hay puntero: vale el botón enfocado.
  mesa.onclick=e=>{const b=e.target.closest(".lin");if(b&&!e.detail)traza(+b.dataset.i)};
  q(".pie").onclick=e=>{
    const k=e.target.closest("[data-k]")?.dataset.k;
    if(!k)return;
    sonar.toque();({otra,salta,avisa:()=>avisale(ahora().turno)})[k]();
  };
  function pinta(){
    const x=ahora(),a=antes,otraN=a&&a.n!==x.n,vivo=a&&!otraN;antes=x;
    ls.forEach((b,i)=>{
      const w=dueno(x.lineas[i]),era=vivo&&a.lineas[i]!==".";
      b.classList.toggle("si",!!w);b.classList.toggle("nace",!!(vivo&&w&&!era));b.classList.toggle("ult",i===x.ult&&!acabo(x));
      if(w)b.dataset.who=w;else delete b.dataset.who;
      b.disabled=!!w;
      const h=i<H,r=Math.floor(h?i/C:(i-H)/(C+1)),c=h?i%C:(i-H)%(C+1);
      b.setAttribute("aria-label",`Línea ${h?"horizontal":"vertical"}, fila ${r+1}, columna ${c+1}${w?`, de ${corto(w)}`:""}`);
    });
    let ganas=0;
    cj.forEach((s,b)=>{
      const w=dueno(x.cajas[b]);
      if(w){s.dataset.who=w;s.textContent=corto(w)[0]}else{delete s.dataset.who;s.textContent=""}
      const nace=vivo&&w&&a.cajas[b]===".";
      s.classList.toggle("nace",!!nace);
      if(nace)setTimeout(()=>Fiesta.chispa(s,18),90*ganas++);
    });
    marca.forEach(d=>{
      const w=d.dataset.who,p=puntos(x,w),g=x.ganadas?.[w]||0;
      d.firstChild.textContent=p;
      d.classList.toggle("va-el",acabo(x)?ganador(x)===w:x.turno===w);
      d.setAttribute("aria-label",`${corto(w)}: ${p} ${p===1?"caja":"cajas"}, ${g} ${g===1?"partida ganada":"partidas ganadas"}`);
    });
    const mio=x.turno===A.yo,fin=acabo(x);
    q(".va").textContent=fin?titulo(x):!x.turno?"Empieza quien trace la primera línea":mio?(ganas?"¡Caja! Juegas otra vez":"Te toca"):`Le toca a ${corto(x.turno)}`;
    tab.classList.toggle("quieto",!puede(x)&&!ocupado);
    const g=tres.filter(([w])=>x.ganadas?.[w]).map(([w,n])=>`${n} ${x.ganadas[w]}`).join(", ");
    const h=(fin?'<button class="save" data-k="otra">Otra partida</button>':
      x.turno&&!mio?`<button class="save" data-k="avisa">Avisarle a ${corto(x.turno)}</button>`+(Date.now()-x.at>DIA?`<button class="otro" data-k="salta">Lleva más de un día. Saltar su turno</button>`:""):
      '<p class="nota">Une dos puntos. Quien cierra una caja se la queda y juega otra vez.</p>')+
      (g?`<p class="nota">Partidas ganadas: ${g}</p>`:"");
    if(h!==pie){pie=h;q(".pie").innerHTML=h}
    if(vivo&&x.mov!==a.mov){
      if(ganas)sonar.moneda();else sonar.gota(x.ult/L);
      if(mio&&a.turno!==A.yo&&!fin)setTimeout(()=>sonar.avance(),260);
    }
    if(fin&&lee("metas-juego-fin")!==claveFin(x)&&!ocupado)setTimeout(()=>{if(cap.vivo&&lee("metas-juego-fin")!==claveFin(x))final(x)},vivo?900:350);
  }
  ventana={pinta};pinta();
}

// Al llegar datos: refresca el tablero abierto o avisa una sola vez que ya es el turno de este celular.
function llega(){
  if(ventana){if(!ocupado)ventana.pinta();return}
  const x=ahora(),k=x.n+"-"+x.mov;
  if(!A.yo||x.turno!==A.yo||acabo(x)||lee("metas-juego-turno")===k||document.querySelector("dialog[open],.capa,#intro")||Fiesta.abierta)return;
  guarda("metas-juego-turno",k);aviso(`Te toca en ${nombre}`,abre,8000,"Jugar");
}
const tarjeta=()=>{
  const x=ahora(),mio=!acabo(x)&&x.turno===A.yo&&!!A.yo;
  return {mio,titulo:nombre,texto:acabo(x)?(ganador(x)?titulo(x):"Quedaron empatados")+" Toca para la revancha.":!x.turno?"Un juego por turnos para los tres":mio?"Te toca":`Le toca a ${corto(x.turno)}`};
};
return {abre,llega,tarjeta};
};
