// 药铺抽签。签的身份随 C 数组移动，红签只是其中一个固定身份。
function createLotDraw(course){
 const N=6, middle=(N-1)/2, cinnabar=2;
 let phase='',p=0,round=0,trace=null,lessonStep=0;
 const smooth=v=>ease(clamp(v));
 const mixAt=(a,b,u)=>a+(b-a)*u;
 const spin=(x,y,a)=>{c.translate(x,y);c.rotate(a)};
 const lerp=(a,b,u)=>a.map((v,k)=>mixAt(v,b[k],u));
 function oval(x,y,rx,ry,color){
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,PI*2);c.fillStyle=color;c.fill()
 }
 function curve(path,color,w){
  c.strokeStyle=color;c.lineWidth=w;c.stroke(new Path2D(path))
 }
 function waves(x,y,size,ink){
  c.save();c.translate(x,y);c.scale(size,size);
  for(let tier=0;tier<2;tier++)for(let k=-2;k<=2;k++){
   c.save();c.translate(k*28+tier*14,tier*9);
   for(let r=5;r<16;r+=4){
    c.beginPath();c.arc(0,0,r,PI*1.09,PI*1.91);c.strokeStyle=ink;c.lineWidth=1.1;c.stroke()
   }
   c.restore()
  }
  c.restore()
 }
 function emblem(x,y,r){
  c.save();c.translate(x,y);c.scale(r/36,r/36);
  dot(0,0,38,'#381d13');dot(0,0,37,'#ecc278');dot(0,0,34,'#113634');
  c.save();c.beginPath();c.arc(0,0,32,0,PI*2);c.clip();
  dot(-3,-8,16,'#f7d88b');dot(3,-12,15.5,'#113634');
  diamond(13,-13,5,'#ffe7a5');waves(0,19,.92,'#d9aa60');waves(-10,35,.92,'#d9aa60');
  c.restore();c.restore()
 }
 // 签筒分为前后两层，竹签收拢时从筒口滑入。
 function cylinder(front){
  if(!front){
   oval(10,164,123,22,'#10090868');oval(0,157,91,16,'#130b09a0');
   oval(0,0,98,23,'#c69854');oval(0,0,93,20,'#2a130e');
   return
  }
  const shell=new Path2D('M-98 0 C-90 31 90 31 98 0 L85 152 C75 181 -75 181 -85 152Z');
  c.save();c.clip(shell);
  box(-100,-1,200,180,veil(-98,0,98,0,'#36120c','#a64420','#ca6834','#86331b','#47180e','#200f0c'));
  for(let i=-12;i<=12;i++){
   const x=98*sin(i*.126);
   line(x,1,x*.855,166,'#23090266',1.3);line(x+1.6,3,x*.855+1.6,166,'#ffde8b38');
  }
  const brass=veil(-94,0,94,0,'#633813','#f2bd62','#ffecae','#ba712d','#714014','#d19a4f');
  for(const y of [4,18,132,148]){
   c.save();c.translate(0,y);
   curve('M-100 0 C-84 27 84 27 100 0','#40170e',y===4||y===148?14:6);
   curve('M-100 0 C-84 27 84 27 100 0',brass,y===4||y===148?10:3);
   c.restore()
  }
  waves(0,125,1.35,'#ffcb753e');emblem(0,88,41);
  c.restore();
  // 系绳与流苏
  curve('M-94 38 Q-25 67 93 44','#411813',6);
  curve('M-94 36 Q-25 65 93 42','#edba68',2);
  c.save();spin(84,45,.06*sin(t*2)-.16);
  for(let i=-7;i<=7;i++)line(i*.65,26,i*1.63+1,114-abs(i)*.75,i%3?'#9a2318':'#e45129',2.7);
  dot(0,9,10,'#71311a');dot(0,7,8,'#eeb45a');dot(-2,4,3,'#fff2bb');
  diamond(0,21,19,'#86190e');diamond(0,21,11,'#dc4f26');line(-6,32,6,32,'#ffc275',4);c.restore()
 }
 function stick(id,pose,flip,lit=0,dim=false){
  const [x,y,a,size]=pose;
  c.save();spin(x,y,a);c.scale(size,size);
  const width=cos(PI*flip);
  c.scale(max(.065,abs(width)),1);
  if(lit)halo(0,-66,115,'rgba(255,207,83,'+lit*.48+')');
  const path=new Path2D('M-16 122 L-16 -112 Q-16 -127 0 -130 Q16 -127 16 -112 L16 122 L11 127 H-11 Z');
  c.shadowColor='#120806bc';const transform=c.getTransform(),blur=clamp(Math.hypot(transform.c,transform.d),.05,1);
  c.shadowBlur=9*blur;c.shadowOffsetX=3*blur;c.shadowOffsetY=7*blur;
  c.fillStyle=veil(-16,0,16,0,'#8a5024','#f2cb80','#ffe7ac','#edc37d','#bc8141','#673514');c.fill(path);
  c.shadowColor='transparent';c.clip(path);
  for(let k=0;k<8;k++){
   const left=-14+4*k;
   line(left,-127+sin(k*3)*31,left+sin(k)*1.5,128,'#71380d21',.7)
  }
  line(-13,-117,-13,122,'#fff4c590',1.35);
  for(const y of [-55,97])for(let v=0;v<2;v++){
   line(-18,y+4*v,18,y+4*v,'#7b4020',1.6);line(-18,y+4*v+1,18,y+4*v+1,'#ffe2a2')
  }
  // 签头和背面完全相同，只有签身中央的一段漆带区分红白。
  diamond(0,-86,17,'#814621');diamond(0,-86,13,'#ddb06d');diamond(0,-86,6,'#814621');
  if(width>=0){
   const mark=id===cinnabar;
   box(-17,-34,34,68,mark?veil(-16,0,16,0,'#8b170d','#ff5030','#b22016','#691006'):veil(-16,0,16,0,'#c8b296','#fffef2','#f8edd7','#cbb299'));
   for(const y of [-35,35]){
    line(-16,y,16,y,'#75401a',3);
    line(-16,y,16,y,'#e2b85f',1.3)
   }
   diamond(0,0,15,mark?'#ffdb92':'#b68b4c');diamond(0,0,8,mark?'#b83316':'#fffbea')
  }
  waves(0,84,.7,'#7e412470');
  if(dim)box(-18,-131,36,262,'#38241558');
  if(lit)box(-18,-131,36,262,'rgba(255,242,169,'+lit*.3+')');
  c.restore()
 }
 function table(){
  box(0,0,W,H,'#120f10b5');
  box(0,0,W,H,veil(0,0,0,720,'#070f17e6','#120e095e','#1c100ad4'));
  // 漆案、织锦与金线回纹
  c.save();c.beginPath();c.moveTo(110,163);c.lineTo(1170,163);c.lineTo(1370,726);c.lineTo(-90,726);c.closePath();c.clip();
  box(0,160,1280,570,veil(0,160,0,720,'#452516','#743e21','#39180f','#21110b'));
  for(let j=0;j<140;j++){
   const y=168+4*j;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(320,y+13*sin(j*13),610,y-14*cos(j*8),1280,y+sin(j)*4);
   c.strokeStyle=j%3?'#16090935':'#ffbc6c1c';c.lineWidth=1.2;c.stroke()
  }
  for(const y of [164,169,176,190,607,614,620]){
   line(0,y,W,y,y===190||y===620?'#170c07':'#c49250',y===164?4:1.3)
  }
  const silk=new Path2D('M157 194 H1123 L1226 598 H54 Z');
  c.clip(silk);box(52,193,1180,410,veil(0,200,0,620,'#0a2224','#1f4841','#12322e','#091f21'));
  halo(573,322,425,'#ffe5a322');
  for(let k=0;k<6;k++)for(let i=0;i<7;i++)waves(90+i*180+(k%2)*78,210+k*76,1.17,'#c9c18e11');
  for(const d of [0,5,12]){
   curve('M'+(157+d)+' 194 L'+(54+d)+' 598 M'+(1123-d)+' 194 L'+(1226-d)+' 598','#c8a064a8',d===5?3:1)
  }
  c.restore();
  const shade=c.createRadialGradient(640,355,211,640,350,699);
  shade.addColorStop(0,'#0c070600');shade.addColorStop(1,'#080c13db');box(0,0,W,H,shade);
  glowDust(18);
 }
 const fan=i=>[640+(i-middle)*118,338+(i-middle)**2*7.5,(i-middle)*.115,1.02];
 const slotPose=i=>[(i-middle)*26,55+abs(i-middle)*1.1,(i-middle)*.048,.73];
 const inside=i=>{
  const [x,y,a,r]=slotPose(i);
  return [640+x,379+y,a,r]
 };
 function heading(title){
  mid(title,640,95,38,gold,kai);
  for(const d of [1,-1]){
   diamond(640+170*d,94,8,gold);
   line(640+182*d,94,640+278*d,94,veil(640+146*d,0,640+243*d,0,'#f1c779','#e1b67500'),1.4)
  }
 }
 function paint(){
  c.save();
  table();
  const waiting=phase==='wait';
  const cupY=waiting?379:phase==='spread'?mixAt(379,796,smooth(p*1.3)):phase==='gather'?mixAt(796,379,smooth(p*1.65)):379;
  const cup=waiting||phase==='spread'||phase==='gather';
  const frame=trace?.frames[round],end=N-1-round,pick=trace?.picks[round];
  const order=waiting?null:frame;
  if(cup){
   c.save();c.translate(640,cupY);cylinder(false);c.restore()
  }
  if(waiting)halo(640,340,216+sin(t*3)*9,'#ffd78940');
  const swapping=phase==='swap';
  const slots=Array.from({length:N},(_,i)=>i);
  if(swapping)slots.sort((a,b)=>(a===pick)-(b===pick));
  for(const i of slots){
   let pose=fan(i),flip=1,light=0;
   if(waiting)pose=inside(i);
   if(phase==='spread'){
    const q=smooth((p-abs(i-middle)*.034)*1.28);
    pose=lerp(inside(i),pose,q);pose[1]-=sin(PI*q)*112;flip=1-smooth(q*1.4)
   }
   if(phase==='face')flip=0;
   if(phase==='turn')flip=smooth((p-i*.08)*1.71);
   if(swapping&&(i===end||i===pick)){
    const u=smooth(p),other=i===end?pick:end;
    pose=lerp(pose,fan(other),u);
    pose[1]+=(i===pick?-78:64)*sin(PI*u);
    pose[2]+=sin(PI*u)*(i===pick ? .12 : -.12);
    light=sin(PI*p)
   }
   if(phase==='gather'){
    const q=smooth((p-.21-i*.032)*1.65);
    pose=lerp(pose,inside(i),q);pose[1]-=sin(PI*q)*131
   }
   stick(order?order[i]:i,pose,flip,light,swapping&&i>end)
  }
  if(cup){c.save();c.translate(640,cupY);cylinder(true);c.restore()}
  if(waiting){
   heading('月河村  ·  抽签');
   const hover=area(504,230,272,315,next);
   const y=221+sin(t*3)*5;
   diamond(640,y,hover?15:11,gold);
   mid('点击签筒，打乱竹签',640,570,24,hover?'#fff4c9':gold,kai);
   button(435,630,198,48,'摇签  空格',next,true,19);
   button(649,630,198,48,'查看任务  K',()=>practicum.open(8),false,19);
   button(1070,51,160,42,reviewing?'退出回看':'返回街上',()=>finish('leave'),false,18)
  }else if(swapping){
   heading('洗　签');
   for(let i=0;i<N-1;i++)diamond(640+(i-(N-2)/2)*25,560,i===round?11:7,i>round?'#d3caa350':gold);
   mid('第 '+(round+1)+' 轮　·　'+(pick===end?'此签留在原处':'余下 '+(end+1)+' 支，取一支放到末尾'),640,653,21,ivory)
  }else heading(phase==='gather'?'收　签':phase==='turn'?'覆　签':'五白  ·  一红');
  if(shade>0)box(0,0,W,H,'rgba(5,15,21,'+shade+')');
  c.restore()
 }
 // 签筒特写只负责洗签。抽签和对白都使用药铺的角色层、镜头和时间轴。
 const cupX=684,cupY=455,cupScale=.175;
 const daughterX=641,daughterY=519;
 // 图集裁框中心、发顶、鞋底、手指位置。岳家女儿另用原来的站姿和跪姿。
 const atlas=[
  [180,20,450,211,185],[435,26,450,465,185],[688,37,450,720,186],[944,21,450,976,186],
  [178,484,916,209,644],[435,477,916,465,648],[688,488,916,721,644],[947,484,916,978,646],
  [179,945,1379,212,1116],[436,953,1379,467,1111],[689,945,1379,722,1115]
 ];
 let hands=[],take=0,turn=0,fall=0,focus=0,approach=0;
 function setupShop(){
  hands=[];take=turn=fall=focus=approach=0;
  extra(4,608,430,137);extra(6,716,423,132,-1);
  extra(2,493,452,120);extra(1,788,437,139,-1);
  const children=[
   [419,497,115,2],[553,514,118,3],
   [851,474,113,4],[796,545,119,8],[914,552,122,7]
  ];
  children.forEach(([x,y,h,k],i)=>{
   const a=extra('lotChild',x,y,h,x<cupX?1:-1);
   a.paintLot=()=>paintChild(a,k,i+1)
  });
  const table=extra('lotStand',cupX,510,0);
  table.paintLot=paintStand;
  const girl=extra('daughter',daughterX,daughterY,131);
  girl.paintLot=()=>paintDaughter(girl)
 }
 function room(draw){
  // 先看全场，再慢慢推向女儿。对话框在镜头变换结束后绘制。
  const scale=1+.23*approach+.59*focus;
  c.save();
  c.translate(640,360+65*approach+39*focus);
  c.scale(scale,scale);c.translate(-640-19*approach+4*focus,-360-97*approach+28*focus);
  draw();c.restore();
  if(focus){
   const light=c.createRadialGradient(657,445,70,657,445,630);
   light.addColorStop(0,'#140f0d00');light.addColorStop(1,'rgba(14,9,8,'+.44*focus+')');
   box(0,0,W,H,light)
  }
 }
 function entry(q){approach=smooth(q)}
 function paintChild(a,k,who){
  const [cx,top,base,hx,hy]=atlas[k],s=a.h/(base-top);
  const hand=hands[who];
  shadeAt(a.x,a.y,a.h*.26);
  c.save();c.translate(a.x,a.y);c.scale(a.dir,1);
  c.imageSmoothingQuality='high';
  c.drawImage(img.lotGirls,cx-83,top-5,166,base-top+10,-83*s,-a.h-5*s,166*s,a.h+10*s);
  if(hand){
   const lift=smooth((turn-hand.delay)/.25);
   // 以指尖为轴转动签身，手的位置保持不变。
   c.translate((hx-cx)*s,(hy-base)*s);
   handStick(hand.id,.38+.07*sin(k*3)+.31*sin(lift*PI),1-lift,a.h/1030)
  }
  c.restore()
 }
 function handStick(id,angle,flip,scale){
  c.save();c.rotate(angle);c.scale(scale*.84,scale);
  stick(id,[0,-62,0,1],flip);
  // 露在签身前方的指节。
  for(let i=0;i<3;i++){
   oval(-6,i*9-9,14-i,6,'#86512f');oval(-6,i*9-10,13-i,5,'#eab488')
  }
  c.restore()
 }
 function paintStand(){
  c.save();c.translate(cupX,cupY);
  c.save();c.translate(0,-9);
  shadeAt(0,65,84);
  const wood=veil(-40,0,40,0,'#3a1d0f','#90522b','#633215','#431e10');
  for(const side of [-1,1]){
   const x=side*34;
   box(x-5,41,10,23,wood);box(x-4,42,2,21,'#ac7343');box(x-6,60,12,4,'#392210')
  }
  rim(-47,38,94,13,'#32180d',wood,1,2);
  c.fillStyle='#965829';c.fill(new Path2D('M-48 39 L-40 24 H40 L48 39Z'));
  line(-47,39,47,39,'#dc9e60',1.5);line(-43,47,43,47,'#ad7440');diamond(0,43,5,'#d29a53');
  c.restore();c.scale(cupScale,cupScale);cylinder(false);
  for(let i=0;i<N;i++){
   if(hands.length===N||take>=.32&&hands[0]?.slot===i)continue;
   const [x,y,a,s]=slotPose(i);
   stick(0,[x,y,a,s],1)
  }
  cylinder(true);c.restore()
 }
 function sleeve(x,y,x2,y2,cuff){
  const len=Math.hypot(x2-x,y2-y);
  c.save();spin(x,y,Math.atan2(y2-y,x2-x));
  c.scale(len/30,1);
  const edge=cuff?'M-3 -7 L27 -6 L28 10 Q13 15 -5 9 Q-12 0 -3 -7Z':
   'M-3 -7 Q8 -9 32 -8 L34 9 Q14 13 -3 7 Q-10 -1 -3 -7Z';
  c.fillStyle=veil(0,-8,0,12,'#d0b5bb','#ad909d','#987881','#7a5d69');
  c.fill(new Path2D(edge));curve(edge,'#573b3e',.85);
  curve('M6 -5 Q10 -2 8 5 M17 -6 Q20 -2 18 1 M22 8 L14 4','#73565eaa',.8);
  curve('M7 -5 L10 1 M19 -5 L21 -1','#dfc3bf94',.9);
  if(cuff){
   box(24,-6,4,16,'#e6cfaf');line(23,-6,23,10,'#7a5d69');
   line(27,-6,27,10,'#f2e3ca')
  }
  c.restore()
 }
 function paintDaughter(a){
  // 手伸向这一局洗好的红签所在槽，捏住外露的签头，先竖直提离筒沿再收回。
  const reach=smooth(take/.32),lift=smooth((take-.32)/.33),back=smooth((take-.65)/.35);
  const flip=smooth((turn-.77)/.23);
  const bend=reach*(1-back);
  c.save();c.translate(a.x,a.y);c.rotate(.105*bend);
  if(fall>=.5)doctorDaughter({x:0,y:0,h:89,alpha:1});
  else resident(7,0,0,a.h,1);
  c.restore();
  const hand=hands[0];
  if(!hand)return;
  if(fall>0){
   const drop=clamp(fall/.61),bounce=clamp((fall-.61)/.39);
   const y=a.y-108+115*drop*drop-9*4*bounce*(1-bounce);
   stick(hand.id,[a.x+15+18*fall,y,.57+.77*drop-.14*bounce,.125],0);
   return
  }
  const [slotX,slotY,tilt]=slotPose(hand.slot);
  const x=cupX+slotX*cupScale,y=cupY+slotY*cupScale;
  const grip=87*.73*cupScale;
  const start=[a.x+6,a.y-98],end=[x+grip*sin(tilt),y-grip*cos(tilt)];
  const palm=lerp(lerp(start,end,reach),start,back);
  palm[1]-=35*lift*(1-back);
  const [wx,wy]=palm;
  if(bend>0){
   // 水袖覆盖站姿的手臂，肘部在手腕下方。
   const sx=a.x-9+10*bend,sy=a.y-96;
   const ex=(sx+wx)/2-6,ey=(sy+wy)/2+18+(1-bend)*5;
   c.save();c.lineJoin='round';c.globalAlpha=clamp(bend*5);
   sleeve(sx,sy,ex,ey,false);sleeve(ex,ey,wx,wy,true);
   oval(wx,wy,4,4,'#f0bd91');c.restore()
  }
  if(take>=.32){
   c.save();
   if(lift<1){
    // 在签身完全离开筒口之前，筒沿后方的部分仍不可见。
    c.beginPath();c.rect(0,0,W,cupY+4);c.clip()
   }
   c.translate(wx,wy);
   // 持签点在签头，翻腕后签身朝上，色带位于手与签尖之间。
   c.rotate(tilt*(1-back)+back*(.57-PI)-.2*sin(flip*PI));
   const sc=mixAt(.73*cupScale,a.h/1030,back);
   c.scale(sc*(1-back*.07),sc);stick(hand.id,[0,87,0,1],1-flip);
   for(let f=-1;f<=1;f++){
    oval(3,f*9,18,6,'#754323');oval(3,f*9,17,5,'#efb887')
   }
   c.restore()
  }
 }
 async function drawInShop(){
  await say(v('好了，开始抽签！姑娘们，一人一支，先别翻开。','村长'));
  // 依照最终顺序分签。岳家女儿按剧本选红签，其余人各取一个未用过的槽。
  const order=trace.frames[N-1],redSlot=order.indexOf(cinnabar);
  hands.push({slot:redSlot,id:order[redSlot]});
  await play(1.6,q=>{take=q;focus=.56*smooth(q*3)});
  fx('bamboo',.16);
  // 在药铺内用短暂的淡场交代其余孩子依次上前取签的时间。
  await play(.46,q=>{shade=smooth(q)});
  order.forEach((id,slot)=>{
   if(slot!==redSlot)hands.push({id,slot,delay:.11*((hands.length*2)%(N-1))})
  });
  focus=0;
  fx('bamboo',.21,.88);
  await play(.55,q=>{shade=1-smooth(q)});
  await say(v('都拿好了？那就一道翻过来吧。','村长'));
  fx('paper',.16);
  await play(1.83,q=>{turn=q*.74});
  score('');
  await play(.95,q=>{focus=smooth(q)});
  fx('bamboo',.13,.72);
  await play(.85,q=>{turn=.74+q*.26});
  await play(.55);
  course.complete();
  await say(v('娘……我抽到的是红签……','大夫女儿'));
  await play(.72,q=>{
   fall=q;shade=.88*sin(PI*q);focus=1-smooth(q)
  });
  await say(v('不……怎么会是你……','大夫妻子'),
   j('怎么了？抽到红签会怎么样？',1),
   v('唉……这孩子，明日就得献给河神爷了。','赵婆婆'));
  score('grief');
  await say(j('什么？！',2),j('那我方才……岂不是……',1))
 }
 async function animate(name,seconds){
  phase=name;p=0;
  await play(seconds,q=>{p=q})
 }
 async function perform(resume){
  trace=null;round=0;
  if(!resume)await say(
   v('今日抽签，得找个跟各家都没有瓜葛的人来摇签，才算公道。','村长'),
   v('这位小兄弟昨儿才到咱们村，就请他来吧！','赵婆婆'),
   v('小兄弟，劳烦你把这六支竹签打乱，可好？','村长'),
   j('举手之劳，交给我吧！'));
  course.save();
  try{
   for(;;){
    phase='wait';lineNow=[0,'点击签筒，打乱竹签',null,'lots'];
    if(await waitFor('talk')==='leave'){course.clear();return false}
    trace=await course.draw();
    if(trace)break;
    course.block()
   }
   fx('bamboo',.28);
   await animate('spread',1.05);
   await animate('face',1.05);
   fx('paper',.24);
   await animate('turn',.94);
   for(round=0;round<N-1;round++){
    fx('bamboo',.14,1+round*.025);
    await animate('swap',trace.picks[round]===N-1-round ? .52 : .70)
   }
   fx('bamboo',.26,.9);
   await animate('gather',1.27);
   await play(.45);
   await play(.44,q=>{shade=smooth(q)})
  }finally{phase=''}
  await play(.46,q=>{shade=1-smooth(q)});
  await drawInShop();
  return true
 }
 // 演示页才显示下标。根据本局 C 函数返回的签序回放交换。
 function lesson(){
  const data=trace||{frames:[[0,1,2,3],[0,3,2,1],[0,3,2,1],[3,0,2,1]],picks:[1,2,0]};
  const n=data.frames.length,s=lessonStep,end=n-s,hit=data.picks[s-1];
  const gap=n===4?124:106;
  mid((trace?'本次洗签':'四支签示例')+'　·　'+(s?'第 '+s+' 轮结束':'初始顺序'),640,299,23,gold);
  data.frames[s].forEach((id,i)=>{
   const x=640+(i-(n-1)/2)*gap,changed=i===hit||i===end;
   mid(''+i,x,340,16,ivory,sans);
   rim(x-27,359,54,52,changed?gold:i>=end?mint:'#627c80',changed?'#6d3c21':i>=end?'#184844':'#162835');
   mid(trace?(id===cinnabar?'红':String(id)):['甲','乙','丙','丁'][id],x,385,21,trace&&id===cinnabar?red:ivory)
  });
  const note=s?'剩 '+(end+1)+' 支，选中下标 '+hit+'。'+(hit===end?'选中末尾，原位保留。':'交换下标 '+hit+' 和 '+end+'。')+(s===n-1?'所有位置已确定。':'右端 '+s+' 格已确定。'):
   (trace?'上方是下标，格内是原始编号。第 '+cinnabar+' 号是红签。':'上方是下标，格内是竹签。先确定最右边的位置。');
  mid(note,640,451,20,mint);
  button(466,484,156,46,'上一步',s?()=>lessonStep--:null,false,18);
  button(656,484,156,46,s===n-1?'重新演示':'下一步',()=>lessonStep=(s+1)%n,true,18)
 }
 return {setupShop,room,entry,perform,paint,lesson,clear:course.clear,reset(){lessonStep=0},get visible(){return !!phase}}
}
