/* 离线课堂编辑器。文件读取、原子保存和编译均由本机课堂服务完成。 */
function courseCodeContext(text, position) {
 let mode='code';
 for(let i=0;i<position;i++){
  const ch=text[i],next=i+1<position?text[i+1]:'';
  if(mode==='line'){if(ch==='\n')mode='code';continue}
  if(mode==='block'){if(ch==='*'&&next==='/'){mode='code';i++}continue}
  if(mode==='string'||mode==='character'){
   if(ch==='\\'){i++;continue}
   if(ch===(mode==='string'?'"':"'"))mode='code';
   continue;
  }
  if(ch==='/'&&next==='/'){mode='line';i++}
  else if(ch==='/'&&next==='*'){mode='block';i++}
  else if(ch==='"')mode='string';
  else if(ch==="'")mode='character';
 }
 return mode;
}

// 返回一次原生编辑所需的替换范围和光标位置，保留浏览器的撤销/重做。
function courseEditAction(text, start, end, key) {
 const pairs={'(':')','[':']','{':'}'},code=courseCodeContext(text,start)==='code';
 if(key==='Enter'){
  const line=text.slice(0,start).split('\n').at(-1),indent=line.match(/^[ \t]*/)[0];
  const opens=code&&line.trimEnd().endsWith('{');
  const right=opens?/^[ \t]*}/.exec(text.slice(end)):null;
  const insertion='\n'+indent+(opens?'    ':'');
  return {from:start,to:right?end+right[0].length-1:end,
   text:insertion+(right?'\n'+indent:''),cursor:start+insertion.length};
 }
 if(!code)return null;
 if(pairs[key]&&(start!==end||!text[end]||/[\s)\]};,:]/.test(text[end]))){
  return {from:start,to:end,text:key+text.slice(start,end)+pairs[key],cursor:start+1,
   selectionEnd:start!==end?end+1:start+1};
 }
 if(start!==end)return null;
 if(Object.values(pairs).includes(key)&&text[start]===key)return {skip:true,cursor:start+1};
 if(key==='Backspace'&&pairs[text[start-1]]===text[start]&&start>0&&text[start]){
  return {from:start-1,to:start+1,text:'',cursor:start-1};
 }
 return null;
}

