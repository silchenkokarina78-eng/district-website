(function () {
  const SUPPORTED = ['ru', 'en'];
  const DEFAULT = 'en'; // Язык по умолчанию, если ничего не определилось
  const STORAGE_KEY = 'site_lang';

  // 1. Определение языка (URL -> Память -> Браузер)
  function detectLang() {
    const urlLang = new URLSearchParams(location.search).get('lang');
    if (urlLang && SUPPORTED.includes(urlLang)) return urlLang;

    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && SUPPORTED.includes(saved)) return saved;

    // Автоопределение по языку браузера
    const browserLang = (navigator.language || 'en').slice(0, 2).toLowerCase();
    return SUPPORTED.includes(browserLang) ? browserLang : DEFAULT;
  }

  // 2. Применение перевода к HTML
  function applyTranslations(lang) {
    const dict = window.LOCALES[lang] || {};

    // Текст внутри тегов
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.dataset.i18n;
      if (dict[key]) el.innerHTML = dict[key];
    });
    
    // Плейсхолдеры в инпутах
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.dataset.i18nPlaceholder;
      if (dict[key]) el.placeholder = dict[key];
    });
    
    // Атрибуты alt у картинок
    document.querySelectorAll('[data-i18n-alt]').forEach(el => {
      const key = el.dataset.i18nAlt;
      if (dict[key]) el.alt = dict[key];
    });

    // Меняем языковой атрибут страницы
    document.documentElement.lang = lang;
    
    // Обновляем кнопки переключателя (активная/неактивная)
    document.querySelectorAll('[data-lang-switch]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.langSwitch === lang);
    });
  }

  // 3. Смена языка
  function setLang(lang) {
    if (!SUPPORTED.includes(lang)) return;
    localStorage.setItem(STORAGE_KEY, lang);
    
    // Меняем URL и перезагружаем страницу,
    // чтобы hub.js загрузил базу на нужном языке
    const url = new URL(location.href);
    url.searchParams.set('lang', lang);
    location.href = url.toString();
  }

  // Глобальный объект, если понадобится вызвать из других скриптов
  window.i18n = { 
    setLang, 
    getLang: () => document.documentElement.lang,
    applyTranslations // <-- добавили, чтобы hub.js мог вызывать перевод
  };

  // 4. Запуск при загрузке страницы
  document.addEventListener('DOMContentLoaded', () => {
    const lang = detectLang();
    applyTranslations(lang);
  });

  // 5. Обработка кликов по переключателю
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-lang-switch]');
    if (btn) setLang(btn.dataset.langSwitch);
  });
})();