// Lo que rodea a las metas: identidad, fotos, cápsula, resumen, estreno e instalación.
window.Extras=A=>{
const {$,icon,tres,corto,months,num,cifra,pct,hecha,mine,media,suma,guarda,lee}=A,{sonar}=Fiesta;
const equis="M6 6l12 12M18 6L6 18",sobre="M3 6h18v13H3zM3 7l9 7 9-7",libro="M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.500 9.500h.010",play="M8 5l11 7-11 7z",baja="M12 4v11M7 11l5 5 5-5M5 20h14",flecha="M9 5l7 7-7 7",rejilla="M4 4h16v16H4zM12 4v16M4 12h16",balota="M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8z";
const signo={bingo:balota,dijo:"M4 5h16v11H11l-4 4v-4H4zM9.800 9a2.200 2.200 0 1 1 2.800 2.100v.700M12.500 13.600h.010"};
const crea=(html,cl)=>{const d=document.createElement("div");if(cl)d.className=cl;d.innerHTML=html;return d};
const esc=t=>String(t??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const cuantos=(n,uno,mas)=>`${num(n)} ${n===1?uno:mas}`;
const mia=id=>A.goals.find(g=>g.id===id);
const quieta=()=>Fiesta.quieto.matches;
const esIOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const puesta=()=>matchMedia("(display-mode:standalone)").matches||navigator.standalone===true;
const apertura=()=>new Date(2027,11,31);
const faltan=()=>Math.ceil((apertura()-Date.now())/864e5);

// Pantallas completas y hoja
const tapa=()=>{const hay=!!document.querySelector(".capa,#intro");document.querySelectorAll("body>header,body>main,body>.dock").forEach(e=>e.inert=hay)};
function saca(el,ms){el.classList.add("sale");setTimeout(()=>{el.remove();tapa()},quieta()?0:ms)}
function capa(clase,titulo,who,html,alCerrar){
  const antes=document.activeElement,el=crea(html,"capa "+clase);
  el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label",titulo);el.tabIndex=-1;
  if(who)el.dataset.who=who;
  let vivo=true;
  const cierra=()=>{if(!vivo)return;vivo=false;alCerrar?.();sonar.cerrar();saca(el,260);antes?.focus?.({preventScroll:true})};
  el.addEventListener("keydown",e=>{if(e.key==="Escape"){e.stopPropagation();cierra()}});
  el.addEventListener("click",e=>{if(e.target.closest("[data-x]"))cierra()});
  document.body.append(el);tapa();el.focus({preventScroll:true});sonar.abrir();
  return {el,cierra,get vivo(){return vivo}};
}
const cab=t=>`<div class="fh"><h2>${esc(t)}</h2><button data-x aria-label="Cerrar">${icon(equis)}</button></div>`;
function hoja(titulo,arma){
  const d=$("hoja"),cierra=()=>{if(d.open)d.close()};
  d.replaceChildren(crea(`<div class="fh"><h2 id="ht" tabindex="-1">${esc(titulo)}</h2><button type="button" aria-label="Cerrar">${icon(equis)}</button></div>`,"hj"));
  d.querySelector(".fh button").onclick=()=>{sonar.cerrar();cierra()};
  d.firstChild.append(arma(cierra));
  d.onclick=e=>{if(e.target===d)cierra()};
  if(!d.open)d.showModal();
  $("ht").focus();sonar.abrir();
}

// Quién usa este celular
let pide=null;
function quien(){
  return pide||=new Promise(listo=>{
    const el=crea(`<header><h2>¿Quién eres?</h2><p>Así cada celebración llega a quien toca.</p></header>`+tres.map(([w,n],i)=>`<button class="franja" data-who="${w}" style="--n:${i}">${n}${icon(flecha)}</button>`).join(""),"elige");
    el.id="intro";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label","¿Quién eres?");
    const fin=()=>{pide=null;saca(el,650);setTimeout(()=>listo(A.yo),quieta()?0:660)};
    el.onclick=e=>{const b=e.target.closest(".franja");if(!b||el.classList.contains("sale"))return;
      A.yo=b.dataset.who;sonar.elegir(tres.findIndex(p=>p[0]===A.yo));fin();A.render()};
    el.onkeydown=e=>{if(e.key==="Escape"&&A.yo)fin()};
    document.body.append(el);tapa();el.querySelector(".franja").focus({preventScroll:true});
  });
}
let primera=null;
function entrada(){
  if(!A.yo){primera=quien().then(w=>{if(w)A.setWho(w)});return}
  try{if(sessionStorage.getItem("metas-entrada"))return;sessionStorage.setItem("metas-entrada","1")}catch{return}
  if(quieta())return;
  const el=crea(tres.map(([w,n],i)=>`<div class="franja" data-who="${w}" style="--n:${i}">${n}</div>`).join(""));
  el.id="intro";el.setAttribute("aria-hidden","true");
  const sale=()=>{if(!el.classList.contains("sale"))saca(el,620)};
  el.onclick=sale;document.body.append(el);setTimeout(sale,1000);
  primera=new Promise(r=>setTimeout(r,1650));
}

// Estreno de Año Nuevo
function estreno(){
  const h=new Date();
  if(!A.yo||h.getFullYear()!==2027||h.getMonth()||h.getDate()>7||lee("metas-estreno")==="2027")return;
  const n=corto(A.yo),l=[...mine(A.yo),...mine("todos")].slice(0,7);
  return new Promise(fin=>{
    const c=capa("estreno","Estreno de tu 2027",A.yo,`<h2>${n}, tu 2027 está listo</h2><p style="--n:1">${l.length?`Adentro te esperan ${cuantos(l.length,"meta","metas")}.`:"Hoy empieza tu primera meta."} Sube el volumen.</p><button class="save">Abrir mi 2027</button>`,()=>{Fiesta.parar();fin()});
    c.el.querySelector(".save").onclick=()=>{
      guarda("metas-estreno","2027");sonar.gala();Fiesta.fuegos(14);
      c.el.innerHTML=`<h2>Feliz 2027, ${n}</h2><p style="--n:2">${l.length?"Esto es lo que vas a lograr:":"El año entero es tuyo."}</p>${l.length?`<ul>${l.map((g,i)=>`<li style="--n:${i}">${esc(g.title)}</li>`).join("")}</ul>`:""}<button class="save" data-x>Empezar</button>`;
      c.el.querySelector(".save").focus({preventScroll:true});
    };
  });
}
async function abre(){await primera;await estreno()}

// Fotos
const lienzo=(im,lado)=>{const k=Math.min(1,lado/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement("canvas");
  c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));
  const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);return c};
