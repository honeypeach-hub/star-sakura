// 所有插畫都在這裡用程式畫出來
const A={};
{
const T=Math.PI*2;
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,w);c.height=Math.max(1,h);return c};
const lin=(c,x0,y0,x1,y1,...s)=>{const g=c.createLinearGradient(x0,y0,x1,y1);s.forEach((k,i)=>g.addColorStop(i/(s.length-1),k));return g};
const blob=(c,x,y,r,rgb,a,sy=1)=>{c.save();c.translate(x,y);c.scale(1,sy);const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,`rgba(${rgb},${a})`);g.addColorStop(.5,`rgba(${rgb},${a*.45})`);g.addColorStop(1,`rgba(${rgb},0)`);c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore()};
const fit=cv=>{const d=Math.min(2,devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return null;cv.width=w*d;cv.height=h*d;const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);return{c,w,h,d}};

const glow=(c,x,y,r,a=1,rgb='255,248,225')=>{blob(c,x,y,r*5,rgb,.34*a);c.globalAlpha=a;c.fillStyle='#fffdf4';c.beginPath();c.arc(x,y,r,0,T);c.fill();c.globalAlpha=1};
const spark=(c,x,y,r,a)=>{c.save();c.globalAlpha=a;c.translate(x,y);c.fillStyle='#fff';c.beginPath();for(let i=0;i<8;i++){const q=i%2?r*.13:r,t=i*T/8;c.lineTo(Math.cos(t)*q,Math.sin(t)*q)}c.fill();c.restore()};

const cloud=(c,x,y,s,top,low,a,R)=>{ // 有受光面的雲
  const p=[];for(let i=0;i<9;i++){const u=i/8*2-1;p.push([u*s,-(1-u*u)*s*.2*R(),s*(.13+.2*(1-u*u))*(0.75+R()*.5)])}
  const o=[[0,s*.05,low,.8],[-s*.02,-s*.03,top,1]];
  for(const[dx,dy,col,k]of o)for(const[a1,b1,r]of p){blob(c,x+a1+dx,y+b1+dy,r*1.5,col,a*k,.62)}
};
const paper=(()=>{const c=mk(160,160),x=c.getContext('2d'),R=rng(5),d=x.createImageData(160,160);for(let i=0;i<d.data.length;i+=4){const v=R()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=6}x.putImageData(d,0,0);return c})();
const grain=(c,w,h)=>{c.fillStyle=c.createPattern(paper,'repeat');c.fillRect(0,0,w,h)};

const crescent=(c,x,y,r)=>{
  blob(c,x,y,r*4.2,'236,220,255',.36);blob(c,x,y,r*2,'255,244,214',.4);
  const path=()=>{const f=-.444;c.beginPath();c.arc(x,y,r,f+.946,f-.946);c.arc(x+r*.42,y-r*.2,r*.82,f-1.424,f+1.424,true);c.closePath()};
  c.save();path();c.fillStyle=lin(c,x-r,y-r,x+r*.6,y+r,'#fffef6','#fdebc0','#e9c3cf');c.fill();c.clip();
  const R=rng(8);for(let i=0;i<14;i++)blob(c,x-r*(.95-R()*.7),y+(R()-.5)*r*1.8,r*(.1+R()*.22),'206,170,200',.3);c.restore();
};

A.night=(c,w,h,moon=1)=>{
  const R=rng(21),m=Math.max(w,h);
  c.fillStyle=lin(c,0,0,w*.25,h,'#1d1a50','#33297a','#5a429a','#86609f');c.fillRect(0,0,w,h);
  for(let i=0;i<170;i++){const u=R()*1.3-.15,g=(R()+R()+R()-1.5)/1.5,x=u*w+g*w*.12,y=h*(.86-u*.72)+g*h*.24;blob(c,x,y,m*(.04+R()*.1),['178,150,255','255,180,220','130,165,255','255,222,230'][i%4],.055)}
  for(let i=0;i<w*h/1150;i++){const band=R()<.5,u=R(),g=(R()+R()+R()-1.5)/1.5,x=band?u*w+g*w*.1:R()*w,y=band?h*(.86-u*.72)+g*h*.24:R()*h*.95;c.fillStyle=['#fff','#d9dcff','#ffe3ee','#fff2cf'][i%4];c.globalAlpha=.2+R()*.55;c.beginPath();c.arc(x,y,.35+R()*.8,0,T);c.fill()}
  c.globalAlpha=1;
  if(moon)crescent(c,w*(w>700?.74:.76),h*(w>700?.2:.23),Math.min(w*.13,h*.1,92));
  for(let i=0;i<7;i++)cloud(c,w*(i/6),h*(.93+R()*.08),m*(.14+R()*.1),'196,150,208','90,68,158',.4,R);
  grain(c,w,h);
};

