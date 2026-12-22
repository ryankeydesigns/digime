(() => {
  'use strict';

  const info = document.querySelector('.idx-local-conditions');
  if (!info) return;

  const dateNode = info.querySelector('.idx-local-date');
  const dateFull = dateNode.querySelector('.idx-date-full');
  const dateShort = dateNode.querySelector('.idx-date-short');
  const timeNode = info.querySelector('.idx-local-time');
  const weatherLink = info.querySelector('.idx-local-weather');
  const weatherFull = info.querySelector('.idx-weather-full');
  const weatherShort = info.querySelector('.idx-weather-short');
  const sourceNode = info.querySelector('.idx-weather-source');
  const zone = 'Asia/Kuala_Lumpur';
  const options = {timeZone: zone};
  const dateKey = new Intl.DateTimeFormat('en-CA', {...options, year: 'numeric', month: '2-digit', day: '2-digit'});
  const timeFormat = new Intl.DateTimeFormat('en-GB', {...options, hour: '2-digit', minute: '2-digit', hourCycle: 'h23'});
  const dateEn = new Intl.DateTimeFormat('en-GB', {...options, year: 'numeric', month: 'short', day: 'numeric'});
  const shortEn = new Intl.DateTimeFormat('en-GB', {...options, day: 'numeric', month: 'short'});
  const shortZh = new Intl.DateTimeFormat('zh-CN', {...options, day: 'numeric', month: 'long'});
  const dateZh = new Intl.DateTimeFormat('zh-CN', {...options, year: 'numeric', month: 'long', day: 'numeric'});
  const endpoint = new URL('https://api.data.gov.my/weather/forecast/');
  endpoint.searchParams.set('contains', 'Ds058@location__location_id');
  endpoint.searchParams.set('limit', '10');

  let today = '';
  let forecast = null;
  let lastRequest = -Infinity;
  let pending = false;

  function formatCondition(raw, chinese) {
    const value = raw.trim().toLowerCase();
    if (value.includes('tiada hujan')) return chinese ? '无雨' : 'No rain';
    if (value.includes('ribut petir')) return chinese ? '雷阵雨' : 'Thunderstorms';
    if (value.includes('hujan')) return chinese ? '有雨' : 'Rain';
    if (value.includes('mendung') || value.includes('berawan')) return chinese ? '多云' : 'Cloudy';
    if (value.includes('cerah')) return chinese ? '晴' : 'Clear';
    return '';
  }

  function paint(now) {
    const chinese = !document.documentElement.lang.startsWith('en');
    dateNode.dateTime = today;
    dateFull.textContent = (chinese ? dateZh : dateEn).format(now);
    dateShort.textContent = (chinese ? shortZh : shortEn).format(now);
    dateNode.title = dateFull.textContent;
    timeNode.dateTime = timeFormat.format(now);
    timeNode.textContent = timeNode.dateTime;
    timeNode.title = chinese ? '吉隆坡时间（UTC+8）' : 'Kuala Lumpur time (UTC+8)';
    weatherLink.title = chinese ? '今日天气预报 · 马来西亚气象局' : 'Today’s forecast · MET Malaysia';
    sourceNode.hidden = !forecast;
    if (forecast) {
      const condition = formatCondition(forecast.summary_forecast, chinese);
      const temperature = `${forecast.min_temp}–${forecast.max_temp}°C`;
      weatherFull.textContent = [condition, temperature].filter(Boolean).join(' ');
      weatherShort.textContent = [condition === 'Thunderstorms' ? 'Storms' : condition, temperature].filter(Boolean).join(' ');
    } else {
      weatherFull.textContent = pending
        ? (chinese ? '读取天气…' : 'Loading weather…')
        : (chinese ? '天气暂不可用' : 'Weather unavailable');
      weatherShort.textContent = pending ? (chinese ? '读取天气…' : 'Loading…') : (chinese ? '天气暂不可用' : 'No forecast');
    }
    info.hidden = false;
  }

  async function loadForecast(requestedDate) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch(endpoint, {
        signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer'
      });
      if (!response.ok) throw new Error('Weather feed unavailable');
      const rows = await response.json();
      const current = Array.isArray(rows) ? rows.find(row =>
        row.date === requestedDate && row.location?.location_id === 'Ds058' &&
        typeof row.summary_forecast === 'string' &&
        Number.isFinite(row.min_temp) && Number.isFinite(row.max_temp)) : null;
      if (today === requestedDate && current) forecast = current;
    } catch {
      // The date and clock remain useful even when the weather feed cannot load.
    } finally {
      clearTimeout(timeout);
      if (today === requestedDate) {
        pending = false;
        paint(new Date());
      }
    }
  }

  function tick() {
    const now = new Date();
    const parts = Object.fromEntries(dateKey.formatToParts(now).map(part => [part.type, part.value]));
    const day = `${parts.year}-${parts.month}-${parts.day}`;
    if (today !== day) {
      today = day;
      forecast = null;
      pending = false;
      lastRequest = -Infinity;
    }
    if (!pending && now.getTime() - lastRequest >= (forecast ? 30 : 5) * 60000) {
      pending = true;
      lastRequest = now.getTime();
      void loadForecast(day);
    }
    paint(now);
  }

  tick();
  setInterval(tick, 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
  new MutationObserver(tick).observe(document.documentElement, {attributes: true, attributeFilter: ['lang']});
})();