function achica(im,lado,tope){
  for(let l=lado;l>60;l*=.82){const c=lienzo(im,l);for(let q=.82;q>.45;q-=.12){const s=c.toDataURL("image/jpeg",q);if(s.length<tope)return s}}
  throw 0;
}
function foto(g){
  const id=g.id,f=document.createElement("input");
  f.type="file";f.accept="image/*";f.hidden=true;document.body.append(f);
  f.oncancel=()=>f.remove();
  f.onchange=async()=>{
    const a=f.files[0];f.remove();if(!a)return;
    A.aviso("Guardando la foto…",null,60000);
    let img,mini;const u=URL.createObjectURL(a);
    try{const im=new Image();im.src=u;await im.decode();img=achica(im,900,90000);mini=achica(im,300,20000)}
    catch{sonar.error();A.aviso("Esa imagen no se pudo abrir. Prueba con otra.");return}
    finally{URL.revokeObjectURL(u)}
    if(!await A.write(()=>A.db.foto(id).set({img,de:A.yo||"",at:Date.now()}))||!mia(id)||!await A.cambiar(mia(id),()=>({mini,fotoAt:Date.now()}))){A.aviso("La foto no se guardó.");return}
    sonar.guardar();Fiesta.lanza(60);A.aviso("Foto guardada en el álbum",null,3500);
    if(document.querySelector(".capa.fotos"))pintaAlbum();
  };
  f.click();
}
const cuando=t=>t?new Date(t).toLocaleDateString("es-CO",{day:"numeric",month:"long",year:"numeric"}):"";
function verFoto(g){
  const id=g.id,c=capa("foto","Foto del logro",g.who,`<div class="in"><div class="fh"><h2>${esc(g.title)}</h2><button data-x aria-label="Cerrar">${icon(equis)}</button></div><img alt="Foto de ${esc(g.title)}" src="${esc(g.mini)}"><div><p class="nota" style="margin:0 0 14px;text-align:center">${g.who==="todos"?"Los tres":corto(g.who)}${g.doneAt?", "+cuando(g.doneAt):""}</p><div class="fila"><button data-cambia>Cambiar foto</button><button data-quita>Quitar foto</button></div></div></div>`);
  A.db.foto(id).get().then(d=>{if(d?.img&&c.vivo)c.el.querySelector("img").src=d.img}).catch(()=>{});
  c.el.querySelector("[data-cambia]").onclick=()=>{const x=mia(id);if(x)foto(x);c.cierra()};
  c.el.querySelector("[data-quita]").onclick=()=>hoja("¿Quitar esta foto?",cierra=>{
    const d=crea(`<p>Se borra del álbum de los tres y no se puede recuperar. La meta queda igual.</p><button class="save">Quitar foto</button><button class="otro">Dejarla</button>`,"hj");d.style.padding=0;
    const [si,no]=d.querySelectorAll("button");no.onclick=cierra;
    si.onclick=async()=>{const x=mia(id);cierra();c.cierra();if(x&&await A.cambiar(x,()=>({mini:"",fotoAt:0}))){await A.write(()=>A.db.foto(id).delete());A.aviso("Foto borrada",null,3500);pintaAlbum()}};
    return d});
}
const conFoto=()=>A.goals.filter(g=>g.mini).sort((a,b)=>(b.fotoAt||0)-(a.fotoAt||0));
function pintaAlbum(){
  const el=document.querySelector(".capa.fotos .cuerpo");if(!el)return;
  const l=conFoto();
  el.innerHTML=l.length?`<div class="album">${l.map((g,i)=>`<button data-who="${g.who}" data-id="${esc(g.id)}" style="--n:${i}"><img alt="" src="${esc(g.mini)}">${esc(g.title)}<small>${g.who==="todos"?"Los tres":corto(g.who)}</small></button>`).join("")}</div>`
    :`<p style="font-size:18px;margin:0 0 8px;font-weight:600">Aquí va a quedar el 2027 en fotos.</p><p class="nota" style="margin:0">Cuando cumplan una meta, toquen “Foto” debajo de ella y elijan la imagen de ese momento.</p>`;
}
function album(){
  const c=capa("fotos","Álbum",null,`<div class="in">${cab("Álbum")}<div class="cuerpo"></div></div>`);
  pintaAlbum();
  c.el.querySelector(".cuerpo").onclick=e=>{const b=e.target.closest("[data-id]"),g=b&&mia(b.dataset.id);if(g)verFoto(g)};
}

// Aportes a metas de los tres
function aporte(g){
  const id=g.id,total=g.total||10;
  hoja("Aportar a "+g.title,cierra=>{
    const bonito=n=>{const p=10**Math.floor(Math.log10(Math.max(n,1)));return Math.max(1,Math.round(n/p)*p)};
    const rap=[...new Set([.01,.05,.1].map(k=>bonito(total*k)))],mio=Number(g.partes?.[A.yo])||0,resto=Math.max(0,total-suma(g));
    const d=crea(`<div class="trio">${tres.map(([w,n])=>`<span data-who="${w}">${n}<em>${num(Number(g.partes?.[w])||0)}</em></span>`).join("")}</div>
      <p>${resto?`Llevan ${num(suma(g))} de ${num(total)}. Faltan ${num(resto)}.`:`Llegaron a ${num(total)}.`}</p>
      <div class="rap">${rap.map(n=>`<button type="button" data-n="${n}">+${num(n)}</button>`).join("")}</div>
      <label class="f"><span>Otra cantidad</span><input inputmode="decimal" autocomplete="off" maxlength="15" enterkeyhint="done"></label>
      <button class="save">Aportar</button><button type="button" class="otro">Corregir mi total</button>`,"hj");d.style.padding=0;
    const inp=d.querySelector("input"),ok=d.querySelector(".save"),otro=d.querySelector(".otro");let fijo=false;
    const va=(n,f)=>{cierra();const x=mia(id);if(x)A.sumarParte(x,n,f)};
    d.querySelector(".rap").onclick=e=>{const b=e.target.closest("button");if(b)va(+b.dataset.n)};
    ok.onclick=()=>{const n=cifra(inp.value);if(!fijo&&!(n>0)||!inp.value.trim()){sonar.error();inp.focus();return}va(n,fijo)};
    inp.onkeydown=e=>{if(e.key==="Enter")ok.click()};
    otro.onclick=()=>{fijo=true;otro.hidden=d.querySelector(".rap").hidden=true;d.querySelector(".f span").textContent="Tu total hasta hoy";inp.value=String(mio).replace(".",",");ok.textContent="Guardar mi total";inp.focus();inp.select()};
    return d});
}

