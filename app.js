import * as S from './store.js';
const LS={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}}};
const $=i=>document.getElementById(i),all=(s,f)=>document.querySelectorAll(s).forEach(f),fmt=n=>Math.round(n).toLocaleString('en-US');
let still=matchMedia('(prefers-reduced-motion:reduce)').matches;try{const v=localStorage.getItem('still');if(v)still=v==='1'}catch{}
// 編號用時間加亂數，不同裝置同時新增也不會撞在一起
let idT=0;const uid=()=>idT=Math.max(idT+1,Date.now()*1000+(Math.random()*1000|0));
const st={moon:0,fly:0,coin:[],wl:[],idea:[],days:{},wm:{},chap:[],bag:[],shop:[],novels:[],subs:[],log:[],cd:[],tasks:[],cur:+LS.get('cur')||1,ui:{fl:25,bl:5},today:0,last:-1,use:{s:true,n:true,r:true},r:{word:1000,pom:1,day:3,per:500,wday:3,chap:10,food:500,lp:1,lw:100},
 get fl(){return this.ui.fl},set fl(v){this.ui.fl=v},get bl(){return this.ui.bl},set bl(v){this.ui.bl=v},
 get nDone(){return !!this.days[TD()]?.nd},set nDone(v){day().nd=v},get low(){return this.days[TD()]?.low?TD():''},set low(v){day().low=!!v},get sPaid(){return paid('s')},get nPaid(){return paid('n')}};
const TD=()=>ymd(Date.now()),day=(k=TD())=>st.days[k]??={},paid=(w,d=TD())=>st.coin.some(c=>c.id===d+w);
// 代幣帳本：每一筆進出各自記錄，總數用加的，兩台裝置同時得到代幣也不會少
const tot=()=>{st.moon=st.coin.reduce((a,c)=>a+c.m,0);st.fly=st.coin.reduce((a,c)=>a+c.f,0)},coin=(m,f,w,id=uid())=>{if(st.coin.some(c=>c.id===id))return;st.coin.push({id,m,f,w,t:Date.now()});tot()};
const setOk=(k,v)=>{k.ok=v;day()['ok_'+k.s]=v};

/* 畫面資料和存檔之間的轉換 */
const KIND={sub:['subs',{n:'',shape:0,gone:false,tg:0}],ch:[0,{p:0,n:'',ok:false,at:0,rv:0,due:0}],err:[0,{p:0,q:'',a:'',s:'',t:0,ok:false}],nov:['novels',{n:'',kind:'sakura',seed:1,goal:200000,base:0,gone:false,fin:false}],
 log:['log',{k:'f',s:0,t0:0,t1:0,len:0,note:'',n:0}],wl:['wl',{d:'',b:0,n:0}],chap:['chap',{b:0,t:0}],idea:['idea',{x:'',b:0,t:0,ok:false}],coin:['coin',{m:0,f:0,w:'',t:0}],cd:['cd',{n:'',d:''}],
 shop:['shop',{coin:'m',tier:1,n:'',sub:'',pm:0,pb:0,q:1,p:'w',days:0,mins:0,food:false,cost:0}],bag:['bag',{iid:0,ck:'',coin:'m',tier:1,n:'',sub:'',food:false,cost:0,mins:0,t:0,exp:0,ice:0,left:0,used:0,paid:0,note:'',from:''}]};
function pack(){const M=new Map(),put=(k,L)=>{const F=KIND[k][1];for(const o of L){const d={};for(const f in F)d[f]=o[f]??F[f];M.set(k+':'+o.id,d)}};
 for(const k in KIND)if(KIND[k][0])put(k,st[KIND[k][0]]);for(const s of st.subs){for(const c of s.ch){c.p=s.id;c.id??=uid()}for(const e of s.err){e.p=s.id;e.id??=uid()}put('ch',s.ch);put('err',s.err)}
 for(const d in st.days)if(Object.keys(st.days[d]).length)M.set('day:'+d,{...st.days[d]});for(const w in st.wm)M.set('week:'+w,{memo:st.wm[w]});
 for(const k of['r','use','ui'])M.set('cfg:'+k,{...st[k]});return M}
function unpack(){const N={},old={};for(const k in KIND){N[k]=[];old[k]=new Map()}for(const k in KIND)if(KIND[k][0])for(const o of st[KIND[k][0]])old[k].set(o.id,o);for(const s of st.subs){for(const c of s.ch)old.ch.set(c.id,c);for(const e of s.err)old.err.set(e.id,e)}
 const days={},wm={};for(const[key,r]of S.recs){if(!r.L)continue;const i=key.indexOf(':'),k=key.slice(0,i),x=key.slice(i+1),d=r.L;
  if(k==='day')days[x]={...d};else if(k==='week')wm[x]=d.memo||'';else if(k==='cfg'){if(st[x])Object.assign(st[x],d)}
  else if(KIND[k]){const id=/^\d+$/.test(x)?+x:x,o=old[k].get(id)||{id};for(const f in KIND[k][1])o[f]=d[f]??KIND[k][1][f];N[k].push(o)}}
 const by=(a,b)=>a.id<b.id?-1:a.id>b.id?1:0;for(const k in N)N[k].sort(by);for(const k in KIND)if(KIND[k][0])st[KIND[k][0]]=N[k];st.log.sort((a,b)=>a.t0-b.t0);st.days=days;st.wm=wm;
 const m=new Map(st.subs.map(s=>[s.id,s]));for(const s of st.subs){s.ch=[];s.err=[]}for(const c of N.ch)m.get(c.p)?.ch.push(c);for(const e of N.err)m.get(e.p)?.err.push(e);
 if(st.novels.length&&!st.novels.some(b=>!b.gone))st.novels[0].gone=false;tot()}
let ready=false,ct;const commit=()=>{clearTimeout(ct);if(ready)S.save(pack())},later=()=>{clearTimeout(ct);ct=setTimeout(commit,250)};
for(const e of['click','input','change','submit'])document.addEventListener(e,later);addEventListener('pagehide',commit);
// 第一次使用時的內容
function fresh(){['國文','法學知識與英文','心理測驗與評量','心理衛生（含變態心理學）','諮商與輔導','社會工作概論','少年事件處理法','人類行為與發展'].forEach((n,i)=>st.subs.push({id:i+1,shape:i,n,gone:false,tg:0,ch:[],err:[],pom:0}));st.novels.push({id:1,n:'第一部小說',kind:'sakura',seed:1207,base:0,words:0,goal:200000,gone:false,fin:false});st.cd.push({id:1,n:'心輔員考試',d:'2028-08-15'});seedShop()}
const CK='<i><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10.500l4 4 8-9"/></svg></i>';
const gem=(p)=>{const c=document.createElement('canvas');c.width=c.height=78;A.tomato(c.getContext('2d'),39,45,31.0-2,p);return c};

/* 畫面數字 */
const vis=()=>[st.use.s&&0,1,st.use.n&&2,3].filter(x=>x!==false);
const left=d=>{const[y,m,q]=d.split('-').map(Number),t=new Date();return Math.round((Date.UTC(y,m-1,q)-Date.UTC(t.getFullYear(),t.getMonth(),t.getDate()))/864e5)};
function count(){const L=st.cd.filter(c=>c.d).map(c=>({...c,v:left(c.d)})).sort((a,b)=>(a.v<0)-(b.v<0)||Math.abs(a.v)-Math.abs(b.v)),a=L[0],e=el('button',{className:'link',textContent:a?'編輯倒數日':'加一個倒數日',onclick:openC}),box=$('count');
 if(!a)return box.replaceChildren(e);const nm=a.n||'倒數日';const big=a.v>0?[el('b',{textContent:fmt(a.v)}),el('div',{},el('p',{textContent:'天後是'+nm}),e)]:[el('div',{},el('p',{textContent:a.v===0?`今天就是${nm}，慢慢來。`:`${nm}結束了，辛苦了。`,style:'font-size:24px;font-weight:700'}),e)];
 const rest=L.slice(1).filter(c=>c.v>=0).slice(0,3);box.replaceChildren(...big,...(rest.length?[el('p',{className:'more',textContent:rest.map(c=>`${c.n||'倒數日'}還有 ${fmt(c.v)} 天`).join('，')})]:[]))}
function draw(){
 all('[data-moon]',e=>e.textContent=st.moon);all('[data-fly]',e=>e.textContent=st.fly);
 $('date').textContent=new Date().toLocaleDateString('zh-TW',{month:'long',day:'numeric',weekday:'long'});count();
 $('hS').hidden=$('study').hidden=!st.use.s;$('hN').hidden=$('novel').hidden=!st.use.n;$('home2').classList.toggle('one',!(st.use.s&&st.use.n));all('nav button',b=>b.hidden=!vis().includes(+b.dataset.p));const B=book();
 $('nSel').replaceChildren(...books().map(b=>new Option(b.n,b.id,false,b.id===B.id)));
 $('books').replaceChildren(...books().map(b=>{const e=document.createElement('button');e.setAttribute('aria-pressed',b.id===B.id);e.append(ico(b.kind),b.n);e.onclick=()=>pickB(b.id);return e}),(()=>{const e=document.createElement('button');e.textContent='新的小說';e.onclick=()=>openN(null);return e})());
 $('nName').textContent=B.n;fill($('ts'));
 $('tasks').replaceChildren(...(st.tasks.length?[]:[el('p',{className:'hint',textContent:subs().length?'今天還沒排科目，可以在「讀書」頁的「編輯科目」勾選。':'還沒有科目。到「讀書」頁按「編輯科目」新增。'})]),...st.tasks.map(k=>{const r=document.createElement('div');r.className='task';const b=document.createElement('button');b.className='tick';b.setAttribute('role','checkbox');b.setAttribute('aria-checked',k.ok);b.setAttribute('aria-label','完成'+sub(k.s).n);b.innerHTML=CK;b.onclick=()=>{setOk(k,!k.ok);draw();payStudy()};
  const t=document.createElement('div'),h=document.createElement('strong');h.textContent=sub(k.s).n;const g=document.createElement('div');g.className='gems';for(let i=0;i<Math.max(k.goal,k.got);i++)g.append(gem(i<k.got?1:0));const n=document.createElement('span');n.textContent=`${k.got} / ${k.goal} 顆`;g.append(n);t.append(h,g);
  const s=document.createElement('button');s.className='btn s g';s.textContent='計時';s.setAttribute('aria-label','計時 '+sub(k.s).n);s.onclick=()=>openT(k.s);r.append(b,t,s);return r}));
 $('nt').innerHTML=CK;$('nt').setAttribute('aria-checked',st.nDone);$('wT').textContent=fmt(st.today);$('nGoal').textContent=`今天寫 ${fmt(goalW())} 字`;$('wB').style.width=Math.min(100,st.today/goalW()*100)+'%';$('nLeft').textContent=st.today>=goalW()?'今天的目標到了':`再 ${fmt(goalW()-st.today)} 字就到了`;extra();
 $('nT').textContent=fmt(B.words);$('nB').style.width=Math.min(100,B.words/B.goal*100)+'%';$('nC').textContent=B.fin?`這本寫完了，${A.kinds[B.kind].n}滿開。`:B.words>=B.goal?`${A.kinds[B.kind].n}滿開了。`:`目標 ${fmt(B.goal)} 字。${A.kinds[B.kind].n}已經開了 ${bloom()} 簇，下一簇還差 ${fmt(1000-B.words%1000)} 字。`;{if(B.ch)$('nC').textContent+=`修完了 ${B.ch} 章。`;const v=st.log.reduce((a,r)=>a+(r.k==='f'&&r.s===-B.id?r.len:0),0);if(v)$('nC').textContent+=`番茄鐘陪你寫了 ${dur(v)}。`}
 $('pT').textContent=pom();
 $('subs').replaceChildren(...subs().map(s=>{const r=document.createElement('div');r.className='sub';const a=document.createElement('div');a.innerHTML='<div class="rowt"><button class="nm"></button><small></small></div><div class="bar"><i></i></div>';{const q=a.querySelector('.nm');q.textContent=s.n;q.title='看細項';q.onclick=()=>openH(s)}{const z=s.err.filter(e=>!e.ok).length;if(z){const k=el('button',{className:'er2',textContent:`錯題 ${z}`,onclick(){openH(s,'b')}});a.append(k)}}a.querySelector('small').textContent=s.all?`${s.done} / ${s.all} 項`:'還沒有細項';a.querySelector('i').style.width=(s.all?s.done/s.all*100:0)+'%';const b=document.createElement('button');b.className='btn s g';const f=full(s);b.textContent=f?'已連線':s.all?'完成一項':'加細項';b.disabled=f;b.onclick=()=>{if(!s.all)return openH(s);s.ch.find(c=>!c.ok).ok=true;chDone(s)};r.append(a,b);return r}));
 $('goBag').textContent=`小背包（${st.bag.filter(t=>!t.used&&!t.dead).length}）`;soon();later();{const B=book();$('finN').textContent=B.fin?'改回還在寫':'寫完整本了'}$('mo1').textContent=still?'動畫：關':'動畫：開';document.documentElement.classList.toggle('still',still)}
