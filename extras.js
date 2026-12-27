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

// Sección “Nuestro año”
let pinta="";
function hub(){
  const el=$("hub");
  if(!A.loaded){el.hidden=true;return}
  el.hidden=false;
  const f=conFoto(),ok=A.goals.filter(hecha).length,mi=A.yo&&carta(A.yo),d=faltan();
  const cap=d<=0?(mi?"Ya puedes abrir tu carta":"Hoy se abren las cartas"):mi?(d===1?"Tu carta se abre mañana":`Tu carta se abre en ${num(d)} días`):"Escríbele a tu yo de diciembre";
  const caja=(k,cl,ic,t,s)=>`<button data-h="${k}" class="${cl}">${ic}<span><b>${t}</b><span>${s}</span></span></button>`;
  const h=`<h2>Nuestro año</h2><div class="hub">`+
    caja("historia","ancho",icon(play),nombreAno(),A.goals.length?`${num(ok)} de ${cuantos(A.goals.length,"meta cumplida","metas cumplidas")} entre los tres`:"Se arma con las metas de los tres")+
    A.juegos.tarjetas().map(j=>`<button data-h="${j.k}" class="${j.k==="dijo"?"baja":""}${j.mio?` turno" data-who="${A.yo}`:""}">${icon(signo[j.k]||rejilla)}<span><b>${j.titulo}</b><span>${j.texto}</span></span></button>`).join("")+
    caja("album","",f.length?`<span class="pila">${f.slice(0,3).map(g=>`<img alt="" src="${esc(g.mini)}">`).join("")}</span>`:icon(libro),"Álbum",f.length?cuantos(f.length,"foto","fotos"):"Una foto por cada logro")+
    caja("capsula","",icon(sobre),"Cápsula",cap)+
    (puesta()?"":caja("instalar","baja",icon(baja),"Ponerla en la pantalla de inicio","Se abre como cualquier app"))+
    `</div><p class="yo">${A.yo?`Este celular es de ${corto(A.yo)}`:"¿De quién es este celular?"}<button data-h="quien">${A.yo?"Cambiar":"Elegir"}</button></p>`+(A.vivo?`<p class="yo"><button data-h="papelera">Papelera</button><button data-h="respaldo">Copia de seguridad</button></p>`:"");
  if(h!==pinta){pinta=h;el.innerHTML=h}
}
const hace={cajas:()=>A.juegos.abre("cajas"),bingo:()=>A.juegos.abre("bingo"),dijo:()=>A.juegos.abre("dijo"),historia,album,capsula,instalar,papelera,respaldo,quien:()=>quien().then(()=>A.novedades())};
$("hub").onclick=e=>{const b=e.target.closest("[data-h]");if(b){if(b.dataset.h!=="historia")sonar.toque();hace[b.dataset.h]()}};

return {quien,foto,verFoto,aporte,hoja,hub,entrada,abre,capa,cab,esc};
};