/* 花種：配色、花形、樹形。新增一種花只要多一行 */
const K=A.kinds={
 sakura:{n:'櫻花',p:[['#ffe6ee','#f590b3','#fff8f9'],['#ffd3e0','#ee7fa6','#fff0f4'],['#fbbdd1','#e46e98','#ffe2ea'],['#fff3f4','#f9b0c8','#ffffff']],eye:'#d4587f',leaf:['#b9cf8c','#cda08a'],lv:4,q:5,w:1,notch:1,r:15,c:34,sh:'226,120,160',hi:'255,222,232',sp:1,dr:.07},
 plum:{n:'紅梅',p:[['#f0587c','#b51f4c','#ff94ab'],['#e23f68','#9d1741','#f77f9b'],['#c92a57','#861238','#ea6486'],['#ff8ba2','#d13a63','#ffc0cb']],eye:'#7c0f33',leaf:['#a8707a'],lv:1,q:5,w:1.12,notch:0,r:14,c:27,sh:'150,30,70',hi:'255,150,175',sp:.86,dr:-.08},
 osman:{n:'桂花',p:[['#ffd877','#efa22e','#fff0b8'],['#ffca5c','#e08f1f','#ffe59c'],['#f5b444','#cc7a18','#ffd883'],['#ffe9a6','#f4b548','#fffbe2']],eye:'#c9761c',leaf:['#5f9a62','#7fb574','#4b8457'],lv:15,q:4,w:.95,notch:0,r:10,c:44,sh:'110,140,70',hi:'255,232,160',sp:.8,dr:-.03},
 jaca:{n:'藍花楹',p:[['#c5b8fb','#7f6bdc','#ece7ff'],['#ad9df2','#6a55cb','#ddd5ff'],['#9282e2','#5642b4','#c3b7f8'],['#dcd4ff','#9a88ea','#ffffff']],eye:'#5a3fae',leaf:['#a9c98f'],lv:3,q:5,w:.88,notch:0,r:14,c:36,sh:'100,84,190',hi:'214,205,255',sp:1.12,dr:.03},
 pear:{n:'梨花',p:[['#ffffff','#dfecd4','#ffffff'],['#fbfdf6','#cfe2c4','#ffffff'],['#eaf1e6','#b9d2b0','#fbfff8'],['#ffffff','#e8f0dd','#ffffff']],eye:'#8a6a52',leaf:['#9cc97b','#b6d98f','#82b56c'],lv:10,q:5,w:1.06,notch:0,r:15,c:30,sh:'140,180,130',hi:'255,255,250',sp:.84,dr:-.05},
 wist:{n:'紫藤',p:[['#e0c4f5','#a878d8','#f8eeff'],['#cfaaee','#9260c8','#ecd9fc'],['#b88be0','#7b49b3','#dcc0f5'],['#f3e4fd','#c79ae8','#ffffff']],eye:'#f2dc8c',leaf:['#a3cc82','#c0dc98'],lv:5,q:4,w:1.1,notch:0,r:12,c:34,sh:'140,95,190',hi:'236,215,252',sp:1.2,dr:.16,hang:1},
 magno:{n:'木蘭',p:[['#fff1f3','#e59ab5','#ffffff'],['#fde0e8','#cf7199','#fff8f9'],['#f3c4d4','#b95784','#fdebf0'],['#fff9f6','#f0bccb','#ffffff']],eye:'#c9a24c',leaf:['#a9cb86'],lv:3,q:6,w:.92,notch:0,r:25,c:13,sh:'196,120,150',hi:'255,236,240',sp:.8,dr:-.12},
 peach:{n:'桃花',p:[['#ffa3bd','#ee4d83','#ffd0dc'],['#ff8dae','#dc3a74','#ffbfd0'],['#f77099','#c42a62','#ffa6bf'],['#ffc2d1','#f56f98','#ffe8ee']],eye:'#b01e52',leaf:['#8cc06a','#a9d383','#74ab5a'],lv:7,q:5,w:1.02,notch:0,r:16,c:24,sh:'225,80,130',hi:'255,190,208',sp:.9,dr:-.06},
 elder:{n:'接骨木花',p:[['#fffdf0','#f0e6b8','#ffffff'],['#fbf6dc','#e4d79c','#fffef4'],['#efe7c2','#cfc386','#fbf6de'],['#ffffff','#f7f0cf','#ffffff']],eye:'#c9b24e',leaf:['#6fa765','#8cbf78','#588f55'],lv:16,q:5,w:1,notch:0,r:7,c:0,sh:'120,150,90',hi:'255,252,226',sp:.92,dr:.02,umbel:1},
 fringe:{n:'流蘇',p:[['#ffffff','#eef0d8','#ffffff'],['#fdfef4','#dfe6c6','#ffffff'],['#f0f3e0','#cbd8b0','#fffff8'],['#ffffff','#f4f3e2','#ffffff']],eye:'#d9d08a',leaf:['#8fbf78','#a9d08c'],lv:8,q:4,w:.45,notch:0,r:19,c:46,sh:'160,190,140',hi:'255,255,244',sp:.95,dr:.05}};
const flower=(c,x,y,r,rot,cols,z=K.sakura)=>{c.save();c.translate(x,y);c.rotate(rot);c.scale(1,.86);const W=r*z.w;
  for(let i=0;i<z.q;i++){c.rotate(T/z.q);const g=c.createLinearGradient(0,0,0,-r);g.addColorStop(0,cols[1]);g.addColorStop(.55,cols[0]);g.addColorStop(1,cols[2]);c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-W*.62,-r*.3,-W*.5,-r*.95,-W*.12,-r);c.lineTo(0,-r*(z.notch?.86:1.02));c.lineTo(W*.12,-r);c.bezierCurveTo(W*.5,-r*.95,W*.62,-r*.3,0,0);c.fill()}
  c.fillStyle=z.eye;c.beginPath();c.arc(0,0,r*.13,0,T);c.fill();if(z.q>4){c.fillStyle=z===K.pear?'#a3614f':'#ffe7a0';for(let i=0;i<6;i++){c.beginPath();c.arc(Math.cos(i*T/6)*r*.28,Math.sin(i*T/6)*r*.28,r*.05,0,T);c.fill()}}c.restore()};
