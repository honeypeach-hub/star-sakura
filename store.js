/* 保存與同步
   每一筆紀錄都是獨立的一份資料，先存進這台裝置，再送上雲端。
   L 是這台裝置現在的內容，B 是上次和雲端對過的內容；兩個不一樣，就是還沒送出去。
   兩台裝置改到同一筆時，逐欄合併：只有一邊改就用那一邊；文字兩邊都改就兩份都留。 */
export const config={apiKey:'AIzaSyBhnu23K34rBY3KgfgU1F05olHOvHlDsOM',authDomain:'star-sakura.firebaseapp.com',projectId:'star-sakura',storageBucket:'star-sakura.firebasestorage.app',messagingSenderId:'741529014875',appId:'1:741529014875:web:913dc7af4214c93b8ce57e'};
const EMU=location.hostname==='localhost'&&new URLSearchParams(location.search).get('emu');
const TEXT=new Set(['note','memo','x','q','a']);

const norm=o=>{if(!o)return null;const r={};for(const k of Object.keys(o).sort())if(o[k]!==undefined)r[k]=o[k];return r};
export const same=(a,b)=>JSON.stringify(norm(a))===JSON.stringify(norm(b));
// base：上次對過的；mine：這台；theirs：雲端。null 代表已刪除
export function merge(base,mine,theirs,mineNewer){
 if(same(mine,base))return theirs;if(same(theirs,base)||same(mine,theirs))return mine;
 if(!mine)return theirs;if(!theirs)return mine; // 一邊刪、一邊改：留下改過的
 const out={},b=base||{};
 for(const k of new Set([...Object.keys(mine),...Object.keys(theirs)])){const m=mine[k],t=theirs[k],o=b[k];let v;
  if(m===t)v=m;else if(m===o)v=t;else if(t===o)v=m;
  else if(TEXT.has(k)&&typeof m==='string'&&typeof t==='string')v=!m||t.includes(m)?t:!t||m.includes(t)?m:t+'／'+m;
  else v=mineNewer?m:t;
  if(v!==undefined)out[k]=v}
 return out}

const P=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
export const recs=new Map();
let db,uid=null,cursor=0,ch,onRemote=()=>{},before=()=>{},onState=()=>{},writing=Promise.resolve();
const openDb=u=>{const r=indexedDB.open('star-'+u,1);r.onupgradeneeded=()=>{r.result.createObjectStore('rec');r.result.createObjectStore('meta')};return P(r)};
const persist=(keys,cur)=>{const L=keys.map(k=>[k,recs.get(k)]);writing=writing.then(()=>new Promise((ok,no)=>{const t=db.transaction(['rec','meta'],'readwrite');for(const[k,v]of L)if(v)t.objectStore('rec').put(v,k);if(cur)t.objectStore('meta').put(cur,'cursor');t.oncomplete=ok;t.onerror=t.onabort=()=>no(t.error)})).catch(e=>{state.saveError=true;tell();console.error(e)});return writing};
export const state={online:navigator.onLine,signed:false,first:false,busy:false,error:'',saveError:false};
const dirty=()=>[...recs].filter(([,r])=>!same(r.L,r.B)).map(([k])=>k);
export const pending=()=>dirty().length;
const tell=()=>onState({...state,pending:pending()});

// flush：收別台的資料之前，先把畫面上還沒存的存好
export async function openLocal(u,flush,remote,changed){
 uid=u;before=flush;onRemote=remote;onState=changed;db=await openDb(u);recs.clear();
 const t=db.transaction(['rec','meta']),s=t.objectStore('rec'),[k,v,c]=await Promise.all([P(s.getAllKeys()),P(s.getAll()),P(t.objectStore('meta').get('cursor'))]);
 k.forEach((x,i)=>recs.set(x,v[i]));cursor=c||0;
 // 同一台電腦開兩個分頁時，互相通知
 try{ch=new BroadcastChannel('star-'+u);ch.onmessage=e=>{before();const hit=[];for(const[k,r]of e.data){const o=recs.get(k);if(o&&same(o.L,r.L)){o.B=r.B;continue}recs.set(k,o?{L:merge(o.B,o.L,r.L,o.m>r.m),B:r.B,m:Math.max(o.m,r.m)}:r);hit.push(k)}if(hit.length)onRemote(hit);tell()}}catch{}
 navigator.storage?.persist?.().catch(()=>{});
 return cursor>0}
const share=keys=>{try{ch?.postMessage(keys.map(k=>[k,recs.get(k)]))}catch{}};

// 把畫面上的內容和已存的比對，有變的才存
export function save(now){const hit=[],t=Date.now();
 for(const[k,L]of now){const r=recs.get(k);if(!r)recs.set(k,{L:norm(L),B:null,m:t});else if(same(r.L,L))continue;else{r.L=norm(L);r.m=t}hit.push(k)}
 for(const[k,r]of recs)if(r.L&&!now.has(k)){r.L=null;r.m=t;hit.push(k)}
 if(hit.length){persist(hit);share(hit);tell();push()}
 return hit.length}

