// Minijuegos por turnos para los tres. Cada partida es un registro compartido, como las metas.
window.Juegos=(A,X)=>{
const {tres,corto,icon,guarda,lee,aviso}=A,{sonar}=Fiesta;
const DIA=864e5,sigue=w=>tres[(tres.findIndex(p=>p[0]===w)+1)%3][0];

// Lo que comparten los juegos: el registro en la nube, los turnos y los avisos.
function base({ID,nombre,en=nombre,clave,nueva,acabo}){
  // Lo último que se sabe: la jugada propia se ve de inmediato y el registro la confirma.
  let propia=null,ocupado=false;
  const guardado=()=>A.otros.find(o=>o.id===ID)||nueva(),orden=x=>x.n*1000+x.mov;
  const ahora=()=>{const g=guardado();return propia&&orden(propia)>orden(g)?propia:g};
  async function manda(y,fn){
    let real=y;
    propia=y;ocupado=true;B.ventana?.pinta();
    // Lo que quedó guardado puede traer además la jugada de otra persona.
    try{await A.db.doc("goals/"+ID).update(z=>real={...z,...fn(z)},nueva());propia=real}
    catch(e){
      propia=null;sonar.error();
      aviso(e.message==="turno"?"El tablero cambió. Míralo otra vez.":"No se guardó la jugada. Revisa tu conexión.",null,4000);
    }
    ocupado=false;B.ventana?.pinta();A.render();
  }
  function otra(){
    const x=ahora();
    if(ocupado||!acabo(x))return;
    const y={...nueva(x.n+1,x.ganadas),at:Date.now(),...(x.pas&&{pas:x.pas})};
    manda(y,z=>{if(z.n!==x.n)throw new Error("turno");return {...y,ganadas:z.ganadas,...(z.pas&&{pas:z.pas})}});
  }
  function salta(){
    const x=ahora();
    if(ocupado||!x.turno)return;
    const f=z=>{if(z.n!==x.n||z.mov!==x.mov)throw new Error("turno");return {turno:sigue(z.turno),mov:z.mov+1,at:Date.now()}};
    manda({...x,...f(x)},f);
  }
  async function avisale(w,text=`${corto(w)}, te toca en ${en}. Abre la app de las metas y haz tu jugada.`){
    try{
      if(navigator.share)await navigator.share({text});
      else{await navigator.clipboard.writeText(text);aviso("Mensaje copiado",null,2500)}
    }catch(e){if(e.name!=="AbortError")prompt("Copia el mensaje:",text)}
  }
  const B={
    ventana:null,ahora,manda,otra,avisale,
    get ocupado(){return ocupado},
    toca(k){sonar.toque();({otra,salta,avisa:()=>avisale(ahora().turno)})[k]?.()},
    espera:x=>`<button class="save" data-k="avisa">Avisarle a ${corto(x.turno)}</button>`+(Date.now()-x.at>DIA?'<button class="otro" data-k="salta">Lleva más de un día. Saltar su turno</button>':""),
    historial(x){const g=tres.filter(([w])=>x.ganadas?.[w]).map(([w,n])=>`${n} ${x.ganadas[w]}`).join(", ");return g?`<p class="nota">Partidas ganadas: ${g}</p>`:""},
    // Al abrir un juego, su aviso de turno ya no hace falta y taparía el tablero.
    sinAviso(){if(/^(Jugar|Ver)$/.test(document.getElementById("undo").textContent))document.getElementById("toast").hidden=true},
    // Avisa una sola vez por jugada; fin es el texto cuando la partida acabó sin este celular.
    pendiente(abre,fin){
      const x=ahora(),k=x.n+"-"+x.mov,acaba=acabo(x);
      const t=acaba?fin?.(x):x.turno===A.yo&&`Te toca en ${en}`;
      if(!t||lee(clave)===k)return false;
      guarda(clave,k);aviso(t,abre,8000,acaba?"Ver":"Jugar");return true;
    }
  };
  return B;
}

function cajas(){
// Puntos y cajas: 4 columnas por 5 filas. Primero las 24 líneas horizontales, después las 25 verticales.
const C=4,F=5,H=(F+1)*C,L=H+F*(C+1),nombre="Puntos y cajas";
const letra=w=>w[0],dueno=l=>tres.find(p=>p[0][0]===l)?.[0];
const lados=b=>{const r=Math.floor(b/C),c=b%C;return [b,b+C,H+r*(C+1)+c,H+r*(C+1)+c+1]};
const nueva=(n=1,ganadas={})=>({tipo:"juego",juego:"cajas",n,turno:null,lineas:".".repeat(L),cajas:".".repeat(C*F),ult:-1,mov:0,at:0,ganadas});
const acabo=x=>!x.cajas.includes(".");
const puntos=(x,w)=>x.cajas.split(letra(w)).length-1;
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

const B=base({ID:"juego-1",nombre,clave:"metas-juego-turno",nueva,acabo}),{ahora,manda}=B;
const claveFin=x=>x.n+"-"+x.at;
const resumen=x=>tres.map(([w,n])=>`${n} ${puntos(x,w)}`).join(", ");
const ganador=x=>{const g=lideres(x);return g.length>1?null:g[0]};
const titulo=x=>{const g=ganador(x);return !g?"¡Empate!":g===A.yo?"¡Ganaste!":`¡Ganó ${corto(g)}!`};
function final(x){
  guarda("metas-juego-fin",claveFin(x));
  Fiesta.celebra({tipo:"cumplir",titulo:nombre,who:ganador(x)||"todos",grande:titulo(x),frase:resumen(x),botones:[["Otra partida",B.otra],["Ver el tablero"]]});
}

async function abre(){
  if(!A.yo&&!await X.quien())return;
  if(B.ventana)return;
  const lin=i=>{
    const h=i<H,r=Math.floor(h?i/C:(i-H)/(C+1)),c=h?i%C:(i-H)%(C+1);
    return `<button class="lin ${h?"h":"v"}" data-i="${i}" style="left:${c/C*100}%;top:${r/F*100}%"><i></i></button>`;
  };
  const cap=X.capa("capsula juego",nombre,"todos",`<div class="in">${X.cab(nombre)}
    <div class="marca">${tres.map(([w,n])=>`<div data-who="${w}"><b>0</b><span>${n}</span></div>`).join("")}</div>
    <p class="va" role="status"></p>
    <div class="mesa"><div class="tab">${Array.from({length:C*F},(_,b)=>`<span class="cj" style="left:${b%C/C*100}%;top:${Math.floor(b/C)/F*100}%"></span>`).join("")}${Array.from({length:L},(_,i)=>lin(i)).join("")}${Array.from({length:(C+1)*(F+1)},(_,p)=>`<i class="pt" style="left:${p%(C+1)/C*100}%;top:${Math.floor(p/(C+1))/F*100}%"></i>`).join("")}</div></div>
    <div class="pie"></div></div>`,()=>B.ventana=null);
  const el=cap.el,q=s=>el.querySelector(s),tab=q(".tab"),ls=[...tab.querySelectorAll(".lin")],cj=[...tab.querySelectorAll(".cj")],marca=[...q(".marca").children];
  let antes=null,mira=-1,pie="";
  const puede=x=>!B.ocupado&&!acabo(x)&&(!x.turno||x.turno===A.yo);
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
    if(B.ocupado)return;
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
    if(k)B.toca(k);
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
    tab.classList.toggle("quieto",!puede(x)&&!B.ocupado);
    const h=(fin?'<button class="save" data-k="otra">Otra partida</button>':
      x.turno&&!mio?B.espera(x):
      '<p class="nota">Une dos puntos. Quien cierra una caja se la queda y juega otra vez.</p>')+B.historial(x);
    if(h!==pie){pie=h;q(".pie").innerHTML=h}
    if(vivo&&x.mov!==a.mov){
      if(ganas)sonar.moneda();else sonar.gota(x.ult/L);
      if(mio&&a.turno!==A.yo&&!fin)setTimeout(()=>sonar.avance(),260);
    }
    if(fin&&lee("metas-juego-fin")!==claveFin(x)&&!B.ocupado)setTimeout(()=>{if(cap.vivo&&lee("metas-juego-fin")!==claveFin(x))final(x)},vivo?900:350);
  }
  B.ventana={pinta};B.sinAviso();pinta();
}

const tarjeta=()=>{
  const x=ahora(),mio=!acabo(x)&&x.turno===A.yo&&!!A.yo;
  return {k:"cajas",mio,titulo:nombre,texto:acabo(x)?(ganador(x)?titulo(x):"Quedaron empatados")+" Toca para la revancha.":!x.turno?"Un juego por turnos para los tres":mio?"Te toca":`Le toca a ${corto(x.turno)}`};
};
return {B,abre,tarjeta,avisa:()=>B.pendiente(abre,x=>lee("metas-juego-fin")!==claveFin(x)&&titulo(x).replace("!",` en ${nombre}!`))};
}