// Cápsula del tiempo
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))),de64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function clave(pin,sal){
  const k=await crypto.subtle.importKey("raw",new TextEncoder().encode(pin),"PBKDF2",false,["deriveKey"]);
  return crypto.subtle.deriveKey({name:"PBKDF2",hash:"SHA-256",salt:sal,iterations:250000},k,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
}
async function cifraCarta(t,pin){
  const sal=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),k=await clave(pin,sal);
  let s="";for(const x of new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv},k,new TextEncoder().encode(t))))s+=String.fromCharCode(x);
  return {sal:b64(sal),iv:b64(iv),dat:btoa(s)};
}
const abreCarta=async(c,pin)=>new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:de64(c.iv)},await clave(pin,de64(c.sal)),de64(c.dat)));
const carta=w=>A.otros.find(o=>o.id==="carta-"+w);
const dibujo=`<svg class="sobre" viewBox="0 0 240 160" aria-hidden="true"><rect class="cu" x="10" y="34" width="220" height="122" rx="14"/><path class="so" d="M14 38h212l-98 62q-8 5-16 0z"/><circle class="la" cx="120" cy="84" r="21"/></svg>`;
async function capsula(){
  if(!A.yo&&!await quien())return;
  const yo=A.yo;let reloj;
  const c=capa("capsula","Cápsula del tiempo",yo,`<div class="in">${cab("Cápsula del tiempo")}<div class="cuerpo" style="display:grid;gap:20px"></div></div>`,()=>clearInterval(reloj));
  const q=s=>c.el.querySelector(s),pon=h=>{clearInterval(reloj);q(".cuerpo").innerHTML=h;c.el.scrollTop=0};
  const trio=()=>`<div class="trio">${tres.map(([w,n])=>`<span data-who="${w}">${n}<em>${carta(w)?"Carta sellada":"Aún no escribe"}</em></span>`).join("")}</div>`;
  function escribir(){
    const vieja=!!carta(yo);
    pon(`<p style="margin:0;font-size:18px;font-weight:600">${corto(yo)}, escríbele a tu yo de diciembre. La carta se abre el 31 de diciembre de 2027.</p>
      <textarea maxlength="4000" aria-label="Tu carta" placeholder="Querido yo del futuro…"></textarea>
      <label class="pin">PIN para cerrarla (opcional)<input type="password" inputmode="numeric" maxlength="8" autocomplete="off" placeholder="4 a 8 números"></label>
      <p class="nota" style="margin:0">Con PIN la carta se guarda cifrada; con 8 números queda mejor protegida. Si lo olvidas, la carta no se puede recuperar. Sin PIN queda sellada en la app, pero no protegida.</p>
      <button class="save">Sellar mi carta</button>${vieja?`<button class="otro">Dejar la que ya sellé</button>`:""}`);
    const t=q("textarea"),p=q(".pin input"),b=q(".save");
    t.value=lee("metas-borrador-"+yo)||"";t.oninput=()=>guarda("metas-borrador-"+yo,t.value);
    p.oninput=()=>p.value=p.value.replace(/\D/g,"");
    if(vieja)q(".otro").onclick=sellada;
    b.onclick=async()=>{
      if(!t.value.trim()){sonar.error();t.focus();return}
      if(p.value&&p.value.length<4){sonar.error();A.aviso("El PIN necesita al menos 4 números.");p.focus();return}
      b.disabled=true;b.textContent="Sellando…";
      const base={tipo:"carta",de:yo,at:Date.now()};let bien=false;
      try{const d=p.value?{...base,...await cifraCarta(t.value.trim(),p.value)}:{...base,texto:t.value.trim()};bien=await A.write(()=>A.db.doc("goals/carta-"+yo).set(d))}catch{sonar.error()}
      if(!bien){b.disabled=false;b.textContent="Sellar mi carta";A.aviso("No se pudo sellar. Tu texto sigue aquí.");return}
      guarda("metas-borrador-"+yo,"");
      if(!c.vivo)return;
      sellada();c.el.classList.add("sellando");sonar.sello();setTimeout(()=>c.vivo&&Fiesta.lanza(70),quieta()?0:1000);
    };
  }
  function sellada(){
    pon(`${dibujo}<p style="margin:0;text-align:center;font:800 24px/1.25 Unbounded,sans-serif">Tu carta está sellada</p><div class="cuenta" role="timer"></div>${trio()}<button class="otro">Escribir otra</button>`);
    const pinta=()=>{let s=Math.max(0,Math.floor((apertura()-Date.now())/1000));if(!s){lista();return}
      q(".cuenta").innerHTML=[[Math.floor(s/86400),"días"],[Math.floor(s/3600)%24,"horas"],[Math.floor(s/60)%60,"min"],[s%60,"seg"]].map(([n,t])=>`<div><b>${n}</b>${t}</div>`).join("")};
    reloj=setInterval(pinta,1000);pinta();
    q(".otro").onclick=()=>hoja("¿Escribir otra carta?",cierra=>{
      const d=crea(`<p>La nueva reemplaza la que ya sellaste. La anterior se conserva hasta que selles la nueva.</p><button class="save">Escribir otra</button><button class="otro">Dejarla así</button>`,"hj");d.style.padding=0;
      const [si,no]=d.querySelectorAll("button");si.onclick=()=>{cierra();escribir()};no.onclick=cierra;return d});
  }
  function lista(){
    const k=carta(yo);
    if(!k){pon(`${dibujo}<p style="margin:0;font-size:18px;font-weight:600;text-align:center">Este año no sellaste una carta.</p>${trio()}`);return}
    pon(`${dibujo}<p style="margin:0;text-align:center;font:800 24px/1.25 Unbounded,sans-serif">Llegó el día, ${corto(yo)}</p>${k.dat?`<label class="pin">Tu PIN<input type="password" inputmode="numeric" maxlength="8" autocomplete="off"></label>`:""}<button class="save">Abrir mi carta</button>`);
    q(".save").onclick=async e=>{
      const b=e.currentTarget;b.disabled=true;let t;
      try{t=k.dat?await abreCarta(k,q(".pin input").value):k.texto}catch{b.disabled=false;sonar.error();A.aviso("Ese PIN no abre la carta. Intenta otra vez.");return}
      sonar.carta();Fiesta.lanza(140);
      pon(`<p style="margin:0;font-weight:600">La escribiste el ${cuando(k.at)}</p><p class="papelito">${esc(t)}</p>`);
    };
  }
  faltan()<=0?lista():carta(yo)?sellada():escribir();
}

