(() => {
  const root=document.documentElement,track=document.querySelector('#review-track'),controls=document.querySelector('.rk-review-controls');
  if (!track || !controls) return;
  const cards=[...track.querySelectorAll('.rk-review-card')];
  const prev=controls.querySelector('[data-review-prev]'),next=controls.querySelector('[data-review-next]'),position=controls.querySelector('output'),play=controls.querySelector('[data-review-play]');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let copies=[],visible=false,hover=false,touching=false,focus=false,paused=false,holdUntil=0,raf=0,timer=0,last=0,offset=0;
  const step=()=>cards.length>1?cards[1].getBoundingClientRect().left-cards[0].getBoundingClientRect().left:track.clientWidth;
  const loopWidth=()=>copies.length?copies[0].getBoundingClientRect().left-cards[0].getBoundingClientRect().left:0;
  const setCopies=()=>{
    copies.forEach(e=>e.remove());copies=[];
    if (!reduce.matches) {
      copies=cards.slice(0,3).map(card=>{
        const clone=card.cloneNode(true);
        clone.setAttribute('aria-hidden','true');clone.dataset.reviewClone='';
        track.append(clone);return clone;
      });
    }
    track.classList.toggle('is-looping',copies.length>0);
    if (play)play.hidden=reduce.matches;
  };
  const sync=()=>{
    const max=Math.max(0,track.scrollWidth-track.clientWidth),left=Math.max(0,track.scrollLeft),stride=Math.max(1,step());
    prev.disabled=left<2;
    next.disabled=!copies.length&&left>max-2;
    const first=(Math.round(left/stride)%cards.length)+1;
    const count=Math.max(1,Math.round(track.clientWidth/stride));
    const end=Math.min(cards.length,first+count-1);
    const label=first===end?first+' / '+cards.length:first+'–'+end+' / '+cards.length;
    if(position.value!==label)position.value=label;
    const aria=root.lang.startsWith('zh')?'由第 '+first+' 条开始，共 '+cards.length+' 条':'Starting at review '+first+' of '+cards.length;
    if(position.getAttribute('aria-label')!==aria)position.setAttribute('aria-label',aria);
  };
  const canRun=()=>visible&&!document.hidden&&!reduce.matches&&!hover&&!touching&&!focus&&!paused&&copies.length>0;
  function refresh(){
    if(timer){clearTimeout(timer);timer=0;}
    if(!canRun()){
      if(raf)cancelAnimationFrame(raf);
      raf=0;last=0;
      return;
    }
    let remaining=holdUntil-performance.now();
    if(remaining>0){
      if(raf)cancelAnimationFrame(raf);
      raf=0;last=0;
      timer=setTimeout(refresh,remaining+20);return;
    }
    if(!raf)raf=requestAnimationFrame(tick);
  }
  function tick(now){
    raf=0;
    if(!canRun()||now<holdUntil){last=0;refresh();return;}
    if(!last){offset=track.scrollLeft;last=now;}
    const dt=Math.min(50,Math.max(0,now-last));last=now;
    const boundary=Math.min(loopWidth(),track.scrollWidth-track.clientWidth);
    if(boundary>0){
      offset+=dt*(track.clientWidth<=700?.020:.027);
      if(offset>=boundary-.5)offset=0;
      track.scrollLeft=offset;
    }
    raf=requestAnimationFrame(tick);
  }
  const hold=()=>{holdUntil=performance.now()+7000;refresh();};
  const resetAtEnd=()=>{
    const boundary=Math.min(loopWidth(),track.scrollWidth-track.clientWidth);
    if(copies.length&&boundary>0&&track.scrollLeft>=boundary-.5){track.scrollLeft=0;offset=0;}
  };
  const move=direction=>{
    hold();
    const stride=Math.max(1,step());
    const selected=Math.round(track.scrollLeft/stride);
    const target=Math.max(0,(selected+direction)*stride);
    track.scrollTo({left:target,behavior:reduce.matches?'auto':'smooth'});
  };
  prev.addEventListener('click',()=>move(-1));
  next.addEventListener('click',()=>move(1));
  track.addEventListener('scroll',()=>{resetAtEnd();sync();},{passive:true});
  track.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;refresh();}});
  track.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){hover=false;refresh();}});
  track.addEventListener('pointerdown',()=>{touching=true;hold();});
  const release=()=>{if(touching){touching=false;hold();}};
  window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);
  track.addEventListener('wheel',hold,{passive:true});
  track.addEventListener('focusin',()=>{focus=track.matches(':focus-visible');refresh();});
  track.addEventListener('focusout',()=>{focus=false;refresh();});
  track.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1);}
  });
  const language=()=>{
    const zh=root.lang.startsWith('zh');
    track.setAttribute('aria-label',zh?'精选客户评价，横向滑动':'Selected reviews, scroll horizontally');
    prev.setAttribute('aria-label',zh?'上一条评价':'Previous review');
    next.setAttribute('aria-label',zh?'下一条评价':'Next review');
    if(play){
      play.textContent=paused?'▶':'Ⅱ';
      play.setAttribute('aria-label',zh?(paused?'继续自动滑动':'暂停自动滑动'):(paused?'Resume automatic scrolling':'Pause automatic scrolling'));
      play.title=play.getAttribute('aria-label');
    }
    sync();
  };
  if(play)play.addEventListener('click',()=>{paused=!paused;if(!paused)holdUntil=0;language();refresh();});
  new MutationObserver(language).observe(root,{attributes:true,attributeFilter:['lang']});
  if('ResizeObserver' in window)new ResizeObserver(()=>{last=0;sync();refresh();}).observe(track);
  else window.addEventListener('resize',()=>{last=0;sync();refresh();});
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh();},{threshold:.1}).observe(track);
  else visible=true;
  document.addEventListener('visibilitychange',refresh);
  reduce.addEventListener?.('change',()=>{setCopies();sync();refresh();});
  setCopies();controls.hidden=false;language();refresh();
})();
