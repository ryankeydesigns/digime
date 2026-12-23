(() => {
  const root = document.documentElement, key = 'rk-portfolio-theme';
  let dark = false;
  try { dark = localStorage.getItem(key) === 'dark'; } catch {}
  root.dataset.theme = dark ? 'dark' : 'light';
  const ready = () => {
    const toggle = document.querySelector('#theme-toggle');
    if (!toggle) return;
    const apply = () => {
      root.dataset.theme = dark ? 'dark' : 'light';
      toggle.setAttribute('aria-pressed', String(dark));
      const zh = root.lang.startsWith('zh');
      toggle.setAttribute('aria-label', zh ? '深色模式' : 'Dark mode');
      toggle.title = zh ? (dark ? '切换到浅色模式' : '切换到深色模式') : (dark ? 'Switch to light mode' : 'Switch to dark mode');
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.content = dark ? '#101010' : '#ffffff';
    };
    toggle.addEventListener('click', () => {
      dark = !dark;
      try { localStorage.setItem(key, dark ? 'dark' : 'light'); } catch {}
      apply();
    });
    new MutationObserver(apply).observe(root, {attributes:true,attributeFilter:['lang']});
    window.addEventListener('storage', e => {
      if (e.key === key) { dark = e.newValue === 'dark'; apply(); }
    });
    apply();
    toggle.hidden = false;
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',ready,{once:true}); else ready();
})();
