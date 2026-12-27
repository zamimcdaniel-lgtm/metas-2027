// Guarda las metas en Firebase. La llave de la familia va en el enlace (#k=...), así nadie inicia sesión.
{
const GUARDADA='metas-llave',PRE='metas__';
const leer=()=>{
  const m=location.hash.match(/k=([a-f0-9]{64})$/);
  try{if(m)localStorage.setItem(GUARDADA,m[1]);return m?m[1]:localStorage.getItem(GUARDADA)}catch{return m&&m[1]}
};
const cuenta=k=>['metas-'+k.slice(0,24)+'@example.com',k.slice(24)];
const poner=k=>history.replaceState(null,'','#k='+k);
let app;
// App con nombre propio y sesión solo en memoria: no toca la sesión de Brújula en el mismo navegador.
async function auth(){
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
    const fila=d=>({data:d?JSON.stringify(d):'',t:Date.now(),borrado:!d});
    // Las transacciones fallan sin internet en vez de quedarse esperando.
    return {
      doc:p=>({
        set:d=>fs.runTransaction(async t=>{t.set(ref(p),fila(d))}),
        delete:()=>fs.runTransaction(async t=>{t.set(ref(p),fila(null))}),
        update:d=>fs.runTransaction(async t=>{
          const s=await t.get(ref(p));
          if(!s.exists||s.data().borrado)throw new Error('ya no existe');
          t.set(ref(p),fila({...JSON.parse(s.data().data),...d}));
        })
      }),
      collection:()=>({onSnapshot:(ok,mal)=>col.onSnapshot(s=>ok({
        metadata:s.metadata,
        docs:s.docs.filter(d=>d.id.startsWith(PRE)&&!d.data().borrado).map(d=>({id:d.id.slice(PRE.length),data:()=>JSON.parse(d.data().data)}))
      }),mal)})
    };
  }
};
}
