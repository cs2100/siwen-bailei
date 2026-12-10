(function(){
  var box=document.getElementById('player'); if(!box) return;
  var btn=document.querySelector('.music-toggle'), au=box.querySelector('audio');
  var items=[].slice.call(box.querySelectorAll('.pl-list button'));
  var play=box.querySelector('.pl-play'), seek=box.querySelector('.pl-seek');
  var tt=box.querySelector('.pl-title'), ar=box.querySelector('.pl-artist');
  var cur=0, K='music';
  function get(){try{return JSON.parse(localStorage.getItem(K))||{}}catch(e){return {}}}
  function put(o){try{localStorage.setItem(K,JSON.stringify(o))}catch(e){}}
  function load(i,t){
    cur=(i+items.length)%items.length; var b=items[cur];
    au.src=b.dataset.src; tt.textContent=b.dataset.title; ar.textContent=b.dataset.artist;
    items.forEach(function(x,j){x.classList.toggle('on',j===cur)});
    if(t){au.addEventListener('loadedmetadata',function f(){au.currentTime=t;au.removeEventListener('loadedmetadata',f)})}
  }
  function ui(){var p=!au.paused;play.textContent=p?'❚❚':'▶';btn.classList.toggle('playing',p)}
  var s=get(); load(s.i||0,s.t||0);
  var tm=null;
  function setOpen(v){
    box.hidden=!v; btn.setAttribute('aria-expanded',String(v));
    if(!v&&tm){clearTimeout(tm);tm=null}
  }
  // 播放后自动收起：几秒内没有再操作就缩回去（鼠标在卡片上或正在拖动进度时不收）
  function armClose(){
    if(tm)clearTimeout(tm);
    if(box.hidden||au.paused)return;
    tm=setTimeout(function(){
      if(box.matches(':hover')||box.contains(document.activeElement)&&document.activeElement.type==='range'){armClose();return}
      setOpen(false);
    },4000);
  }
  btn.addEventListener('click',function(e){e.stopPropagation();setOpen(box.hidden);armClose()});
  ['pointerdown','keydown','input'].forEach(function(ev){box.addEventListener(ev,armClose)});
  document.addEventListener('click',function(e){if(!box.hidden&&!box.contains(e.target)&&!btn.contains(e.target))setOpen(false)});
  play.addEventListener('click',function(){au.paused?au.play():au.pause()});
  box.querySelector('[data-a=prev]').addEventListener('click',function(){load(cur-1);au.play()});
  box.querySelector('[data-a=next]').addEventListener('click',function(){load(cur+1);au.play()});
  items.forEach(function(b,j){b.addEventListener('click',function(){load(j);au.play()})});
  au.addEventListener('play',function(){ui();armClose()});au.addEventListener('pause',function(){ui();if(tm){clearTimeout(tm);tm=null}});
  au.addEventListener('ended',function(){load(cur+1);au.play()});
  au.addEventListener('timeupdate',function(){
    if(au.duration)seek.value=Math.round(au.currentTime/au.duration*1000);
    var o=get();o.i=cur;o.t=au.currentTime;put(o);
  });
  seek.addEventListener('input',function(){if(au.duration)au.currentTime=seek.value/1000*au.duration});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!box.hidden)setOpen(false)});
})();
