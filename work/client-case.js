(() => {
  const root = document.documentElement, button = document.querySelector('#lang');
  const apply = (lang) => {
    const en = lang === 'en'; root.lang = en ? 'en' : 'zh-Hans';
    document.title = en ? root.dataset.titleEn : root.dataset.titleZh;
    for (const el of document.querySelectorAll('[data-en][data-zh]')) el.textContent = el.dataset[en ? 'en' : 'zh'];
    button.textContent = en ? '中文' : 'EN';
    button.setAttribute('aria-label', en ? '切换到中文' : 'Switch to English');
    try { localStorage.setItem('rk-concept-language', lang); } catch {}
  };
  let initialLanguage = 'en';
  try { if (localStorage.getItem('rk-concept-language') === 'zh') initialLanguage = 'zh'; } catch {}
  apply(initialLanguage);
  button.addEventListener('click', () => apply(root.lang === 'en' ? 'zh' : 'en'));
})();