// Resumen del año
const nombreAno=()=>{const h=new Date();return h>=new Date(2027,11,1)?"Nuestro 2027":"Nuestro año hasta hoy"};
function laminas(){
  const G=A.goals,ok=G.filter(hecha),L=[],p=(t,n=0,c="chico")=>`<p class="${c}" style="--n:${n}">${t}</p>`;
  L.push(["todos",p("Diana, Liz y Abelis")+p(nombreAno(),1,"titu")+p("Toca para seguir. Mantén el dedo para pausar.",3)]);
  L.push(["liz",p("Entre los tres escribieron")+p(num(G.length),1,"enorme")+p(G.length===1?"meta para el 2027":"metas para el 2027",2)]);
  if(ok.length)L.push(["diana",p("Ya cumplieron")+p(num(ok.length),1,"enorme")+p(ok.length===1?`“${esc(ok[0].title)}”`:`La más reciente: “${esc([...ok].sort((a,b)=>(b.doneAt||0)-(a.doneAt||0))[0].title)}”`,2),"fiesta"]);
  if(tres.some(([w])=>media(mine(w))))L.push(["todos",p("Así va cada uno",0,"titu")+`<div class="fila3">${tres.map(([w,n],i)=>{const m=media(mine(w));return `<div data-who="${w}" style="--h:${m};--n:${i}"><b>${m} %</b>${n}</div>`}).join("")}</div>`]);
  const meses={};for(const g of ok)if(g.doneAt){const m=new Date(g.doneAt).getMonth();meses[m]=(meses[m]||0)+1}
  const mejor=Object.entries(meses).sort((a,b)=>b[1]-a[1])[0];
  if(mejor)L.push(["abelis",p("El mes con más logros")+p(months[mejor[0]],1,"titu")+p(cuantos(mejor[1],"meta cumplida","metas cumplidas"),2)]);
  const dd=G.reduce((s,g)=>s+(g.dias||[]).length,0);
  if(dd)L.push(["liz",p("Día a día sumaron")+p(num(dd),1,"enorme")+p(dd===1?"día marcado":"días marcados",2)]);
  const eq=mine("todos").sort((a,b)=>pct(b)-pct(a))[0];
  if(eq&&pct(eq))L.push(["todos",p("Juntos")+p(esc(eq.title),1,"titu")+p(`${num(suma(eq))} de ${num(eq.total||10)}`,2)]);
  const f=conFoto().slice(0,4);
  if(f.length)L.push(["diana",p("Momentos que quedaron",0,"titu")+`<div class="collage" style="--n:1">${f.map(g=>`<img alt="${esc(g.title)}" src="${esc(g.mini)}">`).join("")}</div>`]);
  const m=A.otros.filter(o=>o.tipo==="aplauso"&&o.msg).sort((a,b)=>b.at-a.at).slice(0,3);
  if(m.length)L.push(["abelis",p("Lo que se dijeron",0,"titu")+`<div class="frases" style="--n:1">${m.map(o=>`<p>${esc(o.emo)} ${esc(o.msg)}<small>${corto(o.de)}</small></p>`).join("")}</div>`]);
  L.push(["todos",p(ok.length?"Esto lo hicieron los tres":"El año apenas empieza",0,"titu")+`<button style="--n:1" data-comparte>Compartir imagen</button><button style="--n:2" data-otra>Ver otra vez</button>`,"fin"]);
  return L;
}
function historia(){
  if(!A.goals.length){A.aviso("Agreguen la primera meta y aquí se arma el resumen.",null,4000);return}
  const L=laminas();let i=-1,k=0,ult=0,pausa=false,baja0=0,rafa,imagen;
  const c=capa("cuento",nombreAno(),"todos",`<div class="pro" aria-hidden="true">${"<i></i>".repeat(L.length)}</div><button class="x" data-x aria-label="Cerrar">${icon(equis)}</button><div class="lam" aria-live="polite"></div>`,()=>cancelAnimationFrame(rafa));
  const el=c.el,marcas=el.querySelectorAll(".pro i");
  const va=n=>{
    if(n<0)n=0;if(n>=L.length||n===i)return;
    i=n;k=0;el.dataset.who=L[i][0];
    const v=el.querySelector(".lam"),x=v.cloneNode(false);x.innerHTML=L[i][1];v.replaceWith(x);
    marcas.forEach((m,j)=>m.style.setProperty("--k",j<i?1:0));
    sonar.pop(i);if(L[i][2]==="fiesta")Fiesta.lanza(110);
    if(L[i][2]==="fin"){imagen=postal();x.querySelector("[data-comparte]").onclick=()=>comparte(imagen);x.querySelector("[data-otra]").onclick=()=>va(0)}
  };
  const anda=t=>{
    const dt=Math.min(100,t-(ult||t));ult=t;
    if(!pausa&&!quieta()&&!document.hidden&&i<L.length-1){k+=dt/5200;marcas[i].style.setProperty("--k",Math.min(1,k));if(k>=1)va(i+1)}
    if(c.vivo)rafa=requestAnimationFrame(anda);
  };
  el.onpointerdown=e=>{if(e.target.closest("button"))return;pausa=true;baja0=performance.now()};
  el.onpointerup=e=>{if(!pausa)return;pausa=false;if(performance.now()-baja0<320)va(i+(e.clientX<innerWidth*.3?-1:1))};
  el.onpointercancel=()=>pausa=false;el.oncontextmenu=e=>e.preventDefault();
  el.addEventListener("keydown",e=>{if(e.target.closest("button")&&e.key===" ")return;if(e.key==="ArrowRight"||e.key===" ")va(i+1);if(e.key==="ArrowLeft")va(i-1)});
  va(0);rafa=requestAnimationFrame(anda);
}
async function postal(){
  await Promise.all(["800 300px Unbounded","600 40px Unbounded","600 40px Figtree"].map(f=>document.fonts.load(f,"2027").catch(()=>{})));
  const v=document.createElement("canvas"),W=v.width=1080,H=v.height=1920,x=v.getContext("2d"),color={diana:"#ff6a5c",liz:"#ffc526",abelis:"#5b7dff"},tinta={diana:"#2b0603",liz:"#2b1c00",abelis:"#ffffff"};
  x.fillStyle="#2a1650";x.fillRect(0,0,W,H);
  const cabe=(t,peso,max,w,fam="Unbounded")=>{let s=max;do{x.font=`${peso} ${s}px ${fam},sans-serif`;s-=4}while(x.measureText(t).width>w&&s>20)};
  x.fillStyle="#fff";cabe(nombreAno(),600,64,900);x.fillText(nombreAno(),90,210);
  x.font="800 320px Unbounded,sans-serif";const ancho=x.measureText("2027").width;
  x.save();x.translate(90,620);x.scale(900/ancho,1);const g=x.createLinearGradient(0,0,0,-240);
  [["abelis",0],["abelis",.33],["liz",.33],["liz",.66],["diana",.66],["diana",1]].forEach(([w,p])=>g.addColorStop(p,color[w]));
  x.fillStyle=g;x.fillText("2027",0,0);x.restore();
  const ok=A.goals.filter(hecha).length;
  x.fillStyle="#fff";x.font="800 150px Unbounded,sans-serif";x.fillText(String(ok),90,870);
  const an=x.measureText(String(ok)).width;x.font="600 46px Figtree,sans-serif";x.fillText(ok===1?"meta cumplida":"metas cumplidas",120+an,815);x.fillText(`de ${A.goals.length} entre los tres`,120+an,872);
  tres.forEach(([w,n],i)=>{const m=media(mine(w)),y=980+i*230;
    x.fillStyle="rgba(255,255,255,.12)";x.beginPath();x.roundRect(90,y,900,190,44);x.fill();
    x.save();x.clip();x.fillStyle=color[w];x.fillRect(90,y,900*Math.max(.02,m/100),190);x.restore();
    const enc=m>62;x.fillStyle=enc?tinta[w]:"#fff";
    x.fillStyle=m>30?tinta[w]:"#fff";x.font="600 54px Unbounded,sans-serif";x.fillText(n,130,y+115);
    x.fillStyle=m>92?tinta[w]:"#fff";x.textAlign="right";x.fillText(m+" %",950,y+115);x.textAlign="left"});
  x.fillStyle="#fff";x.font="600 42px Figtree,sans-serif";x.fillText("Diana, Liz y Abelis",90,1790);
  return new Promise(r=>v.toBlob(r,"image/png"));
}
async function comparte(p){
  const b=await p,f=new File([b],"nuestro-2027.png",{type:"image/png"});
  if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e.name==="AbortError")return}}
  baja_(b,f.name);
  A.aviso("Imagen descargada",null,3500);
}

// Instalar
let inst=null;
addEventListener("beforeinstallprompt",e=>{e.preventDefault();inst=e});
if(!esIOS&&!document.querySelector("link[rel=manifest]")){const l=document.createElement("link");l.rel="manifest";l.href="manifest.webmanifest";document.head.append(l)}
function instalar(){
  if(inst){inst.prompt();inst.userChoice.finally(()=>{inst=null;pinta=""; A.render()});return}
  // En iPhone el ícono guarda la dirección visible: debe llevar la llave familiar.
  if(esIOS)history.replaceState(null,"",Nube.enlace());
  hoja("Ponerla en la pantalla de inicio",cierra=>{
    const d=crea(`<ol>${(esIOS?["Abre esta página en Safari.","Toca el botón Compartir (el cuadro con una flecha hacia arriba).","Elige “Agregar a inicio” y confirma."]:["Abre esta página en Chrome.","Toca el menú de los tres puntos, arriba a la derecha.","Elige “Agregar a la pantalla principal” o “Instalar app”."]).map(t=>`<li style="display:list-item;padding:0;background:none">${t}</li>`).join("")}</ol><button class="save">Entendido</button>`,"hj");
    d.style.padding=0;d.querySelector(".save").onclick=cierra;return d});
}