const SP={};const sprites=(kind='sakura')=>SP[kind]||(SP[kind]=[0,1,2,3,4,5,6,7].map(k=>{const S=240,cv=mk(S,S),c=cv.getContext('2d'),R=rng(70+k),z=S/2,o=K[kind],P=o.p;
  blob(c,z,z+8,z*.86,o.sh,.42);blob(c,z-10,z-14,z*.72,o.hi,.7);
  for(let i=0;i<o.lv;i++){const a=R()*T,q=z*(o.lv>6?.3+R()*.5:.74);c.save();c.translate(z+Math.cos(a)*q,z+Math.sin(a)*q);c.rotate(a+1.57);c.fillStyle=o.leaf[i%o.leaf.length];const l=o.lv>6?1.6:1;c.beginPath();c.moveTo(0,8*l);c.quadraticCurveTo(-7*l,-6*l,0,-18*l);c.quadraticCurveTo(7*l,-6*l,0,8*l);c.fill();c.restore()}
  if(o.hang){for(let j=0;j<5;j++){const x=z+(j-2)*z*.34+(R()-.5)*14,y0=z*.42+R()*22,len=z*(.95+R()*.42);for(let i=15;i>=0;i--){const t=i/15,wd=(1-t)*17+2;for(const u of[-1,1])flower(c,x+u*wd*R(),y0+t*len,11-t*5,R()*T,P[t>.7?2:t<.25?3:R()*2|0],o)}}return cv}
  // 接骨木：一把把平頂小傘，由很多小白花組成
  if(o.umbel){[[-.38,-.12,.44],[.36,-.2,.46],[-.02,-.42,.42],[-.3,.36,.4],[.34,.32,.44],[.02,.06,.52]].forEach(([a,b,q])=>{const x=z+a*z,y=z+b*z,w=q*z;c.strokeStyle='#8fae6c';c.lineWidth=2;for(let i=-3;i<4;i++){c.beginPath();c.moveTo(x,y+w*.75);c.quadraticCurveTo(x+i*w*.1,y+w*.3,x+i*w*.27,y);c.stroke()}const g=[];for(let i=0;i<46;i++){const e=R()*T,u=Math.sqrt(R());g.push([x+Math.cos(e)*u*w,y+Math.sin(e)*u*w*.48])}g.sort((m,n)=>n[1]-m[1]).forEach(([m,n])=>flower(c,m,n,6+R()*3,R()*T,P[n>y+w*.18?2:n<y-w*.12?3:R()*2|0],o))});return cv}
  const f=[];for(let i=0;i<o.c;i++){const a=R()*T,q=Math.sqrt(R())*z*.72;f.push([z+Math.cos(a)*q,z+Math.sin(a)*q*.86])}
  f.sort((a,b)=>b[1]-a[1]).forEach(([x,y])=>{const up=(y-z)/z;flower(c,x,y,o.r*(1+R()*.6),R()*T,P[up>.25?(R()<.7?2:1):up<-.2?(R()<.6?3:0):R()*2|0],o)});return cv}));
const PK=K.sakura.p;
A.icon=(cv,kind)=>{const c=cv.getContext('2d');c.clearRect(0,0,cv.width,cv.height);c.drawImage(sprites(kind)[1],0,0,cv.width,cv.height)};

/* 樹：每本小說有自己的種子，長出來的形狀都不同，但每次打開都是同一棵 */
const TC={};const tree=(kind,seed)=>TC[kind+seed]||(TC[kind+seed]=(()=>{const R=rng(seed),o=K[kind],N=[],can=[];
  const grow=(par,a,l,wd,d)=>{const bend=(R()-.5)*.5,a2=a+bend,w2=wd*(d?.68:.74),id=N.length;N.push({par,a:a+bend*.2,a2,l,wd,w2,d});
    if(d>=3)for(let i=1;i<=3;i++)can.push({id,t:i/3,x:(R()-.5)*.03,y:(R()-.5)*.03});
    if(d>=7)return;const n=d===0?3:R()<.34?3:2,sp=(d===0?.62:.42)*o.sp;
    for(let i=0;i<n;i++){const u=n===3?i-1:i*2-1;let b=a2+u*sp*(.8+R()*.5)+(R()-.5)*.2;if(d>2)b+=Math.cos(b)>0?o.dr:-o.dr;if(Math.sin(b)>.25)b-=.25*(Math.sign(Math.cos(b))||1);grow(id,b,l*(d===0?.92:.8)*(.86+R()*.24),w2*(n===3&&i===1?.86:.76),d+1)}};
  grow(-1,-1.63,.27,.075,0);const t={N,can};const P=spots(t,1);
  let a=1e9,b=-1e9,m=1e9,lo=-1e9;for(const p of P){a=Math.min(a,p[0]);b=Math.max(b,p[0]);m=Math.min(m,p[1]);lo=Math.max(lo,p[1])}
  t.cx=(a+b)/2;t.W=b-a;t.H=-m;const ds=P.map(()=>1e9);t.pick=[];let cur=P.findIndex(p=>p[0]>t.cx);
  for(let k=0;k<Math.min(500,P.length);k++){t.pick.push([cur,R()*8|0,R()*T,.85+R()*.35,R()<.3]);let M=-1,mi=0;P.forEach((p,i)=>{const q=(p[0]-P[cur][0])**2+(p[1]-P[cur][1])**2;if(q<ds[i])ds[i]=q;const v=ds[i]*(.55+R()*.45);if(v>M){M=v;mi=i}});cur=mi}
  return t})());
// g=0 是小樹苗，g=1 是大樹：枝條一層一層長出來
const shape=(t,g)=>{const E=[];return t.N.map((n,i)=>{const[x,y]=n.par<0?[0,0]:E[n.par],f=Math.max(0,Math.min(1,(g*8.6+3.1-n.d)/1.6)),l=n.l*f,x1=x+Math.cos(n.a)*l*.5,y1=y+Math.sin(n.a)*l*.5,x2=x1+Math.cos(n.a2)*l*.5,y2=y1+Math.sin(n.a2)*l*.5;E[i]=[x2,y2];return[x,y,x1,y1,x2,y2,n.wd,n.w2,n.d,f]})};
const on=(s,p)=>{const t=p.t,q=1-t;return[q*q*s[0]+2*q*t*s[2]+t*t*s[4]+p.x,q*q*s[1]+2*q*t*s[3]+t*t*s[5]+p.y]};
function spots(t,g){const S=shape(t,g);return t.can.map(p=>on(S[p.id],p))}

