(() => {
  const root=document.documentElement;
  const track=document.querySelector('#review-track');
  const controls=document.querySelector('.rk-review-controls');
  if (!track || !controls) return;
  const cards=[...track.querySelectorAll('.rk-review-card')];
  const prev=controls.querySelector('[data-review-prev]'),next=controls.querySelector('[data-review-next]'),position=controls.querySelector('output');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const step=()=>cards.length>1?cards[1].offsetLeft-cards[0].offsetLeft:track.clientWidth;
  const sync=()=>{
    const max=Math.max(0,track.scrollWidth-track.clientWidth),left=track.scrollLeft;
    prev.disabled=left<2;
    next.disabled=left>max-2;
    const first=Math.min(cards.length,Math.max(1,Math.round(left/Math.max(1,step()))+1));
    // Count all fully visible cards, with the last card reachable on mobile and desktop.
    const end=Math.min(cards.length,Math.max(first,first + Math.max(1, Math.round(track.clientWidth/Math.max(1,step()))) - 1));
    position.value=first===end?first+' / '+cards.length:first+'–'+end+' / '+cards.length;
    position.setAttribute('aria-label',root.lang.startsWith('zh')?'正在显示第 '+first+' 至 '+end+' 条，共 '+cards.length+' 条':'Showing reviews '+first+' through '+end+' of '+cards.length);
  };
  const move=direction=>track.scrollBy({left:direction*step(),behavior:reduce.matches?'auto':'smooth'});
  prev.addEventListener('click',()=>move(-1));
  next.addEventListener('click',()=>move(1));
  track.addEventListener('scroll',sync,{passive:true});
  track.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1);}
  });
  const language=()=>{
    const zh=root.lang.startsWith('zh');
    track.setAttribute('aria-label',zh?'精选客户评价，横向滑动':'Selected reviews, scroll horizontally');
    prev.setAttribute('aria-label',zh?'上一条评价':'Previous review');
    next.setAttribute('aria-label',zh?'下一条评价':'Next review');
    sync();
  };
  new MutationObserver(language).observe(root,{attributes:true,attributeFilter:['lang']});
  if ('ResizeObserver' in window)new ResizeObserver(sync).observe(track);
  else window.addEventListener('resize',sync);
  controls.hidden=false;language();
})();