// Recordatorio semanal en el calendario del celular
const DIAS=[["lu","Lun","Lunes","MO",1],["ma","Mar","Martes","TU",2],["mi","Mié","Miércoles","WE",3],["ju","Jue","Jueves","TH",4],["vi","Vie","Viernes","FR",5],["sa","Sáb","Sábado","SA",6],["do","Dom","Domingo","SU",0]],HORAS=[["08","Mañana","8:00 a. m."],["16","Tarde","4:00 p. m."],["20","Noche","8:00 p. m."]];
function enGoogle(k,h){
  const f=new Date(),d=DIAS.find(x=>x[0]===k),dos=n=>String(n).padStart(2,"0");
  f.setHours(+h,0,0,0);do{if(f.getDay()===d[4]&&f>Date.now())break;f.setDate(f.getDate()+1)}while(true);
  const t=f.getFullYear()+dos(f.getMonth()+1)+dos(f.getDate())+"T"+h;
  return "https://calendar.google.com/calendar/render?"+new URLSearchParams({action:"TEMPLATE",text:"Metas 2027: cómo vamos esta semana",details:"Abre Metas 2027 y anota lo que avanzaste.",dates:t+"0000/"+t+"1500",recur:"RRULE:FREQ=WEEKLY;BYDAY="+d[3]+";UNTIL=20271231T235959Z"});
}
function recordar(){
  hoja("Un aviso cada semana",cierra=>{
    const op=(n,v,t,l,s)=>`<label class="chip"><input type="radio" name="${n}" value="${v}" aria-label="${l}"${s?" checked":""}><span>${t}</span></label>`;
    const d=crea(`<p class="nota">Tu calendario te avisa el día que elijas para que anotes cómo vas. Cada uno lo pone en su celular.</p><form class="avisa"><fieldset><legend>Qué día</legend><div class="siete">${DIAS.map(x=>op("d",x[0],x[1],x[2],x[0]==="do")).join("")}</div></fieldset><fieldset><legend>A qué hora</legend><div class="horas">${HORAS.map(x=>op("h",x[0],`${x[1]}<small>${x[2]}</small>`,x[1]+", "+x[2],x[0]==="16")).join("")}</div></fieldset><a class="save" target="_blank" rel="noopener"></a><a class="otro" target="_blank" rel="noopener"></a></form>`,"hj");
    d.style.padding=0;if(A.yo)d.dataset.who=A.yo;
    const f=d.querySelector("form"),[uno,otro]=d.querySelectorAll("a");
    const pon=()=>{
      const k=f.d.value,h=f.h.value,g=[enGoogle(k,h),"Google Calendar"],i=[`recordatorio/${k}-${h}.ics`,esIOS?"calendario del iPhone":"otro calendario"],[a,b]=esIOS?[i,g]:[g,i];
      uno.href=a[0];uno.textContent=`Ponerlo en ${a===g?"":"el "}${a[1]}`;otro.href=b[0];otro.textContent=`Usar ${b[1]}`;
    };
    f.onchange=e=>{sonar.elegir([...f[e.target.name]].indexOf(e.target));pon()};
    f.onsubmit=e=>e.preventDefault();
    for(const a of[uno,otro])a.onclick=()=>setTimeout(()=>{guarda("metas-aviso",f.d.value+f.h.value);sonar.avance();cierra();A.aviso("Confirma el evento en tu calendario y queda listo",null,6000);pinta="";A.render()},50);
    pon();return d});
}

// Papelera y copia de seguridad
function papelera(){
  hoja("Papelera",cierra=>{
    const d=crea(A.tirados.length?`<p class="nota">Nada se pierde: toca una meta para que vuelva a su lista.</p><ul class="tira">${A.tirados.map(g=>`<li data-who="${esc(g.who)}"><span><b>${esc(g.title)}</b><span>${esc(corto(g.who)||"Los tres")}</span></span><button type="button" data-id="${esc(g.id)}">Recuperar</button></li>`).join("")}</ul>`:`<p class="nota">Está vacía. Si eliminas una meta, queda aquí y la puedes recuperar.</p><button class="save">Entendido</button>`,"hj");
    d.style.padding=0;
    d.onclick=async e=>{
      if(e.target.closest(".save"))return cierra();
      const b=e.target.closest("[data-id]");if(!b||b.disabled)return;
      b.disabled=true;b.textContent="Un momento…";
      if(await A.recupera(b.dataset.id)){sonar.avance();b.closest("li").remove();A.aviso("La meta volvió a su lista",null,3500);if(!d.querySelector("li"))cierra()}
      else{b.disabled=false;b.textContent="Recuperar"}
    };
    return d});
}
function respaldo(){
  hoja("Copia de seguridad",cierra=>{
    const d=crea(`<p class="nota">Descarga un archivo con las metas, los avances y los mensajes de los tres. Guárdalo donde quieras: Drive, el correo o este celular.</p><button class="save">Descargar la copia</button>`,"hj");
    d.style.padding=0;
    d.querySelector(".save").onclick=()=>{
      const n=new Date(),dia=[n.getFullYear(),n.getMonth()+1,n.getDate()].map(x=>String(x).padStart(2,"0")).join("-");
      baja_(new Blob([JSON.stringify({app:"Metas 2027",fecha:n.toISOString(),metas:A.goals,otros:A.otros,papelera:A.tirados},null,1)],{type:"application/json"}),`metas-2027-${dia}.json`);
      cierra();sonar.guardar();A.aviso("Copia descargada",null,3500);
    };
    return d});
}
function baja_(b,nombre){const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=nombre;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000)}