// Bingo de 75 balotas. Todo sale de la semilla: los tres celulares ven los mismos cartones y el mismo orden.
function bingo(){
const nombre="Bingo",LET="BINGO",POR=3,CAL=()=>Fiesta.quieto.matches;
const nueva=(n=1,ganadas={},semilla=n===1?2027:Math.floor(Math.random()*4294967296))=>({tipo:"juego",juego:"bingo",n,semilla,turno:null,van:0,mov:0,at:0,ganadas});
const LIN=[0,1,2,3,4].flatMap(k=>[[0,1,2,3,4].map(c=>k*5+c),[0,1,2,3,4].map(f=>f*5+k)]).concat([[0,6,12,18,24],[4,8,12,16,20]]);
const azar=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
const mezcla=(l,r)=>{for(let i=l.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
const serie=(d,n)=>Array.from({length:n},(_,i)=>d+i);
let hecha=null;
function mesa(x){
  if(hecha?.semilla===x.semilla)return hecha;
  const r=azar(x.semilla),carton={},linea={};
  for(const [w] of tres){
    const cols=[0,1,2,3,4].map(c=>mezcla(serie(c*15+1,15),r));
    carton[w]=Array.from({length:25},(_,i)=>i===12?0:cols[i%5][Math.floor(i/5)]);
  }
  const bolas=mezcla(serie(1,75),r),sale=n=>n?bolas.indexOf(n)+1:0;
  for(const [w] of tres)linea[w]=Math.min(...LIN.map(l=>Math.max(...l.map(i=>sale(carton[w][i])))));
  const tope=Math.min(...Object.values(linea));
  return hecha={semilla:x.semilla,carton,bolas,sale,tope,ganan:tres.map(p=>p[0]).filter(w=>linea[w]===tope)};
}
const acabo=x=>x.van>=mesa(x).tope;
const faltan=(m,w,vis)=>Math.min(...LIN.map(l=>l.filter(i=>m.sale(m.carton[w][i])>vis).length));
function saca(x,n,mov,w){
  if(x.n!==n||x.mov!==mov||acabo(x)||(x.turno&&x.turno!==w))throw new Error("turno");
  const m=mesa(x),y={...x,van:Math.min(x.van+POR,m.tope),mov:mov+1,at:Date.now(),turno:sigue(w)};
  if(acabo(y)){y.ganadas={...x.ganadas};for(const g of m.ganan)y.ganadas[g]=(y.ganadas[g]||0)+1}
  return y;
}
const B=base({ID:"juego-2",nombre,en:"el bingo",clave:"metas-bingo-turno",nueva,acabo}),{ahora,manda}=B;
const cual=x=>x.n+"-"+x.semilla,canto=n=>[LET[Math.floor((n-1)/15)],n];
const titulo=x=>{const g=mesa(x).ganan;return g.length===3?"¡Bingo triple!":g.length===2?"¡Bingo doble!":g[0]===A.yo?"¡Bingo! Ganaste":`¡Bingo de ${corto(g[0])}!`};
const quienes=x=>mesa(x).ganan.map(corto).join(" y ").replace(" y ",mesa(x).ganan.length>2?", ":" y ");
function final(x){
  const m=mesa(x);
  guarda("metas-bingo-fin",cual(x));Fiesta.di("¡Bingo!");
  Fiesta.celebra({tipo:"cumplir",titulo:nombre,who:m.ganan.length>1?"todos":m.ganan[0],grande:titulo(x),
    frase:`${quienes(x)} ${m.ganan.length>1?"completaron":"completó"} la línea con la balota ${canto(m.bolas[m.tope-1]).join(" ")}`,botones:[["Otra partida",B.otra],["Ver los cartones"]]});
}

async function abre(){
  if(!A.yo&&!await X.quien())return;
  if(B.ventana)return;
  const cap=X.capa("capsula juego bingo",nombre,"todos",`<div class="in">${X.cab(nombre)}
    <div class="marca">${tres.map(([w,n])=>`<button data-ver="${w}" data-who="${w}"><span class="mini">${"<i></i>".repeat(25)}</span><span>${n}</span><small></small></button>`).join("")}</div>
    <div class="sorteo"><div class="bombo" aria-hidden="true">${serie(0,9).map(i=>`<i data-l="${i%5}"></i>`).join("")}</div><div class="salen"></div></div>
    <p class="va" role="status"></p>
    <div class="carton"><div class="fila" aria-hidden="true">${[...LET].map((l,i)=>`<b data-l="${i}">${l}</b>`).join("")}</div><div class="celdas">${"<span></span>".repeat(25)}</div></div>
    <div class="pie"></div></div>`,()=>{B.ventana=null;Fiesta.calla()});
  const el=cap.el,q=s=>el.querySelector(s),marca=[...q(".marca").children],carton=q(".carton"),celdas=[...q(".celdas").children];
  const pausa=ms=>new Promise(r=>setTimeout(r,ms));
  // vis: cuántas balotas ha visto salir este celular. Van detrás de las del registro mientras se cantan.
  let ver=A.yo,cualEs="",vis=0,cantando=false,pie="",puesto="",salen=-1;
  q(".marca").onclick=e=>{const b=e.target.closest("[data-ver]");if(b){ver=b.dataset.ver;sonar.elegir(tres.findIndex(p=>p[0]===ver)*2);pinta()}};
  q(".pie").onclick=e=>{
    const k=e.target.closest("[data-k]")?.dataset.k;
    if(k!=="saca"){if(k)B.toca(k);return}
    const x=ahora(),w=A.yo;
    if(B.ocupado||cantando||acabo(x)||(x.turno&&x.turno!==w))return;
    sonar.toque();Fiesta.di(" ",0);ver=w;
    manda(saca(x,x.n,x.mov,w),z=>saca(z,x.n,x.mov,w));
  };
  // Canta de a una lo que ya quedó guardado; si no se guardó, el bombo se detiene y no sale nada.
  async function canta(){
    cantando=true;el.classList.add("gira");
    const gira=()=>{if(cap.vivo&&!CAL())sonar.gira()};
    gira();await pausa(CAL()?200:950);
    while(cap.vivo&&B.ocupado){gira();await pausa(500)}
    const rapido=ahora().van-vis>POR;
    while(cap.vivo){
      pinta();
      const x=ahora(),m=mesa(x);
      if(vis>=x.van)break;
      const b=m.bolas[vis++];
      guarda("metas-bingo-visto",cual(x)+":"+vis);
      sonar.balota(vis%5,m.carton[A.yo]?.includes(b));
      if(!rapido)Fiesta.di(canto(b).join(", "));
      pinta(b);
      await pausa(rapido?900:1650);
    }
    cantando=false;el.classList.remove("gira");
    if(cap.vivo)pinta();
  }
  function pinta(nace=0){
    const x=ahora(),m=mesa(x);
    if(cualEs!==cual(x)){
      const v=lee("metas-bingo-visto")?.split(":");
      vis=Math.min(x.van,Math.max(x.van-6,v?.[0]===cual(x)?+v[1]:0));cualEs=cual(x);
    }
    vis=Math.min(vis,x.van);
    const fin=vis>=m.tope,hay=i=>m.sale(m.carton[ver][i])<=vis,mio=x.turno===A.yo;
    const quietas=!cantando&&!B.ocupado&&vis===x.van;
    marca.forEach(d=>{
      const w=d.dataset.who,f=faltan(m,w,vis),gana=fin&&m.ganan.includes(w),g=x.ganadas?.[w]||0;
      [...d.firstChild.children].forEach((p,i)=>p.classList.toggle("si",m.sale(m.carton[w][i])<=vis));
      d.lastChild.textContent=gana?"¡Bingo!":f===1?"Falta 1":`Faltan ${f}`;
      d.classList.toggle("va-el",fin?gana:quietas&&x.turno===w);
      d.setAttribute("aria-pressed",ver===w);
      d.setAttribute("aria-label",`Ver el cartón de ${corto(w)}. ${gana?"Hizo bingo":f===1?"Le falta 1 número":`Le faltan ${f} números`}. ${g} ${g===1?"partida ganada":"partidas ganadas"}`);
    });
    if(salen!==vis||nace){
      salen=vis;
      q(".salen").innerHTML=m.bolas.slice(Math.max(0,vis-3),vis).reverse().map((b,i)=>{const [l,n]=canto(b);return `<b class="bola${nace&&!i?" nace":""}" data-l="${LET.indexOf(l)}"><small>${l}</small>${n}</b>`}).join("");
    }
    const otro=puesto!==cualEs+ver;puesto=cualEs+ver;
    carton.dataset.who=ver;carton.setAttribute("aria-label",`Cartón de ${corto(ver)}`);
    carton.classList.toggle("cambia",otro);
    const lin=LIN.map(l=>l.filter(i=>!hay(i))),ganan=new Set(fin?LIN.filter((l,k)=>!lin[k].length).flat():[]),casi=new Set(fin?[]:lin.filter(l=>l.length===1).flat());
    celdas.forEach((s,i)=>{
      const n=m.carton[ver][i],si=hay(i);
      s.textContent=n||"Libre";
      s.className=(si?"si":"")+(n?"":" libre")+(ganan.has(i)?" gana":"")+(casi.has(i)?" casi":"")+(nace&&n===nace?" nace":"");
      if(nace&&n===nace&&ver===A.yo)Fiesta.chispa(s,16);
    });
    const [l,n]=vis?canto(m.bolas[vis-1]):[];
    q(".va").textContent=nace?`Salió ${l} ${n}`:!quietas?(vis&&cantando&&salen===vis&&vis<x.van&&q(".salen .nace")?`Salió ${l} ${n}`:"Gira el bombo"):fin?titulo(x):!x.turno?"Empieza quien saque primero":mio?"Te toca sacar":`Le toca a ${corto(x.turno)}`;
    const h=(!quietas?'<button class="save" disabled>Sacando balotas</button>':fin?'<button class="save" data-k="otra">Otra partida</button>':
      x.turno&&!mio?B.espera(x):`<button class="save" data-k="saca">Sacar ${POR} balotas</button>`)+
      (x.van?"":'<p class="nota">El cartón se marca solo. Gana quien complete primero una línea de cinco: horizontal, vertical o diagonal.</p>')+B.historial(vis<x.van?{}:x);
    if(h!==pie){pie=h;q(".pie").innerHTML=h}
    if(x.van>vis&&!cantando)canta();
    else if(quietas&&fin&&lee("metas-bingo-fin")!==cual(x))setTimeout(()=>{if(cap.vivo&&acabo(ahora())&&lee("metas-bingo-fin")!==cual(ahora()))final(ahora())},500);
  }
  B.ventana={pinta:()=>pinta()};B.sinAviso();pinta();
}
const tarjeta=()=>{
  const x=ahora(),fin=acabo(x),mio=!fin&&x.turno===A.yo&&!!A.yo;
  return {k:"bingo",mio,titulo:nombre,texto:fin?titulo(x)+" Toca para la revancha.":!x.turno?"Un cartón para cada uno":mio?"Te toca sacar":`Le toca a ${corto(x.turno)}`};
};
return {B,abre,tarjeta,avisa:()=>B.pendiente(abre,x=>lee("metas-bingo-fin")!==cual(x)&&titulo(x))};
}

function dijo(){
// Cinco preguntas por partida. Cada quien responde en secreto y luego adivina de quién es cada respuesta.
const nombre="¿Quién lo dijo?",RON=5,MAX=140;
// {x} es una de las tres personas, por turnos. Se alternan con preguntas para todos.
const BANCO=[
  "¿Qué haría {x} con un millón de pesos hoy mismo?","¿Cuál es el mejor plan para un domingo en familia?",
  "Si {x} fuera un animal, ¿cuál sería y por qué?","¿Qué es lo más raro que te has comido?",
  "¿Cuál es la excusa favorita de {x}?","¿Qué regla pondrías en la casa desde hoy?",
  "¿Qué superpoder le quedaría perfecto a {x}?","¿A qué lugar del mundo te irías mañana?",
  "¿De qué tema podría hablar {x} por horas?","Si te ganas la lotería, ¿qué es lo primero que compras?",
  "¿Qué título tendría la película de {x}?","¿Cuál ha sido tu momento más vergonzoso?",
  "¿Qué se llevaría {x} a una isla desierta?","¿Qué invento le hace falta al mundo?",
  "¿Cuál es la frase que más repite {x}?","¿Cuál es tu miedo más gracioso?",
  "¿Qué le pediría {x} a un genio de la lámpara?","¿Qué comida no volverías a probar jamás?",
  "¿Qué canción describe a {x}?","¿Qué nombre le pondrías a un perro nuevo?",
  "¿Qué deja {x} siempre para mañana?","¿Cuál es tu recuerdo favorito de nosotros tres?",
  "¿Qué trabajo raro haría muy bien {x}?","¿Qué mentira piadosa dijiste este mes?",
  "¿Qué diría {x} si saliera en las noticias?","¿Qué harías en un día sin celular?",
  "¿Qué comida le alegra el día a {x}?","¿Qué época visitarías en una máquina del tiempo?",
  "¿Qué nunca puede faltar en la maleta de {x}?","¿Qué harías si fueras invisible por una hora?",
  "¿Con qué se queda {x} sin poder parar de reír?","¿Cuál es la peor película que has visto?",
  "¿Qué haría {x} si mandara en el país por un día?","¿Qué no puede faltar en tu fiesta ideal?",
  "¿Cuál es el talento escondido de {x}?","¿Qué palabra usas demasiado?",
  "¿Qué es lo primero que hace {x} al despertar?","¿Qué receta deberíamos aprender juntos?",
  "¿Qué premio se ganaría {x} en esta familia?","¿Qué cosa pequeña te alegra el día?",
  "¿Qué mira {x} en el celular por horas?","¿Qué le cambiarías a los lunes?",
  "¿Qué cocinaría {x} para impresionar a una visita?","¿Qué locura harías en 2027?",
  "¿A qué famoso invitaría {x} a comer y qué le serviría?","¿Qué ruido te desespera?",
  "¿Qué haría {x} si se va la luz toda la noche?","¿Qué harías con un mes entero libre?",
  "¿Qué es lo más terco que ha hecho {x}?","¿De qué compra te arrepientes?",
  "¿Qué tarea le dejaría {x} a un robot?","¿Qué disfraz usarías en la próxima fiesta?",
  "¿Qué le daría vergüenza a {x} en público?","¿Qué olor te hace feliz?",
  "¿Qué regalo haría llorar de alegría a {x}?","¿Qué le dirías a tu yo de hace cinco años?",
  "¿Qué aprendió la familia gracias a {x}?","¿Cómo se llamaría el grupo musical de los tres?",
  "¿Qué va a lograr {x} en 2027?","¿Qué es lo que más agradeces de este año?"];
const ids=tres.map(p=>p[0]),{esc}=X;
const nueva=(n=1,ganadas={})=>({tipo:"juego",juego:"dijo",n,ronda:1,turno:null,resp:{},voto:{},pas:[],mov:0,at:0,ganadas});
const acabo=x=>x.ronda>RON,cual=x=>(x.n-1)*RON+x.ronda,partida=p=>Math.ceil(p/RON);
const pregunta=p=>{
  const i=p-1,t=BANCO[i%BANCO.length],de=t.includes("{x}")?ids[(i+Math.floor(i/BANCO.length))%3]:null;
  return {de,t:de?t.replace("{x}",corto(de)):t};
};
// Acertar vale 2. Cada respuesta que engaña a alguien le da 1 a quien la escribió.
const puntos=(x,n,w,hasta=1/0)=>x.pas.filter(r=>partida(r.p)===n&&r.p<=hasta).reduce((s,r)=>s+(r.v[w]===true?2:0)+ids.filter(g=>g!==w&&r.r[w]&&r.v[g]===false).length,0);
const lideres=x=>{const m=Math.max(...ids.map(w=>puntos(x,x.n,w)));return ids.filter(w=>puntos(x,x.n,w)===m)};
const todas=x=>ids.every(w=>x.resp[w]);
const faltan=x=>ids.filter(w=>todas(x)?x.voto[w]===undefined:!x.resp[w]);
const lista=l=>l.map(corto).join(" y ");
const listas=l=>l.length>2?`${corto(l[0])}, ${lista(l.slice(1))}`:lista(l);
// Las dos respuestas ajenas salen en un orden que no delata a nadie y que no cambia al volver a abrir.
const ajenas=(p,yo)=>{const o=ids.filter(w=>w!==yo);let h=Math.imul(p*3+ids.indexOf(yo)+1,0x9E3779B1);h=Math.imul(h^h>>>15,0x2C1B3C6D);return (h^h>>>13)&1?o.reverse():o};
function cierra(x){
  const p=cual(x),y={...x,pas:[...x.pas,{p,q:pregunta(p).t,r:x.resp,v:x.voto}].slice(-150),resp:{},voto:{},ronda:x.ronda+1,mov:x.mov+1,at:Date.now()};
  if(acabo(y)){const g=lideres(y);if(g.length===1)y.ganadas={...x.ganadas,[g[0]]:(x.ganadas?.[g[0]]||0)+1}}
  return y;
}
const misma=(x,p)=>{if(acabo(x)||cual(x)!==p)throw new Error("turno")};
function responde(x,p,w,t){
  misma(x,p);if(x.resp[w])throw new Error("turno");
  return {...x,resp:{...x.resp,[w]:t},mov:x.mov+1,at:Date.now()};
}
function vota(x,p,w,bien){
  misma(x,p);if(!todas(x)||x.voto[w]!==undefined)throw new Error("turno");
  const y={...x,voto:{...x.voto,[w]:bien},mov:x.mov+1,at:Date.now()};
  return faltan(y).length?y:cierra(y);
}
function sin(x,p,mov){misma(x,p);if(x.mov!==mov)throw new Error("turno");return cierra(x)}

const B=base({ID:"juego-3",nombre,clave:"metas-dijo-turno",nueva,acabo}),{ahora,manda}=B;
// Hasta qué pregunta ha visto las respuestas destapadas este celular.
const visto=x=>+(lee("metas-dijo-visto")??Math.max(0,(x.pas.at(-1)?.p||0)-1));
const porVer=x=>{const v=visto(x);return x.pas.filter(r=>r.p>v).slice(-3)};
const titulo=x=>{const g=lideres(x);return g.length>1?"Empate":g[0]===A.yo?"Ganaste":`Ganó ${corto(g[0])}`};
function final(x){
  const g=lideres(x);
  guarda("metas-dijo-fin",x.n);
  Fiesta.celebra({tipo:"cumplir",titulo:nombre,who:g.length>1?"todos":g[0],grande:titulo(x),
    frase:[...ids].sort((a,b)=>puntos(x,x.n,b)-puntos(x,x.n,a)).map(w=>`${corto(w)} ${puntos(x,x.n,w)}`).join(", "),botones:[["Otra partida",B.otra],["Ver los puntos"]]});
}

async function abre(){
  if(!A.yo&&!await X.quien())return;
  if(B.ventana)return;
  const yo=A.yo,cap=X.capa("capsula juego dijo",nombre,"todos",`<div class="in">${X.cab(nombre)}
    <div class="marca">${tres.map(([w,n])=>`<div data-who="${w}"><b>0</b><span>${n}</span><small></small></div>`).join("")}</div>
    <div class="escena"></div></div>`,()=>{B.ventana=null;Fiesta.calla()});
  const el=cap.el,q=s=>el.querySelector(s),marca=[...q(".marca").children],escena=q(".escena");
  const pausa=ms=>new Promise(r=>setTimeout(r,Fiesta.quieto.matches?Math.min(ms,250):ms));
  let vista="",rev=null,destapada=0,libro=false,elige=null;
  const borrador=p=>{const [,k,t]=/^(\d+):([^]*)$/.exec(lee("metas-dijo-borrador")||"")||[];return +k===p?t:""};
  const actual=p=>cabeza(p,pregunta(p).t,pregunta(p).de);
  const cabeza=(p,t,de)=>`<div class="pregunta"${de?` data-who="${de}"`:""}><small>Pregunta ${(p-1)%RON+1} de ${RON}</small><p>${esc(t)}</p></div>`;
  const pie=h=>`<div class="pie">${h}</div>`,boton=(k,t,off)=>`<button class="save" data-k="${k}"${off?" disabled":""}>${t}</button>`;
  const recuerdos=x=>x.pas.some(r=>r.p<=visto(x))?'<button class="otro" data-k="libro">Ver respuestas pasadas</button>':"";
  const dicho=(w,t,tapa,extra="")=>`<div class="dicho" data-de="${tapa?"":w}"${tapa?"":` data-who="${w}"`}><p>${esc(t)}</p>${extra||`<b class="autor">${tapa?"?":corto(w)}</b>`}</div>`;

  function arma(clave,html){if(clave===vista)return false;vista=clave;escena.innerHTML=html;el.scrollTop=0;return true}
  function pinta(){
    const x=ahora(),nuevas=porVer(x),espera=B.ocupado&&nuevas.length;
    if(!rev&&!espera&&nuevas.length&&!libro){rev=nuevas[0];destapada=0}
    const n=rev?partida(rev.p):x.n,hasta=rev?rev.p-(destapada?0:1):espera?nuevas[0].p-1:1/0,fin=!rev&&!espera&&acabo(x),deben=rev||espera||fin?[]:faltan(x);
    marca.forEach(d=>{
      const w=d.dataset.who,p=puntos(x,n,w,hasta),b=d.firstChild;
      if(b.textContent!==String(p)){if(+b.textContent<p&&destapada)Fiesta.chispa(b,10);b.textContent=p}
      d.classList.toggle("va-el",fin?lideres(x).includes(w):deben.includes(w));
      d.lastChild.textContent=rev||espera?"":fin?`${x.ganadas?.[w]||0} ${x.ganadas?.[w]===1?"ganada":"ganadas"}`:deben.includes(w)?"Falta":todas(x)?"Adivinó":"Respondió";
    });
    if(espera)return arma("guarda",`<p class="va" role="status">Recogiendo las respuestas</p>`);
    if(rev)return revela(x);
    if(libro)return arma("libro"+x.pas.length,`<div class="libro">${[...x.pas].reverse().filter(r=>r.p<=visto(x)).map(r=>`<section><h3>${esc(r.q)}</h3>${ids.filter(w=>r.r[w]).map(w=>`<p data-who="${w}"><b>${corto(w)}</b>${esc(r.r[w])}</p>`).join("")}</section>`).join("")}</div>${pie(boton("cierralibro","Volver al juego"))}`);
    if(fin){
      arma("fin"+x.n,`<p class="va" role="status">${titulo(x)}</p>${pie(boton("otra","Otra partida")+recuerdos(x))}`);
      if(lee("metas-dijo-fin")!==String(x.n)&&!B.ocupado)setTimeout(()=>{const y=ahora();if(cap.vivo&&acabo(y)&&!porVer(y).length&&lee("metas-dijo-fin")!==String(y.n))final(y)},400);
      return;
    }
    const p=cual(x),{de}=pregunta(p);
    if(deben.includes(yo)){
      if(!todas(x)){
        const nota=de===yo?"Es sobre ti. Escribe como si no fueras tú y que no te descubran.":"Nadie verá quién lo escribió. Intenta que no te descubran.";
        if(!arma("escribe"+p,actual(p)+`<label class="hoja"><textarea maxlength="${MAX}" rows="3" placeholder="Tu respuesta secreta" aria-label="Tu respuesta secreta" enterkeyhint="done"></textarea><small></small></label>${pie(boton("responde","Guardar en secreto",1)+`<p class="nota">${nota}</p>`+(p>1?"":'<p class="nota">Cuando respondan los tres, adivinan de quién es cada respuesta. Acertar da 2 puntos y engañar a alguien da 1.</p>')+recuerdos(x))}`))return;
        const t=q("textarea");t.value=borrador(p);
        t.oninput=()=>{guarda("metas-dijo-borrador",p+":"+t.value);cuenta()};
        t.onkeydown=e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();t.blur();q('[data-k="responde"]').click()}};
        const cuenta=()=>{q(".hoja small").textContent=`${t.value.length} de ${MAX}`;q('[data-k="responde"]').disabled=!t.value.trim()};
        cuenta();
      }else{
        const o=ajenas(p,yo);
        if(!arma("adivina"+p,actual(p)+`<p class="va" role="status">¿Quién escribió cada una?</p>`+o.map((w,i)=>dicho(w,x.resp[w],true,`<div class="quien" role="group" aria-label="¿De quién es?">${ids.filter(g=>g!==yo).map(g=>`<button data-i="${i}" data-g="${g}" data-who="${g}" aria-pressed="false">${corto(g)}</button>`).join("")}</div>`)).join("")+dicho(yo,x.resp[yo],false,'<b class="autor">La tuya</b>')+pie(boton("vota","Confirmar",1))))return;
        elige=null;
      }
      return;
    }
    const tarde=!B.ocupado&&Date.now()-x.at>DIA,clave=`espera${p}${todas(x)}${deben}${tarde}`;
    arma(clave,actual(p)+dicho(yo,x.resp[yo],false,'<b class="autor">La tuya</b>')+`<p class="va" role="status">${deben.length>1?"Faltan":"Falta"} ${listas(deben)}</p>`+
      pie(boton("recuerda",`${deben.length>1?"Avisarles":"Avisarle"} a ${listas(deben)}`)+(tarde?`<button class="otro" data-k="sin">Pasó más de un día. Seguir sin ${listas(deben)}</button>`:"")+
      `<p class="nota">Puedes cerrar la app. ${todas(x)?"Las respuestas se destapan cuando adivinen los tres.":"Te toca adivinar cuando respondan los tres."}</p>`+recuerdos(x)));
  }

  // Destapa la pregunta cerrada: primero se leen, luego sale quién escribió cada una y qué ganó cada quien.
  function revela(x){
    const r=rev,completa=ids.every(w=>r.r[w]),orden=[...ajenas(r.p,yo),yo].filter(w=>r.r[w]);
    if(!arma("revela"+r.p,cabeza(r.p,r.q,pregunta(r.p).de)+orden.map(w=>dicho(w,r.r[w],completa&&w!==yo,"")).join("")+`<p class="va" role="status"></p><ul class="gana"></ul>`+pie(completa?boton("destapa","Destapar"):"")))return;
    if(!completa)termina(r,`Se cerró sin ${listas(ids.filter(w=>!r.r[w]))}`);
  }
  function termina(r,t){
    guarda("metas-dijo-visto",r.p);destapada=1;
    const x=ahora(),ultima=r.p%RON===0&&partida(r.p)===x.n&&!porVer(x).length;
    q(".va").textContent=t;q(".pie").innerHTML=boton("sigue",ultima?"Ver quién ganó":"Siguiente pregunta");
    pinta();
  }
  async function destapa(){
    const r=rev,o=ajenas(r.p,yo),cartas=[...escena.querySelectorAll(".dicho")];
    q(".pie").innerHTML=boton("","Destapando",1);
    for(let i=0;i<2;i++){
      sonar.carga?.(.5);await pausa(i?700:900);
      if(!cap.vivo||rev!==r)return;
      const d=cartas[i];d.dataset.who=o[i];d.classList.add("sale");d.querySelector(".autor").textContent=corto(o[i]);
      sonar.sello();Fiesta.chispa(d.querySelector(".autor"),16);Fiesta.di(`Lo dijo ${corto(o[i])}`);
      q(".va").textContent=`Lo dijo ${corto(o[i])}`;
      await pausa(1500);
    }
    if(!cap.vivo||rev!==r)return;
    const filas=[r.v[yo]===undefined?["No alcanzaste a adivinar",0]:r.v[yo]?["Acertaste quién era quién",2]:["Te confundieron",0],
      ...ids.filter(w=>w!==yo&&r.v[w]!==undefined).map(w=>r.v[w]?[`${corto(w)} te descubrió`,0]:[`Engañaste a ${corto(w)}`,1])];
    const suma=filas.reduce((s,f)=>s+f[1],0);
    q(".gana").innerHTML=filas.map(([t,p],i)=>`<li class="${p?"si":""}" style="animation-delay:${i*.18}s"><span>${t}</span><b>${p?"+"+p:"0"}</b></li>`).join("");
    filas.forEach((f,i)=>f[1]&&setTimeout(()=>cap.vivo&&sonar.moneda(),i*180));
    termina(r,suma?`Ganas ${suma} ${suma===1?"punto":"puntos"}`:"Esta vez, cero puntos");
    q(".pie").scrollIntoView({block:"end",behavior:Fiesta.quieto.matches?"auto":"smooth"});
  }

  escena.onclick=e=>{
    const g=e.target.closest("[data-g]"),k=e.target.closest("[data-k]")?.dataset.k,x=ahora(),p=cual(x);
    if(g){
      // Elegir un nombre deja el otro para la otra respuesta.
      const otros=ids.filter(w=>w!==yo);
      elige=+g.dataset.i?[otros.find(w=>w!==g.dataset.g),g.dataset.g]:[g.dataset.g,otros.find(w=>w!==g.dataset.g)];
      sonar.elegir(ids.indexOf(g.dataset.g)*2);
      escena.querySelectorAll("[data-g]").forEach(b=>b.setAttribute("aria-pressed",elige[b.dataset.i]===b.dataset.g));
      q('[data-k="vota"]').disabled=false;return;
    }
    if(!k||(B.ocupado&&k!=="libro"&&k!=="cierralibro"))return;
    if(k==="responde"){
      const t=q("textarea").value.replace(/\s+/g," ").trim();
      if(!t)return;
      sonar.carta();manda(responde(x,p,yo,t),z=>responde(z,p,yo,t));
    }else if(k==="vota"){
      if(!elige)return;
      const o=ajenas(p,yo),bien=elige.every((w,i)=>w===o[i]);
      sonar.sello();Fiesta.di(" ",0);manda(vota(x,p,yo,bien),z=>vota(z,p,yo,bien));
    }else if(k==="sin"){const m=x.mov;sonar.toque();manda(sin(x,p,m),z=>sin(z,p,m))}
    else if(k==="recuerda"){
      const f=faltan(x),que=todas(x)?["falta que adivines","falta que adivinen"]:["falta tu respuesta","faltan sus respuestas"];
      sonar.toque();if(f.length)B.avisale(f[0],`${listas(f)}, ${que[f.length>1?1:0]} en el juego ${nombre} Abre la app de las metas.`);
    }
    else if(k==="destapa"){sonar.toque();Fiesta.di(" ",0);destapa()}
    else if(k==="sigue"){sonar.paso();rev=null;destapada=0;pinta()}
    else if(k==="libro"||k==="cierralibro"){sonar.toque();libro=k==="libro";pinta()}
    else B.toca(k);
  };
  B.ventana={pinta};B.sinAviso();pinta();
}
// Qué le toca hacer a este celular, para la tarjeta y para el aviso.
function toca(x){
  if(!A.yo)return null;
  if(porVer(x).length)return ["ver"+x.pas.at(-1).p,"Ya se sabe quién lo dijo"];
  if(acabo(x)||(x.n===1&&!x.mov)||!faltan(x).includes(A.yo))return null;
  return todas(x)?["adivina"+cual(x),"Te toca adivinar quién lo dijo"]:["escribe"+cual(x),`Te falta responder en ${nombre}`];
}
function avisa(){
  const t=toca(ahora());
  if(!t||lee("metas-dijo-turno")===t[0])return false;
  guarda("metas-dijo-turno",t[0]);aviso(t[1],abre,8000,t[0].startsWith("ver")?"Ver":"Jugar");return true;
}
const tarjeta=()=>{
  const x=ahora(),t=toca(x),f=acabo(x)?[]:faltan(x);
  return {k:"dijo",mio:!!t,titulo:nombre,texto:t?(t[0].startsWith("escribe")?"Te falta responder":t[1]):acabo(x)?titulo(x)+". Toca para la revancha.":x.n===1&&!x.mov?"Respuestas secretas entre los tres":`${f.length>1?"Faltan":"Falta"} ${listas(f)}`};
};
return {B,abre,tarjeta,avisa};
}

const juegos=[cajas(),bingo(),dijo()];
// Al llegar datos: refresca el tablero abierto o avisa de un solo juego a la vez.
function llega(){
  const v=juegos.find(j=>j.B.ventana);
  if(v){if(!v.B.ocupado)v.B.ventana.pinta();return}
  if(!A.yo||document.querySelector("dialog[open],.capa,#intro")||Fiesta.abierta)return;
  juegos.some(j=>j.avisa());
}
return {llega,avisale:(w,t)=>juegos[0].B.avisale(w,t),abre:k=>juegos[["cajas","bingo","dijo"].indexOf(k)].abre(),tarjetas:()=>juegos.map(j=>j.tarjeta()),ganadas:()=>juegos.map(j=>({titulo:j.tarjeta().titulo,g:j.B.ahora().ganadas||{}}))};
};