const oth=()=>st.log.reduce((a,r)=>a+(r.k==='f'&&!r.s?r.n:0),0),pom=()=>st.subs.reduce((a,s)=>a+s.pom,0)+oth(),subs=()=>st.subs.filter(s=>!s.gone),sub=i=>st.subs.find(s=>s.id===i&&!s.gone),books=()=>st.novels.filter(b=>!b.gone),book=()=>books().find(b=>b.id===st.cur)||books()[0],top=b=>Math.max(1,Math.round(b.goal/1000)),bloom=(b=book())=>b.fin?top(b):Math.min(top(b),Math.floor(b.words/1000));
// 分類編號：科目是正數，小說是負數，0 是其他事情
const nameOf=i=>i>0?st.subs.find(s=>s.id===i)?.n:i<0?st.novels.find(b=>b.id===-i)?.n:'其他事情';
const fill=(e,keep)=>{const v=keep??e.value,G=(l,L)=>{const g=document.createElement('optgroup');g.label=l;g.append(...L);return g},S=st.subs.filter(s=>(!s.gone&&st.use.s)||s.id===keep),B=st.novels.filter(b=>(!b.gone&&st.use.n)||-b.id===keep);e.replaceChildren(...(S.length?[G('讀書',S.map(x=>new Option(x.n,x.id)))]:[]),...(B.length?[G('小說',B.map(x=>new Option(x.n,-x.id)))]:[]),G('其他',[new Option('其他事情',0)]));if([...e.options].some(o=>o.value===String(v)))e.value=v;else e.selectedIndex=0};
const ico=k=>{const c=document.createElement('canvas');c.width=c.height=92;A.icon(c,k);return c},look=(b,n=bloom(b))=>({kind:b.kind,seed:b.seed,n,max:top(b)});
const pickB=i=>{st.cur=i;LS.set('cur',i);draw();paintS()};$('nSel').onchange=e=>pickB(+e.target.value);

const Q=[];let busy=0;
function gain(k,txt){Q.push([k,txt]);if(!busy)next()}
function next(){const q=Q.shift();if(!q){busy=0;return}busy=1;const g=$('gain');g.querySelector('svg').style.display=q[0]?'':'none';if(q[0])g.querySelector('use').setAttribute('href','#'+q[0]);g.querySelector('b').textContent=q[1];g.classList.remove('on');void g.offsetWidth;g.classList.add('on');if(q[0])play('coin');setTimeout(next,2600)}
function payStudy(){if(isLow())return payLow();if(!st.sPaid&&st.tasks.length&&st.tasks.every(t=>t.ok)){coin(st.r.day,0,'完成今日目標',TD()+'s');draw();gain('moon',`完成今日目標，月亮幣 +${st.r.day}`)}}
function payNovel(){if(isLow())return payLow();if(!st.nPaid&&st.nDone){coin(0,st.r.wday,'達到當日字數',TD()+'n');draw();gain('fly',`寫到今天的字數，蝴蝶幣 +${st.r.wday}`)}}
$('nt').onclick=()=>{st.nDone=!st.nDone;draw();payNovel()};
$('wf').onsubmit=e=>{e.preventDefault();const n=Math.floor(+$('wi').value);if(!(n>0))return $('wi').focus();$('wi').value='';$('wi').blur();write(book().id,n)};
const dayW=d=>st.wl.reduce((a,w)=>a+(w.d===d?w.n:0),0),goalW=()=>isLow()?st.r.lw:st.r.word;
function write(id,n,d=TD()){const td=d===TD(),a=dayW(d),b=a+n;st.wl.push({id:uid(),d,b:id,n});let c=Math.floor(Math.max(0,b)/st.r.per)-Math.floor(Math.max(0,a)/st.r.per);if(c)coin(0,c,c>0?'寫小說':'更正字數');if(!td&&b>=st.r.word&&!paid('n',d)){coin(0,st.r.wday,'達到當日字數',d+'n');c+=st.r.wday}sync();if(td&&st.today>=goalW())st.nDone=true;draw();if(c>0)gain('fly',`蝴蝶幣 +${c}`);payNovel();paintS()}
$('mo1').onclick=()=>{still=!still;try{localStorage.setItem('still',still?1:0)}catch{}draw();if(still)for(const i of['fxS','fxT','fxN']){const c=$(i);c.width=c.width}};

/* 背景 */
const sS=A.scene($('bgS')),sT=A.scene($('cvT'));
const paintS=()=>sS([look(book())],{base:innerHeight>innerWidth?.6:.84,x:.66,top:innerHeight>innerWidth?.1:.05});
const paintT=n=>sT([look(book(),n)],{base:innerHeight>innerWidth?.74:.82,x:.5,top:.08});
const bg=(id,fn)=>{const f=A.fit($(id));if(f)fn(f.c,f.w,f.h)};
function paint(){bg('bgN',A.night);bg('bgD',A.dusk);bg('bgC',(c,w,h)=>A.dusk(c,w,h,1));paintS();if(!$('sky').hidden)showSky();if(!$('tree').hidden)paintT(+$('grow').value);if(!$('garden').hidden)showG();if(!$('shop').hidden)bgH();if(!$('bag').hidden)bg('cvB',(c,w,h)=>A.dusk(c,w,h,1));if(!$('timer').hidden)size()}
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{track.scrollTo({left:vis().indexOf(page)*track.clientWidth,behavior:'instant'});paint()},160);if(!$('timer').hidden)size()});

/* 左右切換 */
const track=$('track');let page=1;
const mark=()=>all('nav button',b=>b.setAttribute('aria-current',+b.dataset.p===page));
const goP=i=>{track.scrollTo({left:vis().indexOf(i)*track.clientWidth,behavior:still?'instant':'smooth'})};
all('nav button',b=>b.onclick=()=>goP(+b.dataset.p));
let sc;track.addEventListener('scroll',()=>{clearTimeout(sc);sc=setTimeout(()=>{page=vis()[Math.round(track.scrollLeft/track.clientWidth)]??1;mark()},70)},{passive:true});
addEventListener('keydown',e=>{if(e.key==='Escape'){if(document.querySelector('dialog[open]'))return;if(!$('timer').hidden)leave();else closeF();return}if(/INPUT|SELECT/.test(e.target.tagName)||document.querySelector('.full:not([hidden]),dialog[open]'))return;if(e.key==='ArrowLeft')goP(vis()[Math.max(0,vis().indexOf(page)-1)]);if(e.key==='ArrowRight')goP(vis()[Math.min(vis().length-1,vis().indexOf(page)+1)])});

/* 總紀錄 */
let back;const openF=id=>{back=document.activeElement;$(id).hidden=false;track.inert=true;$(id).querySelector('button').focus({preventScroll:true})};
const closeF=()=>{all('.full',f=>f.hidden=true);track.inert=false;back?.focus?.({preventScroll:true})};
all('[data-x]',b=>b.onclick=closeF);
function showSky(){const L=subs(),wide=innerWidth>innerHeight*.95,cl=wide?(L.length>8?5:4):2;$('skyH').style.height=Math.ceil(L.length/cl)*(wide?250:165)+100+'px';const P=A.sky($('cvS'),L,st.last,st.subs.filter(s=>s.gone).reduce((a,s)=>a+s.pom,0)+oth());$('skyT').textContent=`${pom()} 顆星`;$('stars').replaceChildren(...P.map(([x,y],i)=>{const s=L[i],b=document.createElement('button'),n=document.createElement('b');b.className='star'+(full(s)?' done':'');b.style.cssText=`left:${x}px;top:${y}px;width:${Math.min(210,innerWidth/2-6)}px`;n.textContent=s.n.replace(/（.*/,'');const t=document.createElement('span'),base=`${s.pom} 顆番茄`;t.textContent=base;b.append(n,t);b.onclick=()=>{t.textContent=t.textContent===base?(full(s)?'全部讀完':`${s.done} / ${s.all} 項`):base};return b}))}
$('goS').onclick=()=>{openF('sky');showSky()};
const setTree=n=>{$('grow').max=top(book());$('grow').value=n;$('tN').textContent=book().n+'，拖曳看看它怎麼長大';$('tW').textContent=(n===bloom()?fmt(book().words):fmt(n*1000))+' 字';$('tC').textContent=n===0?'還是小樹苗':n>=top(book())?'滿開':`${n} 簇花`;paintT(n)};
$('goK').onclick=()=>{openF('tree');setTree(bloom())};$('now').onclick=()=>setTree(bloom());
let rq;$('grow').oninput=e=>{const n=+e.target.value;cancelAnimationFrame(rq);rq=requestAnimationFrame(()=>setTree(n))};