// Medallas y semana: todo se calcula con lo que ya está guardado
const seguidos=dias=>{let m=0,n=0,antes=0;for(const d of [...new Set(dias||[])].sort()){const t=Date.parse(d+"T12:00:00Z");n=t-antes===864e5?n+1:1;antes=t;m=Math.max(m,n)}return m};
const MED=[
  ["primera","Primera meta","Escribe tu primera meta del año",1,s=>s.own.length,"M6 21V4M6 5h11l-2.500 4 2.500 4H6"],
  ["plan","Plan completo","Ten 5 metas propias",5,s=>s.own.length,"M9 6h11M9 12h11M9 18h11M4 6h.010M4 12h.010M4 18h.010"],
  ["vida","Vida en balance","Ten metas en 4 temas distintos",4,s=>new Set(s.own.map(g=>g.cat)).size,"M12 4v16M7 20h10M5 8l7-2 7 2M5 8l-2.500 6h5zM19 8l-2.500 6h5z"],
  ["logro","Primer logro","Cumple una meta",1,s=>s.ok.length,"M5 12.500l4.500 4.500L19 7.500"],
  ["cinco","Cinco logros","Cumple 5 metas",5,s=>s.ok.length,"M12 3.500l2.600 5.400 5.900.800-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900-4.300-4.100 5.900-.800z"],
  ["foto","Para recordar","Pon la foto de un logro",1,s=>s.ok.filter(g=>g.mini).length,"M4 8h3l2-3h6l2 3h3v11H4zM12 16.500a3.200 3.200 0 1 0 0-6.400 3.200 3.200 0 0 0 0 6.400"],
  ["siete","Siete seguidos","Marca un hábito 7 días seguidos",7,s=>s.mejor,"M12 21a6 6 0 0 0 6-6c0-4-3-5.500-4-9-2 1.500-3 3.500-3 5.500C9.500 11 9 10 9 9c-2 1.700-3 3.700-3 6a6 6 0 0 0 6 6z"],
  ["treinta","Un mes entero","Marca un hábito 30 días seguidos",30,s=>s.mejor,"M4 6h16v14H4zM4 10.500h16M8.500 3.500v4M15.500 3.500v4M9 15.500l2 2 4-4"],
  ["cien","Cien días","Suma 100 días marcados en tus hábitos",100,s=>s.dias,"M4 18l5-6 4 3 7-9M15 6h5v5"],
  ["pasos","Paso a paso","Completa 10 pasos de tus metas",10,s=>s.pasos,"M4 20h4v-4h4v-4h4V8h4"],
  ["equipo","Hombro a hombro","Aporta a una meta de los tres",1,s=>s.aportes,"M8.500 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM15.500 11a3 3 0 1 0 0-6M3 19c0-3 2.500-5 5.500-5s5.500 2 5.500 5M16 14c3 0 5 2 5 5"],
  ["animo","Buena energía","Celebra 5 logros de los demás",5,s=>s.aplausos,"M12 20s-7.500-4.500-7.500-10A4.200 4.200 0 0 1 12 7.500 4.200 4.200 0 0 1 19.500 10c0 5.500-7.500 10-7.500 10z"],
  ["juego","Primera victoria","Gana una partida",1,s=>s.ganadas,"M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 4.500 3 5M17 6h3c0 3-1 4.500-3 5M12 14v4M8.500 20h7"],
  ["diez","Racha ganadora","Gana 10 partidas",10,s=>s.ganadas,"M4 8l4.500 4L12 5l3.500 7L20 8l-1.500 10h-13z"],
  ["carta","Carta al futuro","Guarda tu carta para diciembre",1,s=>s.carta,sobre],
  ["reto","Reto aceptado","Cumple un reto de la semana",1,s=>s.retos,"M5 21V4M5 5h13l-3 4 3 4H5"],
  ["unidos","Los tres a una","Completen un reto los tres",1,s=>s.juntos,"M12 4.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM6 14a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM18 14a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM10.500 9.500l-3 5M13.500 9.500l3 5M8.500 16.500h7"],
  ["mesreto","Mes redondo","Completen cuatro retos los tres",4,s=>s.juntos,"M12 3.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17zM8 12.500l2.800 2.800L16 9.500"]
];
function medallas(w){
  const own=mine(w),s={own,ok:own.filter(hecha),dias:own.reduce((n,g)=>n+(g.dias||[]).length,0),mejor:Math.max(0,...own.map(g=>seguidos(g.dias))),
    pasos:own.reduce((n,g)=>n+(g.lista?(g.pasos||[]).filter(p=>p.h).length:0),0),aportes:A.goals.filter(g=>g.who==="todos"&&Number(g.partes?.[w])>0).length,
    aplausos:A.otros.filter(o=>o.tipo==="aplauso"&&o.de===w).length,ganadas:A.otros.filter(o=>o.tipo==="juego").reduce((n,o)=>n+(Number(o.ganadas?.[w])||0),0),carta:carta(w)?1:0,retos:Object.values(semanas()).filter(h=>h[w]).length,juntos:Object.values(semanas()).filter(juntos).length};
  return MED.map(([id,t,como,meta,f,ic])=>{const va=Math.min(meta,f(s));return {id,t,como,meta,va,ic,ok:va>=meta}});
}
const falta1=l=>l.filter(m=>!m.ok).sort((a,b)=>b.va/b.meta-a.va/a.meta||a.meta-b.meta)[0];
// La primera vez en un celular solo se anotan; después cada medalla nueva se celebra una vez.
function medallasNuevas(){
  let todo;try{todo=JSON.parse(lee("metas-medallas")||"{}")}catch{todo={}}
  const w=A.yo,l=medallas(w).filter(m=>m.ok),v=todo[w];
  const nuevas=v?l.filter(m=>!v.includes(m.id)):[];
  if(!v||nuevas.length)guarda("metas-medallas",JSON.stringify({...todo,[w]:[...new Set([...(v||[]),...l.map(m=>m.id)])]}));
  return nuevas;
}
const disco=m=>`<span class="disco${m.ok?" si":""}"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29"/><circle class="v" cx="32" cy="32" r="29" pathLength="100" style="stroke-dasharray:${m.va/m.meta*100} 100"/></svg>${icon(m.ic)}</span>`;
const lunes=()=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return d};
function semana(w){
  const ini=lunes(),dias=[0,0,0,0,0,0,0],cae=t=>{if(!t)return;const d=new Date(t);d.setHours(0,0,0,0);const i=Math.round((d-ini)/864e5);if(i>=0&&i<7)dias[i]++};
  let ok=0;
  for(const g of A.goals){
    if(g.who===w){(g.dias||[]).forEach(d=>cae(d+"T12:00:00"));cae(g.createdAt)}
    if(hecha(g)&&g.doneAt>=+ini&&(g.doneBy||g.who)===w){cae(g.doneAt);ok++}
  }
  for(const o of A.otros)if(o.tipo==="aplauso"&&o.de===w)cae(o.at);
  return {dias,ok,activos:dias.filter(Boolean).length};
}
// Partidas ganadas en todos los juegos. Sin partidas terminadas no ocupa espacio.
function marcador(){
  const j=A.juegos.ganadas(),l=tres.map(([p])=>({p,n:j.reduce((s,x)=>s+(x.g[p]||0),0),t:j.filter(x=>x.g[p]).map(x=>`${x.titulo} ${x.g[p]}`).join(", ")})),max=Math.max(...l.map(x=>x.n));
  if(!max)return "";
  return `<section class="partidas"><h3>Partidas ganadas</h3>${l.sort((a,b)=>b.n-a.n).map(x=>`<div data-who="${x.p}"><b>${corto(x.p)}</b><b class="n">${x.n}</b><span class="barra"><i style="--v:${x.n/max}"></i></span><small>${x.t||"Le falta la primera"}</small></div>`).join("")}</section>`;
}
function logros(){
  const c=capa("logros","Logros",A.yo||"abelis",`<div class="in">${cab("Logros")}<div class="cuerpo"></div></div>`),el=c.el.querySelector(".cuerpo"),hoy=(new Date().getDay()+6)%7;
  let w=A.yo||"abelis",m=null;
  const pinta=()=>{
    const l=medallas(w),si=l.filter(x=>x.ok).length,x=l.find(y=>y.id===m)||falta1(l)||l[0];c.el.dataset.who=w;
    el.innerHTML=`<section class="resumen"><h3>Esta semana</h3>${tres.map(([p])=>{const s=semana(p);return `<div data-who="${p}"><b>${corto(p)}</b><span class="dias7" aria-hidden="true">${s.dias.map((d,i)=>`<i class="${d?"si":""}${i===hoy?" es":""}">${"LMMJVSD"[i]}</i>`).join("")}</span><small>${s.activos?`Avances en ${cuantos(s.activos,"día","días")}`:"Sin avances todavía"}${s.ok?` y ${cuantos(s.ok,"meta cumplida","metas cumplidas")}`:""}</small></div>`}).join("")}</section>
    ${marcador()}<section class="meda"><h3>Medallas</h3><div class="quienes" role="group" aria-label="Medallas de">${tres.map(([p])=>`<button data-w="${p}" data-who="${p}" aria-pressed="${p===w}">${corto(p)}</button>`).join("")}</div>
    <div class="ficha">${disco(x)}<div><b>${x.t}</b><span>${x.como}</span><small>${x.ok?w===A.yo?"Ya es tuya":`Ya es de ${corto(w)}`:`Va en ${num(x.va)} de ${num(x.meta)}`}</small></div></div>
    <p class="nota">${corto(w)} tiene ${si} de ${l.length} medallas</p>
    <div class="vitrina">${l.map((y,i)=>`<button data-m="${y.id}" aria-pressed="${y===x}" style="--n:${i}">${disco(y)}<b>${y.t}</b><small>${y.ok?"Lograda":`${num(y.va)} de ${num(y.meta)}`}</small></button>`).join("")}</div></section>`;
  };
  pinta();
  el.onclick=e=>{const b=e.target.closest("button");if(!b)return;
    if(b.dataset.w){w=b.dataset.w;m=null;sonar.elegir(tres.findIndex(p=>p[0]===w));pinta();el.querySelector(`[data-w=${w}]`).focus({preventScroll:true})}
    else if(b.dataset.m){m=b.dataset.m;const t=c.el.scrollTop;pinta();el.querySelector(".vitrina").classList.add("ya");c.el.scrollTop=t;
      const y=medallas(w).find(z=>z.id===m),n=el.querySelector(`[data-m=${m}]`);n.focus({preventScroll:true});el.querySelector(".ficha").scrollIntoView({block:"nearest",behavior:quieta()?"auto":"smooth"});
      if(y.ok){sonar.sello();Fiesta.chispa(n.querySelector(".disco"),20)}else sonar.toque()}};
}