const wood=(c,X,Y,k,SG)=>{for(const pass of[0,1])for(const[x,y,x1,y1,x2,y2,w0,w1,d,f]of SG){if(!f)continue;
  const p=(t,o)=>{const q=1-t,px=q*q*x+2*q*t*x1+t*t*x2,py=q*q*y+2*q*t*y1+t*t*y2,dx=2*q*(x1-x)+2*t*(x2-x1),dy=2*q*(y1-y)+2*t*(y2-y1),L=Math.hypot(dx,dy)||1;let w=(w0+(w1-w0)*t)/2;if(d===0)w+=.05*Math.pow(1-t,5);w=Math.max(w,.0016);return[X+(px-dy/L*w*o)*k,Y+(py+dx/L*w*o)*k]};
  if(pass&&d>4)continue;c.beginPath();const lo=pass?-1:-1,hi=pass?(-.25):1;
  for(let i=0;i<=8;i++)c.lineTo(...p(i/8,Math.cos(Math.atan2(y2-y,x2-x))<0||d===0?lo:pass?lo:lo));for(let i=8;i>=0;i--)c.lineTo(...p(i/8,hi));c.closePath();
  c.fillStyle=pass?'rgba(214,178,168,.5)':d<2?'#6d4a50':d<4?'#7a545a':'#8b6268';c.fill()}
  const R=rng(4);c.strokeStyle='rgba(70,42,52,.35)';c.lineWidth=Math.max(.6,k*.0022);for(let i=0;i<26;i++){const t=R()*.9,y=Y-t*.26*k,x=X-t*.02*k+(R()-.5)*.06*k,l=(.008+R()*.02)*k;c.beginPath();c.moveTo(x-l/2,y);c.quadraticCurveTo(x,y+l*.25,x+l/2,y-l*.05);c.stroke()}};

const hill=(c,w,h,y,amp,ph,...cols)=>{c.beginPath();c.moveTo(0,h);for(let i=0;i<=40;i++){const u=i/40;c.lineTo(u*w,y+Math.sin(u*4.2+ph)*amp+Math.sin(u*9+ph*2)*amp*.35)}c.lineTo(w,h);c.fillStyle=lin(c,0,y-amp,0,y+h*.16,...cols);c.fill()};
const ground=(c,w,h,o)=>{const R=rng(33),m=Math.max(w,h);
  c.fillStyle=lin(c,0,0,0,h*.72,'#a9d3ee','#cfe6f2','#fbe9ea','#fff4e2');c.fillRect(0,0,w,h);
  blob(c,w*.2,h*.3,m*.5,'255,246,214',.75);
  for(let i=0;i<6;i++)cloud(c,w*(i/5+R()*.1-.05),h*(.1+R()*.34),m*(.09+R()*.09),'255,255,255','245,200,216',.62,R);
  const y=h*o;
  hill(c,w,h,y-h*.13,h*.04,.6,'#bccfe6','#dfe3ee');hill(c,w,h,y-h*.085,h*.03,2.4,'#d8c6e0','#f2dce4');
  for(let i=0;i<w/13;i++){const u=i*13/w;blob(c,u*w+R()*10,y-h*.055+Math.sin(u*4.2+4)*h*.012+R()*h*.012,m*(.012+R()*.016),R()<.7?'246,172,198':'255,226,234',.8)}
  hill(c,w,h,y-h*.04,h*.014,4,'#cfe2bd','#e4efcf');
  // 湖
  c.fillStyle=lin(c,0,y-h*.02,0,y+h*.06,'#d3e8f3','#a9d2e8','#d9ecec');c.beginPath();c.moveTo(0,y-h*.004);c.bezierCurveTo(w*.3,y-h*.03,w*.6,y+h*.008,w,y-h*.02);c.lineTo(w,y+h*.05);c.bezierCurveTo(w*.7,y+h*.028,w*.35,y+h*.07,0,y+h*.036);c.fill();
  c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=1.2;for(let i=0;i<22;i++){const x=R()*w,q=y+h*(.003+R()*.028),l=8+R()*m*.04;c.beginPath();c.moveTo(x,q);c.lineTo(x+l,q);c.stroke()}
  // 草地
  c.beginPath();c.moveTo(0,y+h*.034);c.bezierCurveTo(w*.35,y+h*.065,w*.7,y+h*.022,w,y+h*.046);c.lineTo(w,h);c.lineTo(0,h);c.fillStyle=lin(c,0,y,0,h,'#d3e7b2','#b4d69a','#8fc08a');c.fill();c.save();c.clip();
  for(let i=0;i<50;i++)blob(c,R()*w,y+h*.05+R()*(h-y),m*(.03+R()*.07),['250,246,190','150,200,140','225,240,190'][i%3],.3,.35);
  for(let i=0;i<w*(h-y)/420;i++){const q=y+h*.05+R()*(h-y),z=(q-y)/(h-y),l=4+z*15,x=R()*w;c.strokeStyle=['rgba(96,152,98,.4)','rgba(240,250,205,.55)','rgba(120,176,110,.4)'][i%3];c.lineWidth=.8+z;c.beginPath();c.moveTo(x,q);c.quadraticCurveTo(x+(R()-.5)*4,q-l*.6,x+(R()-.5)*9,q-l);c.stroke()}
  for(let i=0;i<w/9;i++){const q=y+h*.06+R()*(h-y),z=(q-y)/(h-y),x=R()*w;c.fillStyle=['#fff','#fbd0de','#fff0a8','#cfdcf8'][i%4];for(let k=0;k<5;k++){c.beginPath();c.arc(x+Math.cos(k*T/5)*(1+z*1.7),q+Math.sin(k*T/5)*(1+z*1.3),.9+z*1.3,0,T);c.fill()}}
  c.restore()};

