(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduce.matches || !('IntersectionObserver' in window)) return;
  const select = (s) => [...document.querySelectorAll(s)];
  // Never hide content while waiting for JavaScript or for a scroll event.
  // Animate only visible elements, once; the work strips keep their own motion.
  let names = select('.idx-project .idx-identity h2');
  names.forEach((el,i) => {
    el.classList.add('rk-motion-name');
    el.style.setProperty('--rk-stagger', Math.min(i * 36,144)+'ms');
  });
  const art = select('.about .portrait, .case-hero .cover');
  const copy = select('.about-copy, .case-section h2, .services h2, .case-footer h2, .rk-index .footer h2');
  art.forEach(el => el.classList.add('rk-motion-art'));
  copy.forEach(el => el.classList.add('rk-motion-copy'));
  const targets = [...new Set([...names,...art,...copy])];
  const io = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      io.unobserve(entry.target);
      if (!reduce.matches) entry.target.classList.add('rk-motion-shown');
    }
  }, {threshold: .06, rootMargin: '0px 0px -2% 0px'});
  targets.forEach(el=>io.observe(el));
  // Respect a reduced-motion setting changed during the visit.
  reduce.addEventListener?.('change', e => {
    if (e.matches) {
      io.disconnect();
      targets.forEach(el => el.classList.remove('rk-motion-shown'));
    }
  });
})();
