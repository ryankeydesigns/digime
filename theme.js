(() => {
  const root = document.documentElement, key = 'rk-portfolio-theme';
  // Local time: 07:00–18:59 day; 19:00–06:59 night.
  const byTime = () => { const hour = new Date().getHours(); return hour < 7 || hour >= 19; };
  let saved = null;
  try { saved = localStorage.getItem(key); } catch {}
  let manual = saved === 'dark' || saved === 'light';
  let dark = manual ? saved === 'dark' : byTime();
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
      manual = true;
      dark = !dark;
      try { localStorage.setItem(key, dark ? 'dark' : 'light'); } catch {}
      apply();
    });
    new MutationObserver(apply).observe(root, {attributes:true,attributeFilter:['lang']});
    window.addEventListener('storage', e => {
      if (e.key === key || e.key === null) {
        manual = e.newValue === 'dark' || e.newValue === 'light';
        dark = manual ? e.newValue === 'dark' : byTime();
        apply();
      }
    });
    const syncTime = () => {
      if (!manual) {
        const next = byTime();
        if (next !== dark) { dark = next; apply(); }
      }
    };
    // Update while left open across 07:00 / 19:00; manual choices take priority.
    setInterval(syncTime, 1000 * 15);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) syncTime(); });
    window.addEventListener('pageshow', syncTime);
    apply();
    toggle.hidden = false;
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',ready,{once:true}); else ready();
})();