/* 花樹場景：先畫好風景，再依字數長出樹和花。list 可以放一棵或整座花園 */
const plant=(c,X,Y,kf,b,n,max)=>{const o=K[b.kind],t=tree(b.kind,b.seed),g=Math.min(1,n/max),k=kf*(.36+.64*Math.pow(g,.62)),SG=shape(t,g),S=sprites(b.kind),ox=X-t.cx*k*.6*g,m=Math.min(n,max,t.pick.length),sz=k*(o.hang?.25:.2)*(1.3-.3*g)*Math.max(.75,Math.min(1.7,Math.sqrt(200/max)));
  blob(c,X+k*.05*g,Y+k*.012,k*(.2+.42*g),'88,120,96',.42,.13);
  const R=rng(9);for(let i=0;i<m*3;i++){const a=R()*T,q=Math.sqrt(R())*k*.72;c.save();c.translate(X+Math.cos(a)*q,Y+k*.015+Math.sin(a)*q*.13);c.rotate(R()*T);c.fillStyle=o.p[i%4][0];c.globalAlpha=.85;c.beginPath();c.ellipse(0,0,k*.0065,k*.0036,0,0,T);c.fill();c.restore()}
  const put=back=>{for(let i=0;i<m;i++){const p=t.pick[i];if(p[4]!==back)continue;const q=t.can[p[0]],u=on(SG[q.id],q),s=sz*p[3];c.save();c.translate(ox+u[0]*k,Y+u[1]*k);if(!o.hang)c.rotate((p[2]-3.14)*.16);if(back)c.globalAlpha=.8;c.drawImage(S[p[1]],-s/2,-s*(o.hang?.25:.5),s,s);c.restore()}};
  put(true);wood(c,ox,Y,k,SG);
  const Q=rng(12);for(let i=0;i<90;i++){const x=ox+(Q()-.5)*k*.3,q=Y+k*.012+Q()*k*.016,l=k*(.014+Q()*.026);c.strokeStyle=['#8dbb80','#b9d894','#a3cb8a'][i%3];c.lineWidth=Math.max(1,k*.0028);c.beginPath();c.moveTo(x,q);c.quadraticCurveTo(x,q-l*.6,x+(Q()-.5)*l*.7,q-l);c.stroke()}
  put(false)};
A.scene=cv=>{let key='',G,f;return(list,opt={})=>{const kk=[cv.clientWidth,cv.clientHeight,opt.base].join();
    if(kk!==key||!f){f=fit(cv);if(!f)return[];key=kk;G=mk(f.w*f.d,f.h*f.d);const c=G.getContext('2d');c.scale(f.d,f.d);ground(c,f.w,f.h,(opt.base||.82)-.05)}
    const{c,w,h}=f,out=[],N=list.length;c.drawImage(G,0,0,w,h);
    if(!opt.garden){const b=list[0],t=tree(b.kind,b.seed),Y=h*((opt.base||.82)+.055);plant(c,w*(w>900?(opt.x||.6):.5),Y,Math.min(w*(w>900?.74:1.04)/t.W,(Y-h*(opt.top||.07))/(t.H+.06)),b,b.n,b.max)}
    else{const per=w>700?Math.min(5,Math.max(2,Math.ceil(N/Math.ceil(N/5)))):Math.min(2,N),rows=Math.ceil(N/per),y0=h*(opt.base+(rows>1?.05:.1)),y1=h-104,rh=rows>1?(y1-y0)/(rows-1):0;
      list.forEach((b,i)=>{const r=i/per|0,cnt=Math.min(per,N-r*per),x=w*((i%per)+.5+(rows>1&&per>1?(r%2?.06:-.06):0))/cnt,y=rows>1?y0+rh*r:y0,t=tree(b.kind,b.seed),kf=Math.min(w/Math.max(per,1.4)*1.12/t.W,(rows>1?Math.max(rh*1.25,h*.24):y-90)/t.H);plant(c,x,y,kf,b,b.n,b.max);out.push([x,y+10])})}
    grain(c,w,h);return out}};

// 休息時的淺藍晴空
A.day=(c,w,h)=>{const R=rng(14),m=Math.max(w,h);c.fillStyle=lin(c,0,0,w*.2,h,'#a6d6f1','#c4e6f6','#e2f4f6','#f3faee');c.fillRect(0,0,w,h);blob(c,w*.8,h*.12,m*.4,'255,252,226',.7);
  for(let i=0;i<8;i++)cloud(c,w*(i/7+R()*.08),h*(.12+(i%4)*.24+R()*.08),m*(.1+R()*.1),'255,255,255','176,214,234',.5,R);
  for(let i=0;i<6;i++)cloud(c,w*(i/5),h*(.97+R()*.05),m*(.14+R()*.08),'255,255,255','190,224,226',.6,R);grain(c,w,h)};
