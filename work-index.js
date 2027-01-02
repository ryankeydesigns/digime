(() => {
  const layout = document.querySelector('[data-index-layout]');
  if (!layout) return;
  const toggles = [...document.querySelectorAll('[data-index-mode]')];
  const projects = [...layout.querySelectorAll('[data-index-project]')];
  const preview = layout.querySelector('.idx-preview');
  const caption = preview.querySelector('figcaption');
  const fine = matchMedia('(hover:hover) and (pointer:fine)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const narrow = matchMedia('(max-width:799px)');
  let activeProject = projects[0], viewChosen=false;
  const stripInstances = new Map();
  const refreshMotion=() => {
    for(const strip of stripInstances.values())strip.refresh();
  };
  const applyView = (view) => {
    if (!['expanded','list'].includes(view)) return;
    layout.dataset.view = view;
    for (const b of toggles) b.setAttribute('aria-pressed', String(b.dataset.indexMode === view));
    refreshMotion();
  };
  const buildStrip = (frame) => {
    const viewport = frame.querySelector('.idx-strip-scroll');
    const track = frame.querySelector('.idx-strip-track');
    const canvas = frame.querySelector('canvas');
    const label = frame.querySelector('.idx-strip-label');
    const ctx = canvas.getContext('2d');
    const inProject=!!frame.closest('[data-index-project]');
    let onscreen=false,touching=false,touchUntil=0,autoPositionStale=true;
    let originalCount=0, tiles=[], frameId=0, px=0, py=0, priorX=0, time=0, phase=0, energy=0, position=0;
    let hovered=false, held=false, dragged=false, movedUntil=0, grip=0, startPos=0, lastAt=0;
    const wrapSize=()=>tiles[originalCount]?.offsetLeft-tiles[0]?.offsetLeft || 0;
    const visibleWidth=()=>viewport.clientWidth;
    const syncPosition=() => { position=viewport.scrollLeft; };
    const loadTiles=() => {
      const original=Array.from(track.children);
      originalCount=original.length;
      for (const im of original) {
        const clone=im.cloneNode(false); clone.removeAttribute('fetchpriority'); track.append(clone);
      }
      tiles=Array.from(track.children);
      viewport.scrollLeft=0;
      syncPosition();
    };
    const setImages=(sources,href,name) => {
      viewport.setAttribute('href',href);viewport.setAttribute('aria-label',name);
      track.replaceChildren(...sources.map((src,i)=>{
        const im=new Image(); im.alt=''; im.src=src; im.decoding='async';
        if(i>2) im.loading='lazy'; return im;
      }));
      loadTiles();
    };
    const paint=(w,h,now) => {
      if (!ctx || energy < .085 || !w || !h) {frame.classList.remove('is-slicing');return;}
      const ratio=Math.min(devicePixelRatio||1,1.5);
      if(canvas.width!==Math.round(w*ratio) || canvas.height!==Math.round(h*ratio)){
        canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
      }
      ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
      const edge=viewport.scrollLeft, band=Math.min(115 + energy*50,w*.42);
      const sw=Math.max(5,Math.min(12,w/80));
      const start=Math.max(0,Math.floor((px-band)/sw)*sw),end=Math.min(w,px+band);
      const ready=tiles.filter(im=>im.complete && im.naturalWidth).map(im=>[im,im.offsetLeft,im.offsetWidth]);
      if(!ready.length)return;
      for(let x=start;x<end;x+=sw){
        const fall=Math.max(0,1-Math.abs(x-px)/band);
        const shift=(Math.sin(x*.063+phase+now*.011)*29+Math.cos(x*.13-phase)*13)*fall*energy;
        const sourceAt=x+edge+shift;
        const tile=ready.find(([,left,width])=>sourceAt>=left && sourceAt<left+width);
        if(tile){
          const [im,left,width]=tile, sx=(sourceAt-left)*im.naturalWidth/width;
          const cropW=Math.min(im.naturalWidth-sx,sw*im.naturalWidth/width);
          if(cropW>0)ctx.drawImage(im,sx,0,cropW,im.naturalHeight,x,0,sw+.25,h);
        } else if (Math.abs(shift)>3) {
          ctx.fillStyle=document.documentElement.dataset.theme==='dark'?'#101010':'#fff';ctx.fillRect(x,0,sw+.25,h);
        }
      }
      frame.classList.add('is-slicing');
    };
    const visibleView=()=>layout.dataset.view===(inProject?'expanded':'list');
    const autoEligible=()=>onscreen && !frame.hidden && visibleView();
    const motionAllowed=()=>!reduced.matches && !document.hidden;
    const refresh=()=>{
      if(!frameId && motionAllowed() && ((hovered && visibleView()) || autoEligible()))frameId=requestAnimationFrame(tick);
    };
    const tick=(now) => {
      frameId=0;
      const auto=autoEligible();
      const hoverEffect=hovered && fine.matches && visibleView();
      if (!motionAllowed() || (!auto && !hoverEffect)) {
        lastAt=0;autoPositionStale=true;
        frame.classList.remove('is-slicing');
        return;
      }
      const w=visibleWidth(),h=viewport.clientHeight,length=wrapSize();
      if(!w || !h || !length){lastAt=0;autoPositionStale=true;return;}
      const dt=lastAt?Math.min(now-lastAt,34):16; lastAt=now;
      const manuallyReading=held || touching || now<touchUntil || now<movedUntil || viewport.matches(':focus-visible');
      if(!manuallyReading && auto){
        if(autoPositionStale){syncPosition();autoPositionStale=false;}
        position=((position+dt*.055)%length+length)%length;
        viewport.scrollLeft=position;
      } else {
        autoPositionStale=true;
      }
      energy*=Math.pow(.934,dt/16);
      if(hoverEffect) paint(w,h,now);
      else frame.classList.remove('is-slicing');
      frameId=requestAnimationFrame(tick);
    };
    const pointer=(e) => {
      const b=viewport.getBoundingClientRect();
      priorX=px;px=Math.max(0,Math.min(e.clientX-b.left,b.width));py=Math.max(0,Math.min(e.clientY-b.top,b.height));
      label.style.transform='translate('+Math.min(px+13,Math.max(0,b.width-79))+'px,'+Math.min(py+10,b.height-21)+'px)';
    };
    viewport.addEventListener('pointerenter',e=>{
      if(!fine.matches || reduced.matches || e.pointerType==='touch')return;
      hovered=true;pointer(e);syncPosition();lastAt=0;frame.classList.add('is-guided');
      refresh();
    });
    viewport.addEventListener('pointermove',e=>{
      if(!hovered)return;
      pointer(e);
      if(held){
        const delta=e.clientX-grip;
        if(Math.abs(delta)>5)dragged=true;
        if(dragged){
          const w=wrapSize();if(w)viewport.scrollLeft=(startPos-delta+w*100)%w;
          energy=Math.max(energy,Math.min(1.8,Math.abs(px-priorX)*.115));
        }
      }else if(Math.abs(px-priorX)>1){
        energy=Math.min(1.65,energy*.65+Math.abs(px-priorX)*.09);
      }
      phase+=Math.abs(px-priorX)*.1;
    });
    viewport.addEventListener('pointerdown',e=>{
      if(!hovered || e.button!==0)return;
      held=true;dragged=false;grip=e.clientX;startPos=viewport.scrollLeft;
    });
    const endPointer=()=>{
      if(held && dragged)movedUntil=performance.now()+160;
      held=false;syncPosition();
    };
    viewport.addEventListener('pointerup',endPointer);
    viewport.addEventListener('pointercancel',endPointer);
    viewport.addEventListener('pointerleave',()=>{
      endPointer();hovered=false;energy=0;lastAt=0;
      if(!autoEligible() && frameId){cancelAnimationFrame(frameId);frameId=0;}
      frame.classList.remove('is-guided','is-slicing');
    });
    viewport.addEventListener('click',e=>{
      if(e.detail && (dragged || performance.now()<movedUntil)){e.preventDefault();dragged=false;}
    });
    viewport.addEventListener('wheel',e=>{
      if(!fine.matches || (Math.abs(e.deltaX)<=Math.abs(e.deltaY) && !e.shiftKey))return;
      const width=wrapSize();if(!width)return;
      e.preventDefault();
      const step=e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX;
      position=((viewport.scrollLeft+step)%width+width)%width;viewport.scrollLeft=position;
      movedUntil=performance.now()+160;
      if(!reduced.matches)energy=Math.min(1.5,Math.abs(step)*.04+.15);
    },{passive:false});
    viewport.addEventListener('touchstart',()=>{touching=true;},{passive:true});
    const endTouch=()=>{touching=false;touchUntil=performance.now()+900;};
    viewport.addEventListener('touchend',endTouch,{passive:true});
    viewport.addEventListener('touchcancel',endTouch,{passive:true});
    viewport.addEventListener('dragstart',e=>e.preventDefault());
    loadTiles();
    if('IntersectionObserver' in window){
      const visibility=new IntersectionObserver(entries=>{
        onscreen=entries[0].isIntersecting;
        refresh();
      },{threshold:.02});
      visibility.observe(frame);
    }
    return {setImages,refresh,getSources:()=>tiles.slice(0,originalCount).map(im=>im.getAttribute('src'))};
  };
  for(const strip of layout.querySelectorAll('.idx-strip-frame'))stripInstances.set(strip,buildStrip(strip));
  const previewStrip=stripInstances.get(preview.querySelector('.idx-strip-frame'));
  const activatePreview=(project)=>{
    if (layout.dataset.view!=='list' || activeProject===project) return;
    const a=project.querySelector('h2 a');
    const sources=stripInstances.get(project.querySelector('.idx-strip-frame')).getSources();
    activeProject=project;
    previewStrip.setImages(sources,a.getAttribute('href'),a.textContent);
    caption.textContent=project.querySelector('.idx-no').textContent+' · '+a.textContent;
  };
  const applyDefault=()=>{ if(!viewChosen) applyView(narrow.matches?'expanded':'list'); };
  for (const b of toggles) b.addEventListener('click', () => {viewChosen=true; applyView(b.dataset.indexMode);});
  narrow.addEventListener('change',applyDefault);
  for (const project of projects) {
    const button=project.querySelector('[data-index-fold]');
    const picture=document.getElementById(button.getAttribute('aria-controls'));
    button.addEventListener('click', () => {
      const open=button.getAttribute('aria-expanded')!=='true';
      button.setAttribute('aria-expanded',String(open));
      picture.hidden=!open;
      if(open)stripInstances.get(picture)?.refresh();
      button.querySelector('.idx-fold-icon').textContent=open?'−':'+';
    });
    project.addEventListener('pointerenter',()=>activatePreview(project));
    project.addEventListener('focusin',()=>activatePreview(project));
  }
  reduced.addEventListener('change',refreshMotion);
  document.addEventListener('visibilitychange',refreshMotion);
  applyDefault();
  document.documentElement.classList.add('idx-ready');
})();
