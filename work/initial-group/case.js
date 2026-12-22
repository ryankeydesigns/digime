(() => {
  const button=document.querySelector('#lang');
  const apply=(lang)=>{
    const en=lang==='en'; document.documentElement.lang=en?'en':'zh-Hans';
    document.title=en?'Initial Group | Case Study · RyanKey Designs':'Initial Group｜设计案例 · RyanKey Designs';
    document.querySelectorAll('[data-en][data-zh]').forEach(el=>el.textContent=el.dataset[en?'en':'zh']);
    button.textContent=en?'中文':'EN';button.setAttribute('aria-label',en?'切换到中文':'Switch to English');
    try{localStorage.setItem('rk-concept-language',lang);}catch{}
  };
  let initialLanguage = 'en';
  try { if (localStorage.getItem('rk-concept-language') === 'zh') initialLanguage = 'zh'; } catch {}
  apply(initialLanguage);
  button.addEventListener('click',()=>apply(document.documentElement.lang==='en'?'zh':'en'));
})();