A.dusk=(c,w,h,plain)=>{const R=rng(3),m=Math.max(w,h);
  c.fillStyle=lin(c,0,0,w,h*.9,'#b3a8e6','#d6bfe8','#f8d3df','#fdeadb');c.fillRect(0,0,w,h);
  for(let i=0;i<90;i++){const x=R()*w*.7,y=R()*h*.5;c.fillStyle='#fff';c.globalAlpha=(1-x/w)*(.4+R()*.5);c.beginPath();c.arc(x,y,.5+R()*1.1,0,T);c.fill()}c.globalAlpha=1;
  for(let i=0;i<9;i++)cloud(c,w*(i/8),h*(.46+R()*.4),m*(.13+R()*.12),'255,247,246','226,176,212',.5,R);
  hill(c,w,h,h*.86,h*.025,1,'#cbbce2','#e3cfe6');hill(c,w,h,h*.92,h*.02,3,'#e6c9dd','#f4dfe2');
  if(plain&&plain!==2)return grain(c,w,h);
  // 垂進來的花枝
  const S=sprites(),L=Math.min(w*(w>600?.62:.56),h*.62,640),ox=w+L*.03,oy=h*(w>900?.19:.135);c.lineCap='round';
  const b=(x0,y0,x1,y1,x2,y2,wd)=>{for(let i=0;i<16;i++){const t=i/16,u=(i+1)/16,q=(t,a,b,d)=>(1-t)*(1-t)*a+2*(1-t)*t*b+t*t*d;c.strokeStyle='#80595f';c.lineWidth=Math.max(1,wd*(1-t*.85)*L);c.beginPath();c.moveTo(ox+q(t,x0,x1,x2)*L,oy+q(t,y0,y1,y2)*L);c.lineTo(ox+q(u,x0,x1,x2)*L,oy+q(u,y0,y1,y2)*L);c.stroke()}};
  b(0,0,-.35,-.02,-.72,.2,.03);b(-.2,0,-.36,.14,-.42,.3,.016);b(-.4,.03,-.55,-.06,-.72,-.05,.013);b(-.08,0,-.16,.16,-.14,.3,.014);
  [[-.7,.19],[-.6,.13],[-.42,.29],[-.38,.2],[-.71,-.05],[-.58,-.04],[-.14,.29],[-.13,.18],[-.28,.02],[-.47,.05],[-.05,.02],[-.18,-.03],[-.33,.11]].forEach(([x,y],i)=>{const s=L*(.17+R()*.07);c.save();c.translate(ox+x*L,oy+y*L);c.rotate(R()-.5);c.drawImage(S[i%8],-s/2,-s/2,s,s);c.restore()});
  if(!plain)crescent(c,w*(w>600?.46:.3),h*(w>900?.19:.155),Math.min(w*.058,56));
  grain(c,w,h)};

/* 星座：每科一個形狀 */
const CON=[
 {p:[[.78,.06],[.6,.3],[.42,.54],[.3,.7],[.2,.94],[.44,.8]],e:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,2]]}, // 毛筆
 {p:[[.5,.05],[.5,.5],[.5,.93],[.12,.24],[.88,.24],[.02,.6],[.24,.6],[.76,.6],[.98,.6]],e:[[0,1],[1,2],[3,0],[0,4],[3,5],[5,6],[6,3],[4,7],[7,8],[8,4]]}, // 天平
 {p:[[.08,.9],[.08,.62],[.36,.9],[.36,.4],[.64,.9],[.64,.55],[.92,.9],[.92,.1]],e:[[0,2],[2,4],[4,6],[0,1],[2,3],[4,5],[6,7],[1,3],[3,5],[5,7]]}, // 量表
 {p:[[.5,.95],[.1,.5],[.16,.16],[.38,.14],[.5,.32],[.62,.14],[.84,.16],[.9,.5]],e:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,0]]}, // 心
 {p:[[.08,.2],[.5,.06],[.92,.2],[.92,.6],[.56,.7],[.3,.95],[.34,.7],[.08,.6]],e:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,0]]}, // 對話
 {p:[[.5,.05],[.04,.45],[.96,.45],[.18,.93],[.82,.93],[.42,.93],[.42,.62],[.6,.62],[.6,.93]],e:[[0,1],[0,2],[1,3],[2,4],[3,5],[5,6],[6,7],[7,8],[8,4],[1,2]]}, // 家
 {p:[[.5,.95],[.5,.55],[.2,.4],[.06,.12],[.4,.2],[.8,.46],[.95,.16],[.62,.22]],e:[[0,1],[1,2],[2,3],[3,4],[4,1],[1,5],[5,6],[6,7],[7,1]]}, // 新芽
 {p:[[.04,.93],[.28,.93],[.28,.7],[.5,.7],[.5,.46],[.73,.46],[.73,.22],[.96,.22],[.96,.04]],e:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8]]}]; // 階梯
