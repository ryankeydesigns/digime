(() => {
  const doc = document, root = doc.documentElement;
  const button = doc.querySelector('#lang');
  const setLanguage = (lang) => {
    const en = lang === 'en';
    root.lang = en ? 'en' : 'zh-Hans';
    for (const el of doc.querySelectorAll('[data-en][data-zh]')) el.textContent = el.dataset[en ? 'en' : 'zh'];
    button.textContent = en ? '中文' : 'EN';
    button.setAttribute('aria-label',en ? '切换到中文' : 'Switch to English');
    try {localStorage.setItem('rk-concept-language',lang);} catch {}
  };
  let initialLanguage = 'en';
  try { if (localStorage.getItem('rk-concept-language') === 'zh') initialLanguage = 'zh'; } catch {}
  setLanguage(initialLanguage);
  button.addEventListener('click',() => setLanguage(root.lang === 'en' ? 'zh' : 'en'));
})();
