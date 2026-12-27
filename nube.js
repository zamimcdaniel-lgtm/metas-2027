// Guarda las metas en Firebase. La llave de la familia va en el enlace (#k=...), así nadie inicia sesión.
{
const GUARDADA='metas-llave',PRE='metas__',FOTO='metasfoto__';
const leer=()=>{
  const m=location.hash.match(/k=([a-f0-9]{64})$/);
  try{if(m)localStorage.setItem(GUARDADA,m[1]);return m?m[1]:localStorage.getItem(GUARDADA)}catch{return m&&m[1]}
};
const cuenta=k=>['metas-'+k.slice(0,24)+'@example.com',k.slice(24)];
// Un registro dañado no debe tumbar a los demás.
const abre=d=>{try{const x=JSON.parse(d.data().data);return x&&typeof x==='object'?x:null}catch{return null}};
const poner=k=>history.replaceState(null,'','#k='+k);
let app,libs;
// Firebase se carga aparte: la app abre enseguida con la copia del celular.
const carga=()=>window.firebase?.firestore?Promise.resolve():libs||(libs=['app','auth','firestore'].reduce((p,n)=>p.then(()=>new Promise((s,m)=>{
  const e=document.createElement('script');
  e.crossOrigin='anonymous';e.src='https://www.gstatic.com/firebasejs/10.14.1/firebase-'+n+'-compat.js';
  e.onload=s;e.onerror=()=>{e.remove();m(new Error('sin red'))};document.head.append(e);
})),Promise.resolve()).catch(e=>{libs=null;throw e}));
// App con nombre propio y sesión solo en memoria: no toca la sesión de Brújula en el mismo navegador.
async function auth(){
  await carga();
  if(!window.firebase||!window.METAS_CONFIG?.apiKey)throw new Error('sin-firebase');
  app=app||firebase.initializeApp(METAS_CONFIG,'metas2027');
  await app.auth().setPersistence(firebase.auth.Auth.Persistence.NONE);
  return app.auth();
}
window.Nube={
  llave:leer,
  enlace:()=>location.origin+location.pathname+'#k='+leer(),
  async crear(){
    const k=[...crypto.getRandomValues(new Uint8Array(32))].map(b=>b.toString(16).padStart(2,'0')).join('');
    await (await auth()).createUserWithEmailAndPassword(...cuenta(k));
    try{localStorage.setItem(GUARDADA,k)}catch{}
    poner(k);
  },
  async abrir(){
    const k=leer();
    if(!k)return null;
    const {user}=await (await auth()).signInWithEmailAndPassword(...cuenta(k));
    poner(k);
    const fs=app.firestore(),col=fs.collection('usuarios').doc(user.uid).collection('registros');
    const ref=p=>col.doc(PRE+p.split('/')[1]);
    // Tirar marca el registro sin vaciarlo: se puede recuperar cuando sea.
    const marca=(r,borrado)=>fs.runTransaction(async t=>{const s=await t.get(r);if(s.exists&&s.data().data)t.set(r,{...s.data(),borrado,t:Date.now()});else if(!borrado)throw new Error('ya no existe')});
    const fila=d=>({data:d?JSON.stringify(d):'',t:Date.now(),borrado:!d});
    const lista=(s,borrado)=>s.docs.filter(d=>d.id.startsWith(PRE)&&!!d.data().borrado===borrado).map(d=>({id:d.id.slice(PRE.length),t:d.data().t||0,x:abre(d)})).filter(d=>d.x).map(({id,t,x})=>({id,t,data:()=>x}));
    // Las transacciones fallan sin internet en vez de quedarse esperando.
    return {
      doc:p=>({
        set:d=>fs.runTransaction(async t=>{t.set(ref(p),fila(d))}),
        delete:()=>fs.runTransaction(async t=>{t.set(ref(p),fila(null))}),
        tirar:()=>marca(ref(p),true),
        recuperar:()=>marca(ref(p),false),
        // Si se pasa una base, sirve para estrenar un registro que todavía no existe.
        update:(d,base)=>fs.runTransaction(async t=>{
          const s=await t.get(ref(p));
          const hay=s.exists&&!s.data().borrado;
          if(!hay&&!base)throw new Error('ya no existe');
          const x=hay?JSON.parse(s.data().data):base;
          // Con una función, el cambio se calcula sobre lo último guardado (dos celulares a la vez no se pisan).
          t.set(ref(p),fila({...x,...(typeof d==='function'?d(x):d)}));
        })
      }),
      // Las fotos grandes van aparte: solo se descargan al abrirlas.
      foto:id=>({
        get:async()=>{const s=await col.doc(FOTO+id).get();return s.exists&&!s.data().borrado?JSON.parse(s.data().data):null},
        set:d=>fs.runTransaction(async t=>{t.set(col.doc(FOTO+id),fila(d))}),
        delete:()=>fs.runTransaction(async t=>{t.set(col.doc(FOTO+id),fila(null))})
      }),
      collection:()=>({onSnapshot:(ok,mal)=>col.orderBy(firebase.firestore.FieldPath.documentId()).startAt(PRE).endBefore('metas_`').onSnapshot(s=>ok({
        metadata:s.metadata,
        docs:lista(s,false),tirados:lista(s,true)
      }),mal)})
    };
  }
};
}
