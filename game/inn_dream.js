// 忆梦幻石第一卷。回忆使用独立时钟，不更换当前地图、人物和行记。
function createInnDream(){
 const duration=23.4;
 let time=0,phase='',gain=-1,previous='',sound=0;
 const ramp=(x,start,len)=>ease(clamp((x-start)/len));
 const ink='#463039',pearl='#fff7df';
 function oval(x,y,w,h,color,r=0){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,r,0,2*PI);c.fill()
 }
 function shape(d,fill,stroke,width=1.5){
  const path=new Path2D(d);
  if(fill){c.fillStyle=fill;c.fill(path)}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(path)}
  return path
 }
 function star(x,y,r,color){
  c.save();c.translate(x,y);c.scale(r,r);
  shape('M0 -1 Q.04 -.08 .68 0 Q.05 .04 0 1 Q-.05 .04 -.68 0 Q-.05 -.08 0 -1',color);c.restore()
 }
 function arc(x,y,r,col,w=1,from=0,to=2*PI){
  c.beginPath();c.arc(x,y,r,from,to);c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 function glints(q,n,warm){
  for(let i=1;i<=n;i++){
   const x=(i*493%1310)-10+16*sin(q*.68+i),p=(i*.369+q*(.022+.007*(i%4)))%1,y=728-p*748;
   c.save();c.globalAlpha=.85*sin(PI*p)**2;
   const col=warm?'#ffeebb':'#b1faff';
   if(i%4===0){halo(x,y,14,col+'70');star(x,y,4+2*sin(i+q*3),col)}
   else dot(x,y,1+i%3*.6,col);
   c.restore()
  }
 }
 function gem(x,y,k,q){
  c.save();c.translate(x,y);c.scale(k,k);c.lineJoin='round';
  const metal=veil(-90,-110,103,100,'#936126','#ffecb1','#ae6c2b','#fff1bb','#af701f');
  halo(0,0,225,'#6aeaffaf');
  for(let side of [-1,1]){
   c.save();c.scale(side,1);
   shape('M0 -122 C53 -55 145 -24 88 67 Q60 102 0 119',null,metal,6);
   shape('M25 -85 Q95 -74 103 -36 C81 -67 34 -42 33 -69 Q32 -79 66 -63 Z',metal);
   shape('M90 8 Q110 24 128 -18 Q137 21 105 32 Q127 30 123 9',null,metal,3);
   for(let i=0;i<5;i++)dot(109-i*2,41+i*7,2.6-i*.26,metal);
   c.restore()
  }
  c.save();
  const outline=shape('M0 -112 C26 -86 87 -38 87 12 A87 87 0 1 1 -87 12 C-87 -38 -26 -86 0 -112',veil(-53,-100,46,96,'#fffefa','#82e9ff','#268cce','#12367d','#55ecfa'),'#e4ffff',4);
  c.clip(outline);
  halo(1,-13,97,'#a7ffff');
  dot(2,-12,33,'#fffde5');
  for(let j=0;j<4;j++){
   c.beginPath();c.moveTo(-100,108);
   for(let i=-100;i<=100;i+=4)c.lineTo(i,23+15*j+10*sin(i*.071+3*j+q*.18)+6*cos(i*.145+j)-.3*abs(i));
   c.lineTo(100,108);c.fillStyle=['#457ec2aa','#284590b8','#0c4887','#1378ac'][j];c.fill()
  }
  for(let i=0;i<19;i++){const a=27+sin(q*1.4+i*2)*11;line(-a+i*.45,36+2*i,a-i*.8,36+2*i,'#bafafa88',1.5)}
  shape('M-90 9 L-48 -8 L0 -112 L-32 -15 L-55 33 L0 96 L-90 61Z M90 -28 L51 -11 L63 42 L0 100 L83 73Z','#b7faff70','#dfffff88');
  shape('M-87 4 Q-79 -46 0 -110 Q-60 -47 -65 2 Z M-80 16 Q-51 87 19 90 Q-64 109 -80 16','#edffffbd');
  for(let i=0;i<12;i++)star(69*sin(i*7),22+51*cos(i*3),3+2*sin(q*3+i),'#edffff');
  c.restore();c.strokeStyle=metal;c.lineWidth=3;c.stroke(outline);
  for(let i of [-1,1]){
   c.save();c.scale(i,1);
   shape('M0 117 Q14 75 76 70 Q39 96 0 117 M0 113 Q53 102 95 61 Q88 98 0 117',metal,'#ffe6a1',1);
   shape('M0 -108 Q45 -102 49 -74 Q14 -79 0 -108',metal);
   c.restore()
  }
  arc(0,-123,13,metal,5);dot(0,-104,7,metal);dot(0,-104,4,pearl);
  diamond(0,109,22,metal);diamond(0,109,12,'#a5fafa');
  c.save();c.translate(0,118);c.rotate(.08*sin(q*2));
  line(0,0,0,26,metal,3);dot(0,14,6,'#cdfdf6');dot(0,24,5,metal);
  for(let i=-5;i<=5;i++)line(i*.5,28,i*1.6,64-abs(i)+sin(i)*2,i%2?'#73bbee':'#c5f8ff',1.75);c.restore();
  star(-55,-45,16+4*sin(5*q),'white');star(69,57,10,'#b2ffff');c.restore()
 }
 function drawAward(){
  if(gain<0){
   if(bloom>0)box(0,0,W,H,'rgba(255,241,206,'+bloom+')');
   return
  }
  const p=gain,q=p*4.15;
  c.save();c.globalAlpha=ramp(p,0,.14)*(1-ramp(p,.87,.13));
  box(0,0,W,H,'#021322db');glints(q,104,false);
  c.translate(640,291);c.rotate(q*.11);
  for(let i=0;i<48;i++){
   c.rotate(PI/24);
   line(0,-163,0,i%6?-169:-182,'#feefb6a8',i%6?1.2:2);
   if(i%6===0)diamond(0,-191,6);
   if(i%4===0)arc(0,0,157,'#e4c682aa',1,0,.44)
  }
  arc(0,0,174,'#f9df9463');
  c.rotate(-q*.11);c.translate(-640,-291);
  gem(640,269+6*sin(2*q),.24+.81*ramp(p,0,.26)+.09*sin(PI*clamp(p/.28)),q);
  c.globalAlpha*=ramp(p,.14,.16);
  for(let x of [478,802]){line(x-51,511,x+51,511,'#fbe5bc9c');diamond(x,511,8)}
  mid('获得特殊法宝',640,511,23,gold,kai);
  mid('忆 梦 幻 石',640,567,43,ivory,kai);
  mid('凝神细看，往昔便会在石中重现。',640,624,21,'#bdf5f2');
  c.restore()
 }
 async function award(){
  fx('spark',.33,1.1);let rang=false;
  await play(4.15,p=>{gain=p;if(!rang&&p>.25){rang=true;fx('bell',.25,1.14)}});
  gain=-1
 }
 // 银发小雪的坐姿以台阶与裙摆的接触点为原点。两只鞋分别绕膝盖摆动。
 function seated(q){
  const art=img.dreamYouth;
  c.save();c.translate(410,267);c.scale(.116,.116);c.translate(-207,-673);
  const left=new Path2D('M 199 861 L 261 842 L 322 1017 L 166 1017 Z');
  const right=new Path2D('M 331 775 L 372 764 L 413 828 L 447 922 L 322 919 Z');
  function foot(mask,x,y,angle){
   c.save();c.translate(x,y);c.rotate(angle);c.translate(-x,-y);c.clip(mask);
   c.drawImage(art,0,0,461,1024,0,0,461,1024);c.restore()
  }
  // 裙子遮住袜口，摆动集中在鞋尖。
  foot(left,226,812,sin(q*3.85)*.095);
  foot(right,363,777,-sin(q*3.85)*.105);
  const lap=new Path2D('M0 0 H461 V827 L396 837 L374 783 L321 799 L321 908 L280 921 L252 873 L190 890 L180 1019 H0Z');
  c.clip(lap);
  c.drawImage(art,0,0,461,1024,0,0,461,1024);c.restore()
 }
 function room(cx,cy,z){
  c.drawImage(img.heInn,W/2-z*cx,H/2-z*cy,W*z,H*z);
  box(0,0,W,H,veil(0,0,W,0,'#fba54836','#ffd48018','#742c0e24'))
 }
 function seat(q){
  // 全景、对话双人镜头、抬头出题的近景。
  const close=ramp(q,7.24,.47),z=2.35+.035*q+close*1.81;
  const cx=478-45*close,cy=244-21*close;
  room(cx,cy,z);
  c.save();c.translate(640-z*cx,360-z*cy);c.scale(z,z);
  resident(0,559,364,225,-1);
  oval(409,268,36,7,'#391b148c');
  seated(q);c.restore();
  halo(20,318,526,'#ffd98c9a')
 }
 function sticks(q){
  room(631,269,2);
  c.save();c.translate(401,478);c.rotate(.035*sin(4*q));resident(0,0,0,798,1,1,true);c.restore();
  // 桌沿、竹筷、茶盏
  shape('M-60 437 L1300 425 V730 H-60 Z',veil(0,433,0,671,'#58301a','#af6634','#7e3e20','#432318'),'#40241c',5);
  for(let i=0;i<86;i++){
   const y=445+i*3%241;
   line(22*i%1280,y,(22*i%1280)+120+i%6*41,y-3,'#35150c35',1+i%2)
  }
  for(let i=0;i<min(29,3+floor(q*10));i++){
   const x=184+i*119%895,y=462+i*41%104;
   c.save();c.translate(x,y);c.rotate(i<12?.28*(i%3-1):1.3*sin(i*23));
   line(-44,4,44,4,'#2d110ca0',8);line(-44,0,44,0,'#532515',8);line(-44,0,44,0,'#e9aa54',5);
   line(-44,-1,42,-1,'#fff2b8',1.5);line(-41,0,-24,0,'#a23421',5);line(-35,0,-32,0,gold,5);c.restore()
  }
  oval(995,507,66,16,'#29160ebe');
  shape('M929 444 Q938 513 984 503 Q1021 503 1027 444Z',veil(927,440,1029,440,'#9ab4a2','#ffedba','#7c8972','#415445'),ink);
  oval(978,444,49,14,'#f9ebbc');oval(978,445,43,11,'#92541f');
  for(let i=0;i<3;i++){
   const x=957+i*17;shape('M'+x+' 428 q'+(sin(q*2+i)*22)+' -20 0 -38 t5 -35',null,'#ffecd480',2)
  }
  halo(163,212,365,'#ffcb6966')
 }
 function upstairs(q){
  const v=clamp(q/2.65),z=2.55+v*.36;
  const u=2+6*v,n=floor(u),d=u-n,[x,y]=treads[12-n],[a,b]=treads[11-n];
  const cx=396+65*v,cy=263-142*v;
  room(cx,cy,z);
  const frames=[[0,113,350,860,207],[354,103,415,817,585],[777,115,360,836,965],[1140,104,395,823,1356]];
  const frame=(n%2)*2+(d>.27&&d<.83?1:0);
  const [sx,sy,w,h,axis]=frames[frame],side=n%2===1?-1:1;
  const px=640+(x+(a-x)*d-cx)*z+side*4*sin(PI*d);
  const py=360+(y+(b-y)*(d-.06*sin(2*PI*d))-cy)*z-8*sin(PI*d);
  const scale=(315-v*33)/h;
  c.save();c.translate(px,py);shadeAt(0,0,58);
  c.scale(side*scale,scale);
  c.drawImage(img.dreamSteps,sx,sy,w,h,sx-axis,-h,w,h);
  c.restore();halo(37,334,520,'#ffe3a36b')
 }
 function smile(q){
  room(432,213,3.45);
  halo(184,278,608,'#ffdd98ae');
  const z=.78+.043*ramp(q,0,1.95);
  c.drawImage(img.dreamYouth,960,0,576,1010,654-265*z,7,576*z,1010*z);
  for(let i=0;i<12;i++){
   const v=(q*.19+i*.273)%1;
   oval(90+(i*179)%1150+94*sin(i+v*4),-50+v*840,8,3.6,'#fff1c88c',v*6+i)
  }
 }
 const cues=[[0,'bell',.22,1.32],[1.34,'bell',.13,1.57],[10.98,'bamboo',.13,1.1],[12.1,'bamboo',.11,.85],
  [15.52,'bell',.12,1.46],...[0,1,2,3,4,5].map(i=>[16.86+i*.4,'step'+(i%2),.1,1.27]),[19.4,'bell',.14,1.65],[22.48,'bell',.14,1.18]];
 const voices=[
  [2.45,4.9,'小雪','老伯，老伯！我问您一个问题！'],
  [4.9,7.4,'贺老伯','哦？我们家小雪又想到什么鬼点子啦？'],
  [7.4,11.1,'小雪','这楼梯呀，每回走一级、两级，您猜猜一共有几种走法？'],
  [11.1,13.5,'贺老伯','这还不简单？待老夫算算……'],
  [13.5,16.6,'贺老伯','哎呀……这几根，我方才是不是数过了？'],
  [16.6,19.25,'小雪','嘻嘻，老伯，您又算重啦！'],
  [19.25,22.6,'小雪','我在楼上等您，算好了可要告诉我呀！']
 ];
 function render(){
  const q=time;
  c.save();c.imageSmoothingQuality='high';
  if(q<11.1)seat(q);
  else if(q<16.6)sticks(q-11.1);
  else if(q<19.25)upstairs(q-16.6);
  else smile(min(q-19.25,1.9));
  const shadow=c.createRadialGradient(640,320,190,640,324,773);
  shadow.addColorStop(0,'#38170200');shadow.addColorStop(.74,'#4b170a40');shadow.addColorStop(1,'#220b07c4');
  box(0,0,W,H,shadow);
  glints(q,67,true);
  box(0,0,W,102,veil(0,0,0,102,'#1d100cbd','#22130c00'));
  box(0,493,W,227,veil(0,493,0,720,'#27120b00','#200c05df'));
  line(45,41,116,41,gold);diamond(120,41,7);txt('忆梦幻石　·　第一卷',141,42,20,gold,'left',kai);
  if(q<2.5){
   c.save();c.globalAlpha=1-ramp(q,1.92,.58);
   box(0,0,W,H,'#230e065e');mid('数 年 前　·　贺 家 客 栈',640,288,24,gold,kai);
   mid('楼梯上的小姑娘',640,359,55,ivory,kai);
   line(498,420,782,420,gold);diamond(640,420,10);c.restore()
  }
  const voice=voices.find(([a,b])=>q>=a&&q<b);
  if(voice){
   mid(voice[2],640,587,24,gold,kai);
   line(483,587,568,587,'#f3d183a8');diamond(572,587,6);
   line(712,587,797,587,'#f3d183a8');diamond(708,587,6);
   mid(voice[3],640,641,30,ivory,kai)
  }
  const light=max(1-ramp(q,0,.72),ramp(q,22.3,1.08),...[11.1,16.6,19.25].map(k=>.58*(1-clamp(abs(q-k)/.28))));
  if(light){c.globalAlpha=light;box(0,0,W,H,'#fff1ce');c.globalAlpha=1}
  if(phase==='replay')button(1094,29,145,43,'返回行囊',exit,false,18);
  c.restore()
 }
 function update(sec){
  time=sec;
  while(sound<cues.length&&time>=cues[sound][0]){
   const [,name,vol,rate]=cues[sound++];fx(name,vol,rate)
  }
 }
 function start(kind){
  phase=kind;time=0;sound=0;previous=trackName;score('memory');hot=[]
 }
 async function watch(){
  await play(.52,p=>bloom=p);
  start('first');
  await play(duration,p=>update(p*duration));
  phase='';score(previous);
  await play(.72,p=>bloom=1-p);bloom=0
 }
 async function replay(){
  try{await sceneReady('inn')}catch{message('回忆未能载入，请检查游戏资源。');closeSheet();return}
  if(overlay!=='bag')return;
  overlay='dream';start('replay')
 }
 function exit(){
  if(phase!=='replay')return;
  phase='';overlay='bag';hot=[];score(previous)
 }
 function advance(dt){
  update(time+dt);
  if(time>=duration)exit()
 }
 function inBag(challenge){
  rim(224,566,811,62,'#76b2bb','#14303ed9');
  gem(273,593,.158,now/1000);
  txt('忆梦幻石',317,597,23,'#c6f5ff','left',kai);
  txt('第一卷　楼梯上的小姑娘',450,597,18,ivory);
  button(716,575,135,44,'四十级',challenge,false,19);
  button(864,575,152,44,'重温回忆',replay,true,19)
 }
 return {watch,award,drawAward,inBag,advance,exit,render,get showing(){return !!phase}}
}
