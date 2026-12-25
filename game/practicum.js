function createPracticum(){
 const seal=createMirrorSeal(),dream=createInnDream();
 const passed=window.courseFlags||{}, key='tzh.linked.v1.';
 const read=(name,fallback)=>{try{return JSON.parse(localStorage.getItem(key+name))??fallback}catch{return fallback}};
 const store=(name,value)=>{try{localStorage.setItem(key+name,JSON.stringify(value));return true}catch{return false}};
 const complete=read('complete',{}),code=n=>'0'+n,ready=n=>passed[code(n)]===true;
 let active=1,tab=0,hint=0,pending=false,warning='',snapshotOK=true;
 let lastBag=read('lastBag',null),lastMove=null;
 const finishTask=n=>{complete[n]=true;store('complete',complete)};
 const progress=()=>[1,2,3,4,5,6,7,8].filter(i=>ready(i)&&complete[i]).length;
 const names=['','封面选章','初得宝物','行囊用药','镜纹解封','如影随形','客栈十二级','山路四十级','听天由命'];
 const hints=[null,[
  ['你看，四个章目在纸上的位置，和翻阅的次序可能不同。','咱们先照着 order 找出每个章目，再把它们连起来。'],
  ['从第一章往左翻，应该回到最后一章。','记得把末章的右边也接回第一章。','如果只有一章，左右两边都指向它自己就好。'],
  ['从“起”出发，依次按左、右、右。','看看 current 指向的章目是不是“结、起、承”？']
 ],[
  ['咦，行囊里好像已经有一份金创药了。','刚捡到的两份，能和它放在一起吗？','头结点 head 不放物品，从 head->next 开始找吧。'],
  ['咱们沿着链表，一件一件核对物品编号。','找到相同的药，先看看数量相加会不会溢出。','能装下的话，只改数量 quantity，位置不用动。'],
  ['要是一直没找到，就记住最后一个结点。','先给新物品建好结点，把 next 设为 NULL，再接到末尾。','参数不合法或分配失败时，原来的行囊可不能动。']
 ],[
  ['要是最后一份药也用完了，谁来把行囊重新连好呢？','咱们从头结点出发，找药时也记住它前面的结点。'],
  ['先数一数，药够用吗？','要是不够，返回 0 就好，数量和指针都要留在原样。'],
  ['还有剩余就只扣掉用量。用完了，就让前一个结点','直接连向后一个，再释放中间摘下的结点。','头结点要一直留着哦。']
 ],[
  ['你看，昆仑镜左边的符文，应该在右边哪儿出现呢？','咱们从根的左右两个孩子开始，写个小函数，','每次只比较一对镜中相对的结点。'],
  ['要是两边都空着，这一对就对上了。','要是只有一边空着，或是两枚符文的值不同，','镜纹就对不上啦。'],
  ['再往下看，镜子会把左右翻过来。','左树的左孩子和右树的右孩子配成一对，','剩下的两个孩子也配成一对。两对都得递归检查哦。']
 ],[
  ['符鬼要踩着最早的那枚脚印往前走。','用 front 记住它，再用 rear 标出下一枚脚印该放哪儿。'],
  ['先看看 size，队里还有多少枚脚印？','满了就不能再放，空了也不能取。','这两种时候都要保留原来的位置和数量。'],
  ['走到最后一格，再往前一步就回到第 0 格啦。','下标加一后，试试对 CAPACITY 取余。']
 ],[
  ['假如你已经站在第十二级台阶上了，','刚才那一步，可能是从哪两级迈上来的呢？'],
  ['站在第 0 级，留在原地也算一种走法。','要到第 1 级，又有几种走法呢？','这两处都能让递归停下来。'],
  ['最后走一级和最后走两级，走法不会重复。','分别递归算出到前一级、前两级的走法数，','再把它们加起来吧。']
 ],[
  ['先画一画走四级台阶的递归过程吧。','瞧，到第 2 级的走法，你算了几遍？'],
  ['咱们换个方向，从山脚往上数。','先记下第 0 级和第 1 级的走法数，再逐级往上推。'],
  ['每次只需要最近两级的走法数。','先算出下一级，再把两个数往前挪一格。','想想四十级的结果，记得用足够宽的整数类型。']
 ],[
  ['咱们把竹签排成一排，先从最右边定下位置。','已经排好的签，下一轮就别再动它啦。'],
  ['还剩四支签时，哪一支有机会排在最右边？','四支都有机会，包括本来就在最右边的那支。','把 rand() 得到的数除以四，余数能是哪几个下标呢？'],
  ['把抽到的签和这段里最右边的签交换，','再把剩余支数减一。','只剩最后一支时，它的位置是不是已经定好了？']
 ]];
 const praiseLines=['',
  '四个章目首尾相连啦！往左往右都能翻过去了。',
  '太好了！同一种药放在一起，还给别的宝物留出了地方。',
  '用量算得真准，用完一格，前后的物品也接好了！',
  '你把内外两对镜纹都照应到了，昆仑镜可以解封啦！',
  '每一枚脚印都按次序留好了，符鬼能跟上你啦！',
  '十二级台阶的走法都算清楚啦，你想得真周到！',
  '只记住最近两级，就走完了四十级，真巧妙！',
  '每支竹签都有机会被抽到了，这下可以安心抽签啦！'
 ];
 const demoNames={4:'递归演示',5:'足迹回看',6:'递归演示',7:'循环演示',8:'洗签演示'};
 function tabNames(){
  return ['任务要求','分步提示',demoNames[active]||'结构对照']
 }
 const lots=createLotDraw({
  draw:()=>ready(8)?run({op:'shuffle'}):null,
  block:()=>open(8,true),
  save:()=>{if(!reviewing)snapshotOK=store('checkpoint',{lots:true,stage:2,scene:'shop',x:hero.x,y:hero.y,dir:1,stats})},
  clear:()=>{if(!reviewing&&read('checkpoint',null)?.lots)store('checkpoint',null)},
  complete:()=>{if(!reviewing)finishTask(8)}
 });
 const portraits={};
 const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
 for(const expression of ['front','smile','praise']){
  const portrait=new Image();
  portrait.src='xue-'+expression+'.webp';
  portraits[expression]=portrait
 }
 let lineStart=0;
 function showHint(index){
  hint=index;
  lineStart=reducedMotion.matches?0:performance.now();
  hot=[]
 }
 function finishLine(){lineStart=0}
 function drawHintDialogue(praise){
  const face=praise?'praise':hint===1?'smile':'front';
  const portrait=portraits[face];
  if(portrait.complete&&portrait.naturalWidth){
   const width=W/3,height=width*portrait.naturalHeight/portrait.naturalWidth;
   c.save();c.imageSmoothingQuality='high';
   c.drawImage(portrait,W-width,H-height,width,height);
   c.restore()
  }
  rim(54,67,770,586,gold,'#0b1b29f9',1.5,10);
  rim(63,76,752,568,'#c39e6466',null);
  txt('练习 '+code(active)+'　·　'+names[active],94,127,33,gold,'left',kai);
  txt('学习进度  '+progress()+' / 31',648,127,17,ivory,'right',sans);
  button(674,104,111,45,praise?'看题目':'返回',praise?()=>selectTab(0):closeSheet,false,19);
  tabNames().forEach((name,i)=>{
   button(94+234*i,179,222,49,name,()=>selectTab(i),!praise&&i===1,20)
  });
  line(94,253,784,253,'#bf9a5f80');
  txt('小雪',96,296,29,gold,'left',kai);
  if(praise){
   txt('全部通过　'+report.passed+' / '+report.total,195,296,20,mint);
   txt(praiseLines[active],96,366,22,ivory,'left',song,600,683);
   txt('新代码已生效。回到游戏，'+retry[active]+'吧！',96,411,22,ivory,'left',song,600,683);
   button(555,479,226,48,'返回游戏',closeSheet,true,20)
  }else{
   txt((hint+1)+' / '+hints[active].length,186,296,18,ivory,'left',sans);
   txt(ready(active)?'测试通过':'测试未通过',782,296,18,ready(active)?mint:gold,'right');
   let remaining=lineStart?Math.floor((performance.now()-lineStart)/42)+1:Infinity;
   for(const [i,row] of hints[active][hint].entries()){
    if(remaining<=0)break;
    txt(row.slice(0,remaining),96,351+i*43,22,ivory,'left',song,500,683);
    remaining-=row.length
   }
   area(94,322,690,144,finishLine);
   if(hint>0)button(95,479,151,48,'上一句',()=>showHint(hint-1),false,19);
   const last=hint===hints[active].length-1;
   button(585,479,196,48,last?'从头查看':'下一句',()=>showHint(last?0:hint+1),true,20)
  }
  line(94,554,784,554,'#bf9a5f80');
  txt(praise?'Esc　查看题目':'← →　切换页签　 Esc　返回',94,599,16,ivory);
  button(306,575,151,48,'编写代码  E',editCode,true,18);
  button(470,575,155,48,praise?'再次运行  R':'运行程序  R',checkExercise,true,18);
  drawHomeButton(637,146)
 }
 const trail=createSpiritTrail({
  ready:()=>ready(5),call:data=>run(data,true),
  saveHere:steps=>{
   snapshotOK=!reviewing&&store('checkpoint',{trail:true,steps,x:hero.x,y:hero.y,dir:hero.dir,stats})
  },
  show:failed=>{
   warning=failed?'足迹未能接续，请保存代码后点击「运行程序」。':'';
   fx('bell',.14,.87);open(5,true)
  },
  complete:()=>{
   if(!reviewing)store('checkpoint',null);
   if(!complete[5]){finishTask(5);message('符鬼跟上来了　·　按 K 查看足迹');fx('bell',.19)}
  }
 });
 function openTrail(){open(5);if(ready(5))selectTab(2)}
 let bagTask=2;
 function start(s){
  seal.lift=0;seal.available=false;
  bagTask=s?.medicine?3:2;
  warning='';lastBag=null;
 }
 function resume(){
  const s=read('checkpoint',null);
  if(!s?.stats?.pack||!s.stats.boxes||!Number.isFinite(s.x)||!Number.isFinite(s.y))return;
  if(s.stairs||s.lots)moonLaunch(s);
  else if(s.trail&&s.stats.fox)begin(6,false,s);
  else if(s.mirror)begin(3,false,s);
  else if(s.medicine&&s.stats.hp<100&&s.stats.pack.includes(4))begin(1,false,s);
  else if(!s.medicine&&!s.stats.boxes.includes(3))begin(0,false,s)
 }
 async function run(input,background=false){
  if(!background)pending=true;
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),4500);
  try{
   const r=await fetch('run',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(input),signal:ctrl.signal});
   if(!r.ok)throw Error('未取得有效的 C 结果');
   if(!background)warning='';
   return await r.json()
  }catch{
   if(!background)warning='调用失败，状态已保留。请重新运行脚本，使用新打开的页面。';
   return null
  }finally{clearTimeout(timer);if(!background)pending=false}
 }
 const source=n=>n===8?'sort/sort.c':n===6||n===7?'stack/stack.c':n===5?'queue/queue.c':n===4?'tree/tree.c':'linked_list/linked_list.c';
 const editor=typeof createCourseEditor==='function'?createCourseEditor({
  onRun:checkExercise,
  onPause:()=>{keys.clear();clearMotionInput()},
  onExercise:n=>{active=n;report=null;tab=0;hint=0;hot=[]},
  onReturn:()=>{keys.clear();clearMotionInput();overlay='';hot=[]}
 }):null;
 function editCode(){if(!pending&&editor){keys.clear();hot=[];editor.show(active)}}
 const retry=['','按左右键重新选章','再次打开木箱','再次服用金创药','再次点击昆仑镜','向前走几步，让符鬼跟上','再选「让我算算」','再选「我来试试」或在行囊中点击「四十级」','再次点击签筒或按空格'];
 let report=null;
 async function checkExercise(){
  if(pending||tab<0)return;
  const n=active;
  pending=true;warning='';tab=0;hot=[];report={state:'running'};
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),190000);
  try{
   let saved=null;
   try{saved=editor?.visible?await editor.flush():null}
   catch(error){report={state:'error',detail:'代码未能保存，未运行编译。'+error.message};editor?.setReport(report);return}
   editor?.setReport(report);
   const response=await fetch('check',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify(saved?{exercise:code(n),revision:saved.revision}:{exercise:code(n)}),signal:ctrl.signal});
   if(response.status===409){const conflict=await response.json();report={state:'error',detail:conflict.detail+' 请重新读取文件后再运行。'};editor?.setReport(report);return}
   if(!response.ok)throw Error();
   report=await response.json();
   if(report.active)passed[code(n)]=true
  }catch{
   report={state:'error',detail:'无法连接课堂程序。请检查启动窗口，若已关闭，请重新双击「运行游戏」。'}
  }finally{clearTimeout(timer);pending=false;editor?.setReport(report)}
 }
 function drawReport(){
  const {state,passed:count,total,group,detail}=report;
  const busy=state==='running';
  const headline=busy?'正在编译并测试…':state==='compile'?'编译失败 · 未运行测试':
   state==='error'?'运行未完成':state==='timeout'?'运行超时':state==='crash'?'程序异常退出':'测试未通过';
  txt(headline,214,307,27,gold);
  txt(total?'已通过 '+count+' / '+total+' 组用例':source(active),1064,307,20,ivory,'right',sans);
  if(busy){
   mid('正在读取已保存的 C 文件，请稍候。',640,405,22,ivory);return
  }
  if(group){
   const left=total-count-1;
   txt('第 '+(count+1)+' 组　'+group,214,365,21,ivory,'left',song,600,854);
   txt(left?'后续 '+left+' 组尚未运行。':'已运行到最后一组。',214,409,18,gold);
  }
  const message=(detail||'检查循环、指针和返回值，保存后再运行。').replace(/\s+/g,' ');
  const limit=group?2:4;
  let row='',rows=[];
  c.save();c.font='500 18px '+sans;
  for(const ch of message){
   if(c.measureText(row+ch).width>830){rows.push(row);row=''}
   row+=ch
  }
  c.restore();rows.push(row);
  rows.slice(0,limit).forEach((line,i)=>txt(line+(i===limit-1&&rows.length>limit?'…':''),214,(group?449:365)+i*30,18,ivory,'left',sans,500,852));
  txt(ready(active)?'本次修改未生效，游戏保留上次通过的版本。':'请检查 '+source(active)+'，保存后再次运行。',214,526,19,mint)
 }
 function open(n,prompt=false){
  report=null;
  active=n;tab=prompt?-1:0;hint=0;keys.clear();hot=[];overlay='practice';until=0
 }
 function openBag(){open(bagTask);tab=2}
 function selectTab(i){
  report=null;
  tab=i;
  if(i===1)showHint(hint);
  if((active===6||active===7)&&i===2)demo=0;
  if(active===8&&i===2)lots.reset();
  if(active===5&&i===2)trail.reset();
  if(active===4&&i===2)seal.resetLesson()
 }
 function saveInn(){
  if(!reviewing)snapshotOK=store('checkpoint',{stairs:true,stage:1,scene:'inn',x:hero.x,y:hero.y,dir:1,stats})
 }
 function finishInn(){
  if(read('checkpoint',null)?.stairs)store('checkpoint',null)
 }
 async function solveStairs(n){
  const result=ready(n)?await run({op:n===6?'stairs':'stairs_fast'}):null;
  if(!result){open(n,true);return null}
  if(!reviewing)finishTask(n);
  return result.ways
 }
 async function retryStairs(){
  if(pending||!stats.dreamStone)return;
  const ways=await solveStairs(7);
  if(!ways)return;
  stats.stairsFast=true;closeSheet();
  fx('bell',.2);message('四十级山阶　·　共 '+ways+' 种走法')
 }
 async function innRiddle(snow,resume){
  hero.dir=1;
  if(!resume)await say(host('小客倌，且慢！老夫有道题，想考考你。'),
   host('你瞧，这楼梯一共'+stairCount+'级。一步迈一级或两级，恰好走到楼上，有多少种走法？'),
   host('你若答得出来，我就送你一样宝贝。这东西有银子也未必买得到哟！'));
  if(!stats.dreamStone){
   saveInn();
   for(;;){
    const choice=await askChoice('十二级台阶，每次走一级或两级……',['让我算算','请老伯指点一二','容我再想想']);
    if(choice===1){
     await say(host('先想想你最后那一步。从哪一级迈出去，才会正好踏上楼？'));continue
    }
    if(choice===2){await say(host('不急，慢慢想。'));continue}
    const ways=await solveStairs(6);
    if(!ways)continue;
    await say(j('老伯，我算出来了！一共有'+ways+'种走法！'),
     host('小客倌，你这法子是对的，可就是算得太慢啦！'),
     host('说来惭愧，当年小雪拿这道题考我，老夫光摆筷子就摆了整整一个下午。'),
     snowLine('老伯……您怎么又提起小时候的事了……'),
     host('哈哈，说话算话。这块忆梦幻石，送给你了！'));
    stats.dreamStone=true;saveInn();await dream.award();
    break
   }
  }
  if(!stats.stairsFast&&!stats.stairsLater){
   if(!resume||!stats.stairsOffer){
    await say(host('要是换成村外那四十级石阶，还这么算，怕是要算到天黑喽！'),
     host('后来小雪教了我一个快法子，只用两根筷子做记号。你要不要试试？'));
    stats.stairsOffer=true;saveInn()
   }
   for(;;){
    const choice=await askChoice('四十级石阶，还是一步走一级或两级。',['我来试试','两根筷子？','改日再算']);
    if(choice===1){await say(host('一根记着前一级，另一根记着再前一级。每往上走一步，就把筷子往前挪。'));continue}
    if(choice===2){
     stats.stairsLater=true;saveInn();
     await say(host('也好。哪天再想算，看看行囊里的幻石，便能记起这道题。'));break
    }
    const ways=await solveStairs(7);
    if(!ways)continue;
    stats.stairsFast=true;saveInn();
    await say(j('每一级只算一遍……四十级，竟有'+ways+'种走法！'),
     host('好小子！这回连茶都还没凉呢！'));break
   }
  }
  await say(j('咦？这幻石里……好像有什么东西在动？'),host('静下心来，仔细瞧瞧……'));
  await dream.watch();
  hero.dir=-1;
  await say(j('原来……刚才那个小姑娘就是你呀？'),snowLine('啊……您、您都看到了呀……'),host('哈哈哈哈！'));
  snow.dir=-1;await play(.38);
  await say(snowLine('客倌……您的房间在楼上，请跟我来吧……'))
 }
 let demo=0;
 function stairsLesson(fast){
  const calls=[[4],[4,3],[4,3,2],[4,3,2,1],[4,3,2,0],[4,3],[4,3,1],[4],[4,2],[4,2,1],[4,2,0],[4],[]];
  const notes=['从第四级往回想。','最后跨一级，先求第三级。','再往下求第二级。','到达递归出口，第一级有一种走法。','第零级也有一种走法。','第二级返回 2。','第一级返回 1。','第三级返回 3。','又遇到第二级，刚刚算过一次。','重新计算第一级。','重新计算第零级。','第二级再次返回 2。','第四级返回 3 + 2 = 5。'];
  const last=fast?5:calls.length-1,values=[1,1,2,3,5,8,13];
  mid(fast?'六级示例　·　两根筷子逐级前移':'四级示例　·　递归调用栈',640,302,24,gold);
  const a=fast?values:calls[demo];
  a.forEach((v,i)=>{
   const x=fast?310+i*111:427+i*142,lit=fast?(i===demo||i===demo+1):i===a.length-1;
   rim(x-48,359,96,57,lit?gold:mint,lit?'#623b21':'#16313b');
   mid(fast?'第 '+i+' 级':(lit?'栈顶':'等待'),x,341,16,lit?gold:ivory);
   mid(fast?(i<=demo+1?v:'？'):'f('+v+')',x,388,23,ivory,sans)
  });
  if(!a.length)mid('调用结束，结果为 5',640,386,25,mint);
  mid(fast?(demo?values[demo-1]+' + '+values[demo]+' = '+values[demo+1]+'，现在只需保留后两个数。':'先记下第 0 级和第 1 级的走法数。'):notes[demo],640,452,21,mint);
  button(472,484,150,47,'上一步',demo?()=>demo--:null,false,18);
  button(655,484,150,47,demo===last?'重新演示':'下一步',()=>demo=(demo+1)%(last+1),true,18)
 }

 function openMirrorLesson(){open(4);selectTab(2)}
 async function unseal(){
  until=0;
  if(!reviewing)snapshotOK=store('checkpoint',{mirror:true,x:hero.x,y:hero.y,dir:hero.dir,stats});
  const result=ready(4)?await run({op:'mirror'}):null;
  const ok=result?.symmetric===true;
  await seal.playSeal(ok?result:null);
  if(!ok){open(4,true);return false}
  if(!reviewing)store('checkpoint',null);
  finishTask(4);return true
 }
 async function move(delta){
  if(!ready(1)){message('练习 01　章目尚未连通　·　按 K 查看任务');return}
  const current=titleSelection;
  const result=await run({op:'cover',current,delta});
  if(!result){open(1);return}
  titleSelection=result.selected;
  lastMove={...result,from:current,delta};
  if(!complete[1]){
   finishTask(1);message('练习 01 已完成　·　按 K 查看双向链表')
  }
 }
 async function collect(boxId,item,met){
  if(stats.boxes.includes(boxId))return false;
  bagTask=2;
  const forestBox=scene==='forest'&&!reviewing;
  if(forestBox)snapshotOK=store('checkpoint',{x:hero.x,y:hero.y,dir:hero.dir,met,stats});
  if(!ready(2)){open(2,true);return false}
  const result=await run({op:'chest',item,pack:stats.pack});
  if(!result){open(2,true);return false}
  // 仅在验证成功后，将 C 链表按结点顺序写回游戏的行囊和开箱记录。
  const pack=result.after.flatMap(([id,count])=>Array(count).fill(id));
  stats.pack=pack;stats.boxes.push(boxId);
  lastBag={...result,item};store('lastBag',lastBag);
  if(forestBox)store('checkpoint',null);
  finishTask(2);
  return true
 }
 async function consume(item){
  if(pending||stats.hp>=100||item!==4||!stats.pack.includes(item))return;
  bagTask=3;
  const resumeHere=scene==='hill'&&mode==='walk'&&!reviewing;
  if(resumeHere)snapshotOK=store('checkpoint',{medicine:true,x:hero.x,y:hero.y,dir:hero.dir,met:true,stats});
  if(!ready(3)){open(3,true);return}
  const result=await run({op:'consume',item,pack:stats.pack});
  if(!result){open(3,true);return}
  const hp=stats.hp;
  stats.pack=result.after.flatMap(([id,count])=>Array(count).fill(id));
  stats.hp=min(100,hp+40);
  lastBag={...result,item,consume:true,hp,healed:stats.hp};store('lastBag',lastBag);
  if(resumeHere)store('checkpoint',null);
  finishTask(3);fx('purse')
 }
 function keyPress(k){
  if(tab===1&&!report&&(k===' '||k==='enter')){
   finishLine();return true
  }
  if(k==='e'&&tab>=0){editCode();return true}
  if(k==='r'&&tab>=0){checkExercise();return true}
  if(report&&k==='escape'){report=null;return true}
  if(tab===-1&&['k','enter',' '].includes(k)){tab=0;return true}
  if(k==='arrowleft'||k==='arrowright'){
   selectTab((max(0,tab)+(k==='arrowleft'?2:1))%3);return true
  }
  return false
 }
 function coverHint(){
  mid('谨向《轩辕剑叁外传：天之痕》原作致敬；本项目仅用于教学与学习交流，原作相关知识产权归其权利人所有。',640,706,14,'#d9ceb7',sans);
 }
 function showCircle(){
  const id=lastMove?.selected??titleSelection;
  const links=lastMove?.links;
  mid(links?'本次移动　'+titleChapters[lastMove.from][0]+(lastMove.delta<0?' 向左一步到 ':' 向右一步到 ')+titleChapters[id][0]:'预期结构　·　启动后按左右键查看执行结果',640,301,21,ivory);
  for(let i=0;i<4;i++){
   const x=382+172*i,lit=i===id;
   rim(x-55,351,110,65,lit?gold:'#546d7e',lit?'#634327':'#132c38',1.6);
   mid(titleChapters[i][0],x,383,30,lit?gold:ivory,kai);
   if(i<3)mid('⇄',x+86,382,29,mint,sans);
   if(lit)mid('current',x,334,16,gold,sans)
  }
  line(382,416,382,455,mint);line(382,455,898,455,mint);line(898,455,898,416,mint);
  for(const x of [382,898])for(const dx of [-6,6])line(x,417,x+dx,426,mint);
  const left=links?links[id][0]:(id+3)%4,right=links?links[id][1]:(id+1)%4;
  mid('prev　'+titleChapters[left][0]+'　　　当前　'+titleChapters[id][0]+'　　　next　'+titleChapters[right][0],640,493,21,gold)
 }
 function showBag(){
  const use=active===3;
  if(!lastBag||!!lastBag.consume!==use||!ready(active)){
   if(use){
    mid('预计变化　·　连续服用两份金创药',640,314,22,ivory);
    mid('金创药 ×2　→　金创药 ×1　→　移除结点',640,384,22,gold);
    mid('体力 35　→　75　→　100',640,438,21,mint);
    mid('服药成功后，这里会显示本次操作前后的链表。',640,498,18,ivory);return
   }
   mid('开箱前，行囊中的物品会按获得顺序连接。',640,321,22,ivory);
   mid('HEAD  →  桃木剑 ×1  →  金创药 ×2  →  NULL',640,393,22,gold);
   mid('成功打开木箱后，这里会显示 C 函数执行前后的链表。',640,466,19,mint);return
  }
  const {item,before,after}=lastBag;
  mid(use?'服用金创药 × 1　·　体力 '+lastBag.hp+' → '+lastBag.healed:'最近一次入袋　·　'+items[item][0]+' × 1',640,300,22,ivory);
  for(const [i,rows] of [before,after].entries()){
   const y=363+i*88,step=695/(rows.length+1);
   txt(use?(i?'服药后':'服药前'):(i?'插入后':'插入前'),208,y,19,i?mint:ivory);
   txt('HEAD',296,y,16,gold,'left',sans);
   rows.forEach(([k,q],j)=>{
    const x=361+j*step,col=item===k?(i?mint:use?gold:ivory):ivory;
    mid('→',x-3,y,16,gold,sans);
    rim(x+9,y-26,step-22,52,col,i&&item===k?'#184038':'#142d37',1,5);
    txt(items[k][0]+' ×'+q,x+step/2-2,y,17,col,'center',song,500,step-28)
   });
   txt('→ NULL',360+rows.length*step-7,y,16,gold,'left',sans)
  }
  const same=before.length===after.length;
  mid(use?(same?'药品还有剩余，结点保留，数量减一。':'最后一份已用完，金创药结点已从链中移除。'):
   (same?'同一结点累加数量，链长不变。':'新增尾结点，原有物品次序不变。'),640,510,19,mint)
 }
 function draw(){
  hot=[];
  if(active===5&&tab===-1){
   const sub=reviewing?'回看模式不记录进度。':snapshotOK?'已记下当前位置。保存代码后在任务页点击「运行程序」。':'请允许本地存储以保存当前位置。';
   trail.prompt(warning,sub,()=>selectTab(0));return
  }
  box(0,0,W,H,'#040d16ba');
  if(active===4&&tab===-1){
   const sub=reviewing?'回看模式不记录进度。':snapshotOK?'保存代码后在任务页点击「运行程序」，再来取镜。':'请允许本地存储以保存当前位置。';
   seal.lockPanel(warning||'封印未解。请先判断左右镜纹是否对称。',sub,()=>selectTab(0));return
  }
  if(tab===-1){
   rim(282,213,716,294,gold,'#0c202ef7',1.5,10);
   const use=active===3;
   mid('练习 '+code(active)+'　·　'+names[active],640,265,33,gold,kai);
   if(active===8){
    mid(warning||'把六支竹签打乱，再放回签筒吧。',640,323,22,ivory);
    mid(reviewing?'分段回看不记进度。':snapshotOK?'已记下签筒的位置。通过后再点一次签筒。':'请允许浏览器存储课堂进度。',640,369,19,mint);
    button(414,412,210,54,'查看任务  K',()=>{tab=0},true);
    button(655,412,210,54,'返回',closeSheet);return
   }
   if(active===6||active===7){
    mid(warning||(active===6?'十二级台阶，每次走一级或两级，有多少种走法？':'换成四十级，怎样才能把每一级只算一遍？'),640,326,22,ivory);
    mid(reviewing?'分段回看不记进度。':active===7?'幻石已收入行囊，稍后也可在行囊中重试。':snapshotOK?'已记下位置。按 K 看要求，按 E 写代码。':'请允许浏览器存储课堂进度。',640,370,19,mint);
    button(414,412,210,54,'查看任务  K',()=>{tab=0},true);
    button(655,412,210,54,'返回',closeSheet);return
   }
   mid(warning||(use?'请先实现物品消耗。金创药和体力均未改变。':'行囊还不能存入物品，木箱暂未打开。'),640,326,22,ivory);
   const saved=!reviewing&&(use?scene==='hill'&&mode==='walk':scene==='forest');
   mid(saved?(snapshotOK?(use?'已保存受伤状态。请在任务页运行程序，再来服药。':'已记下当前位置。请在任务页运行程序，再来开箱。'):'浏览器未能保存位置，请允许本地存储。'):(use?'完成单链表练习后再来服药。':'完成单链表练习后再来取宝物。'),640,370,19,mint);
   button(414,412,210,54,'查看任务  K',()=>{tab=0},true);
   button(655,412,210,54,'暂时离开',closeSheet);return
  }
  if(report?.state==='passed'||(!report&&tab===1)){
   drawHintDialogue(!!report);return
  }
  const cover=active===1;
  rim(155,67,970,586,gold,'#0b1b29f9',1.5,10);rim(164,76,952,568,'#c39e6466',null);
  txt('练习 '+code(active)+'　·　'+names[active],211,130,34,gold,'left',kai);
  txt('学习进度  '+progress()+' / 31',895,128,19,ivory,'right',sans);
  button(953,104,117,47,report?'看题目':'返回',pending?null:report?()=>selectTab(0):closeSheet,false,19);
  tabNames().forEach((name,i)=>button(210+208*i,183,191,49,name,()=>selectTab(i),tab===i,20));
  txt(report?(pending?'运行中':ready(active)?'上次版本生效':'待修改'):ready(active)?(complete[active]?'已完成':'测试通过，待操作'):'测试未通过',1060,208,19,ready(active)?mint:gold,'right');
  line(210,257,1070,257,'#bf9a5f80');
  if(report)drawReport();
  else if(tab===0&&active===8){
   txt('顺序表　·　用 Fisher–Yates 洗牌法打乱竹签',215,303,25,gold);
   txt('void shuffle(int arr[], int n)',215,354,23,ivory,'left',sans);
   txt('从右往左，每轮调用一次 rand()，自己对剩余支数取余，得到下标。',215,407,20,ivory);
   txt('与剩余区间的末尾交换，可选中末尾自己。剩余不足两支时停止。',215,449,20,ivory);
   txt('0 ≤ n ≤ 256，时间 O(n)，额外空间 O(1)。游戏已设种子，无需调用 srand()。',215,486,19,ivory);
   txt('在 sort/sort.c 实现。测试通过后，'+retry[8]+'。',215,525,19,mint)
  }else if(tab===0&&(active===6||active===7)){
   const fast=active===7;
   txt('每步走一级或两级，恰好走完 n 级有多少种走法？',215,302,25,gold);
   txt(fast?'int stair_ways_fast(int n)':'int stair_ways(int n)',215,355,23,ivory,'left',sans);
   txt('0 ≤ n ≤ '+(fast?40:15)+'。第 0 级有一种走法，顺序不同算不同走法。',215,412,21,ivory);
   txt(fast?'用循环代替递归。时间 O(n)，额外空间 O(1)，整组限时 1 秒。':'请使用递归，可添加递归辅助函数。三级有三种走法。',215,467,20,ivory);
   txt('在 stack/stack.c 中实现，保留另一题的代码。通过后，'+retry[active]+'。',215,525,19,mint,'left',song,500,844)
  }else if(tab===0&&active===5){
   txt('用循环队列记录靖仇的足迹，让符鬼依次跟随。',214,302,25,gold);
   txt('int enqueue(TrailQueue *q, Position pos)',215,352,21,ivory,'left',sans);
   txt('int dequeue(TrailQueue *q, Position *pos)',215,391,21,ivory,'left',sans);
   txt('入队保存新坐标，出队取出最早的坐标。成功返回 1。',215,442,20,ivory);
   txt('队满时入队、队空时出队均返回 0，保持原状。每次操作 O(1)。',215,479,20,ivory);
   txt('保存 queue/queue.c 后点击「运行程序」，通过后再走几步。',215,524,20,mint)
  }else if(tab===0&&active===4){
   txt('对称二叉树　·　昆仑镜上的五行符文',214,305,26,gold);
   txt('bool is_symmetric(TreeNode *root)',215,366,23,ivory,'left',sans);
   txt('左右两侧的符文值和分叉位置都互为镜像时返回 true。',215,420,21,ivory);
   txt('空树和单结点对称。保留原树，时间复杂度 O(n)。',215,469,21,ivory);
   txt(warning||'保存 tree/tree.c 后点击「运行程序」，通过后再取镜。',215,526,20,mint)
  }else if(tab===0){
   txt(cover?'双向循环链表　·　让四个章目首尾相连':active===3?'单链表删除　·　用完最后一份金创药':'带头结点的单链表　·　让物品进入行囊',214,305,26,gold);
   const lines=cover?['init_cover　按 order 建环，选中首项。','move_cover　按左右键移动 current，返回新的章目编号。','从“起”按左键到“结”，再按右键回到“起”。']:
    active===3?['bag_consume(head, itemId, quantity)　成功返回 1，失败返回 0。','足量时扣减，用完时删除并释放结点。物品不存在或不足时保留原链。','试着连续服药两次，按 K 对照数量、指针和体力的变化。']:
    ['bag_add(head, itemId, quantity)　成功返回 1，失败返回 0。','新物品插在尾部，已有物品只累加数量。失败时保留原表。','例如，金创药已有 1 份，再得到 2 份后，只显示一行 ×3。'];
   lines.forEach((a,i)=>txt(a,215,369+i*51,21,ivory,'left',song,500,840));
   txt(warning||'保存 linked_list/linked_list.c 后点击「运行程序」。',215,526,20,mint)
  }else if(active===8)lots.lesson();else if(active===6||active===7)stairsLesson(active===7);else if(active===5)trail.lesson();else if(active===4)seal.lesson();else if(cover)showCircle();else showBag();
  line(210,557,1070,557,'#bf9a5f80');
  txt(report?'Esc　查看题目':'← →　切换页签　 Esc　返回',215,599,16,ivory);
  button(457,575,181,49,'编写代码  E',pending?null:editCode,true,19);
  button(658,575,201,49,pending?'运行中…':report?'再次运行  R':'运行程序  R',pending?null:checkExercise,!pending,20);
  drawHomeButton(886,178)
 }
 function drawHomeButton(x,width){
  if(mode==='walk'&&['forest','hill','cave','map'].includes(scene))button(x,578,width,43,'回到封面',()=>{
   store('checkpoint',null);lastMove=null;overlay='';done=null;score('');titleSelection=0;set('home')
  },false,18)
 }
 return {lots,dream,innRiddle,finishInn,retryStairs,trail,openTrail,open,openBag,openMirrorLesson,seal,unseal,move,collect,consume,start,resume,draw,coverHint,key:keyPress,get pending(){return pending},get bagTask(){return bagTask}}
}
