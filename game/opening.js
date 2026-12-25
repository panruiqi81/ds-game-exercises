/* 开场致谢先于游戏接管输入；画面准备好后，再向首页淡出。 */
window.openingTribute=(()=>{
 const screen=document.getElementById('opening-tribute');
 if(!screen)return null;
 const button=screen.querySelector('button');
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 let closing=false,releaseJob,settle,movieJob,finishMovie,soundButton,movie;
 const finished=new Promise(resolve=>{settle=resolve});
 const timer=setTimeout(dismiss,6200);
 function dismiss(){
  if(closing)return;
  closing=true;clearTimeout(timer);
  screen.style.setProperty('--ot-exit-opacity',getComputedStyle(screen.querySelector('.ot-copy')).opacity);
  screen.dataset.state='out';
  setTimeout(settle,reduced?0:800);
 }
 function keydown(event){
  if(event.metaKey||event.ctrlKey||event.altKey)return;
  if(['Shift','Control','Alt','Meta','CapsLock'].includes(event.key))return;
  event.preventDefault();event.stopImmediatePropagation();
  if(event.key==='Tab'){
   const target=movie&&document.activeElement===button?soundButton:button;
   target.focus({preventScroll:true});return;
  }
  if(movie){
   if(event.repeat)return;
   if(event.key==='Escape')finishMovie();
   else if(event.key==='Enter'){if(document.activeElement===soundButton)soundButton.click();else finishMovie()}
   else if(event.key===' ')togglePause();
   else if(event.key.toLowerCase()==='m')soundButton.click();
   return;
  }
  if(!event.repeat)dismiss();
 }
 function keyup(event){
  if(event.metaKey||event.ctrlKey||event.altKey)return;
  event.stopImmediatePropagation();
 }
 screen.addEventListener('pointerdown',event=>{
  if(movie)return;
  if(event.button!==0)return;
  event.preventDefault();event.stopImmediatePropagation();dismiss();
 });
 button.addEventListener('click',()=>{if(movie)finishMovie();else dismiss()});
 window.addEventListener('keydown',keydown,true);
 window.addEventListener('keyup',keyup,true);
 function togglePause(){
  if(!movie)return;
  if(movie.paused)movie.play().catch(()=>finishMovie?.());else movie.pause();
 }
 function playMovie(){
  if(!window.courseOpeningMovie)return Promise.resolve();
  return movieJob??=(async()=>{
   await finished;
   await new Promise(resolve=>{
    const video=document.createElement('video');
    const sound=document.createElement('button');
    let stopped=false,loadTimer;
    movie=video;soundButton=sound;
    const syncSound=()=>{sound.textContent=video.muted?'打开声音':'静音';sound.setAttribute('aria-pressed',String(!video.muted))};
    const stop=()=>{
     if(stopped)return;
     stopped=true;clearTimeout(loadTimer);
     video.pause();video.removeAttribute('src');video.load();video.remove();sound.remove();
     movie=null;soundButton=null;finishMovie=null;
     screen.dataset.state='waiting';resolve();
    };
    finishMovie=stop;
    const waiting=()=>{clearTimeout(loadTimer);loadTimer=setTimeout(stop,15000)};
    const playing=()=>{clearTimeout(loadTimer)};
    video.className='ot-movie';video.preload='auto';video.playsInline=true;
    video.muted=!navigator.userActivation?.hasBeenActive;
    video.setAttribute('aria-label','天之痕国风开场动画，空格暂停，Esc 跳过');
    video.addEventListener('ended',stop,{once:true});video.addEventListener('error',stop,{once:true});
    video.addEventListener('playing',playing);video.addEventListener('waiting',waiting);
    video.addEventListener('click',togglePause);
    sound.type='button';sound.className='ot-sound';sound.setAttribute('aria-label','切换动画声音');
    sound.onclick=()=>{video.muted=!video.muted;syncSound();if(video.paused)video.play().catch(stop)};
    syncSound();screen.append(video,sound);
    screen.dataset.state='movie';button.textContent='跳过动画 · Esc';
    video.src=window.courseOpeningMovie;waiting();
    video.play().catch(()=>{
     if(stopped)return;
     if(video.muted){stop();return}
     video.muted=true;syncSound();video.play().catch(stop);
    });
   });
  })();
 }
 return {finished,playMovie,reveal(){
  return releaseJob??=(async()=>{
   await finished;
   screen.dataset.state='reveal';
   await new Promise(resolve=>setTimeout(resolve,reduced?0:600));
   window.removeEventListener('keydown',keydown,true);
   window.removeEventListener('keyup',keyup,true);
   screen.remove();
   document.getElementById('stage')?.focus({preventScroll:true});
  })();
 }};
})();
