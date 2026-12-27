// Núcleo: personas, metas, rachas, metas en equipo, reacciones y formulario.
{
const $=id=>document.getElementById(id);
const {sonar,celebra}=Fiesta;
const people=[["diana","Diana","Diana Manjarres"],["liz","Liz","Liz Valentina"],["abelis","Abelis","Abelis Samir"],["todos","Los tres","los tres"]];
const tres=people.slice(0,3),orden=["diana","liz","abelis","todos"],tonos={abelis:1,diana:1.122,liz:1.26,todos:.89};
const corto=w=>(people.find(p=>p[0]===w)||["",""])[1];
const cats={
  Personal:["M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1L3.2 9.4l6.1-.8z","Aprender a tocar guitarra"],
  Familia:["M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6","Cenar juntos todos los domingos"],
  Salud:["M12 20S3.5 15 3.5 8.8A4.6 4.6 0 0 1 12 6.4a4.6 4.6 0 0 1 8.5 2.4C20.5 15 12 20 12 20z","Caminar 30 minutos al día"],
  Estudio:["M12 6c-2-1.5-5-2-9-2v14c4 0 7 .5 9 2 2-1.5 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14","Leer un libro al mes"],
  Trabajo:["M4 8h16v11H4zM9 8V5h6v3M4 13h16","Conseguir un ascenso"],
  Dinero:["M12 3v18M16.5 7c-1-1.3-2.5-2-4.5-2-2.5 0-4.5 1.2-4.5 3.3 0 4.7 9.5 2.5 9.5 7.3 0 2.2-2.2 3.4-5 3.4-2.2 0-4-.8-5-2.2","Ahorrar un poco cada mes"],
  Viajes:["M21 3L3 10.5l7 3.5 3.5 7zM10 14l5-5","Conocer el mar juntos"]
};
const check="M5 13l5 5L19 7",mas="M12 5v14M5 12h14",flama="M12 3c1 3.5 5 5 5 10a5 5 0 0 1-10 0c0-2 .8-3 1.8-4 .3 1.6 1 2.4 1.9 2.6C10.400 8.500 10.500 5.500 12 3z",camara="M4 8h3l2-3h6l2 3h3v11H4zM12 16.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7z";
const icon=d=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const months=["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
const num=n=>new Intl.NumberFormat("es-CO",{maximumFractionDigits:2}).format(n);
const guarda=(k,v)=>{try{localStorage.setItem(k,v)}catch{}},lee=k=>{try{return localStorage.getItem(k)}catch{return null}};
const isWho=w=>orden.includes(w);
let who="abelis",yo=lee("metas-yo"),goals=[],otros=[],tirados=[],loaded=false,vivo=false,db=null,editId=null,toastT,toastFn;
if(yo==="todos"||!isWho(yo))yo=null;
const rows=new Map();

// Fechas y cuentas
const dia=(atras=0)=>{const d=new Date();d.setDate(d.getDate()-atras);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`};
const racha=g=>{const s=new Set(g.dias||[]);let n=0,i=s.has(dia())?0:1;while(s.has(dia(i))){n++;i++}return n};
const pct=g=>Math.min(100,Math.max(0,Number(g.progress)||0));
const hecha=g=>pct(g)>=100;
const mine=w=>goals.filter(g=>g.who===w);
const suma=g=>tres.reduce((s,[w])=>s+(Number(g.partes?.[w])||0),0);
// Una meta por pasos avanza sola al tachar su lista: {t:texto,h:hecho}.
const porPasos=x=>!!x.lista&&!x.diaria&&x.who!=="todos"&&Array.isArray(x.pasos)&&x.pasos.length>0;
const calc=x=>{
  const n=porPasos(x)?x.pasos.filter(p=>p.h).length/x.pasos.length:x.who==="todos"?suma(x)/(x.total||10):x.diaria?(x.dias||[]).length/(x.obj||30):null;
  return n===null?pct(x):n>=1?100:Math.min(99,Math.floor(n*100));
};
const cierre=(x,t,quien)=>{const p=calc(x);return p<100?{progress:p,doneAt:0}:hecha(x)?{progress:100}:{progress:100,doneAt:t,doneBy:quien}};
const aplausos=id=>otros.filter(o=>o.tipo==="aplauso"&&o.meta===id);

// Guardado
function warn(t){$("warn").textContent=t;$("warn").hidden=!t}
let queue=Promise.resolve();
let guardando=0;
// Lo que se toca antes de conectar espera a que haya conexión.
let conexion=Promise.reject(new Error("sin conexión"));conexion.catch(()=>{});
function write(fn){
  const r=queue.then(()=>conexion).then(fn),fin=()=>{guardando--};
  guardando++;queue=r.then(fin,fin);
  return r.then(()=>{warn("");return true},()=>{warn("No se pudo guardar. Revisa tu conexión. Luego intenta otra vez.");sonar.error();render();return false});
}
// Se ve al instante; si no se guarda, vuelve a como estaba.
async function cambiar(g,fn){
  const c=fn(g),viejo={};
  for(const k in c)viejo[k]=g[k];
  Object.assign(g,c);render();
  if(await write(()=>db.doc("goals/"+g.id).update(fn)))return true;
  const x=goals.find(y=>y.id===g.id);
  if(x)Object.assign(x,viejo);
  render();return false;
}
function aviso(t,fn,ms=8000,boton="Deshacer"){
  $("toast").firstChild.textContent=t;$("undo").hidden=!fn;$("undo").textContent=boton;toastFn=fn;
  $("toast").hidden=true;void $("toast").offsetWidth;$("toast").hidden=false;
  clearTimeout(toastT);toastT=setTimeout(()=>$("toast").hidden=true,ms);
}
$("undo").onclick=()=>{$("toast").hidden=true;sonar.toque();toastFn?.()};
async function soy(){if(!yo)await X.quien();return yo}

// Avances
async function festeja(g){
  const l=mine(g.who),todas=l.length>1&&l.every(hecha);
  await celebra({tipo:"cumplir",titulo:g.title,who:g.who,grande:todas?"¡Todas cumplidas!":g.who==="todos"?"¡Lo logramos!":"¡Cumplida!",
    frase:todas?"Con esta se cumplieron todas.":g.who==="todos"?"Esto lo hicieron entre los tres.":undefined,
    botones:[...(g.mini?[]:[["Agregar una foto",()=>X.foto(g)]]),["Seguir"]]});
}
async function avanzar(g,v){
  const era=pct(g),t=Date.now(),quien=yo||g.who;
  if(v===era)return;
  if(v>=100)Fiesta.chispa(rows.get(g.id).firstChild,30);else if(v>era)sonar.avance();
  if(await cambiar(g,()=>v>=100?{progress:100,doneAt:t,doneBy:quien}:{progress:v,doneAt:0})&&v>=100)festeja(g);
}
const antes=new Map();
function desmarcar(g){
  if(porPasos(g))return marcarPaso(g,g.pasos.length-1);
  sonar.cerrar();
  if(g.diaria&&(g.dias||[]).includes(dia()))return marcarDia(g);
  return cambiar(g,()=>({progress:g.diaria?99:antes.get(g.id)??0,doneAt:0}));
}
async function marcarPaso(g,i){
  const p=g.pasos[i],t=Date.now(),quien=yo||g.who;if(!p)return;
  const h=!p.h,tarea=cambiar(g,x=>{
    const l=(x.pasos||[]).map(a=>({...a})),k=l[i]?.t===p.t?i:l.findIndex(a=>a.t===p.t);
    if(k>=0)l[k].h=h;
    return {pasos:l,...cierre({...x,pasos:l},t,quien)};
  });
  if(!h){sonar.cerrar();return tarea}
  Fiesta.chispa(rows.get(g.id).querySelector(`.pasos [data-i="${i}"] i`)||rows.get(g.id).firstChild,16);
  sonar.racha(g.pasos.filter(a=>a.h).length);
  if(await tarea&&hecha(g))festeja(g);
}
const semana=["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];
const hitos=[3,7,14,21,30,50,100,200,300,365];
async function marcarDia(g,atras=0){
  const hoy=dia(atras),tenia=(g.dias||[]).includes(hoy),t=Date.now(),quien=yo||g.who;
  const tarea=cambiar(g,x=>{
    const s=new Set(x.dias||[]);tenia?s.delete(hoy):s.add(hoy);
    const y={...x,dias:[...s].sort()};
    return {dias:y.dias,...cierre(y,t,quien)};
  });
  const ayer=async()=>{if(await tarea&&atras)aviso(tenia?"Ayer quedó sin marcar":"Ayer quedó marcado",()=>marcarDia(goals.find(x=>x.id===g.id)||g,dia(1)===hoy?1:2))};
  if(tenia){sonar.cerrar();await ayer();return tarea}
  const n=racha(g),fila=rows.get(g.id);
  fila.classList.remove("late");void fila.offsetWidth;fila.classList.add("late");
  Fiesta.chispa(fila.firstChild,26,"#ffc526");
  if(!hitos.includes(n))sonar.racha(n);
  if(!await tarea)return;
  if(hecha(g))return festeja(g);
  ayer();
  if(hitos.includes(n)&&(!atras||n>1))celebra({tipo:"racha",titulo:g.title,who:g.who,grande:n+" días seguidos"});
}
async function aportar(g){
  if(!await soy())return;
  if((g.total||10)<=20&&!hecha(g))return sumarParte(g,1);
  X.aporte(g);
}
async function sumarParte(g,n,fijo){
  const t=Date.now(),quien=yo,era=Number(g.partes?.[quien])||0;
  const ya=hecha(g),pone=(x,v)=>{const y={...x,partes:{...x.partes,[quien]:Math.max(0,v)}};return {partes:y.partes,...cierre(y,t,quien)}};
  if(!fijo){sonar.moneda();Fiesta.chispa(rows.get(g.id)?.firstChild||$("year"),24)}
  if(!await cambiar(g,x=>pone(x,fijo?n:(Number(x.partes?.[quien])||0)+n)))return;
  if(hecha(g)&&!ya)return festeja(g);
  aviso(fijo?`Tu aporte quedó en ${num(n)}`:`Aportaste ${num(n)}`,()=>cambiar(g,x=>pone(x,fijo?era:(Number(x.partes?.[quien])||0)-n)));
}

// Reacciones
async function aplaudir(g,emo,msg){
  sonar.reaccion();Fiesta.emojis([emo]);
  const id=`ap-${g.id}-${yo}`;
  return write(()=>db.doc("goals/"+id).set({tipo:"aplauso",meta:g.id,de:yo,emo,msg:msg.trim().slice(0,140),at:Date.now()}));
}
function reaccion(g,listo){
  const d=document.createElement("div");d.className="reac";
  d.innerHTML=`<input maxlength="140" placeholder="Escribe algo (opcional)" aria-label="Mensaje" enterkeyhint="done"><div>${[["❤️","Me encanta"],["🔥","Qué fuerza"],["👏","Aplauso"]].map(([e,t])=>`<button type="button" aria-label="${t}">${e}</button>`).join("")}</div>`;
  d.onclick=e=>{const b=e.target.closest("button");if(b){listo();aplaudir(g,b.textContent,d.firstChild.value)}};
  return d;
}
let viendo=false,luego;
const libre=()=>!viendo&&!Fiesta.abierta&&!document.querySelector("dialog[open],.capa,#intro");
async function novedades(){
  clearTimeout(luego);
  if(vivo&&yo&&!viendo&&!libre())luego=setTimeout(novedades,1500);
  if(!vivo||!yo||!libre())return;
  let v;try{v=new Set(JSON.parse(lee("metas-vistas")||"[]"))}catch{v=new Set()}
  const lista=[];
  for(const a of otros.filter(o=>o.tipo==="aplauso"&&o.de!==yo)){
    const g=goals.find(x=>x.id===a.meta);
    if(g&&(g.who===yo||g.who==="todos"))lista.push(["a"+a.id+a.at,()=>{
      const p=celebra({tipo:"amor",titulo:a.msg||g.title,who:a.de,grande:`${a.emo} de ${corto(a.de)}`,frase:a.msg?g.title:`Por “${g.title}”`,botones:[["Gracias"]]});
      Fiesta.emojis([a.emo]);return p}]);
  }
  for(const g of goals)if(hecha(g)&&g.doneAt&&g.doneBy!==yo&&g.who!==yo)lista.push(["c"+g.id+g.doneAt,()=>celebra({tipo:"otro",titulo:g.title,who:g.who,grande:g.who==="todos"?"¡Lo logramos!":`¡${corto(g.who)} lo logró!`,extra:reaccion(g,Fiesta.cierra),botones:[["Ahora no"]]})]);
  lista.unshift(...X.retosListos());
  const nuevas=lista.filter(([k])=>!v.has(k));
  const med=X.medallasNuevas();
  if(med.length)nuevas.push(["m"+med[0].id,()=>{const d=document.createElement("div");d.className="premio";d.innerHTML=med.slice(0,3).map(X.disco).join("");
    return celebra({tipo:"racha",titulo:med.map(m=>m.t).join(", "),who:yo,grande:med.length>1?`${med.length} medallas nuevas`:"Medalla nueva",frase:med.length>1?"Sigue así, vas por más.":med[0].como,extra:d,botones:[["Ver mis medallas",()=>setTimeout(X.logros,60)],["Seguir"]]})}]);
  if(!nuevas.length)return;
  viendo=true;
  nuevas.forEach(([k])=>v.add(k));guarda("metas-vistas",JSON.stringify([...v].slice(-400)));
  try{for(const [,f] of nuevas.slice(0,4))await f()}finally{viendo=false}
}

// Filas
function makeRow(id){
  const li=document.createElement("li"),g=()=>goals.find(x=>x.id===id);
  li.innerHTML=`<button class="tick"><svg class="ring" viewBox="0 0 54 54" aria-hidden="true"><circle class="a" cx="27" cy="27" r="25"/><circle class="b" cx="27" cy="27" r="25" pathLength="100"/><circle class="c" cx="27" cy="27" r="25" pathLength="100"/></svg><span class="ic"></span></button><button class="open"><strong></strong><span class="meta"></span><span class="note"></span></button>
<div class="bar"><input type="range" min="0" max="100" step="10"><output></output></div>
<div class="pasos" hidden></div>
<div class="dias"><div class="sem"></div><p></p><button class="hoy"></button></div>
<div class="eq"><div class="tri">${tres.map(p=>`<i data-who="${p[0]}"></i>`).join("")}</div><p class="ley">${tres.map(p=>`<span data-who="${p[0]}"></span>`).join("")}</p><button class="hoy">Aportar</button></div>
<div class="gala"><button class="fotito"></button><div class="apl"></div><button class="fel">Felicitar</button></div>`;
  const q=s=>li.querySelector(s),t=q(".tick"),r=q("input");
  let para,reloj,lleno=false,ultimo=0;
  const suelta=()=>{clearTimeout(reloj);para?.();para=null;t.classList.remove("carga")};
  const cumple=()=>{const x=g();if(x&&!hecha(x)){antes.set(id,pct(x));avanzar(x,100)}};
  const simple=x=>x&&!hecha(x)&&!x.diaria&&!porPasos(x)&&x.who!=="todos";
  t.onpointerdown=e=>{
    lleno=false;
    if(e.button||!simple(g()))return;
    para=sonar.carga(.65);t.classList.add("carga");
    reloj=setTimeout(()=>{lleno=true;suelta();cumple()},650);
  };
  t.onpointerup=t.onpointerleave=t.onpointercancel=suelta;
  t.oncontextmenu=e=>e.preventDefault();
  t.onclick=e=>{
    const x=g();
    if(!x||lleno){lleno=false;return}
    if(x.who==="todos")return aportar(x);
    if(hecha(x))return desmarcar(x);
    if(x.diaria)return marcarDia(x);
    if(porPasos(x))return marcarPaso(x,x.pasos.findIndex(p=>!p.h));
    if(!e.detail||Date.now()-ultimo<2500){ultimo=0;return cumple()}
    ultimo=Date.now();sonar.toque();
    aviso("Mantén presionado para cumplirla",null,2500);
  };
  q(".open").onclick=()=>openForm(g());
  r.oninput=()=>{q("output").textContent=r.value+"%";li.style.setProperty("--v",r.value);sonar.paso(+r.value)};
  r.onchange=()=>{const x=g();if(x){antes.set(id,Math.min(90,pct(x)));avanzar(x,+r.value)}};
  q(".sem").onclick=e=>{const x=g();if(x&&e.target.closest(".ayer"))marcarDia(x,1)};
  q(".pasos").onclick=e=>{const b=e.target.closest("button"),x=g();if(!b||!x)return;if(b.dataset.i)return marcarPaso(x,+b.dataset.i);li.toggleAttribute("data-todo");sonar.toque();pinta(li,x)};
  q(".dias .hoy").onclick=()=>marcarDia(g());
  q(".eq .hoy").onclick=()=>aportar(g());
  q(".fotito").onclick=()=>{const x=g();x.mini?X.verFoto(x):X.foto(x)};
  q(".fel").onclick=async()=>{if(await soy())X.hoja("Felicitar a "+(g().who==="todos"?"los tres":corto(g().who)),c=>reaccion(g(),c))};
  return li;
}
// Lista larga: se ve el último paso tachado y los que siguen.
function pintaPasos(li,g){
  const caja=li.querySelector(".pasos"),l=g.pasos,larga=l.length>5,todo=!larga||li.hasAttribute("data-todo");
  const sigue=l.findIndex(p=>!p.h),de=todo?0:Math.max(0,Math.min(sigue-1,l.length-4)),ver=l.map((p,i)=>i).slice(de,todo?undefined:de+4);
  const k=JSON.stringify([todo,ver.map(i=>[i,l[i].t])]);
  if(caja.dataset.k!==k){
    caja.dataset.k=k;
    caja.replaceChildren(...ver.map(i=>{const b=document.createElement("button");b.dataset.i=i;b.innerHTML="<i>"+icon(check)+"</i><span></span>";b.lastChild.textContent=l[i].t;return b}));
    if(larga){const b=document.createElement("button");b.className="mas";b.textContent=todo?"Ver menos":`Ver los ${l.length} pasos`;b.setAttribute("aria-expanded",todo);caja.append(b)}
  }
  for(const b of caja.children)if(b.dataset.i){const h=!!l[b.dataset.i].h;b.classList.toggle("si",h);b.setAttribute("aria-pressed",h)}
}
function pinta(li,g){
  const q=s=>li.querySelector(s),p=pct(g),ok=p>=100,eq=g.who==="todos",d=!!g.diaria&&!eq,n=d?racha(g):0,ps=porPasos(g);
  li.classList.toggle("done",ok);li.classList.toggle("diaria",d);li.style.setProperty("--v",p);
  li.toggleAttribute("data-zero",!p);
  const ic=ok?icon(check):d?icon(flama)+(n?`<b>${n}</b>`:""):eq?icon(mas):icon((cats[g.cat]||cats.Personal)[0]);
  if(q(".ic").innerHTML!==ic&&q(".ic").dataset.k!==ic){q(".ic").innerHTML=ic;q(".ic").dataset.k=ic}
  li.toggleAttribute("data-fuego",n>0);
  q(".tick").setAttribute("aria-label",ok&&!eq?`Desmarcar ${g.title}`:d?`Marcar hoy: ${g.title}`:eq?`Aportar a ${g.title}`:ps?`Tachar el paso que sigue: ${g.title}`:`Cumplir ${g.title}`);
  q(".open strong").textContent=g.title;
  const cu=mesDe(g);li.dataset.mes=cu;
  q(".meta").textContent=[g.cat,cu==="ya"?"este mes":cu?"era para "+mes(g):g.month?months[g.month-1]:""].filter(Boolean).join(", ");
  q(".note").textContent=g.note||"";q(".note").hidden=!g.note;
  const r=q("input");
  if(ps&&!ok)q(".meta").textContent+=`. ${g.pasos.filter(x=>x.h).length} de ${g.pasos.length} pasos`;
  q(".pasos").hidden=ok||!ps;if(ps&&!ok)pintaPasos(li,g);
  q(".bar").hidden=ok||d||eq||ps;
  if(!r.matches(":active")){r.value=p;q("output").textContent=p+"%"}
  r.setAttribute("aria-label","Avance de "+g.title);
  q(".dias").hidden=ok||!d;
  if(d&&!ok){
    const s=new Set(g.dias||[]),hoy=s.has(dia());
    const cual=i=>{const f=new Date();f.setDate(f.getDate()-i);return f.getDay()};
    const sem=[6,5,4,3,2,1,0].map(i=>{const si=s.has(dia(i)),l="DLMMJVS"[cual(i)];return i===1?`<button class="ayer${si?" si":""}" aria-pressed="${si}" aria-label="Ayer, ${semana[cual(1)]}">${l}</button>`:`<i class="${si?"si":""}${i?"":" ya"}">${l}</i>`}).join("");
    if(li.dataset.sem!==sem){li.dataset.sem=sem;q(".sem").innerHTML=sem}
    const roto=!s.has(dia(1))&&s.has(dia(2));
    q(".dias p").textContent=roto?`Ayer quedó sin marcar. Si lo hiciste, toca la ${"DLMMJVS"[cual(1)]} y sigue tu racha.`:n?`${n} ${n===1?"día":"días"} de racha. Van ${s.size} de ${g.obj||30}.`:s.size?`Ya llevas ${s.size} de ${g.obj||30} días. Hoy puedes retomar.`:`Tu primer día puede ser hoy. La meta son ${g.obj||30}.`;
    const b=q(".dias .hoy");b.textContent=hoy?"Hoy cumplida":"Hoy lo hice";b.classList.toggle("ok",hoy);b.setAttribute("aria-pressed",hoy);
  }
  q(".eq").hidden=!eq;
  if(eq){
    const T=Math.max(g.total||10,suma(g));
    tres.forEach(([w],i)=>{const v=Number(g.partes?.[w])||0;q(".tri").children[i].style.width=v/T*100+"%";q(".ley").children[i].textContent=`${corto(w)} ${num(v)}`});
    q(".meta").textContent+=`. Van ${num(suma(g))} de ${num(g.total||10)}`;
    q(".eq .hoy").hidden=ok;
  }
  const ap=ok?aplausos(g.id):[],fel=ok&&g.who!==yo&&!ap.some(a=>a.de===yo);
  q(".gala").hidden=!ok;
  if(ok){
    const b=q(".fotito");
    if(b.dataset.m!==(g.mini||"no")){b.dataset.m=g.mini||"no";b.innerHTML="";if(g.mini){const i=new Image();i.src=g.mini;i.alt="";b.append(i)}else b.innerHTML=icon(camara)+"Foto"}
    b.setAttribute("aria-label",g.mini?"Ver la foto de "+g.title:"Agregar foto a "+g.title);b.classList.toggle("con",!!g.mini);
    q(".apl").replaceChildren(...ap.map(a=>{const s=document.createElement("span");s.dataset.who=a.de;s.textContent=`${a.emo} ${corto(a.de)}${a.msg?": "+a.msg:""}`;return s}));
    q(".fel").hidden=!fel;
  }
}

// Pantalla
const chip=(n,v,h)=>`<label class="chip"><input type="radio" name="${n}" value="${v}"><span>${h}</span></label>`;
$("tabs").innerHTML=orden.map(w=>`<button data-w="${w}">${corto(w)}<small></small></button>`).join("");
$("f-cat").innerHTML=Object.keys(cats).map(c=>chip("cat",c,icon(cats[c][0])+c)).join("");
$("f-month").innerHTML=chip("month",0,"Durante el año")+months.map((m,i)=>chip("month",i+1,m.slice(0,3))).join("");
$("f-month").querySelectorAll("input").forEach((e,i)=>{if(i)e.setAttribute("aria-label",months[i-1])});
$("f-obj").innerHTML=[21,30,100,365].map(n=>chip("obj",n,n+" días")).join("");

function setWho(w){
  who=w;document.body.dataset.who=w;Fiesta.tono(tonos[w]);
  $("tabs").style.setProperty("--i",orden.indexOf(w));
  document.querySelector("meta[name=theme-color]").content={diana:"#ff6a5c",liz:"#ffc526",abelis:"#2f5bff",todos:"#2a1650"}[w];
  guarda("metas-who",w);render();
}
let pctT,pctV=0;
function cuenta(n){
  cancelAnimationFrame(pctT);
  const de=pctV,t0=performance.now();pctV=n;
  if(Fiesta.quieto.matches||de===n){$("pct").textContent=n+"%";return}
  const f=t=>{const k=Math.min(1,Math.max(0,(t-t0)/900));$("pct").textContent=Math.round(de+(n-de)*(1-(1-k)**3))+"%";if(k<1)pctT=requestAnimationFrame(f)};
  pctT=requestAnimationFrame(f);
}
const media=l=>l.length?Math.round(l.reduce((s,g)=>s+pct(g),0)/l.length):0;
// Lo que cada uno ha puesto en el 2027 de los tres
function partesDe(){
  const v=tres.map(([w])=>mine(w).reduce((s,g)=>s+pct(g),0));
  for(const g of mine("todos")){const T=suma(g);if(T)tres.forEach(([w],i)=>v[i]+=pct(g)*(Number(g.partes?.[w])||0)/T)}
  const T=v.reduce((a,b)=>a+b,0);
  return T?v.map(x=>x/T):[1/3,1/3,1/3];
}
const alla=g=>{const li=rows.get(g.id);if(!li)return;li.scrollIntoView({block:"center",behavior:Fiesta.quieto.matches?"auto":"smooth"});li.classList.remove("mira");void li.offsetWidth;li.classList.add("mira")};
// Un solo siguiente paso, y se puede hacer ahí mismo.
// El mes que le pusieron a la meta: llega ("ya") o se pasó ("tarde").
const mesDe=g=>{const h=new Date(),m=h.getMonth()+1;return !g.month||hecha(g)||h.getFullYear()!==2027?"":g.month===m?"ya":g.month<m?"tarde":""};
const mes=g=>months[g.month-1].toLowerCase();
function consejo(all){
  if(who===yo&&vivo){
    const d=all.find(g=>g.diaria&&!hecha(g)&&!(g.dias||[]).includes(dia()));
    if(d)return [`Hoy falta: ${d.title}`,"Hecho",()=>marcarDia(d)];
    const ps=all.find(g=>porPasos(g)&&!hecha(g)&&pct(g)),i=ps?ps.pasos.findIndex(p=>!p.h):-1;
    const j=J.tarjetas().find(x=>x.mio);
    if(j)return [`Te toca en ${j.titulo}`,"Jugar",()=>J.abre(j.k)];
    if(i>=0)return [`Sigue: ${ps.pasos[i].t}`,"Hecho",()=>marcarPaso(ps,i)];
  }
  if(!all.length)return "";
  const d=all.find(g=>g.diaria&&!hecha(g)&&!(g.dias||[]).includes(dia()));
  if(d)return `Hoy falta: ${d.title}`;
  const ya=all.find(g=>mesDe(g)==="ya");
  if(ya)return [`Este mes toca: ${ya.title}`,"Ver",()=>alla(ya)];
  const cerca=all.filter(g=>!hecha(g)&&pct(g)>=50).sort((a,b)=>pct(b)-pct(a))[0];
  if(cerca)return [`A ${100-pct(cerca)}% de cumplir “${cerca.title}”`,"Ver",()=>alla(cerca)];
  const tarde=(who===yo||who==="todos")&&all.find(g=>mesDe(g)==="tarde");
  if(tarde)return [`“${tarde.title}” era para ${mes(tarde)}. Todavía se puede.`,"Cambiar mes",()=>openForm(tarde)];
  if(all.some(g=>g.diaria&&!hecha(g))&&who===yo)return "Lo de hoy ya está hecho.";
  if(all.every(g=>!pct(g)))return who==="todos"?"El primer aporte mueve el 2027 de los tres.":"Da el primer paso, por pequeño que sea.";
  return "";
}
const ideas={todos:[
  {title:"Un paseo al mes los tres",cat:"Familia",total:12},
  {title:"Viaje de los tres",cat:"Viajes",total:10},
  {title:"Ahorrar para un viaje",cat:"Dinero",total:""}]};
const ideasDe=w=>ideas[w]||["Salud","Dinero","Familia"].map(c=>({title:cats[c][1],cat:c,diaria:c==="Salud"}));
function vacio(){
  const s=$("state"),eq=who==="todos";
  s.innerHTML="<b></b><span></span><div class='ideas'></div>";
  s.children[0].textContent=eq?"¿Qué van a lograr juntos en 2027?":`¿Qué quieres lograr en 2027, ${corto(who)}?`;
  s.children[1].textContent=eq?"Aquí cada aporte de los tres suma a la misma meta.":"Escribe tu primera meta o empieza con una de estas ideas.";
  for(const x of ideasDe(who)){
    const b=document.createElement("button");
    b.innerHTML=icon(cats[x.cat][0]);b.append(x.title);b.onclick=()=>openForm(null,x);
    s.children[2].append(b);
  }
}
function render(){
  const eq=who==="todos",all=mine(who),base=eq?goals:all;
  $("name").textContent=eq?"Metas de los tres":"Metas de "+people.find(x=>x[0]===who)[2];
  for(const b of $("tabs").children){
    const l=mine(b.dataset.w);
    b.setAttribute("aria-pressed",b.dataset.w===who);
    b.lastChild.textContent=loaded?`${l.filter(hecha).length} de ${l.length}`:"";
  }
  if(!loaded)return;
  const avg=media(base),done=base.filter(hecha).length,p=avg?18+avg*.82:0,[,sl,sa]=partesDe();
  $("year").querySelectorAll(".level").forEach((l,i)=>l.style.setProperty("--p",eq?p*[1,sl+sa,sa][i]:i?0:p));
  $("pct").hidden=!base.length;cuenta(avg);
  $("sum").textContent=base.length?`${done} de ${base.length} ${base.length===1?"meta cumplida":"metas cumplidas"}${eq?" entre los tres":""}`:"El 2027 se llena a medida que avanzas";
  const c=[].concat(consejo(all));if($("tip").firstChild.textContent!==c[0])$("tip").firstChild.textContent=c[0];$("tip-ir").textContent=c[1]||"";$("tip-ir").hidden=!c[1];$("tip-ir").onclick=()=>{sonar.toque();c[2]()};$("tip").hidden=!c[0];
  $("state").hidden=all.length>0;if(!all.length)vacio();
  const key=g=>[hecha(g)?1:0,g.month||13,g.createdAt||0];
  const sorted=[...all].sort((a,b)=>{const x=key(a),y=key(b);return x[0]-y[0]||x[1]-y[1]||x[2]-y[2]});
  const ids=new Set(sorted.map(g=>g.id)),lugar=new Map();
  for(const [id,el] of rows)if(!ids.has(id)){el.remove();rows.delete(id)}else lugar.set(el,el.getBoundingClientRect().top);
  const n={list:0,dlist:0};let nuevos=0;
  for(const g of sorted){
    let li=rows.get(g.id);
    if(!li){rows.set(g.id,li=makeRow(g.id));li.className="new";li.style.setProperty("--n",Math.min(nuevos++,8))}
    pinta(li,g);
    const donde=hecha(g)?"dlist":"list",ul=$(donde),i=n[donde]++;
    if(ul.children[i]!==li)ul.insertBefore(li,ul.children[i]||null);
  }
  $("dh").hidden=!all.some(hecha);
  if(!Fiesta.quieto.matches)for(const [el,y] of lugar){
    const d=y-el.getBoundingClientRect().top;
    if(Math.abs(d)>2){el.classList.remove("new");el.animate([{transform:`translateY(${d}px)`},{transform:"none"}],{duration:480,easing:"cubic-bezier(.2,.9,.25,1)"})}
  }
  X.hub();
}

// Formulario
const f=$("form").elements;
const cifra=s=>Number(String(s).replace(/[^\d,]/g,"").replace(",","."))||0;
const pista=()=>{
  const eq=$("form").dataset.eq==="1",g=goals.find(x=>x.id===editId);
  $("f-title").placeholder="Ej.: "+(eq?"Viaje de los tres":cats[f.cat.value][1]);
  $("f-modo").hidden=eq||!!(g&&pct(g));
  $("f-dias").hidden=eq||f.modo.value!=="dia";
  const li=!eq&&f.modo.value==="lista";$("f-lista").hidden=!li;$("f-pasos").required=li;$("f-sug").hidden=!!$("f-pasos").value.trim();
  $("f-eq").hidden=!eq;$("f-total").required=eq;
};
let original="",listoForm=false;
const estado=()=>JSON.stringify([$("f-title").value,f.cat.value,f.month.value,$("f-note").value,f.modo.value,f.obj.value,$("f-total").value,$("f-pasos").value]);
const lineas=()=>[...new Set($("f-pasos").value.split("\n").map(t=>t.replace(/^\s*(?:[-*•]|\d+[.)])\s+/,"").trim().slice(0,120)).filter(Boolean))].slice(0,30);
// Lo escrito y no guardado no se pierde al cerrar.
const campos=()=>{const t=$("f-total").value;return{title:$("f-title").value,cat:f.cat.value,month:+f.month.value,note:$("f-note").value,diaria:f.modo.value==="dia",obj:+f.obj.value,lista:f.modo.value==="lista",pasos:lineas().map(t=>({t,h:false})),total:t===""?"":cifra(t)}};
const borrador=w=>{try{return JSON.parse(lee("metas-borrador-meta"))?.[w]}catch{}};
const guardaBorrador=(w,d)=>{let b;try{b=JSON.parse(lee("metas-borrador-meta"))}catch{}b=b||{};if(d)b[w]=d;else delete b[w];guarda("metas-borrador-meta",JSON.stringify(b))};
let formWho=who;
function llena(d){
  $("f-title").value=d.title||"";f.cat.value=cats[d.cat]?d.cat:"Personal";
  f.month.value=String(d.month||0);$("f-note").value=d.note||"";
  f.modo.value=d.diaria?"dia":d.lista?"lista":"paso";$("f-pasos").value=(d.pasos||[]).map(p=>p.t).join("\n");f.obj.value=String(d.obj||30);
  $("f-total").value=d.total===""?"":num(d.total||10);
  pista();
}
function openForm(g,idea,cambios){
  if(g&&!vivo){aviso("Para editar hace falta conexión",null,3500);sonar.error();return}
  editId=g?g.id:null;
  const d=g||idea||{},w=formWho=g?g.who:who;
  if(!g&&!idea)cambios=borrador(w);
  $("form").dataset.eq=w==="todos"?1:0;
  $("dt").textContent=g?"Editar meta":w==="todos"?"Nueva meta de los tres":"Nueva meta de "+people.find(p=>p[0]===w)[1];
  $("f-save").textContent=g?"Guardar cambios":"Guardar meta";
  $("f-del").hidden=!g;llena(d);original=estado();
  $("f-bor").hidden=!cambios||!!g;if(cambios)llena(cambios);
  sonar.abrir();
  $("dlg").showModal();$("dlg").scrollTop=0;
  $(d.title?"dt":"f-title").focus();
}
// Pasos de ejemplo según la categoría, para no empezar en blanco.
const sugeridos={Personal:["Decidir el primer paso","Separar 20 minutos en la semana","Hacer una primera prueba","Mostrarle el avance a alguien"],Familia:["Hablarlo entre todos","Escoger la fecha","Repartir quién hace qué","Hacerlo y tomar la foto"],Salud:["Escoger el horario","Hacer la primera semana","Completar un mes","Medir cómo me siento"],Estudio:["Escoger el curso o libro","Terminar la primera parte","Llegar a la mitad","Terminar y celebrar"],Trabajo:["Definir qué quiero lograr","Hacer la primera versión","Pedir una opinión","Entregarlo"],Dinero:["Saber cuánto necesito","Separar el primer aporte","Llegar a la mitad","Completar el monto"],Viajes:["Escoger el destino","Calcular cuánto cuesta","Reservar","Hacer la maleta"]};
$("f-sug").onclick=()=>{$("f-pasos").value=sugeridos[f.cat.value].join("\n");sonar.avance();pista()};
$("f-pasos").oninput=()=>{$("f-sug").hidden=!!$("f-pasos").value.trim()};
const cierraForm=()=>{sonar.cerrar();$("dlg").close()};
$("dlg").addEventListener("close",()=>{
  const id=editId,w=formWho,cambio=!listoForm&&estado()!==original,d=campos();listoForm=false;
  if(!id){
    const algo=cambio&&(d.title.trim()||d.note.trim());
    if(algo||$("f-bor").hidden===false)guardaBorrador(w,algo?d:null);
    if(algo)aviso("Guardamos lo que escribiste",()=>{setWho(w);openForm(null)},6000,"Seguir");
  }else if(cambio)aviso("No guardaste los cambios",()=>{const g=goals.find(x=>x.id===id);if(g)openForm(g,null,d)},8000,"Seguir editando");
});
$("f-bor").lastChild.onclick=()=>{guardaBorrador(formWho,null);llena({});original=estado();$("f-bor").hidden=true;sonar.toque();$("f-title").focus()};
$("add").onclick=()=>openForm(null);
$("f-cancel").onclick=cierraForm;
$("dlg").onclick=e=>{if(e.target===$("dlg")&&estado()===original)cierraForm()};
// Lo escrito se guarda en el celular a cada letra: si la app se cierra de golpe, no se pierde.
$("form").addEventListener("input",()=>{if(editId||!$("dlg").open)return;const d=campos();guardaBorrador(formWho,d.title.trim()||d.note.trim()?d:null)});
$("form").onchange=e=>{if(e.target.type==="radio"){sonar.elegir([...f[e.target.name]].indexOf(e.target));pista()}};
$("form").onsubmit=async e=>{
  e.preventDefault();
  const title=$("f-title").value.trim(),eq=$("form").dataset.eq==="1",total=cifra($("f-total").value);
  if(!title){$("f-title").value="";$("f-title").reportValidity();return}
  if(eq&&!total){$("f-total").value="";$("f-total").reportValidity();return}
  const lista=!eq&&f.modo.value==="lista",pasos=lineas();
  if(lista&&!pasos.length){$("f-pasos").value="";$("f-pasos").reportValidity();return}
  if($("f-save").disabled)return;
  const data={title,cat:f.cat.value,month:+f.month.value,note:$("f-note").value.trim()},diaria=!eq&&f.modo.value==="dia",obj=+f.obj.value;
  const nueva=!editId,texto=$("f-save").textContent,t=Date.now(),de=who;
  $("f-save").disabled=true;$("f-save").textContent="Guardando…";
  const ok=await write(()=>nueva
    ?db.doc("goals/"+crypto.randomUUID()).set({...data,...(eq?{total,partes:{}}:diaria?{diaria:true,dias:[],obj}:lista?{lista:true,pasos:pasos.map(t=>({t,h:false}))}:{}),who:de,progress:0,createdAt:t})
    :db.doc("goals/"+editId).update(x=>{
      const c={...data};
      if(x.who==="todos")c.total=total;
      else if(diaria){c.diaria=true;c.obj=obj;c.dias=x.dias||[]}
      else if(lista)Object.assign(c,{lista:true,diaria:false,pasos:pasos.map(t=>({t,h:!!x.pasos?.find(p=>p.t===t)?.h}))});
      else{if(x.diaria)c.diaria=false;if(x.lista)c.lista=false}
      const y={...x,...c};
      return c.total||c.diaria||c.lista?{...c,...cierre(y,t,yo||x.who)}:c;
    }));
  $("f-save").disabled=false;$("f-save").textContent=texto;
  if(!ok){$("dt").textContent="No se guardó, intenta otra vez";$("dlg").scrollTop=0;return}
  if(nueva)guardaBorrador(de,null);
  listoForm=true;$("dlg").close();
  if(nueva)celebra({tipo:"guardar",titulo:title,who:de,grande:"¡Meta guardada!"});else sonar.avance();
};
const recupera=id=>write(()=>db.doc("goals/"+id).recuperar());
$("f-del").onclick=async()=>{
  const g=goals.find(x=>x.id===editId);
  listoForm=true;$("dlg").close();if(!g)return;
  sonar.cerrar();
  // La meta y su foto quedan en la papelera, no se vacían.
  if(await write(()=>db.doc("goals/"+g.id).tirar()))aviso("Meta en la papelera",()=>recupera(g.id));
};

// Pestañas, deslizar y tocar el año
const ir=w=>{if(w&&w!==who){setWho(w);sonar.elegir(orden.indexOf(w));scrollTo({top:0,behavior:Fiesta.quieto.matches?"auto":"smooth"})}};
$("tabs").onclick=e=>ir(e.target.closest("button")?.dataset.w);
{
  let x0,y0,t0,vale=false;const m=document.querySelector("main");
  m.addEventListener("touchstart",e=>{const t=e.touches[0];x0=t.clientX;y0=t.clientY;t0=Date.now();vale=e.touches.length===1&&x0>24&&x0<innerWidth-24&&!e.target.closest("input")},{passive:true});
  m.addEventListener("touchend",e=>{
    const t=e.changedTouches[0],dx=t.clientX-x0;
    if(vale&&Math.abs(dx)>70&&Math.abs(t.clientY-y0)<40&&Date.now()-t0<600)ir(orden[orden.indexOf(who)-Math.sign(dx)]);
  },{passive:true});
  let ult=-1;
  const toca=e=>{const r=$("year").getBoundingClientRect(),k=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)),i=Math.floor(k*12);if(i===ult)return;ult=i;sonar.gota(k);Fiesta.gotas(e.clientX,e.clientY)};
  $("year").onpointerdown=e=>{ult=-1;toca(e)};
  $("year").onpointermove=e=>{if(e.buttons)toca(e)};
}
const bocina=()=>{
  const s=Fiesta.sonido;
  $("snd").innerHTML=icon("M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"+(s?"M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11":"M16 9.5l5 5M21 9.5l-5 5"));
  $("snd").setAttribute("aria-label","Sonido");$("snd").setAttribute("aria-pressed",s);
};
$("snd").onclick=()=>{Fiesta.alternar();bocina();if(Fiesta.sonido)sonar.toque()};
bocina();
// El 31 cuenta los segundos; al cambiar el día la pantalla se pone al día sola.
let relojT,diaVisto;
function faltan(){
  clearTimeout(relojT);
  const hoy=new Date(),va=new Date(2027,0,1)-hoy,dias=x=>Math.ceil((x-hoy)/864e5),a=dias(new Date(2027,0,1)),b=dias(new Date(2028,0,1));
  const s=Math.ceil(va/1e3),reloj=[s/3600|0,(s/60|0)%60,s%60].map(x=>String(x).padStart(2,"0")).join(":");
  $("days").textContent=a>0?(a===1?`2027 empieza en ${reloj}`:`Faltan ${a} días para 2027`):b>0?(b===1?"Último día de 2027":`Quedan ${b} días de 2027`):"El 2027 ya terminó";
  relojT=setTimeout(faltan,a===1?hoy.getMilliseconds()?1e3-hoy.getMilliseconds()+5:1e3:new Date(hoy.getFullYear(),hoy.getMonth(),hoy.getDate()+1)-hoy+50);
  const antes=diaVisto;diaVisto=dia();
  if(antes&&antes!==diaVisto&&loaded){render();saluda()}
}
// Si están adentro cuando empieza el año, la celebración llega sola.
function saluda(){if(libre()&&!document.hidden)X.estreno();else setTimeout(saluda,1500)}
faltan();
// Al bajar, el botón se encoge para no tapar las metas.
{let y=0;addEventListener("scroll",()=>{const v=scrollY;if(Math.abs(v-y)<12)return;document.body.classList.toggle("corre",v>y&&v>120);y=v},{passive:true})}
addEventListener("hashchange",()=>location.reload());

// Arranque
function noData(title,text){
  if(loaded)return;
  $("sum").textContent="Sin conexión con las metas";
  $("state").innerHTML="<b></b><span></span>";
  $("state").firstChild.textContent=title;$("state").lastChild.textContent=text;$("state").hidden=false;
}
$("share").onclick=async()=>{
  const url=Nube.enlace();
  try{
    if(navigator.share)await navigator.share({title:"Nuestras metas 2027",url});
    else{await navigator.clipboard.writeText(url);aviso("Enlace copiado",null,2500)}
  }catch(e){if(e.name!=="AbortError")prompt("Copia el enlace:",url)}
};
function sinLlave(){
  noData("Entra al espacio de la familia","Diana, Liz y Abelis comparten un solo espacio. Se entra con el enlace familiar completo, que es más largo que este.");
  $("sum").textContent="Metas de la familia";
  const d=document.createElement("div");d.className="puerta";
  d.innerHTML=`<form><label for="pega">Ya me enviaron el enlace</label><input id="pega" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Pégalo aquí"><p id="pega-mal" role="alert" hidden></p><button class="save">Entrar</button></form>
  <div><b>Todavía no tenemos espacio</b><p>Lo crea una sola persona y después se lo envía a los otros dos.</p><button type="button" class="otra">Crear espacio familiar</button></div>`;
  $("state").append(d);
  const mal=t=>{$("pega-mal").textContent=t;$("pega-mal").hidden=!t};
  d.querySelector("form").onsubmit=e=>{
    e.preventDefault();
    const m=$("pega").value.match(/k=([a-f0-9]{64})(?![a-f0-9])/i);
    if(!m){mal("Ese no es el enlace completo. Pide que te lo envíen con el botón Compartir de la app.");return}
    location.hash="k="+m[1].toLowerCase();
  };
  const b=d.querySelector(".otra");
  b.onclick=async()=>{
    b.disabled=true;b.textContent="Creando…";
    try{await Nube.crear();warn("");listo()}
    catch{b.disabled=false;b.textContent="Crear espacio familiar";warn("No se pudo crear el espacio. Revisa tu conexión e intenta otra vez.")}
  };
}
function listo(){
  noData("Tu espacio está listo","Envía este enlace a los otros dos por WhatsApp. Guárdalo también en tu chat: es la llave para entrar desde otro celular.");
  $("sum").textContent="Metas de la familia";
  const d=document.createElement("div");d.className="puerta";
  d.innerHTML='<button type="button" class="save">Enviar enlace familiar</button><button type="button" class="otra">Ver las metas</button>';
  $("state").append(d);
  d.children[0].onclick=()=>$("share").click();
  d.children[1].onclick=start;
}
const nada=()=>Promise.reject(new Error("sin conexión")),SINDB={doc:()=>({set:nada,update:nada,delete:nada}),foto:()=>({get:nada,set:nada,delete:nada})};
const A={$,icon,cats,people,tres,corto,months,num,cifra,pct,hecha,mine,media,partesDe,suma,racha,dia,recupera,aplausos,guarda,lee,write,cambiar,sumarParte,aviso,render,novedades,
  get goals(){return goals},get otros(){return otros},get db(){return db||SINDB},get tirados(){return tirados},get vivo(){return vivo},get who(){return who},get loaded(){return loaded},
  get yo(){return yo},set yo(w){yo=w;guarda("metas-yo",w)},setWho,camara};
const X=Extras(A),J=A.juegos=Juegos(A,X);
async function start(){
  const w=lee("metas-who");
  setWho(isWho(w)?w:yo||"abelis");
  if(!Nube.llave()){sinLlave();return}
  X.entrada();
  // Lo último visto en este celular sale al instante, y también sin internet.
  const c=copia();
  if(c&&!loaded)reparte(c);
  conectar();
}
const reparte=t=>{goals=t.filter(x=>!x.tipo);otros=t.filter(x=>x.tipo);loaded=true;$("add").disabled=false;render()};
const deQuien=()=>Nube.llave()?.slice(0,8);
function copia(){try{const c=JSON.parse(lee("metas-copia"));return c.de===deQuien()&&Array.isArray(c.t)?c.t:null}catch{return null}}
let copiaT;
function guardaCopia(t){
  clearTimeout(copiaT);
  copiaT=setTimeout(()=>{
    const pon=l=>localStorage.setItem("metas-copia",JSON.stringify({de:deQuien(),t:l}));
    // Si no caben, se guardan sin las fotos pequeñas.
    try{pon(t)}catch{try{pon(t.map(({mini,...x})=>x))}catch{}}
  },600);
}
const SIN="Sin conexión. Ves lo último que se guardó.";
let conectando=false;
async function conectar(){
  if(conectando||vivo)return;
  conectando=true;
  const lost=()=>loaded?warn(SIN):noData("No pudimos cargar las metas","Revisa que tengas internet y que hayas abierto el enlace completo.");
  const timer=setTimeout(lost,10000),abre=Nube.abrir();
  conexion=Promise.race([abre,new Promise((_,no)=>setTimeout(no,20000))]);conexion.catch(()=>{});
  try{db=await abre}catch{clearTimeout(timer);conectando=false;lost();return}
  conexion=Promise.resolve();
  $("share").hidden=false;
  db.collection("goals").onSnapshot(snap=>{
    if(snap.metadata?.fromCache&&!snap.docs.length&&!vivo)return;
    clearTimeout(timer);
    const t=snap.docs.map(d=>({...d.data(),id:d.id})),primera=!vivo;
    if(primera)warn("");
    vivo=true;conectando=false;
    tirados=(snap.tirados||[]).map(d=>({...d.data(),id:d.id,tirada:d.t})).filter(x=>!x.tipo&&x.title).sort((a,b)=>b.tirada-a.tirada);
    reparte(t);guardaCopia(t);
    (primera?X.abre().then(novedades):novedades()).then(J.llega);
  },()=>{clearTimeout(timer);vivo=conectando=false;lost()});
}
addEventListener("offline",()=>{if(loaded)warn(SIN)});
addEventListener("online",()=>{if($("warn").textContent===SIN)warn("");if(Nube.llave())conectar()});
document.addEventListener("visibilitychange",()=>{if(!document.hidden){faltan();alDia();if(Nube.llave())conectar();if(loaded){render();novedades()}}});

// Al abrir o volver, si hay una versión nueva publicada, se recarga sola. Nunca en medio de algo.
const version=t=>(t.match(/\w+\.js\?v=\d+/g)||[]).join();
const ocupado=()=>guardando||Fiesta.abierta||!$("toast").hidden||$("pega")?.value||document.querySelector("dialog[open],.capa")||document.activeElement?.matches("input,textarea,select");
async function alDia(){
  try{
    const r=await fetch(location.pathname+location.search,{cache:"reload"});
    if(!r.ok)return;
    const nueva=version(await r.text()),esta=version([...document.scripts].map(s=>s.getAttribute("src")||"").join(" "));
    if(!nueva||nueva===esta||ocupado()||sessionStorage.getItem("metas-version")===nueva)return;
    sessionStorage.setItem("metas-version",nueva);location.reload();
  }catch{}
}
// El botón "atrás" del celular cierra lo que esté encima; solo sale de la app cuando no hay nada abierto.
{
  const arriba=()=>{
    if(!$("fiesta").hidden)return Fiesta.cierra;
    const d=$("dlg").open?$("dlg"):$("hoja").open?$("hoja"):null;
    if(d)return()=>d.close();
    const c=[...document.querySelectorAll(".capa:not(.sale)")].pop()||(A.yo?document.querySelector('#intro[role="dialog"]:not(.sale)'):null);
    return c&&(()=>c.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape"})));
  };
  let puesto=!!history.state?.capa,volviendo=false;
  const cuida=()=>{
    const hay=!!arriba();
    if(volviendo||hay===puesto)return;
    puesto=hay;
    if(hay)history.pushState({capa:1},"");else{volviendo=true;history.back()}
  };
  addEventListener("popstate",()=>{
    puesto=false;
    if(volviendo)volviendo=false;else arriba()?.();
    cuida();
  });
  const o=new MutationObserver(cuida);
  o.observe(document.body,{childList:true});
  for(const id of["fiesta","dlg","hoja"])o.observe($(id),{attributes:true,attributeFilter:["hidden","open"]});
}
start();alDia();
// Deja una copia de la app en el celular para abrirla sin internet.
if(location.protocol==="https:"&&navigator.serviceWorker)addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
}