// Reto de la semana: uno pequeño de la vida real para los tres. Cada quien marca solo su parte.
const RETOS=["Manda un audio contando qué quieres vivir este año.",
"Regálale a alguien de los tres un cumplido que nunca le hayas dicho.",
"Camina veinte minutos sin mirar el celular.",
"Busca una foto vieja de ustedes y mándala con su historia.",
"Ordena un cajón y saca algo que ya no uses.",
"Guarda algo de dinero para un plan de los tres, aunque sea poco.",
"Cocina algo que nunca hayas preparado y manda la foto.",
"Pasa una noche sin pantallas la última hora antes de dormir.",
"Llama a alguien de la familia con quien no hablas hace rato.",
"Recomienda una canción y cuenta por qué te gusta.",
"Lee diez páginas de un libro y cuenta algo que aprendiste.",
"Escribe tres cosas buenas que pasaron esta semana.",
"Haz un favor sin que te lo pidan.",
"Mira un atardecer o un amanecer y manda la foto.",
"Aprende a decir “los quiero mucho” en un idioma nuevo.",
"Termina algo pequeño que llevas días aplazando.",
"Cuenta un chiste malo en un audio.",
"Cambia un antojo por una fruta y manda la foto.",
"Dibuja a los otros dos en un minuto y manda el dibujo.",
"Pregúntale a alguien de los tres cómo está de verdad y escucha.",
"Baila una canción completa.",
"Propón un plan barato para hacer juntos.",
"Da las gracias a alguien que casi nunca las recibe.",
"Revisa tus metas y avanza en la que más has dejado quieta.",
"Cuenta cuál ha sido tu mejor momento del año hasta hoy.",
"Celebra la mitad del año: di en voz alta algo que ya lograste.",
"Estira el cuerpo diez minutos tres días de esta semana.",
"Enséñales a los otros dos algo que tú sabes hacer.",
"Cuida una planta, un animal o un rincón de la casa.",
"Pide perdón o aclara algo que quedó pendiente.",
"Haz una lista de cinco lugares que quieres conocer con ellos.",
"Pasa un día sin quejarte. Si se te escapa, empieza otra vez.",
"Escribe una nota a mano para alguien de los tres.",
"Prueba una comida que siempre has dicho que no te gusta.",
"Manda una foto de algo bonito que te encontraste en el camino.",
"Aprende el plato favorito de alguien de los tres.",
"Compra solo lo necesario durante tres días.",
"Vean la misma película esta semana y cuenten qué les pareció.",
"Cuéntales un recuerdo de tu infancia que no conozcan.",
"Dedica media hora a algo que te guste solo a ti.",
"Regala o dona algo que esté en buen estado.",
"Inventa un saludo para los tres.",
"Acuéstate más temprano dos noches de esta semana.",
"Di qué admiras de cada uno de los otros dos.",
"Aprende algo nuevo en quince minutos y explícalo en un audio.",
"Planea con ellos cómo quieren pasar diciembre.",
"Haz reír a alguien que tenga un día pesado.",
"Tómense una foto los tres, juntos o en videollamada.",
"Agradece algo que normalmente das por hecho.",
"Avanza hoy en una meta que quieras cerrar antes de fin de año.",
"Cuenta qué fue lo más valiente que hiciste este año.",
"Escribe la lección más bonita que te dejó el año.",
"Abran sus cartas del 31 y léanlas juntos."];
const RID="reto-1",DIAL=["lunes","martes","miércoles","jueves","viernes","sábado","domingo"];
const trofeo="M5 21V4M5 5h13l-3 4 3 4H5";
const lun=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const semanaDe=(n=0)=>{const d=lunes();d.setDate(d.getDate()+7*n);return d};
const retoDe=d=>{const n=Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(2026,11,28))/6048e5);return RETOS[n<0?51:n%53]};
let previa=null,ventana=null,marcando=false;
const semanas=()=>{
  const s={...A.otros.find(o=>o.id===RID)?.sem};
  if(previa){const h={...s[previa.k]};if(previa.v)h[previa.w]=previa.v;else delete h[previa.w];s[previa.k]=h}
  return s;
};
const juntos=h=>!!h&&tres.every(([w])=>h[w]);
function rachaReto(){
  const s=semanas();let n=0,i=juntos(s[lun(semanaDe())])?0:-1;
  while(juntos(s[lun(semanaDe(i))])){n++;i--}
  return n;
}
// Lo que falta celebrar en este celular: esta semana y la anterior, por si alguien marcó el domingo en la noche.
const retosListos=()=>[0,-1].map(n=>[semanaDe(n),n]).filter(([d])=>juntos(semanas()[lun(d)])).map(([d,n])=>["r"+lun(d),()=>fiestaReto(d,n)]);
function fiestaReto(d,n=0){
  const r=rachaReto();
  return Fiesta.celebra({tipo:"cumplir",who:"todos",titulo:retoDe(d),grande:"¡Reto cumplido!",frase:r>1?`Van ${r} semanas seguidas los tres.`:n?"Cerraron la semana pasada los tres.":"Los tres cumplieron esta semana."});
}
function vistoReto(k){let v;try{v=JSON.parse(lee("metas-vistas")||"[]")}catch{v=[]}if(!v.includes(k))guarda("metas-vistas",JSON.stringify([...v,k].slice(-400)))}
async function marcaReto(d,v){
  const w=A.yo,k=lun(d);
  if(marcando||!w)return;
  marcando=true;previa={k,w,v};ventana?.pinta();
  const f=z=>{const h={...z.sem?.[k]};if(v)h[w]=v;else delete h[w];return {sem:{...z.sem,[k]:h}}};
  let bien=true;
  try{await A.db.doc("goals/"+RID).update(f,{tipo:"reto",sem:{}});previa.ok=true}
  catch{bien=false;previa=null;sonar.error();A.aviso("No se guardó tu marca. Revisa tu conexión.",null,4000)}
  marcando=false;A.render();ventana?.pinta();
  return bien;
}
async function reto(){
  if(!A.yo)await quien();
  if(!A.yo||ventana)return;
  const c=capa("reto","Reto de la semana",A.yo,`<div class="in">${cab("Reto de la semana")}<div class="cuerpo"></div></div>`,()=>{ventana=null;setTimeout(()=>A.novedades(),500)});
  const el=c.el.querySelector(".cuerpo");let antes="";
  const pinta=()=>{
    const d=semanaDe(),s=semanas(),h=s[lun(d)]||{},yo=A.yo,hoy=(new Date().getDay()+6)%7,todos=juntos(h),r=rachaReto(),faltan=tres.filter(([w])=>w!==yo&&!h[w]).map(p=>p[0]);
    const quedan=6-hoy,plazo=todos?"Lo lograron los tres":!quedan?"Termina hoy":quedan===1?"Termina mañana":`Quedan ${quedan} días`;
    const t=`<div class="lema"><span>${plazo}</span><p>${esc(retoDe(d))}</p></div>
    <div class="partes">${tres.map(([w])=>{const x=h[w]&&new Date(h[w]);return `<div data-who="${w}" class="${x?"si":""}"><i>${x?icon("M5 12.500l4.500 4.500L19 7.500"):corto(w)[0]}</i><b>${corto(w)}</b><small>${x?`Cumplió el ${DIAL[(x.getDay()+6)%7]}`:w===yo?"Falta tu parte":"Todavía no"}</small></div>`}).join("")}</div>
    ${h[yo]?faltan.length?`<button class="save" data-r="avisa">Contarle a ${faltan.map(corto).join(" y a ")}</button>`:"":'<button class="save" data-r="si">Ya hice mi parte</button>'}
    ${h[yo]&&!todos?'<button class="otro" data-r="no">Quitar mi marca</button>':""}
    <section><h3>${r>1?`${r} semanas seguidas los tres`:"Las últimas semanas"}</h3><div class="tramo" role="img" aria-label="${cuantos(Object.values(s).filter(juntos).length,"reto completo","retos completos")} entre los tres">${[-5,-4,-3,-2,-1,0].map(n=>{const e=semanaDe(n),g=s[lun(e)]||{};return `<div class="${juntos(g)?"si":""}${n?"":" es"}">${tres.map(([w])=>`<i data-who="${w}" class="${g[w]?"si":""}"></i>`).join("")}<small>${e.getDate()} ${A.months[e.getMonth()].slice(0,3).toLowerCase()}</small></div>`}).join("")}</div>
    <p class="nota">${todos?"El lunes hay un reto nuevo.":"Una semana cuenta cuando cumplen los tres."}</p></section>`;
    if(t!==antes){antes=t;el.innerHTML=t}
    const b=el.querySelector('[data-r="si"],[data-r="no"]');if(b)b.disabled=marcando;
  };
  ventana={pinta};pinta();
  el.onclick=async e=>{
    const b=e.target.closest("[data-r]");if(!b||marcando)return;
    const d=semanaDe(),k=lun(d);
    if(b.dataset.r==="avisa"){
      sonar.toque();
      const f=tres.filter(([w])=>w!==A.yo&&!semanas()[k]?.[w]).map(p=>corto(p[0]));
      A.juegos.avisale(null,`${f.join(" y ")}, ya hice mi parte del reto de la semana: ${retoDe(d)} Abre la app de las metas y marca la tuya.`);
    }else if(b.dataset.r==="no"){sonar.toque();await marcaReto(d,0)}
    else{
      const p=marcaReto(d,Date.now());sonar.sello();
      const m=el.querySelector(`.partes [data-who="${A.yo}"] i`);if(m)Fiesta.chispa(m,26);
      if(await p&&juntos(semanas()[k])){vistoReto("r"+k);fiestaReto(d)}
    }
  };
}
function retoCaja(){
  const d=semanaDe(),h=semanas()[lun(d)]||{},mio=A.yo&&!h[A.yo];
  return `<button data-h="reto" class="baja conaros${mio?` turno" data-who="${A.yo}`:""}">${icon(trofeo)}<span><b>Reto de la semana</b><span>${juntos(h)?"Los tres cumplieron. El lunes hay otro":esc(retoDe(d))}</span></span><em class="aros" role="img" aria-label="${tres.filter(([w])=>h[w]).map(p=>corto(p[0])).join(", ")||"Nadie"} ya cumplió">${tres.map(([w])=>`<i data-who="${w}" class="${h[w]?"si":""}">${corto(w)[0]}</i>`).join("")}</em></button>`;
}