function createCourseEditor(options) {
 const isMac=/Mac|iPhone|iPad/.test(navigator.userAgentData?.platform||navigator.platform);
 const saveShortcut=isMac?'⌘ S':'Ctrl S',runShortcut=isMac?'⌘ ↵':'Ctrl Enter';
 const exerciseCode=n=>String(n).padStart(2,'0');
 const tasks = {
  1: {title:'封面选章', functions:['init_cover','move_cover'], brief:'建立双向循环链表，让四个章目首尾相连。', steps:['按 order 的顺序连接结点，current 指向首项。','左右移动只改变 current，返回新的章目编号。','空菜单返回 -1；单结点的前驱和后继均为自身。'], result:'返回封面，按左、右键选择章节。'},
  2: {title:'初得宝物', functions:['bag_add'], brief:'为带头结点的行囊链表添加物品。', steps:['已有物品累加数量，保留结点与顺序。','新物品分配结点，接到链表末尾。','非法参数、数量溢出或分配失败时，原链保持不变。'], result:'返回游戏，在木箱前重试开箱。'},
  3: {title:'行囊用药', functions:['bag_consume'], brief:'消耗指定数量的物品，用完时删除结点。', steps:['查找物品时，同时记录前驱结点。','数量足够才扣减；用完后摘下结点并释放。','物品不存在或数量不足时，原链保持不变。'], result:'返回游戏，再次服用金创药。'},
  4: {title:'镜纹解封', allowPaste:false, functions:['is_symmetric'], brief:'判断二叉树的结构与符文值是否互为镜像。', steps:['空树和单结点都对称。','比较左右两枝时，外侧与外侧、内侧与内侧分别对应。','不修改原树；时间复杂度 O(n)。'], result:'返回游戏，再次点击昆仑镜。'},
  5: {title:'如影随形', functions:['enqueue','dequeue'], brief:'用循环队列保存足迹，让符鬼沿路跟随。', steps:['入队写入新坐标，出队取出最早的坐标。','成功返回 1；队满或队空时返回 0，保持原状。','队尾绕回第 0 格；每次操作为 O(1)。'], result:'返回游戏，向前走几步，让符鬼跟上。'},
  6: {title:'客栈十二级',functions:['stair_ways'],brief:'每步走一级或两级，恰好走完 n 级有多少种走法？',steps:['0 ≤ n ≤ 15，顺序不同算不同走法。原地不动也算一种。','请使用递归，可添加递归辅助函数。想想最后一步从哪里来。','三级有三种走法，分别是 1+1+1、1+2、2+1。'],result:'回到客栈选择「让我算算」，领取忆梦幻石。'},
  7: {title:'山路四十级',functions:['stair_ways_fast'],brief:'四十级山阶，能否从下往上，只算每一级一次？',steps:['0 ≤ n ≤ 40，走法规则与 06 相同。请保留原来的递归解法。','另写非递归循环，时间 O(n)，额外空间 O(1)。不得调用递归函数。','整组限时 1 秒。请检查连续调用时，计数是否从头开始。'],result:'回到对话选择「我来试试」，或在行囊中点击「四十级」。'},
  8: {title:'听天由命', allowPaste:false, allowCopy:false, functions:['shuffle'],brief:'用 Fisher–Yates 洗牌法，自己选取随机下标并原地打乱竹签。',steps:['在原数组中操作。0 ≤ n ≤ 256，元素可以重复。时间 O(n)，额外空间 O(1)。','模板已包含 <stdlib.h>，可直接调用 rand()。游戏已初始化种子，请勿调用 srand()。','从右向左，每轮调用一次 rand()，对剩余支数取余，得到随机下标。','将选中的签与剩余区间的末尾交换，允许选中末尾自己。剩一支或更少时停止，不再取随机数。'],result:'回到药铺再点签筒。游戏会用你排好的签序回放每轮交换。'}
 };
 const root = document.createElement('section');
 root.id = 'course-editor'; root.hidden = true;
 root.setAttribute('role','dialog'); root.setAttribute('aria-modal','true'); root.setAttribute('aria-labelledby','ce-title');
 root.innerHTML = `
  <div class="ce-window">
   <header class="ce-header"><div><div class="ce-eyebrow">天之痕 <span>/</span> 数据结构课业</div><h1 id="ce-title">编写代码</h1></div><button type="button" id="ce-close">返回游戏 <span>Esc</span></button></header>
   <div class="ce-toolbar"><label for="ce-exercise">当前练习</label><select id="ce-exercise"></select><div class="ce-save-state" id="ce-status" role="status" aria-live="polite">读取中…</div><button type="button" id="ce-save">保存 <span>${saveShortcut}</span></button><button type="button" class="ce-primary" id="ce-run">运行程序 <span>${runShortcut}</span></button></div>
   <div class="ce-notice" id="ce-notice" role="alert" hidden><span id="ce-notice-text"></span><div><button type="button" id="ce-retry">重试保存</button><button type="button" id="ce-conflict-disk" hidden>读取磁盘版本</button><button type="button" id="ce-conflict-draft" hidden>用本页草稿覆盖</button><button type="button" id="ce-download">导出本页代码</button></div></div>
   <p class="ce-input-policy" id="ce-input-policy" role="status" aria-live="polite" hidden></p>
   <main class="ce-main">
    <aside class="ce-sidebar" id="ce-sidebar">
     <div class="ce-sidebar-head">
      <nav class="ce-tabs" aria-label="练习资料" role="tablist">
       <button type="button" role="tab" id="ce-task-tab" aria-controls="ce-task" aria-selected="true">任务要求</button>
       <button type="button" role="tab" id="ce-header-tab" aria-controls="ce-interface" aria-selected="false" tabindex="-1">接口定义 .h</button>
       <button type="button" role="tab" id="ce-explanation-tab" aria-controls="ce-explanation" aria-selected="false" tabindex="-1">答案解析</button>
      </nav>
      <button type="button" id="ce-sidebar-close" aria-label="收起题目">×</button>
     </div>
     <div id="ce-task" class="ce-reference" role="tabpanel" aria-labelledby="ce-task-tab" tabindex="0"></div>
     <pre id="ce-interface" class="ce-reference" role="tabpanel" aria-labelledby="ce-header-tab" tabindex="0" hidden></pre>
     <div id="ce-explanation" class="ce-reference" role="tabpanel" aria-labelledby="ce-explanation-tab" tabindex="0" hidden></div>
     <div class="ce-file-note"><p id="ce-shared"></p><button type="button" id="ce-reload">重新读取文件</button><button type="button" id="ce-restore">恢复初始代码</button></div>
    </aside>
    <section class="ce-workspace" aria-label="C 代码与测试结果"><div class="ce-filebar"><span id="ce-filename">载入源码…</span><div class="ce-view-controls"><span>C · UTF-8</span><button type="button" id="ce-sidebar-toggle" aria-controls="ce-sidebar" aria-expanded="true">收起题目</button><button type="button" id="ce-focus" aria-pressed="false">专注写代码</button></div></div><div class="ce-code-area"><div class="ce-gutter" aria-hidden="true"><pre id="ce-lines">1</pre></div><div class="ce-code-viewport"><pre id="ce-highlight" aria-hidden="true"></pre><textarea id="ce-code" aria-label="C 源代码" wrap="off" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" disabled></textarea></div></div><div class="ce-editor-status"><span id="ce-cursor">行 1，列 1</span><span>Tab 缩进 4 格 · 停止输入后自动保存</span></div><section class="ce-output" aria-label="运行结果"><div class="ce-output-title"><strong id="ce-result-title">运行结果</strong><span id="ce-result-meta">保存后编译本地 C 文件</span><button type="button" id="ce-output-toggle" aria-controls="ce-result" aria-expanded="false">展开结果</button></div><pre id="ce-result" role="status" aria-live="polite" hidden>在右上方运行程序，查看编译信息与测试结果。</pre></section></section>
   </main>
   <footer class="ce-footer"><span>代码保存在本项目的 .c 文件中</span><span>退出后保留 · 首次修改前自动备份</span></footer>
  </div>`;
 document.body.append(root);
 const $ = id => root.querySelector('#ce-'+id);
 const input = $('code'), status = $('status'), selection = $('exercise');
 for (const [n,task] of Object.entries(tasks)) { const option=document.createElement('option');option.value=n;option.textContent=exerciseCode(n)+' · '+task.title;selection.append(option); }
 let active=1, doc=null, savedText='', timer=null, inFlight=null, busy=false, loading=false, conflict=null, failed=false, composing=false, initialFocus=null;
 let sidebarVisible=!window.matchMedia('(max-width:700px)').matches, focused=false, outputExpanded=false;
 function layout(){
  const showSidebar=sidebarVisible&&!focused;
  root.dataset.sidebarHidden=String(!showSidebar);root.dataset.focused=String(focused);
  root.dataset.outputExpanded=String(outputExpanded&&!focused);
  $('sidebar-toggle').textContent=showSidebar?'收起题目':'显示题目';
  $('sidebar-toggle').setAttribute('aria-expanded',String(showSidebar));
  $('focus').textContent=focused?'退出专注':'专注写代码';$('focus').setAttribute('aria-pressed',String(focused));
  $('result').hidden=!outputExpanded||focused;
  $('output-toggle').textContent=outputExpanded?'收起结果':'展开结果';
  $('output-toggle').setAttribute('aria-expanded',String(outputExpanded&&!focused));
  syncScroll();
 }
 $('sidebar-toggle').onclick=()=>{sidebarVisible=focused?true:!sidebarVisible;focused=false;layout()};
 $('sidebar-close').onclick=()=>{sidebarVisible=false;layout();$('sidebar-toggle').focus()};
 $('focus').onclick=()=>{focused=!focused;layout();input.focus()};
 $('output-toggle').onclick=()=>{outputExpanded=!outputExpanded;layout()};
 layout();
 const storageKey=()=>doc?'tzh.editor.v1.'+doc.absolutePath:null;
 function cache(){if(!doc)return;try{localStorage.setItem(storageKey(),JSON.stringify({content:input.value,revision:doc.revision}))}catch{}}
 function clearCache(){try{localStorage.removeItem(storageKey())}catch{}}
 function state(text, kind=''){status.textContent=text;status.dataset.state=kind;}
 function dirty(){return doc && input.value!==savedText;}
 function controls(){
  const locked=busy||loading||!doc;
  input.readOnly=busy; input.disabled=loading||!doc;
  selection.disabled=busy||loading;
  for(const name of ['run','save','restore','reload'])$(name).disabled=locked;
  $('close').disabled=busy||loading;
  $('restore').disabled=locked||!doc?.hasBackup;
  $('run').innerHTML=busy?'正在编译并测试…':'运行程序 <span>'+runShortcut+'</span>';
 }
 async function request(action,data,timeout=15000){
  const controller=new AbortController(),id=setTimeout(()=>controller.abort(),timeout);
  try{
   const response=await fetch(action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:controller.signal});
   const body=await response.json().catch(()=>({detail:'本地服务返回了无效响应。'}));
   if(!response.ok){const error=new Error(body.detail||'无法保存，请检查启动窗口和文件写入权限。');error.body=body;throw error}
   return body;
  }catch(error){if(error.name==='AbortError')throw new Error('本地服务响应超时。草稿已保留，请检查启动窗口后重试。');throw error}
  finally{clearTimeout(id)}
 }
 function notice(message, versionConflict=false){
  $('notice').hidden=false;$('notice-text').textContent=message;
  $('conflict-disk').hidden=!versionConflict;$('conflict-draft').hidden=!versionConflict;$('retry').hidden=versionConflict;
 }
 function hideNotice(){$('notice').hidden=true;conflict=null;failed=false;}
 function errorNotice(error){
  failed=true;conflict=error.body?.document||null;
  state(conflict?'文件版本冲突':'未保存到 .c 文件','error');
  notice(conflict?'本地文件已在其他页面或编辑器中修改。本页草稿已保留，请选择要使用的版本。':(error.message==='Failed to fetch'?'无法连接本地服务。草稿已保留，请重新启动游戏后再打开编辑器。':error.message),!!conflict);
 }
 const escape=text=>text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 function highlight(text){
  const token=/\/\*[\s\S]*?(?:\*\/|$)|\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|^[ \t]*#[^\n]*|\b(?:int|void|char|short|long|float|double|bool|const|static|struct|typedef|enum|unsigned|signed|size_t|return|if|else|for|while|do|switch|case|break|continue|sizeof|NULL|true|false)\b|\b(?:0[xX][\da-fA-F]+|\d+(?:\.\d+)?)\b/gm;
  let result='',end=0;
  for(const match of text.matchAll(token)){
   result+=escape(text.slice(end,match.index));
   const word=match[0],kind=word.startsWith('//')||word.startsWith('/*')?'comment':/^["']/.test(word)?'string':word.trimStart().startsWith('#')?'directive':/^\d/.test(word)?'number':'keyword';
   result+='<span class="ce-'+kind+'">'+escape(word)+'</span>';end=match.index+word.length;
  }
  return result+escape(text.slice(end))+'\n';
 }
 function syncScroll(){
  $('highlight').style.transform=`translate(${-input.scrollLeft}px, ${-input.scrollTop}px)`;
  $('lines').style.transform=`translateY(${-input.scrollTop}px)`;
 }
 function cursor(){const before=input.value.slice(0,input.selectionStart),line=before.split('\n').length,column=before.length-before.lastIndexOf('\n');$('cursor').textContent='行 '+line+'，列 '+column;}
 function render(){
  $('highlight').innerHTML=highlight(input.value);
  $('lines').textContent=Array.from({length:input.value.split('\n').length},(_,i)=>i+1).join('\n');
  cursor();syncScroll();
 }
 function changed(){
  render();cache();clearTimeout(timer);
  outputExpanded=false;layout();
  $('result-title').textContent='代码已修改，尚未运行';$('result-title').dataset.state='';
  $('result-meta').textContent='再次运行以测试当前代码';
  $('result').textContent='修改会自动保存到本地 .c 文件。点击「运行程序」验证当前版本。';
  if(conflict){state('文件版本冲突','error');return}
  state(dirty()?'尚未保存':'已保存到 .c 文件',dirty()?'dirty':'saved');
  if(dirty()&&!composing)timer=setTimeout(()=>flush().catch(()=>{}),750);
 }
 async function flush(){
  clearTimeout(timer);
  if(!doc)return null;
  if(conflict)throw new Error('请先处理文件版本冲突，再保存或运行。');
  if(inFlight){await inFlight;return flush()}
  if(!dirty()){state('已保存到 .c 文件','saved');return {revision:doc.revision}}
  const content=input.value,revision=doc.revision,exercise=exerciseCode(active);
  state('正在保存…','saving');cache();
  inFlight=(async()=>{
   try{
    const next=await request('save',{exercise,revision,content});
    doc=next;savedText=content;failed=false;hideNotice();controls();
    if(!dirty()){clearCache();state('已保存到 .c 文件','saved')}else{cache();state('尚未保存','dirty')}
    return {revision:doc.revision};
   }catch(error){errorNotice(error);throw error}
  })();
  try{await inFlight}finally{inFlight=null}
  return dirty()?flush():{revision:doc.revision};
 }
 function setDocument(next){
  doc=next;savedText=next.content;input.value=next.content;hideNotice();
  $('filename').textContent=next.path;$('interface').textContent=next.header;
  $('shared').textContent=active===6||active===7?'06 和 07 共用 stack.c。请保留两份实现，切换题目可分别测试。':active<=3?'练习 01—03 共用此文件，其他函数的修改也会一起保存。':'本题打开对应模块的完整源码，可添加辅助函数。';
  input.scrollTop=0;input.scrollLeft=0;render();state('已保存到 .c 文件','saved');controls();
 }
 function task(n){
  const t=tasks[n];$('title').textContent='练习 '+exerciseCode(n)+' · '+t.title;
  $('input-policy').hidden=t.allowPaste!==false;
  $('input-policy').textContent=t.allowCopy===false?'本题需手动输入，已禁用复制、粘贴和拖入代码。':
   t.allowPaste===false?'本题需手动输入，已禁用粘贴和拖入代码。':'';
  $('task').replaceChildren();
  const h=document.createElement('h2');h.textContent=t.brief;$('task').append(h);
  const names=document.createElement('code');names.textContent=t.functions.join(' / ');$('task').append(names);
  const list=document.createElement('ol');for(const line of t.steps){const li=document.createElement('li');li.textContent=line;list.append(li)}$('task').append(list);
  const p=document.createElement('p');p.className='ce-task-next';p.textContent='测试通过后：'+t.result;$('task').append(p);
 }
 function jump(){
  const match=new RegExp('\\b'+tasks[active].functions[0]+'\\s*\\(').exec(input.value);
  if(!match)return;
  const start=input.value.lastIndexOf('\n',match.index)+1;
  input.focus();input.setSelectionRange(start,start);
  const lineHeight=parseFloat(getComputedStyle(input).lineHeight)||24;
  input.scrollTop=Math.max(0,(input.value.slice(0,start).split('\n').length-4)*lineHeight);syncScroll();cursor();
 }
 async function load(n, recover=true){
  loading=true;controls();state('正在读取本地文件…');
  try{
   const next=await request('source',{exercise:exerciseCode(n)});active=+n;selection.value=n;task(n);setDocument(next);
   renderCourseExplanation($('explanation'),next.explanation);
   if(recover){
    let draft;try{draft=JSON.parse(localStorage.getItem(storageKey()))}catch{}
    if(draft&&typeof draft.content==='string'&&draft.content!==next.content){
     input.value=draft.content;render();
     if(draft.revision===next.revision){state('已恢复未保存草稿','dirty');timer=setTimeout(()=>flush().catch(()=>{}),750)}
     else{conflict=next;state('发现未保存草稿','error');notice('发现上次未保存的草稿，磁盘文件也已变化。请选择要使用的版本。',true)}
    }else clearCache();
   }
   $('result-title').textContent='运行结果';$('result-title').dataset.state='';$('result-meta').textContent='保存后编译本地 C 文件';$('result').textContent='在右上方运行程序，查看编译信息与测试结果。';
   outputExpanded=false;layout();
  }catch(error){errorNotice(error);selection.value=active}
  finally{loading=false;controls();if(doc)jump()}
 }
 async function show(n){
  if(!root.hidden){if(n!==active)await switchExercise(n);return}
  initialFocus=document.activeElement;root.hidden=false;options.onPause();await load(n);
 }
 async function switchExercise(n){
  if(busy||loading)return;
  selection.value=active;
  try{await flush();options.onExercise(+n);await load(+n)}catch(error){if(!failed)notice(error.message,!!conflict)}
 }
 async function close(){
  if(busy||loading)return;
  try{await flush()}catch(error){if(!failed)notice(error.message,!!conflict);return}
  root.hidden=true;options.onReturn();initialFocus?.focus();
 }
 function setReport(report){
  if(root.hidden)return;
  if(focused){focused=false;sidebarVisible=false}
  outputExpanded=true;layout();
  const ok=report.state==='passed';
  $('result-title').dataset.state=ok?'passed':report.state==='running'?'running':'failed';
  $('result-title').textContent=ok?'全部通过':report.state==='running'?'正在编译并测试…':report.state==='compile'?'编译失败':report.state==='timeout'?'运行超时':report.state==='crash'?'程序异常退出':report.state==='failed'?'测试未通过':'未能运行';
  $('result-meta').textContent=report.total?'已通过 '+report.passed+' / '+report.total+' 组用例':doc?.path||'';
  $('result').textContent=ok?'新代码已生效。'+tasks[active].result:report.state==='running'?'代码已保存，正在使用本机 C 编译器运行测试。':[
   report.group?'未通过：第 '+(report.passed+1)+' 组 · '+report.group:'',report.diagnostics||report.detail||'请检查本题函数后再次运行。',
   report.active?'游戏保留上次通过的版本。':''
  ].filter(Boolean).join('\n\n');
 }
 async function run(){
  if(busy||loading||!doc)return;
  busy=true;controls();
  try{await options.onRun()}finally{busy=false;controls();input.focus()}
 }
 function download(){
  const url=URL.createObjectURL(new Blob([input.value],{type:'text/plain;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download=(doc?.path.split('/').pop()||'draft.c');link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 $('close').onclick=()=>close();$('save').onclick=()=>flush().catch(()=>{});$('run').onclick=()=>run();$('retry').onclick=()=>flush().catch(()=>{});$('download').onclick=download;
 selection.onchange=()=>switchExercise(+selection.value);
 const tabs=[...root.querySelectorAll('[role="tab"]')];
 function selectTab(selected){
  for(const tab of tabs){
   const current=tab===selected;
   tab.setAttribute('aria-selected',String(current));
   tab.tabIndex=current?0:-1;
   document.getElementById(tab.getAttribute('aria-controls')).hidden=!current;
  }
 }
 for(const tab of tabs)tab.onclick=()=>selectTab(tab);
 $('reload').onclick=async()=>{
  if(dirty()&&!confirm('重新读取会替换本页未保存的修改。确定读取磁盘中的文件吗？'))return;
  clearTimeout(timer);if(inFlight)try{await inFlight}catch{}
  clearCache();await load(active,false);
 };
 $('restore').onclick=async()=>{
  if(!confirm('恢复首次编辑前的代码？当前代码会另存一份备份。'))return;
  loading=true;controls();
  try{await flush();const next=await request('restore',{exercise:exerciseCode(active),revision:doc.revision});setDocument(next);clearCache();notice('已恢复初始代码。恢复前的作业保存在 .editor-backups 文件夹中。');$('retry').hidden=true}
  catch(error){errorNotice(error)}finally{loading=false;controls()}
 };
 $('conflict-disk').onclick=async()=>{
  if(!conflict||!confirm('改用磁盘版本？建议先导出本页代码，保留当前草稿。'))return;
  clearTimeout(timer);if(inFlight)try{await inFlight}catch{}
  clearCache();await load(active,false);
 };
 $('conflict-draft').onclick=async()=>{
  if(!conflict||!confirm('用本页草稿覆盖刚刚读取的磁盘版本？'))return;
  doc.revision=conflict.revision;savedText=conflict.content;hideNotice();await flush().catch(()=>{});
 };
 function restrictCodeImport(event){
  if(tasks[active].allowPaste!==false)return;
  event.preventDefault();
  $('input-policy').textContent='已阻止粘贴或拖入代码，请在本题中手动编写。';
 }
 input.addEventListener('copy',event=>{
  if(tasks[active].allowCopy!==false)return;
  event.preventDefault();
  $('input-policy').textContent='本题编辑区已禁用复制，请手动编写代码。';
 });
 input.addEventListener('paste',restrictCodeImport);
 input.addEventListener('drop',restrictCodeImport);
 input.addEventListener('dragover',event=>{if(tasks[active].allowPaste===false)event.preventDefault()});
 input.addEventListener('beforeinput',event=>{
  if(['insertFromPaste','insertFromPasteAsQuotation','insertFromDrop'].includes(event.inputType))restrictCodeImport(event);
 });
 input.addEventListener('input',changed);input.addEventListener('scroll',syncScroll);
 input.addEventListener('click',cursor);input.addEventListener('keyup',cursor);input.addEventListener('select',cursor);
 input.addEventListener('compositionstart',()=>{composing=true;clearTimeout(timer)});
 input.addEventListener('compositionend',()=>{composing=false;changed()});
 function insert(text){if(!document.execCommand('insertText',false,text)){input.setRangeText(text,input.selectionStart,input.selectionEnd,'end');changed()}}
 // 在窗口捕获阶段阻止游戏快捷键；文字输入和系统编辑快捷键仍交给浏览器。
 window.addEventListener('keydown',event=>{
  if(root.hidden)return;
  event.stopImmediatePropagation();
  if(event.isComposing||composing)return;
  if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='s'){event.preventDefault();if(!busy)flush().catch(()=>{});return}
  if((event.metaKey||event.ctrlKey)&&event.key==='Enter'){event.preventDefault();run();return}
  if(event.key==='Escape'){event.preventDefault();close();return}
  if(tabs.includes(event.target)){
   const index=tabs.indexOf(event.target);
   const next={ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:tabs.length-1}[event.key];
   if(next!==undefined){
    event.preventDefault();
    const tab=tabs[(next+tabs.length)%tabs.length];
    selectTab(tab);tab.focus();return;
   }
  }
  if(event.key==='Tab'&&event.target!==input){
   const buttons=[...root.querySelectorAll('button:not(:disabled),select:not(:disabled),textarea:not(:disabled)')].filter(e=>!e.hidden&&e.getClientRects().length);
   const first=buttons[0],last=buttons.at(-1);
   if(event.shiftKey&&event.target===first){event.preventDefault();last.focus()}else if(!event.shiftKey&&event.target===last){event.preventDefault();first.focus()}
  }
  if(event.target!==input||busy)return;
  if(!event.metaKey&&!event.ctrlKey&&!event.altKey&&['(',')','[',']','{','}','Backspace','Enter'].includes(event.key)){
   const edit=courseEditAction(input.value,input.selectionStart,input.selectionEnd,event.key);
   if(edit){
    event.preventDefault();
    if(!edit.skip){input.setSelectionRange(edit.from,edit.to);insert(edit.text)}
    input.setSelectionRange(edit.cursor,edit.selectionEnd??edit.cursor);cursor();return;
   }
  }
  if(event.key==='Tab'){
   event.preventDefault();
   if(input.selectionStart===input.selectionEnd&&!event.shiftKey)insert('    ');
   else{
    const start=input.value.lastIndexOf('\n',input.selectionStart-1)+1,end=input.selectionEnd,block=input.value.slice(start,end);
    input.setSelectionRange(start,end);insert(block.split('\n').map(line=>event.shiftKey?line.replace(/^(?: {1,4}|\t)/,''):'    '+line).join('\n'));
   }
  }
 },true);
 window.addEventListener('keyup',event=>{if(!root.hidden)event.stopImmediatePropagation()},true);
 for(const event of ['pointerdown','pointerup','click','wheel'])root.addEventListener(event,e=>e.stopPropagation());
 window.addEventListener('beforeunload',event=>{
  if(!dirty()&&!inFlight)return;cache();event.preventDefault();event.returnValue='';
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&dirty()&&!conflict)flush().catch(()=>{})});
 return {show,flush,setReport,get visible(){return !root.hidden},get revision(){return doc?.revision}};
}

// 解析按题号加载。所有讲解只操作左栏，不读取或写入学生的代码。
function renderCourseExplanation(panel,lesson){
 panel.replaceChildren();
 panel.scrollTop=0;
 if(!lesson){panel.textContent='本题暂时没有解析。';return}
 function add(parent,tag,text='',className=''){
  const el=document.createElement(tag);
  if(className)el.className=className;
  el.textContent=text;parent.append(el);return el;
 }
 function button(parent,label){
  const el=add(parent,'button',label);el.type='button';return el;
 }
 const header=add(panel,'div','','ce-lesson-head');
 add(header,'h2',lesson.topic);
 const toggle=button(header,'展开全部');
 const sections=[];
 function section(title){
  const part=add(panel,'details','','ce-lesson-section');
  sections.push(part);
  const heading=add(part,'summary');
  add(heading,'span',String(sections.length).padStart(2,'0'),'ce-lesson-number');
  heading.append(title);
  part.ontoggle=()=>{
   toggle.textContent=sections.every(s=>s.open)?'收起全部':'展开全部';
  };
  heading.onclick=()=>requestAnimationFrame(()=>{
   if(!part.open||panel.hidden)return;
   const top=part.getBoundingClientRect().top-panel.getBoundingClientRect().top;
   if(top+part.offsetHeight>panel.clientHeight)panel.scrollTop+=top;
  });
  return part;
 }
 const intro=section('这道题要做什么？');
 intro.open=true;
 add(intro,'p',lesson.intro);
 const prompt=add(intro,'div','','ce-lesson-prompt');
 add(prompt,'strong','先想一想');
 add(prompt,'p',lesson.question);

 const glossary=add(section('先认识几个词'),'dl');
 for(const [term,meaning] of lesson.terms){
  add(glossary,'dt',term);add(glossary,'dd',meaning);
 }

 const example=section('跟着例子走一遍');
 const controls=add(example,'div','','ce-lesson-controls');
 const prev=button(controls,'上一步'),count=add(controls,'span'),next=button(controls,'下一步');
 const frame=add(example,'div','','ce-lesson-frame');
 frame.setAttribute('aria-live','polite');
 frame.setAttribute('aria-atomic','true');
 function showFrame(index){
  const {title,cells,labels,highlight,text}=lesson.frames[index];
  const last=index===lesson.frames.length-1;
  prev.disabled=index===0;
  count.textContent=(index+1)+' / '+lesson.frames.length;
  next.textContent=last?'再看一遍':'下一步';
  prev.onclick=()=>showFrame(index-1);
  next.onclick=()=>showFrame(last?0:index+1);
  frame.replaceChildren();
  add(frame,'strong',title);
  const diagram=add(frame,'div','',lesson.tree?'ce-diagram ce-tree':'ce-diagram');
  cells.forEach((value,i)=>{
   if(i&&lesson.link)add(diagram,'span',lesson.link,'ce-link');
   const node=add(diagram,'div','','ce-node');
   if(labels)add(node,'small',labels[i]);
   const box=add(node,'span',value);
   if(highlight.includes(i))box.className='ce-mark';
  });
  add(frame,'p',text);
 }
 showFrame(0);

 if(lesson.pseudocode){
  const pseudo=section('伪代码');
  add(pseudo,'p','← 表示把右边的值存到左边。缩进的行属于上面的判断或循环。','ce-lesson-hint');
  add(pseudo,'p','点任意一行，看这一步的例子。','ce-pseudo-tip');
  for(const block of lesson.pseudocode){
   const group=add(pseudo,'div','','ce-pseudo');
   const label=add(group,'h3');
   add(label,'span',block.title);
   add(label,'small',block.name);
   // 每两格空格表示一级缩进。自动换行时保持同一行的缩进和引导线。
   block.lines.forEach(([source,example],index)=>{
    const line=source.trimStart();
    const row=add(group,'details','','ce-pseudo-row');
    const heading=add(row,'summary');
    add(heading,'span',String(index+1).padStart(2,'0'),'ce-pseudo-no').setAttribute('aria-hidden','true');
    const text=add(heading,'span','','ce-pseudo-text');
    text.style.setProperty('--depth',(source.length-line.length)/2);
    const parts=line.split(/(如果|否则|返回|当(?= )|按(?= )|从(?= )|逐级重复|交换(?= )|取余|←|[<>≤≥≠=+−]|\d+)/);
    parts.forEach((part,i)=>{
     if(i%2)add(text,'span',part,/^\d/.test(part)?'ce-pseudo-value':'ce-pseudo-key');
     else text.append(part);
    });
    add(row,'p',example);
    row.ontoggle=()=>{
     if(row.open)row.scrollIntoView({block:'nearest'});
    };
   });
  }
 }

 const steps=add(section('动手写时怎么想？'),'ol');
 for(const step of lesson.steps)add(steps,'li',step);
 const review=section('写完怎么检查？');
 add(review,'p','先猜结果，再点开问题核对。','ce-lesson-hint');
 for(const [question,answer] of lesson.checks){
  const check=add(review,'details','','ce-lesson-check');
  add(check,'summary',question);add(check,'p',answer);
 }
 const cost=add(review,'details','','ce-lesson-check');
 add(cost,'summary','再想一步 · 效率怎么样？');add(cost,'p',lesson.cost);
 toggle.onclick=()=>{
  const open=!sections.every(s=>s.open);
  for(const part of sections)part.open=open;
  panel.scrollTop=0;
 };
}