// 新科目的星座形狀由編號自動產生
const con=s=>{if(s.shape<8)return CON[s.shape];const R=rng(900+s.shape*7),n=6+(R()*3|0),p=[],e=[],ring=R()<.5;for(let i=0;i<n;i++){const a=i/n*T-1.57,q=.3+R()*.2;p.push(ring?[.5+Math.cos(a)*q,.5+Math.sin(a)*q]:[.05+.9*i/(n-1),.12+R()*.76]);if(i)e.push([i-1,i])}if(ring)e.push([n-1,0]);else e.push([1,3]);return{p,e}};
A.sky=(cv,subs,last,extra=0)=>{const f=fit(cv);if(!f)return[];const{c,w,h}=f,wide=w>h*.95,cols=Math.max(1,Math.min(subs.length,wide?(subs.length>8?5:4):2)),rows=Math.max(1,Math.ceil(subs.length/cols)),y0=wide?70:84,ch=(h-y0-(wide?30:20))/rows,cw=Math.min(w/cols,330+w*.06),x0=(w-cw*cols)/2,out=[];
  A.night(c,w,h,0);
  {const R=rng(5150);for(let i=0;i<extra;i++)glow(c,R()*w,60+R()*(h-90),.9+R()*1.1,.7)}
  subs.forEach((s,i)=>{const R=rng(400+s.id),C=con(s),cx=x0+cw*(i%cols+.5)+(wide?(i%2?8:-8):0),top=y0+ch*(i/cols|0)+(wide&&i%2?ch*.07:0),sz=Math.min(cw*.62,ch*.6,230),lx=cx-sz/2,done=s.all>0&&s.done>=s.all,P=C.p.map(p=>[lx+p[0]*sz,top+p[1]*sz]);
    let pos;for(let k=0;k<s.pom;k++){const g=()=>(R()+R()+R()-1.5)/1.5,x=Math.max(5,Math.min(w-5,cx+g()*cw*.62)),y=Math.max(66,Math.min(top+ch*.84,top+sz*.5+g()*ch*.5)),r=.9+R()*1.1;pos=[x,y];glow(c,x,y,r,.62+R()*.38,['255,240,205','214,222,255','255,214,232'][k%3])}
    if(done){blob(c,cx,top+sz/2,sz*.8,'255,224,170',.2);for(const lw of[7,1.7]){c.strokeStyle=lw>2?'rgba(255,220,150,.2)':'rgba(255,236,190,.95)';c.lineWidth=lw;c.lineCap='round';c.beginPath();for(const[a,b]of C.e){c.moveTo(...P[a]);c.lineTo(...P[b])}c.stroke()}}
    P.forEach((p,k)=>{if(done||k<Math.floor(P.length*s.done/s.all)){glow(c,p[0],p[1],3.3);spark(c,p[0],p[1],done?12:9,.85)}else{c.strokeStyle='rgba(225,216,255,.65)';c.lineWidth=1.2;c.beginPath();c.arc(p[0],p[1],3.2,0,T);c.stroke()}});
    if(last===s.id&&pos){glow(c,pos[0],pos[1],4);spark(c,pos[0],pos[1],24,1)}
    out.push([cx,top+sz+(ch*.04)])});return out};

A.petals=(cv)=>{let f,P=[];const R=Math.random;const mkP=s=>({x:R(),y:s?R():-.05,r:4+R()*5,a:R()*T,v:.022+R()*.02,o:R()*T});return(t,dt,n,kind='sakura')=>{const PK=K[kind].p;if(!f||f.w!==cv.clientWidth||f.h!==cv.clientHeight)f=fit(cv);if(!f)return;const{c,w,h}=f;c.clearRect(0,0,w,h);while(P.length<n)P.push(mkP(1));P.length=n;P.forEach((p,i)=>{p.y+=p.v*dt;p.x+=Math.sin(t*.5+p.o)*.012*dt-.006*dt;p.a+=.5*dt;if(p.y>1.05)P[i]=mkP(0);c.save();c.translate(p.x*w,p.y*h);c.rotate(p.a);c.scale(1,.45+.4*Math.abs(Math.sin(t*.6+p.o)));c.fillStyle=PK[i%4][0];c.beginPath();c.moveTo(0,p.r);c.bezierCurveTo(-p.r,p.r*.2,-p.r*.7,-p.r,0,-p.r*.7);c.bezierCurveTo(p.r*.7,-p.r,p.r,p.r*.2,0,p.r);c.fill();c.restore()})}};

/* 水晶番茄 */
const N=16,RHO=[0,.36,.62,.82,.95,1.02],FA=(()=>{const R=rng(77),pt=(k,i)=>{const a=(i+(k%2?.5:0))*T/N-T/4,q=RHO[k];const lobe=1+.035*q*Math.cos(a*5+1.57),x=Math.cos(a)*q*lobe*1.1;let y=Math.sin(a)*q*lobe*1.04;y+=.17*Math.exp(-(x*x)*9)*(y<-.3?(-y):0);return[x,y+.03,Math.sqrt(Math.max(0,1.06-q*q))]};const F=[],add=(...p)=>{const m=[0,1,2].map(j=>(p[0][j]+p[1][j]+p[2][j])/3);F.push({p,y:m[1],n:[m[0]+(R()-.5)*.62,m[1]+(R()-.5)*.62,m[2]*.8+.1],j:(R()-.5)*.3,h:R()})};
  for(let i=0;i<N;i+=1)add(pt(0,0),pt(1,i),pt(1,i+1));for(let k=1;k<5;k++)for(let i=0;i<N;i++){const o=k%2;add(pt(k,i),pt(k,i+1),pt(k+1,i+o));add(pt(k+1,i+o),pt(k+1,i+o+1),pt(k,i+1))}return F})();