// Sección “Nuestro año”
let pinta="";
function hub(){
  const el=$("hub");
  if(!A.loaded){el.hidden=true;return}
  el.hidden=false;
  // Lo guardado ya trae la marca de este celular: deja de hacer falta la copia provisional.
  if(previa?.ok&&!A.otros.find(o=>o.id===RID)?.sem?.[previa.k]?.[previa.w]===!previa.v)previa=null;
  ventana?.pinta();
  const f=conFoto(),ok=A.goals.filter(hecha).length,mi=A.yo&&carta(A.yo),d=faltan();
  const yoM=A.yo&&medallas(A.yo),sig=yoM&&falta1(yoM);
  const cap=d<=0?(mi?"Ya puedes abrir tu carta":"Hoy se abren las cartas"):mi?(d===1?"Tu carta se abre mañana":`Tu carta se abre en ${num(d)} días`):"Escríbele a tu yo de diciembre";
  const caja=(k,cl,ic,t,s)=>`<button data-h="${k}" class="${cl}">${ic}<span><b>${t}</b><span>${s}</span></span></button>`;
  const h=`<h2>Nuestro año</h2><div class="hub">`+
    caja("historia","ancho",icon(play),nombreAno(),A.goals.length?`${num(ok)} de ${cuantos(A.goals.length,"meta cumplida","metas cumplidas")} entre los tres`:"Se arma con las metas de los tres")+
    retoCaja()+
    A.juegos.tarjetas().map(j=>`<button data-h="${j.k}" class="${j.k==="dijo"?"baja":""}${j.mio?` turno" data-who="${A.yo}`:""}">${icon(signo[j.k]||rejilla)}<span><b>${j.titulo}</b><span>${j.texto}</span></span></button>`).join("")+
    caja("logros","baja",icon("M12 14.500a5.500 5.500 0 1 0 0-11 5.500 5.500 0 0 0 0 11zM8.500 13.500L7 21l5-2.500 5 2.500-1.500-7.500"),"Logros",yoM?`${cuantos(yoM.filter(m=>m.ok).length,"medalla","medallas")}${sig?`. Sigue: ${sig.t}`:""}`:"Medallas y la semana de los tres")+
    caja("album","",f.length?`<span class="pila">${f.slice(0,3).map(g=>`<img alt="" src="${esc(g.mini)}">`).join("")}</span>`:icon(libro),"Álbum",f.length?cuantos(f.length,"foto","fotos"):"Una foto por cada logro")+
    caja("capsula","",icon(sobre),"Cápsula",cap)+
    caja("recordar","baja",icon("M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"),"Aviso semanal",(x=>x?`Elegiste ${DIAS.find(k=>k[0]===x.slice(0,2))?.[2].toLowerCase()||"un día"}, ${HORAS.find(k=>k[0]===x.slice(2))?.[2]||""}`:"Tu calendario te recuerda anotar cómo vas")(lee("metas-aviso")||""))+
    (puesta()?"":caja("instalar","baja",icon(baja),"Ponerla en la pantalla de inicio","Se abre como cualquier app"))+
    `</div><p class="yo">${A.yo?`Este celular es de ${corto(A.yo)}`:"¿De quién es este celular?"}<button data-h="quien">${A.yo?"Cambiar":"Elegir"}</button></p>`+(A.vivo?`<p class="yo"><button data-h="papelera">Papelera</button><button data-h="respaldo">Copia de seguridad</button></p>`:"");
  if(h!==pinta){pinta=h;el.innerHTML=h}
}
const hace={reto,cajas:()=>A.juegos.abre("cajas"),bingo:()=>A.juegos.abre("bingo"),dijo:()=>A.juegos.abre("dijo"),historia,album,logros,capsula,instalar,recordar,papelera,respaldo,quien:()=>quien().then(()=>A.novedades())};
$("hub").onclick=e=>{const b=e.target.closest("[data-h]");if(b){if(b.dataset.h!=="historia")sonar.toque();hace[b.dataset.h]()}};

return {quien,estreno,foto,verFoto,aporte,hoja,hub,medallasNuevas,retosListos,disco,logros,entrada,abre,capa,cab,esc};
};