/* 雲端 */
let F,auth,fs,stop,pushing=false,again=false,timer,delay=2e3;
async function cloud(){if(F)return;const m=await import('./fb.js');const app=m.initializeApp(EMU?{...config,projectId:'demo-star'}:config);
 auth=m.initializeAuth(app,{persistence:[m.indexedDBLocalPersistence,m.browserLocalPersistence]});fs=m.initializeFirestore(app,{localCache:m.memoryLocalCache()});
 if(EMU){m.connectAuthEmulator(auth,'http://localhost:9099',{disableWarnings:true});m.connectFirestoreEmulator(fs,'localhost',8080)}F=m}
export async function login(mail,pw){await cloud();const c=await F.signInWithEmailAndPassword(auth,mail,pw);return c.user.uid}
export async function forgot(mail){await cloud();await F.sendPasswordResetEmail(auth,mail)}
const ref=k=>F.doc(fs,'users',uid,'rec',k);
// 開始同步。first() 在第一次把雲端全部拿下來之後呼叫
export async function connect(first,expired){await cloud();
 F.onAuthStateChanged(auth,u=>{if(!u||u.uid!==uid){state.signed=false;tell();return expired()}if(state.signed)return;state.signed=true;tell();listen(first)})}
function listen(first){stop?.();
 // 往前多看兩分鐘，避免漏掉剛好同時寫入的
 const q=F.query(F.collection(fs,'users',uid,'rec'),F.where('u','>',F.Timestamp.fromMillis(Math.max(0,cursor-12e4))),F.orderBy('u'));
 stop=F.onSnapshot(q,{includeMetadataChanges:true},s=>{before();const hit=[],touched=[];
  for(const c of s.docChanges()){if(c.type==='removed'||c.doc.metadata.hasPendingWrites)continue;const d=c.doc.data(),k=c.doc.id,S=d.x?null:d.d,ms=d.u?.toMillis?.()||0;if(ms>cursor)cursor=ms;if(take(k,S,d.m||0))hit.push(k);touched.push(k)}
  const live=!s.metadata.fromCache;if(live)cursor=Math.max(cursor,1);
  if(touched.length||live&&!state.first)persist(touched,cursor);
  if(hit.length)onRemote(hit);
  if(live){state.error='';if(!state.first){state.first=true;first()}push()}tell()},
  e=>{state.error=e.code;state.first=false;tell();console.error(e);setTimeout(()=>state.signed&&listen(first),3e4)})}
// 收下雲端的一筆；回傳這台的內容有沒有改變
function take(k,S,m){const r=recs.get(k);if(!r){recs.set(k,{L:S,B:S,m});return!!S}
 const L=merge(r.B,r.L,S,r.m>=m),moved=!same(L,r.L);r.L=L;r.B=S;if(moved)r.m=Math.max(r.m,m);return moved}
async function push(){clearTimeout(timer);if(!state.signed||!state.first||!state.online)return;if(pushing){again=true;return}
 const L=dirty().slice(0,40);if(!L.length){state.busy=false;return tell()}
 pushing=state.busy=true;tell();
 try{const got=await F.runTransaction(fs,async t=>{const snap=await Promise.all(L.map(k=>t.get(ref(k)))),out=[];
   snap.forEach((s,i)=>{const k=L[i],r=recs.get(k),d=s.exists()?s.data():null,S=d&&!d.x?d.d:null,v=norm(merge(r.B,r.L,S,r.m>=(d?.m||0)));
    out.push([k,v,S,d?.m||0]);if(!same(v,S)||!d)t.set(ref(k),{d:v||{},x:!v,m:r.m,u:F.serverTimestamp()})});return out});
  before();const hit=[];for(const[k,v,S,m]of got){const r=recs.get(k),L=merge(r.B,r.L,S,r.m>=m);if(!same(L,r.L))hit.push(k);r.L=L;r.B=v}
  persist(L);share(L);if(hit.length)onRemote(hit);delay=2e3;state.error='';again=true}
 catch(e){state.error=e.code||'error';console.error(e);again=false;timer=setTimeout(push,delay);delay=Math.min(delay*2,3e5)}
 pushing=false;state.busy=false;tell();if(again){again=false;push()}}
addEventListener('online',()=>{state.online=true;delay=2e3;tell();push()});addEventListener('offline',()=>{state.online=false;tell()});
export const flush=()=>{delay=2e3;push()};
export async function logout(){stop?.();try{await cloud();await F.signOut(auth)}catch(e){console.error(e)}ch?.close();await writing;db.close();await new Promise(r=>{const q=indexedDB.deleteDatabase('star-'+uid);q.onsuccess=q.onerror=q.onblocked=r})}
