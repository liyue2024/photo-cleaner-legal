(function () {
  'use strict';
  const data = window.legalSiteData;
  if (!data) return; // The complete Chinese HTML remains readable if scripts fail.
  const codes = Object.keys(data);
  const page = document.documentElement.dataset.page || 'home';
  const query = new URLSearchParams(location.search).get('lang');
  function matchLocale(language) {
    const value = String(language || '').replaceAll('_', '-').toLowerCase();
    const exact = codes.find(code => code.toLowerCase() === value);
    if (exact) return exact;
    const parts = value.split('-');
    const base = parts[0];
    if (base === 'zh') {
      if (parts.includes('hant')) return 'zh-Hant';
      if (parts.includes('hans')) return 'zh-Hans';
      return parts.some(part => ['tw', 'hk', 'mo'].includes(part)) ? 'zh-Hant' : 'zh-Hans';
    }
    if (base === 'en') return 'en-US';
    if (base === 'es') return 'es-ES';
    if (base === 'pt') return parts.includes('br') ? 'pt-BR' : 'pt-PT';
    if (base === 'no' || base === 'nb') return 'nb';
    if (base === 'iw') return 'he';
    if (base === 'in') return 'id';
    return codes.find(code => code.toLowerCase() === base) || null;
  }
  const languages = navigator.languages?.length ? navigator.languages : [navigator.language];
  const selected = query !== null
    ? matchLocale(query) || 'en-US'
    : languages.map(matchLocale).find(Boolean) || 'en-US';
  const copy = data[selected][page];
  document.documentElement.lang = selected;
  document.documentElement.dir = copy.direction;
  document.title = copy.title;
  document.querySelector('meta[name="description"]').content = copy.description;
  document.body.innerHTML = copy.body;
  const select = document.querySelector('.language-control select');
  select.value = selected;
  document.querySelector('#language-notice').hidden = true;
  // Carry the selected language between all four public entry pages.
  document.querySelectorAll('a[href]').forEach(link => {
    const raw = link.getAttribute('href');
    if (!raw.startsWith('./') && !raw.startsWith('../')) return;
    const url = new URL(raw, location.href);
    url.searchParams.set('lang', selected);
    link.href = url.href;
  });
  select.addEventListener('change', () => {
    const url = new URL(location.href);
    url.searchParams.set('lang', select.value);
    location.assign(url.href);
  });
})();