/* 番茄紀錄與統計 */
const hm=t=>{const d=new Date(t);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')},day0=(t=Date.now())=>new Date(t).setHours(0,0,0,0),back0=n=>{const d=new Date(day0());d.setDate(d.getDate()-n);return+d};
const dur=s=>{if(s<60)return Math.round(s)+' 秒';const m=Math.round(s/60),h=m/60|0;return h?`${fmt(h)} 小時${m%60?` ${m%60} 分`:''}`:m+' 分'};
const ymd=t=>{const d=new Date(t);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`},md=t=>new Date(t).toLocaleDateString('zh-TW',{month:'long',day:'numeric',weekday:'short'});
function sync(){for(const s of st.subs){s.pom=st.log.reduce((a,r)=>a+(r.s===s.id?r.n:0),0);s.all=s.ch.length;s.done=s.ch.filter(c=>c.ok).length}
 for(const b of st.novels){b.words=Math.max(0,b.base+st.wl.reduce((a,w)=>a+(w.b===b.id?w.n:0),0));b.ch=st.chap.filter(c=>c.b===b.id).length}
 st.today=Math.max(0,dayW(TD()));st.last=st.log.findLast?.(r=>r.k==='f'&&r.s>0)?.s??-1;const t=day0(),D=st.days[TD()]||{};st.tasks=st.subs.filter(s=>!s.gone&&s.tg>0).map(s=>({s:s.id,goal:s.tg,ok:!!D['ok_'+s.id],got:st.log.reduce((a,r)=>a+(r.s===s.id&&r.t0>=t?r.n:0),0)}));stats()}
let rg=7,lim=12,flt='a';const FL=[['a','全部'],['s','讀書'],['n','小說']];const RG=[[1,'今天'],[7,'7 天'],[30,'30 天'],[0,'全部']];
const cols=(box,read,D,tip,idle,ax)=>{const mx=Math.max(1,...D.map(d=>d.v)),c=el('div',{className:'cols'},...D.map(d=>{const b=el('button',{type:'button',ariaLabel:tip(d)},el('i',{style:`height:${d.v?Math.max(2,d.v/mx*100):0}%`}));b.onpointerenter=b.onfocus=b.onclick=()=>{$(read).textContent=tip(d);c.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))};return b}));$(read).textContent=idle;$(box).replaceChildren(c,el('div',{className:'ax'},...D.map((d,i)=>el('span',{textContent:ax(d,i)}))))};
function stats(){week();$('flt').hidden=!(st.use.s&&st.use.n);if($('flt').hidden)flt='a';all('#flt button',b=>b.setAttribute('aria-pressed',b.dataset.k===flt));all('#range button',b=>b.setAttribute('aria-pressed',+b.dataset.d===rg));const from=rg?back0(rg-1):0,L=st.log.filter(r=>r.t0>=from),F=L.filter(r=>r.k==='f'&&(flt==='a'||(flt==='n'?r.s<0:r.s>=0))),sum=(a,k)=>a.reduce((x,r)=>x+r[k],0);
 $('sum').replaceChildren(...[['專注',dur(sum(F,'len'))],['番茄',sum(F,'n')+' 顆'],['休息',dur(sum(L.filter(r=>r.k==='b'),'len'))]].map(([a,b])=>el('p',{},a,el('b',{textContent:b}))));
 const cat=[...(flt==='n'?[]:st.subs.map(s=>({id:s.id,n:s.n,gone:s.gone||!st.use.s}))),...(flt==='s'?[]:st.novels.map(b=>({id:-b.id,n:b.n,gone:b.gone||!st.use.n}))),...(flt==='n'?[]:[{id:0,n:'其他事情',gone:true,x:1}])],S=cat.map(s=>{const r=F.filter(x=>x.s===s.id);return{s,n:sum(r,'n'),v:sum(r,'len')}}).filter(x=>x.v||!x.s.gone).sort((a,b)=>b.v-a.v),mx=Math.max(1,...S.map(x=>x.v));
 $('bySub').replaceChildren(...S.map(x=>el('div',{className:'sr'},el('div',{className:'rowt'},el('strong',{textContent:x.s.n+(x.s.gone&&!x.s.x?'（已收起）':'')}),el('span',{textContent:x.v?`${x.n} 顆，${dur(x.v)}`:'還沒開始'})),el('div',{className:'bar'},el('i',{style:`width:${x.v/mx*100}%`})))));
 $('cDay').hidden=rg===1;if(rg!==1){const first=F.length?day0(F[0].t0):day0(),span=rg||Math.max(7,Math.round((day0()-first)/864e5)+1),w=span>35?7:1,D=[];for(let i=Math.ceil(span/w)-1;i>=0;i--){const a=back0(i*w+w-1),b=back0(i*w-1),r=F.filter(x=>x.t0>=a&&x.t0<b);D.push({a,b,v:sum(r,'len'),n:sum(r,'n')})}
  $('dayT').textContent=w>1?'每週的專注時間':'每天的專注時間';const q=Math.max(1,Math.ceil(D.length/6));cols('byDay','dayR',D,d=>`${md(d.a)}${w>1?' 起一週':''}：${d.v?`${dur(d.v)}，${d.n} 顆`:'休息日'}`,`平均${w>1?'每週':'每天'} ${dur(sum(F,'len')/D.length)}。點長條看細節`,(d,i)=>D.length<=7&&w===1?new Date(d.a).toLocaleDateString('zh-TW',{weekday:'narrow'}):(D.length-1-i)%q===0?`${new Date(d.a).getMonth()+1}/${new Date(d.a).getDate()}`:'')}
 const H=Array.from({length:24},(_,h)=>({h,v:0}));for(const r of F)H[new Date(r.t0).getHours()].v+=r.len;const top1=H.reduce((a,b)=>b.v>a.v?b:a);cols('byHr','hrR',H,d=>`${d.h} 點到 ${d.h+1} 點：${dur(d.v)}`,top1.v?`最常在 ${top1.h} 點到 ${top1.h+1} 點之間開始`:'還沒有紀錄',d=>d.h%6?'':d.h+' 點');
 const V=L.filter(r=>F.includes(r)||(r.k==='b'&&$('showB').checked)).reverse(),out=[];let pd='';for(const r of V.slice(0,lim)){const k=md(r.t0);if(k!==pd){out.push(el('h3',{textContent:k}));pd=k}const gap=Math.round((r.t1-r.t0)/6e4-r.len/60),f=r.k==='f';out.push(el('button',{className:'lg'+(f?'':' b'),onclick(){openR(r)}},el('span',{textContent:`${hm(r.t0)}–${hm(r.t1)}`}),el('span',{},el('strong',{textContent:f?nameOf(r.s)||'':'休息'}),...(r.note?[el('em',{textContent:r.note})]:[]),...(gap>0?[el('em',{textContent:`中間暫停 ${gap} 分`})]:[])),el('span',{textContent:dur(r.len)+(f&&!r.n?'，提前結束':r.n>1?`，${r.n} 顆`:'')})))}
 if(!V.length)out.push(el('p',{className:'hint',textContent:'這段時間還沒有番茄。'}));$('logs').replaceChildren(...out);$('moreL').hidden=V.length<=lim}
$('flt').innerHTML=FL.map(([k,n])=>`<button data-k="${k}">${n}</button>`).join('');all('#flt button',b=>b.onclick=()=>{flt=b.dataset.k;lim=12;stats()});
$('range').innerHTML=RG.map(([d,n])=>`<button data-d="${d}">${n}</button>`).join('');all('#range button',b=>b.onclick=()=>{rg=+b.dataset.d;lim=12;stats()});$('showB').onchange=()=>stats();$('moreL').onclick=()=>{lim+=30;stats()};
let er;function openR(r){er=r;const f=!r||r.k==='f',n=Date.now();$('dRt').textContent=r?(f?'修改這筆紀錄':'修改休息紀錄'):'補登番茄';fill($('rS'),r&&f?r.s:undefined);$('rS').parentNode.hidden=$('rN').parentNode.hidden=$('rC').parentNode.hidden=!f;$('rN').value=r?r.note:'';const a=r?r.t0:n-25*6e4,b=r?r.t1:n;$('rD').value=ymd(a);$('rA').value=hm(a);$('rB').value=hm(b);$('rC').value=r?r.n:1;$('rH').textContent=r?'刪除只會拿掉這筆時間和星星，代幣不會扣。':'用別的番茄鐘讀的也可以補在這裡，一樣會得到代幣。';$('rDel').hidden=!r;$('rDel').textContent='刪除';$('dR').showModal()}
$('addR').onclick=()=>openR(null);
$('rDel').onclick=e=>{if(e.target.textContent==='刪除')return e.target.textContent='再按一次刪除';st.log=st.log.filter(r=>r.id!==er.id);$('dR').close();sync();draw()};
$('rOk').onclick=()=>{const at=t=>{const[y,m,d]=$('rD').value.split('-').map(Number),[h,i]=t.split(':').map(Number);return+new Date(y,m-1,d,h,i)};if(!$('rD').value||!$('rA').value||!$('rB').value)return $('rH').textContent='請填日期、開始和結束時間。';let a=at($('rA').value),b=at($('rB').value);if(b<a)b+=864e5;if(b-a<6e4&&!(er&&hm(er.t0)===$('rA').value&&hm(er.t1)===$('rB').value))return $('rH').textContent='結束時間要晚於開始時間。';if(b-a>12*36e5)return $('rH').textContent='這筆超過 12 小時，請檢查開始和結束時間。';
 const f=!er||er.k==='f',n=f?Math.max(0,Math.min(20,Math.round(+$('rC').value)||0)):0,old=er?er.n:0;if(er){if(hm(er.t0)!==$('rA').value||hm(er.t1)!==$('rB').value||ymd(er.t0)!==$('rD').value){const same=b-a===Math.round((er.t1-er.t0)/6e4)*6e4;if(!same)er.len=(b-a)/1000;er.t0=a;er.t1=b}if(f){er.s=+$('rS').value;er.note=$('rN').value.trim();er.n=n}st.log.sort((x,y)=>x.t0-y.t0)}else put({k:'f',s:+$('rS').value,t0:a,t1:b,len:(b-a)/1000,note:$('rN').value.trim(),n});
 $('dR').close();const add=Math.max(0,n-old)*st.r.pom,w=f&&+$('rS').value<0;if(add)coin(w?0:add,w?add:0,'補登番茄');sync();draw();if(add)gain(w?'fly':'moon',`${w?'蝴蝶幣':'月亮幣'} +${add}`)};

/* 科目細項 */
const full=s=>s.all>0&&s.done>=s.all,chSync=s=>{s.all=s.ch.length;s.done=s.ch.filter(c=>c.ok).length;for(const c of s.ch){if(c.ok&&!c.at){c.at=now();c.rv=0;c.due=addD(now(),1)}else if(!c.ok){c.at=0;c.due=0}}};
const chDone=s=>{const was=full(s);chSync(s);draw();if(!was&&full(s))gain('moon',`${s.n.replace(/（.*/,'')}的星座連線了，特級券開放`)};
const sure=(b,txt,fn)=>{const old=b.textContent;if(b.dataset.a==='1'){clearTimeout(b._t);b.dataset.a='';return fn()}b.dataset.a='1';b.textContent=txt;b._t=setTimeout(()=>{b.dataset.a='';b.textContent=old},3500)};
let hs;const openH=(s,tab='a')=>{hs=s;$('dHt').textContent=s.n;$('hNew').value='';hTab(tab);hRows();eRows();$('dH').showModal()};
const hRows=()=>$('hRows').replaceChildren(...hs.ch.map((c,i)=>el('div',{className:'hr'},el('input',{type:'checkbox',id:'hc'+i,checked:c.ok,ariaLabel:c.n,onchange(){c.ok=this.checked;chDone(hs)}}),el('input',{type:'text',id:'ht'+i,value:c.n,maxLength:60,ariaLabel:'細項名稱',onchange(){c.n=this.value.trim()||c.n;this.value=c.n}}),el('button',{className:'btn s g',textContent:'刪除',onclick(){sure(this,'確定',()=>{hs.ch=hs.ch.filter(x=>x!==c);chSync(hs);draw();hRows()})}}))));
$('hAdd').onclick=()=>{const L=$('hNew').value.split('\n').map(x=>x.trim()).filter(Boolean);if(!L.length)return $('hNew').focus();hs.ch.push(...L.map(n=>({id:uid(),n:n.slice(0,60),ok:false})));$('hNew').value='';chSync(hs);draw();hRows();$('hRows').lastElementChild.scrollIntoView({block:'nearest'})};
$('finN').onclick=e=>{const b=book();if(b.fin){b.fin=false;draw();paintS();return}sure(e.target,'再按一次確認寫完',()=>{b.fin=true;draw();paintS();gain('fly',`《${b.n}》寫完了，特級券開放`)})};

/* 商店、背包、食物預算 */
const TI=['','初級','中級','高級','特級'],D1=864e5,now=()=>Date.now(),mon0=t=>{const d=new Date(t);return+new Date(d.getFullYear(),d.getMonth(),1)},monN=t=>{const d=new Date(t);return+new Date(d.getFullYear(),d.getMonth()+1,1)},addD=(t,n)=>{const d=new Date(t);return+new Date(d.getFullYear(),d.getMonth(),d.getDate()+n)};
const week0=t=>addD(t,-((new Date(t).getDay()+6)%7)),per=(p,t)=>{if(p==='m')return[mon0(t),monN(t)];const w=week0(t);if(p==='w')return[w,addD(w,7)];const i=Math.round((w-new Date(2024,0,1))/D1/7),a=addD(w,-7*(i%2));return[a,addD(a,14)]};
function seedShop(){let id=1;const I=(coin,tier,n,sub,price,o={})=>st.shop.push({id:id++,coin,tier,n,sub,pm:coin==='m'?price:0,pb:coin==='b'?price:0,q:1,p:['','w','2w','m','x'][tier],days:0,mins:0,food:false,cost:0,...o});
 I('m',1,'零食券','50 元',15,{food:true,cost:50,days:14});I('m',1,'酒水券','50 元',15,{food:true,cost:50,days:14});I('m',1,'小玩具券','50 元',15);I('m',2,'昂貴水果券','1 份',60,{food:true,cost:200,days:30});I('m',2,'遊戲小月卡券','1 張',60);I('m',3,'旅遊券','1 日',200);I('m',4,'黑膠唱片券','1 張',150);
 for(const n of['世界觀設定券','人物設定券','和 AI 暢聊券'])I('b',1,n,'1 小時',8,{mins:60});for(const n of['封面設計券','排版券'])I('b',2,n,'1 小時',30,{mins:60});I('b',3,'帶稿出門寫作券','1 日',100);I('b',4,'印書券','1 本',0);}
const snap=i=>({coin:i.coin,tier:i.tier,n:i.n,sub:i.sub,food:i.food,cost:i.cost,mins:i.mins,exp:0,ice:0,left:0,used:0,paid:0,note:'',from:'',dead:false});
const spent=()=>st.bag.reduce((a,t)=>a+(t.food&&t.used>=mon0(now())&&t.used<monN(now())?t.paid:0),0),room=()=>st.r.food-spent();
// 過期、封存、解凍、補貨都在這裡整理
function tidy(){const n=now(),kill=()=>{for(const t of st.bag)t.dead=!t.used&&!t.ice&&!!t.exp&&t.exp<n};kill();const r=room();
 for(const t of st.bag)if(t.food&&!t.used&&!t.dead&&t.exp){if(!t.ice&&t.cost>r){t.ice=n;t.left=t.exp-n}else if(t.ice&&t.cost<=r){const m=mon0(n);t.exp=(t.ice<m?m:n)+t.left;t.ice=0;t.left=0}}kill();
 for(const i of st.shop)if(i.tier<4){const[a,b]=per(i.p,n);i.left=Math.max(0,i.q-st.bag.filter(t=>t.iid===i.id&&t.t>=a&&t.t<b).length)}}
const dl=t=>Math.max(1,Math.ceil((t.ice?t.left:t.exp-now())/D1)),dt=t=>`${new Date(t).getMonth()+1}月${new Date(t).getDate()}日`;
const unl=c=>c==='m'?st.subs.filter(s=>full(s)).map(s=>({k:'s'+s.id,n:s.n})):st.novels.filter(b=>b.fin&&!b.gone).map(b=>({k:'n'+b.id,n:b.n})),open4=c=>unl(c).filter(x=>!st.bag.some(t=>t.ck===x.k));
const svg=k=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg'),u=document.createElementNS('http://www.w3.org/2000/svg','use');s.setAttribute('viewBox','0 0 100 100');u.setAttribute('href','#'+k);s.append(u);return s};
let sh='m',edit=false;const bgH=()=>bg('cvH',(c,w,h)=>sh==='m'?A.night(c,w,h,0):A.meadow(c,w,h));
function openShop(c){sh=c;edit=false;if($('shop').hidden)openF('shop');$('shop').className='full '+c;bgH();shop();$('shop').querySelector('.scr').scrollTop=0}
function shop(){tidy();$('shT').textContent=(sh==='m'?'月亮幣':'蝴蝶幣')+'商店';const k=sh==='m'?'moon':'fly',cs=svg(k);cs.classList.add('c');$('shC').replaceChildren(cs,String(st[k]));$('toBag').textContent=`小背包（${st.bag.filter(t=>!t.used&&!t.dead).length}）`;$('edH').textContent=edit?'改好了':'修改票券';
 const card=i=>{const w=el('div',{className:'tw'}),price=el('div',{className:'pr'}),u=i.tier===4?open4(sh):null,left=u?u.length:i.left,lackM=i.pm-st.moon,lackB=i.pb-st.fly,b=el('button',{className:'btn'});let sub=i.sub,lf;
  if(i.pm)price.append(el('span',{},svg('moon'),String(i.pm)));if(i.pb)price.append(el('span',{},svg('fly'),String(i.pb)));if(!i.pm&&!i.pb&&i.n)price.append('免費');
  if(u&&u.length)sub+=`，${u[0].n.replace(/（.*/,'')}${sh==='m'?'讀完了':'寫完了'}`;lf=u&&!left?(sh==='m'?'讀完一整科才開放':'寫完一整本才開放'):`還可購買 ${left} 張`;
  if(edit){b.textContent='修改';b.onclick=()=>openI(i)}else if(!i.n){b.textContent='填一個';b.onclick=()=>openI(i);lf=''}
  else if(!left){b.disabled=true;b.textContent=u?'還沒開放':i.p==='w'?'星期一補貨':dt(per(i.p,now())[1])+'補貨'}
  else if(i.food&&i.cost>room()){b.disabled=true;b.textContent='下個月再開';lf='本月食物預算不夠了'}
  else if(lackM>0||lackB>0){b.disabled=true;b.textContent=lackM>0?`還差 ${lackM} 枚`:`還差 ${lackB} 枚`}
  else{b.textContent='購買';b.onclick=()=>sure(b,'確定購買',()=>buy(i))}
  b.setAttribute('aria-label',`${i.n||'空白票券'}：${b.textContent}`);
  w.append(el('div',{className:'tk t'+i.tier},el('span',{className:'ti',textContent:TI[i.tier]}),el('h3',{textContent:i.n||'還沒想好'}),el('span',{className:'su',textContent:i.n?sub:''}),el('span',{className:'lf',textContent:lf}),price,b));return w};
 const L=st.shop.filter(i=>i.coin===sh);$('tix').replaceChildren(...L.filter(i=>i.tier<4).map(card));$('tixS').replaceChildren(...L.filter(i=>i.tier===4).map(card))}
function buy(i){tidy();const u=i.tier===4?open4(i.coin)[0]:null;if(i.tier===4?!u:i.left<1)return shop();if(st.moon<i.pm||st.fly<i.pb)return shop();coin(-i.pm,-i.pb,i.n);st.bag.push({...snap(i),id:uid(),iid:i.id,ck:u?u.k:'',t:now(),exp:i.days?addD(now(),i.days)-1:0,from:u?u.n:''});tidy();draw();shop();gain(i.coin==='m'?'moon':'fly',`${i.n}放進小背包了`)}
let it;function openI(i){it=i;$('iN').value=i.n;$('iS').value=i.sub;$('iM').value=i.pm;$('iB').value=i.pb;$('iQ').value=i.q;$('iP').value=i.p;$('iD').value=i.days;$('iT').value=i.mins;$('iF').checked=i.food;$('iC').value=i.cost;$('iQL').hidden=$('iPL').hidden=i.tier===4;$('iCL').hidden=!i.food;$('dI').showModal()}
$('iF').onchange=e=>$('iCL').hidden=!e.target.checked;
$('iOk').onclick=()=>{const v=(k,a,b,d)=>{const n=Math.round(+$(k).value);return $(k).value!==''&&n>=a&&n<=b?n:d},i=it,q=v('iQ',1,99,i.q);Object.assign(i,{n:$('iN').value.trim(),sub:$('iS').value.trim(),pm:v('iM',0,9999,i.pm),pb:v('iB',0,9999,i.pb),q,days:v('iD',0,365,0),mins:v('iT',0,180,0),food:$('iF').checked,cost:v('iC',0,1e5,0)});if(i.tier<4&&i.p!==$('iP').value)i.p=$('iP').value$('dI').close();shop()};
$('edH').onclick=()=>{edit=!edit;shop()};all('[data-shop]',b=>b.onclick=()=>openShop(b.dataset.shop));
let bt='o',fromShop=false;const BT=[['o','還沒用'],['u','用過了'],['x','已過期']];
function openBag(){fromShop=!$('shop').hidden;$('shop').hidden=true;if(!fromShop)openF('bag');else $('bag').hidden=false;bt='o';bg('cvB',(c,w,h)=>A.dusk(c,w,h,1));showB();$('bag').querySelector('.scr').scrollTop=0}
$('goBag').onclick=$('toBag').onclick=openBag;$('bagX').onclick=()=>{$('bag').hidden=true;if(fromShop){$('shop').hidden=false;bgH();shop()}else closeF()};$('buE').onclick=()=>{openC();$('ru-food').focus()};
$('bTab').innerHTML=BT.map(([k,n])=>`<button data-k="${k}">${n}</button>`).join('');all('#bTab button',b=>b.onclick=()=>{bt=b.dataset.k;showB()});
function showB(){tidy();const sp=spent(),r=room();$('buT').textContent=`${fmt(sp)} / ${fmt(st.r.food)} 元`;$('buB').style.width=(st.r.food?Math.min(100,sp/st.r.food*100):100)+'%';$('buN').textContent=r>0?`還可以用 ${fmt(r)} 元`:`用完了，${dt(monN(now()))}重新計算`;all('#bTab button',b=>b.setAttribute('aria-pressed',b.dataset.k===bt));
 const L=st.bag.filter(t=>bt==='u'?t.used:bt==='x'?t.dead:!t.used&&!t.dead).sort((a,b)=>bt==='u'?b.used-a.used:bt==='x'?b.exp-a.exp:(!!a.ice-!!b.ice)||(a.exp||9e15)-(b.exp||9e15));
 $('bags').replaceChildren(...L.map(t=>{const w=el('div',{className:'tw '+t.coin}),l=el('div',{className:'l'},el('span',{className:'ti',textContent:TI[t.tier]}),el('h3',{textContent:t.n}),el('span',{className:'su',textContent:[t.sub,t.from].filter(Boolean).join('，')})),r=el('div',{className:'r'});
  if(t.used){if(t.note)l.append(el('em',{textContent:t.note}));if(t.food)l.append(el('em',{textContent:`花了 ${fmt(t.paid)} 元`}));l.append(el('button',{className:'btn s g',textContent:'修改',style:'margin-top:6px',onclick(){openU(t)}}));r.append(el('div',{className:'stamp'},'已兌換',el('br'),dt(t.used)))}
  else if(t.dead)l.append(el('em',{textContent:`${dt(t.exp)}到期，不能再兌換`}));
  else if(t.ice)l.append(el('em',{textContent:`封存中，剩 ${dl(t)} 天。預算夠了會自動解凍`}));
  else{l.append(el('em',{className:t.exp&&dl(t)<=3?'warn':'',textContent:t.exp?`剩 ${dl(t)} 天${dl(t)<=3?'，快到期了':''}`:'沒有期限'}));r.append(el('button',{className:'btn',textContent:'兌換',onclick(){openU(t)}}))}
  w.append(el('div',{className:'tk t'+t.tier+(t.used?' done0':t.dead?' old':t.ice?' ice':'')},l,r));return w}));if(!L.length)$('bags').append(el('p',{textContent:bt==='o'?'背包還是空的，去商店逛逛吧。':bt==='u'?'還沒有用過的票券。':'沒有過期的票券。'}))}
let ut;function openU(t){ut=t;const e=!!t.used,m=t.mins&&!e;$('dUt').textContent=(e?'修改：':'兌換：')+t.n;$('uH').textContent=e?'取消兌換後，票券會回到「還沒用」。':t.mins?`會開始 ${t.mins} 分鐘計時，時間記在小說底下。這段時間是獎品，所以不另外得代幣。`:'買到或做到以後再按兌換，票券會蓋章移到「用過了」。';$('uPL').hidden=!t.food;$('uP').value=e?t.paid:t.cost;$('uBL').hidden=!m;$('uB').replaceChildren(...books().map(b=>new Option(b.n,b.id,false,b.id===book().id)));$('uN2').value=t.note;$('uGo').textContent=e?'存好':m?`開始 ${t.mins} 分鐘`:'兌換';$('uOk').hidden=!e&&!m;$('uOk').textContent=e?'取消兌換':'已經做完了，直接蓋章';$('dU').showModal()}
const use1=()=>{const t=ut;t.note=$('uN2').value.trim();const p=Math.round(+$('uP').value);t.paid=t.food?($('uP').value!==''&&p>=0?p:t.cost):0;if(!t.used){t.used=now();play('stamp')}$('dU').close();tidy();bt='u';draw();showB()};
$('uGo').onclick=()=>{const t=ut,m=t.mins&&!t.used;use1();if(m)openT(-$('uB').value,'f',t)};
$('uOk').onclick=()=>{if(!ut.used)return use1();ut.used=0;ut.paid=0;$('dU').close();bt='o';tidy();draw();showB()};
function soon(){tidy();const sun=new Date().getDay()===0&&!st.wm[ymd(week0(Date.now()))];const L=st.bag.filter(t=>!t.used&&!t.dead&&!t.ice&&t.exp&&dl(t)<=3).sort((a,b)=>a.exp-b.exp);$('soon').replaceChildren(...(L.length?[el('button',{textContent:`${L[0].n}再 ${dl(L[0])} 天到期${L.length>1?`，還有 ${L.length-1} 張也快了`:''}`,onclick:openBag})]:[]),...(sun?[el('button',{textContent:'今天可以寫每週回顧',onclick(){goP(3)}})]:[]))}

/* 靈感、低電量日、複習、錯題、心得、每週回顧 */
const isLow=()=>st.low===ymd(Date.now()),pomT=()=>st.log.reduce((a,r)=>a+(r.k==='f'&&r.t0>=day0()?r.n:0),0),lowS=()=>pomT()>=st.r.lp,lowN=()=>st.today>=st.r.lw;
function payLow(){if(st.sPaid||st.nPaid)return;if(lowS()){coin(st.r.day,0,'低電量日',TD()+'s');draw();gain('moon',`今天這樣就很好，月亮幣 +${st.r.day}`)}else if(lowN()){coin(0,st.r.wday,'低電量日',TD()+'n');draw();gain('fly',`今天這樣就很好，蝴蝶幣 +${st.r.wday}`)}}
$('goLow').onclick=()=>{st.low=isLow()?'':ymd(Date.now());draw();payLow()};
const due=()=>!(st.use.r&&st.use.s)?[]:st.subs.filter(s=>!s.gone).flatMap(s=>s.ch.filter(c=>c.ok&&c.due&&c.due<=now()).map(c=>({s,c}))).sort((a,b)=>a.c.due-b.c.due);
function extra(){const L=isLow();$('goLow').setAttribute('aria-pressed',L);$('lowC').hidden=!L;if(L){const p=[st.use.s&&`${st.r.lp} 顆番茄`,st.use.n&&`寫 ${fmt(st.r.lw)} 字`].filter(Boolean).join('，或');$('lowT').textContent=lowS()||lowN()?'已經完成了，剩下的時間好好休息。':`${p}，做到一樣就算完成。`;if(st.use.s)$('tasks').replaceChildren(el('div',{className:'task',style:'grid-template-columns:minmax(0,1fr)'},el('div',{},el('strong',{textContent:lowS()?'今天讀過了':`今天讀 ${st.r.lp} 顆就好`}),el('span',{textContent:'原本排的科目明天再說。',style:'font-size:15px'}))))}
 const D=due();$('rvC').hidden=!D.length||L;$('rv').replaceChildren(...D.slice(0,4).map(({s,c})=>el('div',{className:'rvr'},el('div',{},el('strong',{textContent:c.n}),el('small',{textContent:`${s.n.replace(/（.*/,'')}，第 ${c.rv+1} 次複習`})),el('div',{className:'acts'},el('button',{className:'btn s p',textContent:'複習好了',onclick(){c.rv++;c.due=c.rv>2?0:addD(now(),[0,6,23][c.rv]);draw()}}),el('button',{className:'btn s g',textContent:'明天',ariaLabel:'明天再複習',onclick(){c.due=addD(now(),1);draw()}})))),...(D.length>4?[el('p',{className:'hint',textContent:`還有 ${D.length-4} 項，做完再出現。`})]:[]));
 const k=ymd(Date.now());if(document.activeElement!==$('dn'))$('dn').value=st.days[k]?.memo||''}
$('dn').onchange=e=>{const k=ymd(Date.now()),v=e.target.value.trim();if(v||st.days[k]?.memo)day(k).memo=v;week()};
// 靈感
const jSel=v=>{$('jB').replaceChildren(new Option('還沒決定',0),...books().map(b=>new Option(b.n,b.id)));$('jB').value=v};
const jRows=()=>$('jRows').replaceChildren(...[...st.idea].sort((a,b)=>a.ok-b.ok||b.t-a.t).map(x=>el('div',{className:'nt'+(x.ok?' ok':'')},el('p',{textContent:x.x}),el('small',{textContent:[md(x.t),st.novels.find(b=>b.id===x.b)?.n||'還沒決定哪本',x.ok?'已寫進小說':''].filter(Boolean).join('，')}),el('div',{className:'acts'},el('button',{className:'btn s g',textContent:x.ok?'還沒寫進去':'寫進去了',onclick(){x.ok=!x.ok;jRows()}}),el('button',{className:'btn s g',textContent:'修改',onclick(){jE=x;$('jT').value=x.x;jSel(x.b);$('jAdd').textContent='存好';$('jT').focus()}}),el('button',{className:'btn s g',textContent:'刪除',onclick(){sure(this,'確定刪除',()=>{st.idea=st.idea.filter(y=>y!==x);if(jE===x)jE=null;jRows()})}})))));
let jE=null;const openJ=()=>{jE=null;$('jT').value='';$('jAdd').textContent='記下來';jSel(st.use.n?book().id:0);jRows();$('dJ').showModal();$('jT').focus()};$('goIdea').onclick=$('tI').onclick=openJ;
$('jAdd').onclick=()=>{const v=$('jT').value.trim();if(!v)return $('jT').focus();if(jE)Object.assign(jE,{x:v,b:+$('jB').value});else st.idea.push({id:uid(),x:v,b:+$('jB').value,t:Date.now(),ok:false});jE=null;$('jT').value='';$('jAdd').textContent='記下來';jRows()};
// 錯題
const hTab=k=>{$('hA').hidden=k!=='a';$('hB').hidden=k!=='b';all('#hT button',b=>b.setAttribute('aria-pressed',b.dataset.k===k))};$('hT').innerHTML='<button data-k="a">細項</button><button data-k="b">錯題</button>';all('#hT button',b=>b.onclick=()=>hTab(b.dataset.k));
let eE=null;const eClr=()=>{eE=null;for(const i of['eQ','eA','eS'])$(i).value='';$('eAdd').textContent='記下來'};
const eRows=()=>{eClr();$('eRows').replaceChildren(...[...hs.err].sort((a,b)=>a.ok-b.ok||b.t-a.t).map(x=>el('div',{className:'nt'+(x.ok?' ok':'')},el('p',{textContent:x.q,style:'font-weight:700'}),...(x.a?[el('p',{textContent:x.a})]:[]),el('small',{textContent:[md(x.t),x.s,x.ok?'已經懂了':''].filter(Boolean).join('，')}),el('div',{className:'acts'},el('button',{className:'btn s g',textContent:x.ok?'還要再看':'我懂了',onclick(){x.ok=!x.ok;eRows();draw()}}),el('button',{className:'btn s g',textContent:'修改',onclick(){eE=x;$('eQ').value=x.q;$('eA').value=x.a;$('eS').value=x.s;$('eAdd').textContent='存好';$('eQ').focus()}}),el('button',{className:'btn s g',textContent:'刪除',onclick(){sure(this,'確定刪除',()=>{hs.err=hs.err.filter(y=>y!==x);eRows();draw()})}})))))};
$('eAdd').onclick=()=>{const q=$('eQ').value.trim();if(!q)return $('eQ').focus();const o={q,a:$('eA').value.trim(),s:$('eS').value.trim()};if(eE)Object.assign(eE,o);else hs.err.push({id:uid(),...o,t:Date.now(),ok:false});eRows();draw()};
// 補登字數
$('goPast').onclick=()=>{$('pD').value=ymd(back0(1));$('pD').max=ymd(Date.now());$('pW').value='';$('pB').replaceChildren(...books().map(b=>new Option(b.n,b.id,false,b.id===book().id)));$('pH').textContent='一樣會長出花，也會得到那天的蝴蝶幣。';$('dP').showModal()};
$('pOk').onclick=()=>{const n=Math.floor(+$('pW').value),d=$('pD').value;if(!d||d>ymd(Date.now()))return $('pH').textContent='日期請選今天或以前。';if(!n||Math.abs(n)>50000)return $('pH').textContent='字數請填 50,000 以內，寫錯要扣回來就填負數。';$('dP').close();write(+$('pB').value,n,d)};
// 每週回顧
let wo=0;function week(){const a=addD(week0(Date.now()),wo*7),b=addD(a,7),k=ymd(a),F=st.log.filter(r=>r.k==='f'&&r.t0>=a&&r.t0<b),len=F.reduce((x,r)=>x+r.len,0),n=F.reduce((x,r)=>x+r.n,0),K=ymd(b),w=st.wl.reduce((x,r)=>x+(r.d>=k&&r.d<K?r.n:0),0),ch=st.subs.reduce((x,s)=>x+s.ch.filter(c=>c.ok&&c.at>=a&&c.at<b).length,0),by={};for(const r of F)by[r.s]=(by[r.s]||0)+r.len;const t=Object.keys(by).sort((x,y)=>by[y]-by[x])[0];
 $('wT2').textContent=wo===0?'這週':wo===-1?'上週':`${dt(a)}起`;$('wN').disabled=wo>=0;
 const L=[F.length?`專注了 ${dur(len)}，完成 ${n} 顆番茄。`:'',t!==undefined?`陪你最久的是${nameOf(+t)}。`:'',st.use.n&&w>0?`寫了 ${fmt(w)} 字。`:'',ch?`讀完 ${ch} 個細項。`:''].filter(Boolean),pv=st.wm[ymd(addD(a,-7))],N=Object.keys(st.days).filter(d=>d>=k&&d<K&&st.days[d].memo).sort();
 $('wS').replaceChildren(...(pv?[el('q',{textContent:`${wo===0?'上週':'前一週'}的你說：${pv}`})]:[]),el('p',{className:'big',textContent:L.join('')||(wo===0?'這週才剛開始。':'這週好好休息了。')}),...(N.length?[el('ul',{},...N.map(d=>el('li',{textContent:`${dt(new Date(d+'T00:00'))}：${st.days[d].memo}`})))]:[]));if(document.activeElement!==$('wM')||$('wM').dataset.k!==k)$('wM').value=st.wm[k]||'';$('wM').dataset.k=k}
$('wP').onclick=()=>{wo--;week()};$('wN').onclick=()=>{wo++;week()};$('wM').onchange=e=>{const v=e.target.value.trim(),k=e.target.dataset.k;if(v||st.wm[k])st.wm[k]=v};

/* 設定：用途、倒數日、目標與代幣 */
const RU=[['word','每天寫幾字',1,50000],['pom','每顆番茄得幾枚',0,100],['day','完成當日讀書，加幾枚',0,100],['per','每寫幾字得 1 枚蝴蝶幣',50,10000],['wday','達到當日字數，加幾枚',0,100],['chap','修完一章，加幾枚',0,100],['food','每月食物預算（元）',0,100000],['lp','低電量日：幾顆番茄',1,20],['lw','低電量日：或寫幾字',1,5000]];
function openC(){$('uS').checked=st.use.s;$('uN').checked=st.use.n;$('uR').checked=st.use.r;cRows();$('rules').replaceChildren(...RU.map(([k,n,a,b])=>el('label',{className:'ru'},n,el('input',{type:'number',id:'ru-'+k,value:st.r[k],min:a,max:b,inputMode:'numeric',onchange(){const v=Math.round(+this.value);st.r[k]=this.value!==''&&v>=a&&v<=b?v:st.r[k];this.value=st.r[k];tidy();draw();if(!$('bag').hidden)showB()}}))));if(!$('dC').open)$('dC').showModal()}
const cRows=()=>$('cRows').replaceChildren(...st.cd.map(c=>el('div',{className:'cr'},el('input',{type:'text',id:'cn'+c.id,value:c.n,maxLength:24,placeholder:'例如：截稿日',ariaLabel:'倒數日名稱',oninput(){c.n=this.value.trim();count()}}),el('input',{type:'date',id:'cd'+c.id,value:c.d,ariaLabel:'日期',onchange(){c.d=this.value;count()}}),el('button',{className:'btn s g',textContent:'刪除',onclick(){st.cd=st.cd.filter(x=>x!==c);cRows();count()}}))));
$('chapB').onclick=e=>sure(e.target,'再按一次確認',()=>{const id=uid();st.chap.push({id,b:book().id,t:Date.now()});coin(0,st.r.chap,'修完一章',id);sync();draw();gain('fly',`修完一章，蝴蝶幣 +${st.r.chap}`)});$('goSet').onclick=openC;$('cAdd').onclick=()=>{const id=uid();st.cd.push({id,n:'',d:''});cRows();$('cn'+id).focus()};
const use=k=>e=>{st.use[k]=e.target.checked;if(!st.use.s&&!st.use.n){st.use[k==='s'?'n':'s']=true;$('uS').checked=st.use.s;$('uN').checked=st.use.n}draw();stats();track.scrollTo({left:vis().indexOf(1)*track.clientWidth,behavior:'instant'});page=1;mark();paint()};$('uS').onchange=use('s');$('uN').onchange=use('n');$('uR').onchange=e=>{st.use.r=e.target.checked;draw()};

/* 花園：每本小說一棵樹 */
const sG=A.scene($('cvG'));
function showG(){const L=books(),P=sG(L.map(b=>look(b)),{garden:1,base:innerWidth>700?.72:.36});$('tags').replaceChildren(...L.map((b,i)=>{const e=document.createElement('button'),n=document.createElement('b');n.textContent=b.n;e.append(n,fmt(b.words)+' 字');e.style.cssText=`left:${P[i][0]}px;top:${P[i][1]}px`;e.onclick=()=>{closeF();pickB(b.id);openF('tree');setTree(bloom())};return e}))}
$('goG').onclick=()=>{openF('garden');showG()};$('gAdd').onclick=()=>openN(null);

/* 新增、改名、刪除、還原 */
all('[data-c]',b=>b.onclick=()=>b.closest('dialog').close());
const el=(t,o,...k)=>{const e=Object.assign(document.createElement(t),o);e.append(...k);return e};
const gone=(box,L,done)=>$(box).replaceChildren(...(L.length?[el('p',{className:'hint',textContent:'已刪除，可以還原',style:'margin:16px 0 0'})]:[]),...L.map(x=>el('div',{className:'gone'},el('span',{textContent:x.n}),el('button',{className:'btn s g',textContent:'還原',onclick(){x.gone=false;done(x)}}))));
function rows(){$('sAll').dataset.a='';$('sAll').textContent='全部收起，換一批';$('sAll').hidden=!subs().length;$('sRows').replaceChildren(...subs().map(s=>{const t=st.tasks.find(t=>t.s===s.id);
  const nm=el('input',{type:'text',value:s.n,maxLength:24,id:'sn'+s.id,ariaLabel:'科目名稱',onchange(){const v=this.value.trim();if(v)s.n=v;else this.value=s.n;draw()}});
  const ch=el('button',{className:'btn s g',textContent:s.all?`${s.all} 項`:'細項',ariaLabel:s.n+'的細項',onclick(){$('dS').close();openH(s)}});
  const tg=el('input',{type:'number',className:'tg',value:t?t.goal:2,min:1,max:20,id:'sg'+s.id,hidden:!t,ariaLabel:'每天的顆數目標',onchange(){s.tg=Math.max(1,Math.min(20,Math.round(+this.value)||1));this.value=s.tg;sync();draw()}});
  const td=el('input',{type:'checkbox',checked:!!t,id:'st'+s.id,onchange(){s.tg=this.checked?2:0;tg.hidden=!this.checked;tg.value=2;sync();draw()}});
  return el('div',{className:'er'},nm,ch,el('div',{className:'o'},el('label',{},td,'排進每天的任務'),tg,el('button',{className:'btn s g',textContent:'刪除',ariaLabel:'刪除'+s.n,onclick(){s.gone=true;sync();draw();rows()}})))}));gone('sGone',st.subs.filter(s=>s.gone),()=>{sync();draw();rows()})}
$('edS').onclick=()=>{rows();$('dS').showModal()};
$('sAll').onclick=e=>{if(e.target.dataset.a!=='1'){e.target.dataset.a='1';return e.target.textContent='再按一次，收起全部科目'}st.subs.forEach(s=>s.gone=true);sync();draw();rows()};
$('sAdd').onclick=()=>{const id=uid();st.subs.push({id,shape:st.subs.length,tg:0,gone:false,n:'新科目',done:0,all:0,pom:0,err:[],ch:[]});draw();rows();const i=$('sn'+id);i.focus();i.select()};
let ed,kd;const kinds=()=>{$('kinds').replaceChildren(...Object.entries(A.kinds).map(([k,o])=>{const b=el('button',{type:'button',onclick(){kd=k;kinds();$('kinds').querySelector('[aria-checked=true]').focus()}},ico(k),o.n);b.setAttribute('role','radio');b.setAttribute('aria-checked',k===kd);return b}))};
function openN(b){ed=b;const used=books().map(x=>x.kind);kd=b?b.kind:Object.keys(A.kinds).find(k=>!used.includes(k))||'sakura';$('dNt').textContent=b?'編輯小說':'新的小說';$('bN').value=b?b.n:'';$('bN').placeholder='先取個暫定的名字也可以';$('bG').value=b?b.goal:200000;$('bW').value=b?b.base:'';$('bOk').textContent=b?'存好':'種下這棵樹';$('bDel').hidden=!b||books().length<2;$('bH').textContent=b?'換花種只會改變樹的樣子，字數和代幣不變。':'會自動長出一棵形狀獨一無二的樹。選同一種花，也不會長得一樣。';kinds();gone('nGone',st.novels.filter(x=>x.gone),x=>{$('dN').close();again(x)});$('dN').showModal()}
const again=b=>{st.cur=(b||books()[0]).id;LS.set('cur',st.cur);draw();paintS();if(!$('garden').hidden)showG()};
$('edN').onclick=()=>openN(book());
$('bDel').onclick=()=>{ed.gone=true;$('dN').close();again()};
$('bOk').onclick=()=>{const n=$('bN').value.trim()||(ed?ed.n:'未命名小說'),goal=Math.max(10000,Math.min(1000000,Math.round(+$('bG').value/1000)*1000||200000));const base=Math.max(0,Math.min(5e6,Math.round(+$('bW').value)||0));let b=ed;if(b)Object.assign(b,{n,goal,base,kind:kd});else{b={id:uid(),n,goal,base,gone:false,fin:false,kind:kd,seed:Math.random()*1e6|0,words:0};st.novels.push(b)}sync();$('dN').close();again(b)};

/* 聲音：全部即時合成 */
let ac,out,nz,snd=LS.get('snd')||'watch',beat=0,nextB=0;
const SND=[['watch','懷錶'],['hall','座鐘'],['off','靜音']];
function audio(){try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();out=ac.createGain();out.connect(ac.destination);nz=ac.createBuffer(1,ac.sampleRate*.2,ac.sampleRate);const d=nz.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;vol()}ac.resume()}catch{ac=null}}
$('vol').value=LS.get('vol')??55;const vol=()=>{if(out)out.gain.value=(+$('vol').value/100)**2*1.6};$('vol').oninput=()=>{vol();LS.set('vol',$('vol').value)};
const hit=(t,f,q,g,d)=>{const s=ac.createBufferSource(),b=ac.createBiquadFilter(),v=ac.createGain();s.buffer=nz;b.type='bandpass';b.frequency.value=f;b.Q.value=q;v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b).connect(v).connect(out);s.start(t);s.stop(t+d+.02);return s};
const tone=(t,f,g,d,at=.002,dst=out)=>{const s=ac.createOscillator(),v=ac.createGain();s.frequency.value=f;v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(g,t+at);v.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(v).connect(dst);s.start(t);s.stop(t+d+.05)};
const tick=(t,k,odd)=>{if(k==='watch'){hit(t,odd?4300:5200,7,.5,.022);hit(t+.026,odd?3100:3700,9,.3,.03);tone(t,odd?2350:2750,.018,.06)}else{hit(t,odd?620:820,5,1,.05);hit(t+.012,2300,4,.14,.03);tone(t,odd?165:205,.17,.13)}};
const wind=t=>{for(let i=0;i<13;i++){const u=t+(i<7?i*.055:.62+(i-7)*.055);hit(u,2400+i%7*170,6,.34,.028);hit(u+.012,5200,5,.12,.02)}};
const bell=t=>{for(const o of[0,1.5])[[1,.2,4.5],[2.02,.11,3.4],[2.74,.07,2.5],[4.1,.035,1.6],[5.43,.018,1]].forEach(([m,g,d])=>tone(t+o,(o?392:523.25)*m,g,d,.006))};
setInterval(()=>{if(!ac||!run||run.pause||snd==='off'||ac.state!=='running')return;const step=snd==='watch'?.5:1,n=ac.currentTime;if(nextB<n)nextB=n+.05;while(nextB<n+1.4){if(run.end&&(nextB-n)*1000>run.end-Date.now())break;tick(nextB,snd,beat++%2);nextB+=step}},350);
$('snd').innerHTML=SND.map(([k,n])=>`<button data-k="${k}" aria-pressed="${k===snd}">${n}</button>`).join('');
all('#snd button',b=>b.onclick=()=>{snd=b.dataset.k;LS.set('snd',snd);all('#snd button',x=>x.setAttribute('aria-pressed',x===b));audio();if(ac&&snd!=='off')for(let i=0;i<4;i++)tick(ac.currentTime+.08+i*(snd==='watch'?.5:.8),snd,i%2)});

/* 按鍵音效：水晶、玻璃與小鈴鐺 */
// 平常可和音樂一起播放；番茄鐘計時才改成正式播放，讓鐘聲較不受靜音鍵影響
const session=k=>{try{if(navigator.audioSession)navigator.audioSession.type=k}catch{}};session('ambient');
let sfx=true,sg;try{sfx=localStorage.getItem('sfx')!=='0'}catch{}
const gemS=(t,f,g=.09,d=.5)=>[[1,1,1],[2.76,.42,.55],[5.4,.2,.3],[8.93,.08,.16]].forEach(([m,a,l])=>f*m<15000&&tone(t,f*m,g*a,d*l,.0015,sg));
const P5=[1046.5,1174.7,1318.5,1568,1760,2093,2349.3,2637];let li=0;
const FX={
 tap(t){let i;do i=Math.random()*5|0;while(i===li);li=i;gemS(t,P5[i+2]);gemS(t+.035,P5[i+2]*1.498,.035,.3)}, // 兩顆鑽石輕碰
 page(t,i){gemS(t,P5[i*2%8]/2,.08,.7);gemS(t+.07,P5[(i*2+2)%8]/2*1,.06,.7)},
 up(t){gemS(t,1568,.07,.3);gemS(t+.06,2093,.07,.35)},down(t){gemS(t,2093,.06,.3);gemS(t+.06,1568,.07,.35)},
 check(t){[0,2,4].forEach((k,i)=>gemS(t+i*.065,P5[k+1],.075,.6))},
 open(t){[523.25,783.99,1046.5,1568].forEach((f,i)=>gemS(t+i*.055,f,.06,.8))},close(t){[1318.5,880].forEach((f,i)=>gemS(t+i*.07,f,.06,.45))},
 grow(t){[523.25,659.25,783.99,1046.5,1318.5,1568].forEach((f,i)=>gemS(t+i*.075,f,.065,.9))},
 drop(t){tone(t,520,.09,.22,.004,sg);tone(t+.08,390,.08,.28,.004,sg)}, // 刪除：小水滴
 stamp(t){tone(t,120,.5,.14,.003,sg);tone(t+.01,190,.2,.09,.003,sg);gemS(t+.12,1318.5,.06,.7);gemS(t+.2,1976,.05,.8)},
 coin(t){for(let i=0;i<7;i++)gemS(t+i*.05,P5[[0,2,4,5,3,6,7][i]],.045,.7)}};
const play=(k,a)=>{if(!sfx)return;audio();if(!ac)return;if(!sg){sg=ac.createGain();sg.gain.value=.8;sg.connect(ac.destination)}FX[k](ac.currentTime+.012,a)};
const OPEN='#goS,#goK,#goG,#goT,#goT2,#toSky,#edS,#edN,#addR,#gAdd,#goSet,#goT3,.link,.coin,#goBag,#toBag,.nm,.er2,#goIdea,#tI,#goPast,#tags button,.lg,.task .btn';
document.addEventListener('click',e=>{const b=e.target.closest('button,input[type=checkbox]');if(!b||b.disabled||b.id==='fx1'||b.closest('#snd')||(b.id==='go'&&snd!=='off'))return;
 const m=q=>b.matches(q);if(m('nav button'))play('page',+b.dataset.p);else if(m('#more'))play('up');else if(m('#less'))play('down');
 else if(m('.tick'))play(b.getAttribute('aria-checked')==='true'?'close':'check');else if(m('input'))play(b.checked?'check':'close');else if(m('.sub .btn,#chapB'))play('check');
 else if(m('#bDel,#rDel')||b.textContent==='刪除')play('drop');else if(m('#bOk')&&!ed||m('#sAdd,#cAdd,#jAdd,#eAdd,#hAdd'))play('grow');
 else if(m('[data-x],[data-c],#tX,#stop'))play('close');else if(m(OPEN))play('open');else play('tap')},true);
document.addEventListener('change',e=>{if(e.target.matches('select'))play('tap')});
const fxT=()=>$('fx1').textContent=sfx?'按鍵音效：開':'按鍵音效：關';fxT();$('fx1').onclick=()=>{sfx=!sfx;try{localStorage.setItem('sfx',sfx?1:0)}catch{}fxT();play('check')};

/* 番茄鐘 */
const keep=()=>LS.set('run',run?JSON.stringify(run):null);let kind='f',run=null,rot=false,idle,wl,fin=0,lastR=null;const stage=$('stage');
let tk=null;const len=()=>tk&&kind==='f'?tk.mins*60:(kind==='f'?st.fl:st.bl)*60;
const dial=()=>{const lk=tk&&kind==='f',v=lk?tk.mins:kind==='f'?st.fl:st.bl;shown='';clock(v*60);$('less').disabled=lk||v<=5;$('more').disabled=lk||v>=60;$('go').textContent=kind==='f'?'上發條，開始':'開始休息'};
const step=d=>{const k=kind==='f'?'fl':'bl';st[k]=Math.max(5,Math.min(60,st[k]+d));dial()};$('less').onclick=()=>step(-5);$('more').onclick=()=>step(5);
const theme=()=>kind==='b'?1:+$('ts').value<0?2:0,light=()=>{stage.classList.toggle('rest',theme()===1);stage.classList.toggle('ink',theme()===2)};
const setK=k=>{kind=k;light();all('#kind button',b=>b.setAttribute('aria-pressed',b.dataset.k===k));$('kind').parentNode.querySelector('.what').hidden=k==='b';dial();size()};all('#kind button',b=>b.onclick=()=>setK(b.dataset.k));
let shown='';function clock(s){s=Math.max(0,Math.ceil(s));const t=String(s/60|0).padStart(2,'0')+':'+String(s%60).padStart(2,'0');if(t===shown)return;shown=t;$('clock').innerHTML=[...t].map(c=>`<span${c===':'?' class="k"':''}>${c}</span>`).join('')}
let pW=innerWidth>innerHeight;function size(){const W=innerWidth,H=innerHeight;if(pW!==W>H){pW=W>H;rot=false}$('gain').style.rotate=rot?'90deg':'';const w=rot?H:W,h=rot?W:H,l=w>h*1.05;stage.style.width=w+'px';stage.style.height=h+'px';stage.style.transform=rot?`translateX(${W}px) rotate(90deg)`:'';stage.classList.toggle('land',l);const big=!stage.classList.contains('set');stage.style.setProperty('--fs',(l?Math.min(w*(big?.165:.1),h*(big?.42:.2)):Math.min(w*(big?.27:.19),h*(big?.17:.1)))+'px');bg('cvN',(c,a,b)=>[()=>A.night(c,a,b,0),()=>A.day(c,a,b),()=>A.dusk(c,a,b,1)][theme()]());gemF=null}
let gemF;function mode(m){stage.classList.toggle('set',m==='set');$('set').hidden=m!=='set';$('run').hidden=m!=='run';$('fin').hidden=m!=='fin';$('clock').hidden=m==='fin';$('tS').hidden=m!=='run';$('dial').hidden=m==='fin';stage.classList.remove('idle');size()}
function openT(s,k='f',t=null){if(t)$('tn').value=t.n.replace(/券$/,'');else if(tk)$('tn').value='';tk=t;if($('timer').hidden)openF('timer');fill($('ts'),s);run=null;fin=0;$('recent').replaceChildren(...[...new Set(st.log.map(r=>r.note).filter(Boolean).reverse())].slice(0,8).map(v=>new Option(v,v)));mode('set');setK(k)}
const wake=async()=>{try{wl=await navigator.wakeLock.request('screen')}catch{}};
const poke=()=>{stage.classList.remove('idle');clearTimeout(idle);if(run&&!run.pause)idle=setTimeout(()=>{if(run&&!run.pause)stage.classList.add('idle')},4000)};
stage.addEventListener('pointerdown',poke);stage.addEventListener('pointermove',poke);stage.addEventListener('focusin',poke);
$('ts').onchange=()=>{light();size()};
const go=()=>{session(snd==='off'?'ambient':'playback');audio();const lead=snd!=='off'&&ac?1000:0,L=len();if(lead){wind(ac.currentTime+.05);nextB=ac.currentTime+1.1}const t0=Date.now()+lead;run={free:!!tk&&kind==='f',k:kind,s:+$('ts').value,note:kind==='f'?$('tn').value.trim():'',len:L,t0,end:t0+L*1000,pause:0};$('tS').textContent=kind==='f'?nameOf(run.s)+(run.note?'：'+run.note:''):'休息一下';$('pause').textContent='暫停';shown='';clock(L);mode('run');keep();wake();try{$('timer').requestFullscreen?.().catch(()=>{})}catch{}poke()};
$('go').onclick=go;
$('pause').onclick=()=>{if(run.pause){run.end=Date.now()+run.pause;run.pause=0;audio();$('pause').textContent='暫停'}else{run.pause=Math.max(1,run.end-Date.now());$('pause').textContent='繼續'}keep();poke()};
const quit=()=>{run=null;keep();setTimeout(()=>{if(!run)session('ambient')},7000);clearTimeout(idle);try{wl?.release()}catch{}wl=null};
function leave(){quit();fin=0;if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});stage.classList.remove('dim');$('gain').style.rotate='';$('tD').setAttribute('aria-pressed',false);rot=false;closeF();track.scrollTo({left:vis().indexOf(page)*track.clientWidth,behavior:'instant'})}
const put=(r)=>{r.id=uid();st.log.push(r);st.log.sort((a,b)=>a.t0-b.t0);return r};
// 提前結束：滿 1 分鐘就記下時間，但不算一顆
const early=()=>{if(!run)return;const left=(run.pause||run.end-Date.now())/1000,done=Math.round(run.len-left);if(done>=60){put({k:run.k,s:run.k==='f'?run.s:0,t0:run.t0,t1:Date.now(),len:done,note:run.note,n:0});sync();draw();gain('',`已記下 ${dur(done)}`)}};
$('stop').onclick=()=>{const{s,k}=run;early();quit();openT(s,k)};$('tX').onclick=()=>{early();leave()};
$('again').onclick=()=>openT(+$('ts').value,kind==='f'?'b':'f');$('other').onclick=()=>openT(+$('ts').value,'f');
$('fn').oninput=e=>{if(lastR)lastR.note=e.target.value.trim()};$('fn').onchange=()=>stats();
$('toSky').onclick=()=>{leave();openF('sky');showSky()};
$('tR').onclick=()=>{rot=!rot;size()};$('tD').onclick=()=>$('tD').setAttribute('aria-pressed',stage.classList.toggle('dim'));
let fwDone=0;$('fw').onchange=e=>{const n=Math.min(50000,Math.max(0,Math.floor(+e.target.value)||0));if(!lastR||lastR.s>=0)return;const d=n-fwDone;fwDone=n;if(d)write(-lastR.s,d)};
function finish(){const r=run,f=r.k==='f';quit();if(ac&&ac.state==='running'&&snd!=='off')bell(ac.currentTime+.05);lastR=put({k:r.k,s:f?r.s:0,t0:r.t0,t1:r.end,len:r.len,note:r.note,n:f?1:0});const W=f&&r.s<0;if(f&&!r.free){coin(W?0:st.r.pom,W?st.r.pom:0,'番茄',lastR.id)}sync();if(f){const k=st.tasks.find(t=>t.s===r.s);if(k&&k.got>=k.goal)setOk(k,true)}commit()
 fin=performance.now();$('fT').textContent=f?'完成一顆番茄':'休息結束';$('fP').textContent=f?`${hm(r.t0)} 到 ${hm(r.end)}，${W?'又陪故事走了一段。':'變成一顆星飛進你的夜空了。'}`:`${hm(r.t0)} 到 ${hm(r.end)}，休息了 ${dur(r.len)}。`;$('fn').hidden=!f;$('fn').value=r.note;$('again').textContent=f?`休息 ${st.bl} 分`:'開始專注';$('other').textContent='再一顆';$('other').hidden=!f;$('toSky').hidden=!f||W;$('fwL').hidden=!W||r.free;$('fw').value='';fwDone=0;tk=null;draw();mode('fin');if(f)setTimeout(()=>{if(st.r.pom&&!r.free)gain(W?'fly':'moon',`${W?'蝴蝶幣':'月亮幣'} +${st.r.pom}`);payStudy()},still?0:2300)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&run){if(!run.pause)wake();if(ac)ac.resume()}});
setInterval(()=>{if(run&&!run.pause){if(Date.now()>=run.end)finish();else clock(Math.min(run.len,(run.end-Date.now())/1000))}},200);

/* 動畫：緩慢、低更新率 */
const pS=A.petals($('fxS')),pT=A.petals($('fxT'));let lt=0,nF;
function star(c,w,h,e){const u=Math.min(1,e/1.8),x=w/2+Math.sin(u*3)*w*.1,y=h*.5-u*u*h*.62;c.globalAlpha=1;A.glow(c,x,y,7-u*3);A.spark(c,x,y,40-u*16,1-u*.4)}
function frame(ms){requestAnimationFrame(frame);if(ms-lt<32)return;const dt=Math.min(.1,(ms-lt)/1000),t=still?0:ms/1000;lt=ms;
 if(!$('timer').hidden){if(!gemF||gemF.w!==$('gem').clientWidth||gemF.h!==$('gem').clientHeight)gemF=A.fit($('gem'));if(gemF){const{c,w,h}=gemF;c.clearRect(0,0,w,h);
   if(fin){const e=still?9:(ms-fin)/1000,g=Math.min(1,e/1.1);if(e<1.6)A.watch(c,w,h,1,t,0,g,theme());else{A.watch(c,w,h,1,t,0,Math.max(theme()?0:.15,1-(e-1.6)/1.5),theme());if(e<3.4&&!theme())star(c,w,h,e-1.6)}}
   else{const left=run?(run.pause||run.end-Date.now())/1000:0,p=run?Math.max(0,Math.min(1,1-left/run.len)):.42;A.watch(c,w,h,p,t,run?(60-Math.ceil(Math.max(0,left))%60)%60:8,0,theme())}}return}
 if(still)return;
 if(!$('tree').hidden)pT(t,dt,+$('grow').value?8+(+$('grow').value/top(book())*25|0):0,book().kind);
 else if(!$('sky').hidden){const cv=$('fxN');if(!nF||nF.w!==cv.clientWidth||nF.h!==cv.clientHeight)nF=A.fit(cv);if(nF){const{c,w,h}=nF,R=A.rng(6);c.clearRect(0,0,w,h);for(let i=0;i<14;i++){const x=R()*w,y=R()*h,o=R()*6;A.spark(c,x,y,7,.32+.26*Math.sin(t*.5+o))}}}
 else if(page===2)pS(t,dt,bloom()?(innerWidth>900?22:12):0,book().kind)}

// 上次還沒跑完的番茄，接著跑；時間已經到了就直接記下來
function resume(){let r;try{r=JSON.parse(LS.get('run'))}catch{}if(!r||!r.len)return;openT(r.s,r.k);$('tn').value=r.note;run=r;shown='';$('tS').textContent=r.k==='f'?nameOf(r.s)+(r.note?'：'+r.note:''):'休息一下';if(!r.pause&&Date.now()>=r.end)return finish();$('pause').textContent=r.pause?'繼續':'暫停';clock(((r.pause||r.end-Date.now()))/1000);mode('run');wake()}
$('goT').onclick=()=>openT(+$('ts').value>0?+$('ts').value:subs()[0]?.id??0);$('goT3').onclick=()=>openT(-book().id);$('goT2').onclick=()=>openT((st.tasks.find(t=>!t.ok)||st.tasks[0]||{s:subs()[0]?.id??0}).s);
let on=false;function start(){sync();draw();if(on)return paintS();on=true;track.scrollLeft=vis().indexOf(1)*track.clientWidth;mark();paint();requestAnimationFrame(frame);resume()}
// 收到別台裝置的改動
function remote(){unpack();sync();draw();if(!on)return;paintS();if(!$('shop').hidden)shop();if(!$('bag').hidden)showB();if($('dJ').open)jRows();if($('dH').open&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)){hRows();eRows()}}
// 過了午夜換成新的一天
let dayN=TD();setInterval(()=>{if(on&&dayN!==TD()){dayN=TD();sync();draw()}},2e4);
document.addEventListener('visibilitychange',()=>{if(document.hidden)commit();else if(on){if(dayN!==TD()){dayN=TD();sync();draw()}S.flush()}});

/* 開場：準備好就進去，點一下可以跳過。進度照實際載入的項目走。 */
let bootN=0;const bootV=v=>{const p=$('bootP');p.style.setProperty('--v',v);p.setAttribute('aria-valuenow',Math.round(v*100))};
function bootShow(first){const b=$('boot'),n=++bootN;b.classList.remove('out');b.hidden=true;void b.offsetWidth;b.hidden=false;$('bootP').hidden=!first;bootV(0);
 const f=A.fit($('bootC'));if(f){const{c,w,h}=f;A.night(c,w,h,0);const o=document.createElement('canvas');o.width=c.canvas.width;o.height=c.canvas.height;const q=o.getContext('2d');q.setTransform(f.d,0,0,f.d,0,0);A.dusk(q,w,h,2);const g=q.createLinearGradient(w*.3,0,w,0);g.addColorStop(0,'#0000');g.addColorStop(.35,'#0003');g.addColorStop(.7,'#000b');g.addColorStop(1,'#000');q.globalCompositeOperation='destination-in';q.fillStyle=g;q.fillRect(0,0,w,h);c.drawImage(o,0,0,w,h)}
 return n}
const bootHide=n=>{if(n!==undefined&&n!==bootN)return;bootN++;const b=$('boot');b.classList.add('out');setTimeout(()=>{if(b.classList.contains('out'))b.hidden=true},still?0:420)};
$('boot').onclick=()=>{if(on)bootHide()};
const wait=t=>new Promise(r=>setTimeout(r,t));

/* 同步狀態、登入、備份 */
function showState(x){const n=x.pending,t=x.saveError?'這台裝置存不進去，請先匯出備份':!x.online?(n?`離線，${n} 筆先存在這台`:'離線'):x.error?(n?`還沒同步，${n} 筆先存在這台`:'暫時連不上雲端'):n||x.busy?'同步中':x.first?'已同步':'連線中';$('sy').textContent=t;$('acS').textContent=t+(x.error?`（${x.error}）`:'')}
const ERR={'auth/invalid-credential':'信箱或密碼不對，再試一次。','auth/wrong-password':'信箱或密碼不對，再試一次。','auth/user-not-found':'信箱或密碼不對，再試一次。','auth/invalid-email':'信箱格式不對。','auth/network-request-failed':'現在沒有網路，第一次登入需要連線。','auth/too-many-requests':'試太多次了，等幾分鐘再試。'};
let lgN=()=>{};const askLogin=msg=>{$('login').hidden=false;$('lgE').textContent=msg||'';return new Promise(r=>lgN=r)};
$('lgF').onsubmit=async e=>{e.preventDefault();const b=$('lgB');b.disabled=true;b.textContent='登入中';$('lgE').textContent='';try{const u=await S.login($('lgM').value.trim(),$('lgP').value);$('lgP').value='';$('login').hidden=true;lgN(u)}catch(x){$('lgE').textContent=ERR[x.code]||`登入沒有成功（${x.code||x.message}）`}b.disabled=false;b.textContent='登入'};
$('lgR').onclick=async()=>{const m=$('lgM').value.trim();if(!m){$('lgE').textContent='先填信箱，再按一次。';return $('lgM').focus()}try{await S.forgot(m);$('lgE').textContent='重設密碼的信寄出去了，請到信箱收信。'}catch(x){$('lgE').textContent=ERR[x.code]||`沒有寄成功（${x.code}）`}};
$('acO').onclick=e=>{const n=S.pending();sure(e.target,n?`還有 ${n} 筆沒同步，登出會不見，確定？`:'確定登出',async()=>{commit();ready=false;await S.logout();LS.set('uid',null);LS.set('run',null);location.reload()})};
$('acX').onclick=async()=>{commit();const d={};for(const[k,r]of S.recs)if(r.L)d[k]=r.L;const f=new File([JSON.stringify({app:'star-sakura',v:1,at:new Date().toISOString(),recs:d})],`star-sakura-${TD()}.json`,{type:'application/json'});
 if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]}))try{return await navigator.share({files:[f]})}catch(x){if(x.name==='AbortError')return}
 const a=el('a',{href:URL.createObjectURL(f),download:f.name});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)};
$('acI').onclick=()=>$('acF').click();
$('acF').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;let d;try{d=JSON.parse(await f.text())}catch{}if(d?.app!=='star-sakura'||!d.recs||typeof d.recs!=='object')return $('acM').textContent='這個檔案不是這裡匯出的備份。';
 commit();const M=pack();let n=0;for(const[k,v]of Object.entries(d.recs)){if(!/^(day|week|cfg|sub|ch|err|nov|log|wl|chap|idea|coin|cd|shop|bag):[\w-]{1,40}$/.test(k)||!v||typeof v!=='object'||Object.values(v).some(x=>x!==null&&typeof x==='object')||M.has(k))continue;M.set(k,v);n++}
 if(n){S.save(M);remote()}$('acM').textContent=n?`補回了 ${n} 筆紀錄，現在有的都沒有動。`:'備份裡的紀錄現在都有，不用補。'};

/* 開機：有存過就直接從這台打開，第一次才等雲端 */
async function main(){document.documentElement.classList.toggle('still',still);const t0=performance.now();let u=LS.get('uid'),n;
 const font=w=>Promise.race([document.fonts.load(`${w} 20px "Noto Serif TC"`,'今日任務讀書小說').catch(()=>{}),wait(6e3)]);
 n=bootShow(!u);if(!u){bootV(.2);const f=Promise.all([font(400),font(700)]);await f;bootV(.6);await wait(400);bootV(1);await wait(300);bootHide(n);u=await askLogin()}
 const has=await S.openLocal(u,commit,remote,showState);LS.set('uid',u);
 const first=()=>{if(!S.recs.size){fresh();ready=true;tot();start();commit()}else if(!ready){unpack();ready=true;start()}bootV(1)};
 const expired=async()=>{const v=await askLogin('登入過期了，再登入一次就會繼續同步。這台的紀錄都還在。');if(v!==u){LS.set('uid',v);location.reload()}};
 if(has){unpack();ready=true;start();S.connect(first,expired).catch(e=>{console.error(e);S.state.error='offline';showState({...S.state,pending:S.pending()})});await Promise.all([font(400),font(700),wait(Math.max(0,(still?400:1300)-(performance.now()-t0)))]);return bootHide(n)}
 // 這台還沒有資料：等雲端拿完
 n=bootShow(true);bootV(.3);let ok;const got=new Promise(r=>ok=r);await S.connect(()=>{first();ok()},expired);bootV(.6);await Promise.race([got,wait(15e3).then(()=>{if(!ready)$('bootT').textContent='網路有點慢，還在拿你的紀錄'})]);await got;$('bootT').textContent='';await wait(500);bootHide(n)}
main().catch(e=>{console.error(e);bootHide();$('login').hidden=false;$('lgE').textContent='打不開紀錄，請重新整理一次。'});
if('serviceWorker'in navigator&&location.protocol==='https:'||new URLSearchParams(location.search).has('sw'))navigator.serviceWorker?.register('sw.js').catch(e=>console.error(e));
