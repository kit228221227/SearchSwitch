'use strict';
let locale = '';
function t(text) {
  return translations[text]?.[locale] ?? text;
}

// Keep references only to bundled labels. Never translate user text.
const labels = [];
if (document.createTreeWalker) {
  const walker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const source = node.data;
    const label = source.trim();
    if (Object.hasOwn(translations,label)) labels.push(() => {
      node.data = source.replace(label, () => t(label));
    });
  }
  for (const element of document.querySelectorAll('[title],[placeholder],[aria-label]')) {
    for (const attr of ['title','placeholder','aria-label']) {
      const label = element.getAttribute(attr);
      if (label) labels.push(() => element.setAttribute(attr,t(label)));
    }
  }
}

function applyLanguage(preference) {
  const browser = /^en-us$/i.test(navigator.language) ? 'en-US' : navigator.language.toLowerCase().split('-')[0];
  const next = Object.hasOwn(languages,preference) ? preference :
    Object.hasOwn(languages,browser) ? browser : 'ru';
  if (next === locale) return;
  if (!locale) {
    for (const [code,[name]] of Object.entries(languages)) {
      const option = document.createElement('option');
      option.value = code;
      option.lang = code;
      option.textContent = name;
      $('language').append(option);
    }
  }
  locale = next;
  document.documentElement.lang = locale;
  document.documentElement.dir=locale==='ar'?'rtl':'ltr';
  labels.forEach(render => render());
  for(const caption of document.querySelectorAll('.drop-caption')) caption.textContent=t('Перетащите файл или вставьте его');
  $('language').value = locale;
  populateIcons();
  $('favicon').value = settings.favicon;
}