const ramp=(S,v)=>{v=Math.max(0,Math.min(.999,v))*(S.length-1);const i=v|0,f=v-i;return S[i].map((a,j)=>a+(S[i+1][j]-a)*f)};
const LIT=[[128,14,72],[190,28,92],[234,70,124],[255,128,164],[255,190,208],[255,250,250]],GL=[[18,84,58],[34,122,80],[74,164,108],[132,204,146],[200,236,196],[252,255,248]],GO=[[126,176,190],[158,202,212],[192,224,230],[224,241,243],[252,255,255]],OFF=[[112,98,176],[146,130,206],[184,168,230],[218,206,246],[250,246,255]],WARM=[255,196,150],LILA=[202,150,246];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
A.gold=(c,r)=>lin(c,-r,-r,r,r,'#fff7dc','#e6bf6c','#a9752f','#f6dc98','#c08b3c','#fff0c4');
A.tomato=(c,x,y,r,p,t=0,g=0,rest=0)=>{c.save();c.translate(x,y);
  if(r>30)blob(c,0,0,r*1.75,rest?'255,255,255':g?'255,226,190':'255,140,185',.2+.22*p+.3*g);
  const lx=-.5+.28*Math.sin(t*.32),ly=-.62+.14*Math.cos(t*.27),lz=.62,edge=1.05-p*2.1;
  c.lineJoin='round';for(const f of FA){const n=f.n,L=Math.hypot(...n),d=(n[0]*lx+n[1]*ly+n[2]*lz)/L,v=.36+.5*d+f.j,k=Math.max(0,Math.min(1,(f.y-edge)/.13));
    let a=ramp(rest===1?GO:OFF,v),b=ramp(rest===1?GL:LIT,v+.03);if(f.h>.86)b=mix(b,rest===1?[236,246,160]:WARM,.38);else if(f.h<.12)b=mix(b,rest===1?[130,214,220]:LILA,.34);let q=mix(a,b,k);if(g)q=mix(q,[255,246,232],g*.6);
    c.beginPath();f.p.forEach(z=>c.lineTo(z[0]*r,z[1]*r));c.closePath();c.fillStyle=c.strokeStyle=`rgb(${q.map(Math.round)})`;c.lineWidth=.6;c.fill();c.stroke();if(r>30){c.strokeStyle='rgba(255,255,255,.3)';c.lineWidth=r*.0045;c.stroke()}}
  if(r>30){blob(c,-r*.38,-r*.32,r*.42,'255,255,255',.4,.7);blob(c,r*.3,r*.5,r*.5,rest===1?'190,240,190':'255,170,200',.28,.6);[[-.52,-.38,.2,0],[.56,.12,.13,2],[-.2,.55,.11,4],[.3,-.45,.1,5]].forEach(([a,b,s,o])=>spark(c,a*r,b*r,s*r,.55+.35*Math.sin(t*.55+o)))}
  // 金葉
  c.translate(0,-r*.66);const go=A.gold(c,r*.5);[-2.75,-.4,-2.25,-.9,2.75,.42,1.57].forEach((a,i)=>{const l=r*[.62,.62,.42,.42,.5,.5,.4][i],w=r*.115;c.save();c.rotate(a);c.fillStyle=go;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(l*.3,-w*1.5,l*.7,-w,l,r*.05);c.lineTo(0,0);c.fill();c.fillStyle='#b5813a';c.beginPath();c.moveTo(0,0);c.bezierCurveTo(l*.3,w*1.5,l*.7,w*1.1,l,r*.05);c.lineTo(0,0);c.fill();if(r>30){c.strokeStyle='#fff4cf';c.lineWidth=r*.009;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(l*.55,0,l,r*.05);c.stroke()}c.restore()});
  c.strokeStyle=go;c.lineCap='round';c.lineWidth=r*.085;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(r*.01,-r*.16,r*.1,-r*.24);c.stroke();c.restore()};
A.watch=(c,w,h,p,t,sec,g,rest)=>{const R=Math.min(w/2*.94,h/2.36),x=w/2,y=h/2+R*.15,go=A.gold(c,R);c.save();c.translate(x,y);
  // 錶冠、錶環
  c.strokeStyle=go;c.lineWidth=R*.036;c.beginPath();c.ellipse(0,-R*1.2,R*.135,R*.115,0,0,T);c.stroke();c.fillStyle=go;c.beginPath();c.roundRect(-R*.075,-R*1.1,R*.15,R*.13,R*.03);c.fill();c.strokeStyle='#8f6126';c.lineWidth=R*.006;for(let i=-3;i<4;i++){c.beginPath();c.moveTo(i*R*.02,-R*1.09);c.lineTo(i*R*.02,-R*.99);c.stroke()}
  c.fillStyle=rest?'rgba(255,255,255,.62)':'rgba(44,36,104,.55)';c.beginPath();c.arc(0,0,R*.97,0,T);c.fill();c.strokeStyle=go;c.lineWidth=R*.05;c.beginPath();c.arc(0,0,R*.965,0,T);c.stroke();c.lineWidth=R*.008;c.beginPath();c.arc(0,0,R*.915,0,T);c.stroke();c.beginPath();c.arc(0,0,R*.715,0,T);c.stroke();
  for(let i=0;i<60;i++){c.save();c.rotate(i*T/60);c.fillStyle=rest?'#7d5a22':i%5?'#e6cf9a':'#fff0c4';if(i%5)c.fillRect(-R*.003,-R*.9,R*.006,R*.03);else{c.beginPath();c.arc(0,-R*.885,R*.011,0,T);c.fill()}c.restore()}
  c.fillStyle=rest?'#6a4a17':'#ffeec2';c.textAlign='center';c.textBaseline='middle';c.font=`700 ${R*.088}px "Noto Serif TC",serif`;['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'].forEach((s,i)=>{c.save();c.rotate(i*T/12);c.translate(0,-R*.79);if(i>3&&i<9)c.rotate(Math.PI);c.fillText(s,0,0);c.restore()});
  if(p>0){c.strokeStyle=rest===1?'#3f9c68':rest?'#d64f82':'#ff9dbd';c.lineCap='round';c.lineWidth=R*.016;c.beginPath();c.arc(0,0,R*.94,-T/4,-T/4+T*Math.min(1,p));c.stroke()}
  if(sec!=null){c.save();c.rotate(sec*T/60);c.fillStyle='#fff6dc';c.strokeStyle='#a9752f';c.lineWidth=R*.005;c.beginPath();c.moveTo(0,-R*.905);c.lineTo(R*.022,-R*.7);c.lineTo(0,-R*.665);c.lineTo(-R*.022,-R*.7);c.closePath();c.fill();c.stroke();c.restore()}
  A.tomato(c,0,R*.04,R*.53,p,t,g,rest);c.restore()};
A.meadow=(c,w,h)=>{ground(c,w,h,.66);grain(c,w,h)};A.fit=fit;A.spark=spark;A.glow=glow;A.rng=rng;
}
