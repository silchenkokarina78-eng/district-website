async function loadClubsData() {
    try {
        const urlLang = new URLSearchParams(window.location.search).get('lang');
        let lang = (urlLang || localStorage.getItem('site_lang') || 'ru').toLowerCase().slice(0, 2);
        const fileName = (lang === 'en') ? 'database-en.json' : 'database-ru.json';
        console.log(`Загружаем базу для языка: ${lang} (${fileName})`);

        const response = await fetch(fileName);
        if (!response.ok) throw new Error('Ошибка загрузки: ' + response.status);
        
        const raw = await response.json();

        // ==========================================================
        // АДАПТАЦИЯ АНГЛИЙСКОЙ БАЗЫ (объекты по ID → массив spots)
        // ==========================================================
        if (lang === 'en' && raw.dubai && !Array.isArray(raw.dubai.spots)) {
            const city = raw.dubai;
            const spots = [];
            
            for (const key in city) {
                if (['cityName', 'country', 'desc', 'heroImage', 'spots', 'tag'].includes(key)) continue;
                const spot = city[key];
                if (spot && typeof spot === 'object' && spot.name) {
                    spot.id = key; // добавляем id внутрь объекта
                    spots.push(spot);
                }
            }
            city.spots = spots;
            
            // Сохраняем словарь тегов для перевода
            if (raw.tag) {
                window.TAG_TRANSLATIONS = raw.tag;
            }
        }

        
        hubsData = raw;
console.log('✅ Данные загружены:', hubsData);
console.log('🔍 lang:', lang, 'spots?', hubsData.dubai?.spots?.length);

        if (typeof initHub === 'function') {
            initHub(); 
        }
        
    } catch (error) {
        console.error('❌ Не удалось загрузить базу:', error);
    }
}
// ==========================================================================
// 2. СОСТОЯНИЕ ПРИЛОЖЕНИЯ И ИНИЦИАЛИЗАЦИЯ
// ==========================================================================
let currentCityKey = 'dubai';
let currentSport = 'all';
let currentCyclingSubType = 'route'; 
let currentSort = 'default';
let activeTagFilters = new Set();
let currentHub = null;
let isPassportActive = localStorage.getItem('district_passport_active') === 'true';

    // Вспомогательная функция для получения перевода с фолбэком
    function t(key, fallback = '') {
        const lang = window.i18n ? window.i18n.getLang() : 'ru';
        const dict = (window.LOCALES && window.LOCALES[lang]) || {};
        return dict[key] || fallback;
    }

    // Функция инициализации хаба (вызывается из loadClubsData)
    function initHub() {
        const cityNameEl = document.getElementById("hubCityName");
        if (!cityNameEl) return;

        try {
            const urlParams = new URLSearchParams(window.location.search);
            const cityParam = urlParams.get('city');
            currentCityKey = cityParam ? cityParam.trim().toLowerCase() : 'dubai';

            const sportParam = urlParams.get('sport');
            currentSport = sportParam ? sportParam.trim().toLowerCase() : 'all';

            console.log("ТЕКУЩИЙ СПОРТ:", currentSport); 

            if (!hubsData[currentCityKey]) {
                currentCityKey = 'dubai';
            }


    console.log('🔍 Перед currentHub: spots?', hubsData[currentCityKey]?.spots?.length);
    currentHub = hubsData[currentCityKey];


            console.log("ТЕКУЩИЙ ХАБ:", currentHub);

            // === ЛОКАЛИЗАЦИЯ ЗАГОЛОВКОВ ХАБА ===
            // Пытаемся взять перевод из LOCALES по ключу вида "hub.city.dubai"
            // Если ключа нет — используем данные из JSON (currentHub)
            const cityKey = `hub.city.${currentCityKey}`;
            const countryKey = `hub.country.${currentCityKey}`;
            const descKey = `hub.desc.${currentCityKey}`;

            // Приоритет: данные из JSON (currentHub) → перевод из LOCALES → fallback
cityNameEl.innerText = currentHub.cityName || t(cityKey, 'Dubai');

const countryEl = document.getElementById("hubCountry");
if (countryEl) countryEl.innerText = currentHub.country || t(countryKey, 'UAE');

const descEl = document.getElementById("hubCityDesc");
if (descEl) descEl.innerText = currentHub.desc || t(descKey, '');

            if (currentHub.heroImage) {
                document.body.style.backgroundImage = `
                    linear-gradient(to bottom, rgba(10, 10, 12, 0.65) 0px, rgba(10, 10, 12, 0.88) 420px, #0a0a0c 680px),
                    url('${currentHub.heroImage}')
                `;
            }

        // Заголовок вкладки тоже локализуем
        document.title = `${t('page.hub.title', 'District Hub')} — ${t(cityKey, currentHub.cityName)}`;

        // Новая функция для управления сортировкой
        function updateSortVisibility() {
            const spotSortSelect = document.getElementById("spotSortSelect");
            if (!spotSortSelect) return;

            const sortWrapper = spotSortSelect.closest('.sort-box-wrapper');
            const noSortSports = ['running', 'run', 'squash', 'бег', 'swimming', 'yoga'];

            if (noSortSports.includes(currentSport)) {
                if (sortWrapper) sortWrapper.style.setProperty('display', 'none', 'important');
                spotSortSelect.style.setProperty('display', 'none', 'important');
            } else {
                if (sortWrapper) sortWrapper.style.setProperty('display', 'block', 'important');
                spotSortSelect.style.setProperty('display', 'block', 'important');
            }
        }

        setActiveSportTab(currentSport);
        if (typeof renderSpots === 'function') renderSpots();
        if (typeof renderQuickTagsBar === 'function') renderQuickTagsBar();

    } catch (err) {
        console.error("Ошибка инициализации хаба:", err);
    }
}

// === СЛУШАТЕЛЬ СМЕНЫ ЯЗЫКА ===
// При переключении языка перерисовываем всё, что генерируется JS
document.addEventListener('langchange', () => {
    console.log('Language changed, re-rendering hub...');
    
    // 1. Обновляем заголовки (город, страна, описание)
    if (currentHub) {
        const cityKey = `hub.city.${currentCityKey}`;
        const countryKey = `hub.country.${currentCityKey}`;
        const descKey = `hub.desc.${currentCityKey}`;

        const cityNameEl = document.getElementById("hubCityName");
        if (cityNameEl) cityNameEl.innerText = t(cityKey, currentHub.cityName);

        const countryEl = document.getElementById("hubCountry");
        if (countryEl) countryEl.innerText = t(countryKey, currentHub.country);

        const descEl = document.getElementById("hubCityDesc");
        if (descEl) descEl.innerText = t(descKey, currentHub.desc);

         if (typeof loadClubsData === 'function') loadClubsData();
    }

    // 2. Перерисовываем карточки и теги (это будет в следующих частях)
    if (typeof renderSpots === 'function') renderSpots();
    if (typeof renderQuickTagsBar === 'function') renderQuickTagsBar();
    if (typeof renderFilters === 'function') renderFilters();

        // 3. Пересоздаём кастомный селект сортировки
    if (typeof refreshGlassSort === 'function') refreshGlassSort();
});
// ==========================================================================
// 3. ОБРАБОТЧИКИ СОБЫТИЙ (Запускаются, когда DOM готов)
// ==========================================================================

// Хелпер для принудительного применения переводов (например, после AJAX)
function applyTranslations() {
    const lang = window.i18n ? window.i18n.getLang() : 'ru';
    const dict = (window.LOCALES && window.LOCALES[lang]) || {};

    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.dataset.i18n;
        if (dict[key]) el.innerHTML = dict[key];
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.dataset.i18nPlaceholder;
        if (dict[key]) el.placeholder = dict[key];
    });

    // Для <option> внутри <select> — тоже обновим
    document.querySelectorAll('option[data-i18n]').forEach(el => {
        const key = el.dataset.i18n;
        if (dict[key]) el.textContent = dict[key];
    });
}

document.addEventListener("DOMContentLoaded", () => {
    // ВАЖНО: Сначала запускаем загрузку данных с GitHub
    // Если loadClubsData асинхронная (fetch), то после неё нужно перевести заголовки
    if (typeof loadClubsData === 'function') {
        const result = loadClubsData();
        // Если функция возвращает Promise — ждем её
        if (result && typeof result.then === 'function') {
            result.then(() => {
                // Данные загружены, initHub уже внутри, но заголовки могли остаться на русском
                applyTranslations();
            }).catch(err => console.error("Ошибка загрузки данных:", err));
        }
    }



    
    // Переключение табов видов спорта
    document.querySelectorAll("#sportTabs .sport-tab").forEach(tab => {
        tab.addEventListener("click", () => {
            document.querySelectorAll("#sportTabs .sport-tab").forEach(t => t.classList.remove("active"));
            tab.classList.add("active");
            currentSport = tab.getAttribute("data-sport") || "all";
            activeTagFilters.clear();
            if (typeof renderSpots === 'function') renderSpots();
        });
    });

    // Переключение подвкладок внутри Велоспорта
    document.querySelectorAll("#cyclingSubTabs .cycling-subtab").forEach(subTab => {
        subTab.addEventListener("click", () => {
            document.querySelectorAll("#cyclingSubTabs .cycling-subtab").forEach(t => t.classList.remove("active"));
            subTab.classList.add("active");
            currentCyclingSubType = subTab.getAttribute("data-subtype") || "route";
            activeTagFilters.clear();
            if (typeof renderSpots === 'function') renderSpots();
        });
    });

    // Живой поиск
    const spotSearchInput = document.getElementById("spotSearchInput");
    if (spotSearchInput) {
        spotSearchInput.addEventListener("input", () => {
            if (typeof renderSpots === 'function') renderSpots();
        });
    }

    // Сортировка (Рейтинг / Цена)
    const spotSortSelect = document.getElementById("spotSortSelect");
    if (spotSortSelect) {
        spotSortSelect.addEventListener("change", (e) => {
            currentSort = e.target.value;
            if (typeof renderSpots === 'function') renderSpots();
        });
    }

    // Кнопка "✕ Сбросить" в верхней панели
    const clearTagsBtn = document.getElementById("clearTagFilters");
    if (clearTagsBtn) {
        clearTagsBtn.addEventListener("click", () => {
            activeTagFilters.clear();
            if (typeof renderSpots === 'function') renderSpots();
        });
    }

    // Управление панелью "Все фильтры"
    const toggleBtn = document.getElementById("toggleAllFiltersBtn");
    const closeBtn = document.getElementById("closeAllFiltersBtn");
    const resetBtn = document.getElementById("drawerResetBtn");
    const panel = document.getElementById("allFiltersPanel");

    if (toggleBtn && panel) {
        toggleBtn.addEventListener("click", () => {
            const isOpen = panel.classList.toggle("open");
            toggleBtn.classList.toggle("active", isOpen);
        });
    }

    if (closeBtn && panel) {
        closeBtn.addEventListener("click", () => {
            panel.classList.remove("open");
            if (toggleBtn) toggleBtn.classList.remove("active");
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener("click", () => {
            activeTagFilters.clear();
            if (typeof renderSpots === 'function') renderSpots();
        });
    }

    // Закрытие модального окна Paywall
    const closePaywallBtn = document.getElementById("closePaywall");
    if (closePaywallBtn) {
        closePaywallBtn.addEventListener("click", () => {
            const modal = document.getElementById("paywallModal");
            if (modal) modal.classList.remove("active");
        });
    }
});

    // ==========================================================================
    // 3. ЕДИНЫЙ СЛОВАРЬ ЦВЕТОВ ПО СМЫСЛУ И ВИЗУАЛЬНЫМ АССОЦИАЦИЯМ
    // ==========================================================================
const tagStylesMap = {
    // 🟢 Доступ, свобода входа и природа (tag-green / tag-access)
    "Разовый вход": "tag-access",
    "Single entry": "tag-access",
    "Drop-in": "tag-access",
    "Без членства": "tag-access",
    "No membership": "tag-access",
    "No membership required": "tag-access",
    "Без контракта": "tag-access",
    "No contract": "tag-access",
    "Open Gym": "tag-access",
    "Бесплатно": "tag-green",
    "Free": "tag-green",
    "Бесплатный": "tag-green",
    "Открытый": "tag-green",
    "Outdoor": "tag-green",
    "Outdoors": "tag-green",
    "Открытый зал": "tag-green",
    "Open gym": "tag-green",
    "Открытый бассейн": "tag-green",
    "Outdoor pool": "tag-green",
    "На открытом воздухе": "tag-green",
    "Парк / Трейл": "tag-green",
    "Park / Trail": "tag-green",
    "Трава": "tag-green",
    "Grass": "tag-green",
    "МТБ / Трейл": "tag-green",
    "MTB / Trail": "tag-green",
    "Хатха / Айенгар": "tag-green",
    "Hatha / Iyengar": "tag-green",

    // ❄️ Вода, прохлада, лед и стекло (tag-ice)
    "Бассейн": "tag-ice",
    "Pool": "tag-ice",
    "50 м": "tag-ice",
    "50 m": "tag-ice",
    "25 м": "tag-ice",
    "25 m": "tag-ice",
    "Охлаждение": "tag-ice",
    "Cooling": "tag-ice",
    "Кондиционер": "tag-ice",
    "Air conditioning": "tag-ice",
    "Air-conditioned": "tag-ice",
    "У воды / пляж": "tag-ice",
    "Waterfront / beach": "tag-ice",
    "Waterfront / Beach": "tag-ice",
    "Набережная": "tag-ice",
    "Promenade": "tag-ice",
    "Открытая вода": "tag-ice",
    "Open water": "tag-ice",
    "Панорамный": "tag-ice",
    "Panoramic": "tag-ice",
    "Panoramic view": "tag-ice",
    "Стеклянная стена": "tag-ice",
    "Glass wall": "tag-ice",
    "Равнина": "tag-ice",
    "Flat": "tag-ice",

    // 🌊 Морская вода, поток и мягкие практики (tag-teal)
    "Морская вода / озон": "tag-teal",
    "Sea water / Ozone": "tag-teal",
    "Без справки": "tag-teal",
    "No certificate": "tag-teal",
    "Виньяса / Флоу": "tag-teal",
    "Vinyasa / Flow": "tag-teal",
    "Аэройога": "tag-teal",
    "Aerial yoga": "tag-teal",
    "Электровелосипеды": "tag-teal",
    "E-bikes": "tag-teal",
    "Язык занятий": "tag-teal",
    "Class language": "tag-teal",

    // 🟠 Покрытия кортов, ринг, железо и беговые дорожки (tag-terracotta)
    "Хард": "tag-terracotta",
    "Hard court": "tag-terracotta",
    "Грунт": "tag-terracotta",
    "Clay": "tag-terracotta",
    "Грунт / Тропа": "tag-terracotta",
    "Clay / Trail": "tag-terracotta",
    "Тартан / Резина": "tag-terracotta",
    "Tartan / Rubber": "tag-terracotta",
    "Стадион 400 м": "tag-terracotta",
    "400 m stadium": "tag-terracotta",
    "Ринг": "tag-terracotta",
    "Ring": "tag-terracotta",
    "Boxing ring": "tag-terracotta",
    "Тяжелые мешки": "tag-terracotta",
    "Heavy bags": "tag-terracotta",
    "Свободные веса": "tag-terracotta",
    "Free weights": "tag-terracotta",
    "Reformer": "tag-terracotta",
    "Мат (коврики)": "tag-terracotta",
    "Mats": "tag-terracotta",
    "Cadillac / Tower": "tag-terracotta",
    "Аштанга": "tag-terracotta",
    "Ashtanga": "tag-terracotta",
    "Шоссе": "tag-terracotta",
    "Highway": "tag-terracotta",
    "Шоссейники": "tag-terracotta",
    "Road bikes": "tag-terracotta",

    // 🟡 Энергия, жара, интенсив, время и еда (tag-amber)
    "24/7": "tag-amber",
    "Подогрев": "tag-amber",
    "Heated": "tag-amber",
    "Горячая йога": "tag-amber",
    "Hot yoga": "tag-amber",
    "HYROX / Кроссфит": "tag-amber",
    "HYROX / CrossFit": "tag-amber",
    "Фитнес-бокс": "tag-amber",
    "Fitness boxing": "tag-amber",
    "Велотрасса (без машин)": "tag-amber",
    "Bike track (no cars)": "tag-amber",
    "Грэвел / Грунт": "tag-amber",
    "Gravel / Dirt": "tag-amber",
    "Грэвел / МТБ": "tag-amber",
    "Gravel / MTB": "tag-amber",
    "Кафе": "tag-amber",
    "Cafe": "tag-amber",
    "Велокафе": "tag-amber",
    "Bike cafe": "tag-amber",

    // 💡 Свет (tag-light)
    "Освещение": "tag-light",
    "Floodlights": "tag-light",
    "Lighting": "tag-light",

    // 🔴 Боевые искусства, спарринги и тяжелый рельеф (tag-red)
    "Классический бокс": "tag-red",
    "Classic boxing": "tag-red",
    "Муай-тай / ММА": "tag-red",
    "Muay Thai / MMA": "tag-red",
    "Зона единоборств": "tag-red",
    "Martial arts zone": "tag-red",
    "Спарринги": "tag-red",
    "Sparring": "tag-red",
    "Работа на лапах": "tag-red",
    "Pad work": "tag-red",
    "Горы / Набор высоты": "tag-red",
    "Mountains / Elevation": "tag-red",

    // 🟣 Комьюнити, группы, релакс, спа и партнерские сети (tag-purple)
    "Сауна / спа": "tag-purple",
    "Sauna / spa": "tag-purple",
    "Sauna / Spa": "tag-purple",
    "Инь / Ресторатив": "tag-purple",
    "Yin / Restorative": "tag-purple",
    "Медитация / Саундхилинг": "tag-purple",
    "Meditation / Sound healing": "tag-purple",
    "ClassPass": "tag-purple",
    "Групповые программы": "tag-purple",
    "Group classes": "tag-purple",
    "Group programs": "tag-purple",
    "Мини-группы": "tag-purple",
    "Small groups": "tag-purple",
    "Открытые игры": "tag-purple",
    "Open matches": "tag-purple",
    "Open games": "tag-purple",
    "Открытые игры / группы": "tag-purple",
    "Open play / groups": "tag-purple",
    "Open games / groups": "tag-purple",
    "Открытые игры / Американо": "tag-purple",
    "Open matches / Americano": "tag-purple",
    "Open games / Americano": "tag-purple",
    "Поиск партнера": "tag-purple",
    "Partner search": "tag-purple",
    "Поиск партнера / Club Night": "tag-purple",
    "Partner search / Club Night": "tag-purple",
    "Беговой клуб": "tag-purple",
    "Run club": "tag-purple",
    "Running club": "tag-purple",
    "Групповые заезды": "tag-purple",
    "Group rides": "tag-purple",
    "Ковер": "tag-purple",
    "Carpet": "tag-purple",

    // 🌸 Женские зоны и программы (tag-women)
    "Только для женщин": "tag-women",
    "Ladies only": "tag-women",
    "Women only": "tag-women",
    "Женские часы / зона": "tag-women",
    "Ladies hours / zone": "tag-women",
    "Women's hours / zone": "tag-women",
    "Для беременных": "tag-women",
    "For pregnant": "tag-women",

    // 🔵 Навигация, спорт-форматы и персональная работа (tag-metro)
    "Рядом с метро": "tag-metro",
    "Near metro": "tag-metro",
    "Без светофоров": "tag-metro",
    "No traffic lights": "tag-metro",
    "Кольцевой": "tag-metro",
    "Loop": "tag-metro",
    "Корт 1 на 1": "tag-metro",
    "1-on-1 court": "tag-metro",
    "1v1 singles court": "tag-metro",
    "Парный корт": "tag-metro",
    "Doubles court": "tag-metro",
    "Спортивные дорожки": "tag-metro",
    "Sports tracks": "tag-metro",
    "Тренер / спарринг": "tag-metro",
    "Coach / sparring": "tag-metro",
    "Coach / Sparring": "tag-metro",
    "Тренер / Мастерс": "tag-metro",
    "Coach / Masters": "tag-metro",
    "Индивидуально": "tag-metro",
    "One-on-one": "tag-metro",
    "1-on-1 training": "tag-metro",
    "Байк-фит": "tag-metro",
    "Bike fit": "tag-metro",

    // ⚪ Базовый комфорт, крытые залы, прокат и быт (tag-comfort)
    "Крытый": "tag-comfort",
    "Indoor": "tag-comfort",
    "Крытый манеж": "tag-comfort",
    "Indoor arena": "tag-comfort",
    "Высокие потолки": "tag-comfort",
    "High ceilings": "tag-comfort",
    "Асфальт": "tag-comfort",
    "Asphalt": "tag-comfort",
    "Парковка": "tag-comfort",
    "Parking": "tag-comfort",
    "Душевые": "tag-comfort",
    "Showers": "tag-comfort",
    "Душ и локеры": "tag-comfort",
    "Showers & lockers": "tag-comfort",
    "Полотенца включены": "tag-comfort",
    "Towels included": "tag-comfort",
    "Полотенца / шапочки": "tag-comfort",
    "Towels / caps": "tag-comfort",
    "Носки / коврики выдают": "tag-comfort",
    "Socks / mats provided": "tag-comfort",
    "Коврики включены": "tag-comfort",
    "Mats included": "tag-comfort",
    "Прокат ракеток": "tag-comfort",
    "Racket rental": "tag-comfort",
    "Прокат экипировки": "tag-comfort",
    "Gear rental": "tag-comfort",
    "Прокат рядом": "tag-comfort",
    "Rental nearby": "tag-comfort",
    "Прокат шлема и педалей": "tag-comfort",
    "Helmet & pedal rental": "tag-comfort",
    "Веломастерская": "tag-comfort",
    "Bike workshop": "tag-comfort",
    "Магазин экипировки": "tag-comfort",
    "Gear shop": "tag-comfort",

    // 🏃 Для беговых маршрутов
    "Линейный": "tag-green",
    "Point-to-point": "tag-green",
    "Вдоль воды": "tag-green",
    "Waterfront": "tag-green",
    "Достопримечательности": "tag-green",
    "Landmarks": "tag-green",
    "Тихие улицы": "tag-green",
    "Quiet streets": "tag-green",
    "Парк": "tag-green",
    "Park": "tag-green",
    "Исторический центр": "tag-green",
    "Historic center": "tag-green"
};

    function getTagSemanticClass(tagText) {
        if (!tagText) return "tag-comfort";
        const cleanTag = tagText.trim();
        if (tagStylesMap[cleanTag]) return tagStylesMap[cleanTag];

        const lower = cleanTag.toLowerCase();
        for (const key in tagStylesMap) {
            if (key.toLowerCase() === lower) return tagStylesMap[key];
        }
        return "tag-comfort";
    }

    // === НОВАЯ ФУНКЦИЯ: Перевод тега на текущий язык ===
    // Ищет перевод по ключу `tag.${russianTag}` в LOCALES.
    // Если ключа нет — возвращает исходный текст (русский).
    function translateTag(tagText) {
        if (!tagText) return '';
        const lang = window.i18n ? window.i18n.getLang() : 'ru';
        const dict = (window.LOCALES && window.LOCALES[lang]) || {};
        // Ищем по ключу tag.Разовый вход, tag.Бассейн и т.д.
        return dict[`tag.${tagText}`] || tagText;
    }
// Двухуровневая конфигурация (Быстрый подбор + Категории в "Все фильтры")
const sportFiltersConfig = {
    all: {
        quick: ["Разовый вход", "Без членства", "Открытый", "Крытый", "Кондиционер", "24/7", "Только для женщин", "Рядом с метро"],
        categories: {
            "Доступ и оплата": ["Разовый вход", "Без членства", "Бесплатно", "ClassPass", "24/7", "Только для женщин"],
            "Пространство и климат": ["Открытый", "Крытый", "Кондиционер", "Освещение", "У воды / пляж"],
            "Сервис и локация": ["Язык занятий", "Сауна / спа", "Душевые", "Кафе", "Парковка", "Рядом с метро"]
        }
    },
    gym: {
        quick: ["Разовый вход", "Без контракта", "24/7", "Бассейн", "Сауна / спа", "HYROX / Кроссфит", "Только для женщин"],
        categories: {
            "Доступ": ["Разовый вход", "Без контракта", "24/7", "Только для женщин", "Женские часы / зона", "ClassPass"],
            "Зоны и тренировки": ["HYROX / Кроссфит", "Зона единоборств", "Свободные веса", "Групповые программы"],
            "Удобства и локация": ["Бассейн", "Сауна / спа", "Полотенца включены", "Душевые", "Парковка", "Рядом с метро"]
        }
    },

    tennis: {
        quick: ["Открытый", "Крытый", "Кондиционер", "Хард", "Грунт", "Без членства", "Прокат ракеток"],
        categories: {
            "Корт и климат": ["Открытый", "Крытый", "Кондиционер", "Освещение"],
            "Покрытие": ["Хард", "Грунт", "Трава", "Ковер"],
            "Доступ и формат": ["Без членства", "Бесплатный", "Открытые игры / группы", "Тренер / спарринг", "Прокат ракеток"]
        }
    },
    padel: {
        quick: ["Открытый", "Крытый", "Кондиционер", "Открытые игры", "Без членства", "Корт 1 на 1", "Прокат ракеток"],
        categories: {
            "Тип корта": ["Открытый", "Крытый", "Панорамный", "Корт 1 на 1", "Кондиционер", "Освещение", "Высокие потолки"],
            "Доступ и игра": ["Без членства", "Открытые игры / Американо", "Тренер / спарринг"],
            "Сервис": ["Прокат ракеток", "Душевые", "Кафе", "Парковка"]
        }
    },
    squash: {
        quick: ["Без членства", "Кондиционер", "Стеклянная стена", "Прокат ракеток", "Поиск партнера", "Тренер / спарринг"],
        categories: {
            "Корт": ["Стеклянная стена", "Парный корт", "Кондиционер"],
            "Доступ и формат": ["Без членства", "Поиск партнера / Club Night", "Тренер / спарринг"],
            "Сервис": ["Прокат ракеток", "Душевые", "Сауна / спа", "Парковка"]
        }
    },
    
    running: {
    quick: ["Набережная", "Парк", "Вдоль воды", "Круговой", "Освещение", "Достопримечательности"],
    categories: {
        "Формат маршрута": ["Линейный", "Круговой", "Туда-обратно"], 
        "Тип трассы": ["Набережная", "Парк", "Вдоль воды", "Тихие улицы", "Исторический центр"],
        "Покрытие и свет": ["Без светофоров", "Освещение", "Асфальт", "Плитка"],
        "Комьюнити и виды": ["Беговой клуб", "Панорамный вид", "Достопримечательности"]
    }
},
    swimming: {
        quick: ["Разовый вход", "50 м", "25 м", "Открытый", "Крытый", "Спортивные дорожки", "Без справки"],
        categories: {
            "Бассейн и вода": ["50 м", "25 м", "Открытый", "Крытый", "Спортивные дорожки", "Подогрев", "Охлаждение", "Морская вода / озон", "Открытая вода"],
            "Доступ и правила": ["Разовый вход", "Без справки", "Женские часы / зона"],
            "Сервис и тренировки": ["Полотенца / шапочки", "Сауна / спа", "Тренер / Мастерс"]
        }
    },
    pilates: {
        quick: ["Reformer", "Мат (коврики)", "Разовый вход", "Индивидуально", "Мини-группы", "Только для женщин"],
        categories: {
            "Направление и оборудование": ["Reformer", "Мат (коврики)", "Cadillac / Tower", "Для беременных"],
            "Формат и доступ": ["Разовый вход", "Индивидуально", "Мини-группы", "Только для женщин", "ClassPass"],
            "Сервис и язык": ["Язык занятий", "Душевые", "Носки / коврики выдают"]
        }
    },
    boxing: {
        quick: ["Разовый вход", "Ринг", "Работа на лапах", "Прокат экипировки", "Спарринги", "Муай-тай / ММА"],
        categories: {
            "Дисциплины и формат": ["Классический бокс", "Фитнес-бокс", "Муай-тай / ММА", "Работа на лапах", "Спарринги", "Open Gym"],
            "Оборудование и зал": ["Ринг", "Тяжелые мешки", "Кондиционер", "Открытый зал"],
            "Доступ и сервис": ["Разовый вход", "Прокат экипировки", "Только для женщин", "Душевые"]
        }
    },
    yoga: {
        quick: ["Разовый вход", "Горячая йога", "Виньяса / Флоу", "На открытом воздухе", "У воды / пляж", "Коврики включены"],
        categories: {
            "Направления": ["Виньяса / Флоу", "Хатха / Айенгар", "Аштанга", "Горячая йога", "Инь / Ресторатив", "Аэройога", "Медитация / Саундхилинг"],
            "Формат и локация": ["Разовый вход", "На открытом воздухе", "У воды / пляж", "Только для женщин", "Индивидуально", "ClassPass"],
            "Сервис и язык": ["Коврики включены", "Язык занятий", "Душевые"]
        }
    },
    cycling_route: {
        quick: ["Велотрасса (без машин)", "Шоссе", "Грэвел / Грунт", "МТБ / Трейл", "Освещение", "Велокафе", "Прокат рядом"],
        categories: {
            "Тип и покрытие": ["Велотрасса (без машин)", "Шоссе", "Грэвел / Грунт", "МТБ / Трейл", "Освещение"],
            "Рельеф и формат": ["Равнина", "Горы / Набор высоты", "Кольцевой"],
            "Инфраструктура": ["Велокафе", "Прокат рядом", "Душевые", "Парковка"]
        }
    },
    cycling_shop: {
        quick: ["Шоссейники", "Грэвел / МТБ", "Электровелосипеды", "Веломастерская", "Прокат шлема и педалей", "Групповые заезды"],
        categories: {
            "Велосипеды и прокат": ["Шоссейники", "Грэвел / МТБ", "Электровелосипеды", "Прокат шлема и педалей"],
            "Сервис и клуб": ["Веломастерская", "Байк-фит", "Магазин экипировки", "Групповые заезды"],
            "Удобства": ["Велокафе", "Парковка"]
        }
    }
};

function getActiveSportConfig() {
    const filterKey = currentSport === "cycling" ? `cycling_${currentCyclingSubType}` : currentSport;
    const rawConfig = sportFiltersConfig[filterKey] || sportFiltersConfig.all;
    const hasMetro = currentHub && currentHub.hasMetro !== false;
    const lang = window.i18n ? window.i18n.getLang() : 'ru';

    const mapCityTag = (tag) => {
        if (!hasMetro && tag === "Рядом с метро") return "Парковка";
        return tag;
    };

    // Переводим тег, если язык не русский
    const localizeTag = (tag) => {
        const mapped = mapCityTag(tag);
        return lang === 'ru' ? mapped : translateTag(mapped);
    };

    // Переводим название категории
    const localizeCat = (catName) => {
        return lang === 'ru' ? catName : translateFilterCategory(catName);
    };

    const quick = [...new Set(rawConfig.quick.map(localizeTag))];
    const categories = {};
    for (const [catName, tags] of Object.entries(rawConfig.categories)) {
        categories[localizeCat(catName)] = [...new Set(tags.map(localizeTag))];
    }

    return { quick, categories };
}

function setActiveSportTab(sport) {
    document.querySelectorAll("#sportTabs .sport-tab").forEach(tab => {
        tab.classList.toggle("active", tab.getAttribute("data-sport") === sport);
    });
    const cyclingSubBar = document.getElementById("cyclingSubTabs");
    if (cyclingSubBar) {
        cyclingSubBar.style.display = sport === "cycling" ? "flex" : "none";
    }
}

// === НОВАЯ ФУНКЦИЯ: Перевод названия категории фильтра ===
// Ищет перевод по ключу `filter.${catName}` в LOCALES.
// Если ключа нет — возвращает исходный текст (русский).
function translateFilterCategory(catName) {
    if (!catName) return '';
    const lang = window.i18n ? window.i18n.getLang() : 'ru';
    const dict = (window.LOCALES && window.LOCALES[lang]) || {};
    return dict[`filter.${catName}`] || catName;
}

function formatTextToBulletList(rawText) {
    if (!rawText) return "";
    const sentences = rawText
        .split(/\.\s+/)
        .map(s => s.trim().replace(/\.$/, ""))
        .filter(Boolean);

    return sentences.map(sentence => {
        const colonIdx = sentence.indexOf(":");
        if (colonIdx > 0 && colonIdx < 35) {
            const label = sentence.slice(0, colonIdx + 1);
            const rest = sentence.slice(colonIdx + 1);
            return `<li><strong>${label}</strong>${rest}.</li>`;
        }
        return `<li>${sentence}.</li>`;
    }).join("");
}

// === ОБНОВЛЕНО: sportLabels теперь берутся из LOCALES ===
// Фолбэк на русский, если ключа нет.
const sportLabels = {
    get gym() { return t('sport.gym', '🏋️‍♂️ Фитнес-зал'); },
    get padel() { return t('sport.padel', '🎾 Падел'); },
    get tennis() { return t('sport.tennis', '🥎 Теннис'); },
    get squash() { return t('sport.squash', '🎾 Сквош'); },
    get running() { return t('sport.running', '🏃‍♂️ Бег'); },
    get swimming() { return t('sport.swimming', '🏊‍♂️ Плавание'); },
    get pilates() { return t('sport.pilates', '🤸‍♀️ Пилатес'); },
    get boxing() { return t('sport.boxing', '🥊 Бокс'); },
    get yoga() { return t('sport.yoga', '🧘‍♀️ Йога'); },
    get cycling() { return t('sport.cycling', '🚴‍♂️ Велоспорт'); }
};





// ==========================================================================
// 4. РЕНДЕР ПАНЕЛИ ФИЛЬТРОВ, ПОДСЧЕТ ТЕГОВ И ОТРИСОВКА КАРТОЧЕК
// ==========================================================================

// Вспомогательная функция: собирает все теги карточки в нижнем регистре
function getSpotAllTagsLower(spot) {
    const allTags = [
        ...(Array.isArray(spot.tags) ? spot.tags : []),
        ...(Array.isArray(spot.filterTags) ? spot.filterTags : [])
    ];
    return allTags.map(t => t.toLowerCase().trim());
}

function doesSpotMatch(spot, searchQuery, tagsSet) {
    let matchesSport = (currentSport === "all" || spot.sport === currentSport);
    if (matchesSport && currentSport === "cycling") {
        const spotSubType = spot.subType || "route";
        matchesSport = (spotSubType === currentCyclingSubType);
    }
    if (!matchesSport) return false;

    const spotTagsLower = getSpotAllTagsLower(spot);

    if (tagsSet.size > 0) {
        for (let reqTag of tagsSet) {
            const reqLower = reqTag.toLowerCase().trim();
            if (!spotTagsLower.includes(reqLower)) {
                return false;
            }
        }
    }

    if (searchQuery) {
        const inName = spot.name && spot.name.toLowerCase().includes(searchQuery);
        const inDesc = spot.desc && spot.desc.toLowerCase().includes(searchQuery);
        const inDistrict = spot.district && spot.district.toLowerCase().includes(searchQuery);
        const inTags = spotTagsLower.some(t => t.includes(searchQuery));
        if (!inName && !inDesc && !inDistrict && !inTags) return false;
    }

    return true;
}

function getTagProjectedCount(tag, searchQuery) {
    if (!currentHub || !Array.isArray(currentHub.spots)) return 0;
    const testTags = new Set(activeTagFilters);
    testTags.add(tag);

    let count = 0;
    for (const spot of currentHub.spots) {
        if (doesSpotMatch(spot, searchQuery, testTags)) {
            count++;
        }
    }
    return count;
}

function alignClosedCardsByRow() {
    const columns = Array.from(document.querySelectorAll('.spots-column'));
    if (!columns.length) return;

    columns.forEach(col => {
        Array.from(col.children).forEach(card => {
            card.style.minHeight = '';
        });
    });

    if (window.innerWidth <= 768) return;

    const maxRows = Math.max(...columns.map(col => col.children.length));

    for (let rowIndex = 0; rowIndex < maxRows; rowIndex++) {
        const rowCards = columns
            .map(col => col.children[rowIndex])
            .filter(Boolean);

        const closedHeights = rowCards
            .filter(card => !card.querySelector('.spot-paywall-container.is-open'))
            .map(card => card.offsetHeight);

        if (closedHeights.length > 0) {
            const maxHeight = Math.max(...closedHeights);
            rowCards.forEach(card => {
                card.style.minHeight = `${maxHeight}px`;
            });
        }
    }
}

window.addEventListener('load', alignClosedCardsByRow);
window.addEventListener('resize', alignClosedCardsByRow);

// ==========================================================================
// КАСТОМНЫЙ СЕЛЕКТ СОРТИРОВКИ
// ==========================================================================
function initGlassSort() {
    const nativeSelect = document.getElementById("spotSortSelect");
    if (!nativeSelect || nativeSelect.dataset.customized) return;
    
    nativeSelect.dataset.customized = "true";
    nativeSelect.classList.add("hidden-native");

    const wrapper = document.createElement("div");
    wrapper.className = "custom-sort-ui";
    wrapper.id = "customSortUi"; // ID, чтобы потом пересоздавать

    const selectedOption = nativeSelect.options[nativeSelect.selectedIndex];

    wrapper.innerHTML = `
        <button type="button" class="custom-sort-btn">
            <span class="custom-sort-text">${selectedOption.text}</span>
            <svg class="custom-sort-arrow" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
        </button>
        <div class="custom-sort-menu">
            ${Array.from(nativeSelect.options).map((opt, idx) => `
                <div class="custom-sort-item ${idx === nativeSelect.selectedIndex ? 'active' : ''}" data-value="${opt.value}">
                    ${opt.text}
                </div>
            `).join("")}
        </div>
    `;

    nativeSelect.parentNode.insertBefore(wrapper, nativeSelect.nextSibling);

    const btn = wrapper.querySelector(".custom-sort-btn");
    const textSpan = wrapper.querySelector(".custom-sort-text");
    const items = wrapper.querySelectorAll(".custom-sort-item");

    btn.addEventListener("click", (e) => {
        e.stopPropagation();
        wrapper.classList.toggle("open");
    });

    items.forEach(item => {
        item.addEventListener("click", () => {
            items.forEach(i => i.classList.remove("active"));
            item.classList.add("active");
            textSpan.textContent = item.textContent.trim();

            nativeSelect.value = item.dataset.value;
            nativeSelect.dispatchEvent(new Event("change", { bubbles: true }));

            wrapper.classList.remove("open");
        });
    });

    document.addEventListener("click", (e) => {
        if (!wrapper.contains(e.target)) {
            wrapper.classList.remove("open");
        }
    });
}

// === НОВАЯ ФУНКЦИЯ: Пересоздание кастомного селекта при смене языка ===
function refreshGlassSort() {
    const nativeSelect = document.getElementById("spotSortSelect");
    if (!nativeSelect) return;
    
    const oldWrapper = document.getElementById("customSortUi");
    if (oldWrapper) oldWrapper.remove();
    
    // Сбрасываем флаг, чтобы initGlassSort пересоздал UI
    nativeSelect.dataset.customized = "";
    nativeSelect.classList.remove("hidden-native");
    
    initGlassSort();
}

// ==========================================================================
// РЕНДЕР ПАНЕЛИ ФИЛЬТРОВ
// ==========================================================================
function renderQuickTagsBar() {
    const container = document.getElementById("quickTagsFilter");
    const drawerGrid = document.getElementById("allFiltersCategories");
    if (!container || !currentHub) return;

    const cyclingSubBar = document.getElementById("cyclingSubTabs");
    if (cyclingSubBar) {
        cyclingSubBar.style.display = currentSport === "cycling" ? "flex" : "none";
    }

    const searchInput = document.getElementById("spotSearchInput");
    const searchQuery = searchInput ? searchInput.value.toLowerCase().trim() : "";

    const config = getActiveSportConfig();
    const isPanelOpen = document.getElementById("allFiltersPanel")?.classList.contains("open") ||
        document.getElementById("toggleAllFiltersBtn")?.classList.contains("active");

    // 1. Рендер строки "Быстрый подбор"
    if (isPanelOpen) {
        container.innerHTML = `<span class="quick-tags-label">${t('hub.allParams', 'Все параметры фильтрации:')}</span>`;
    } else {
        let quickHTML = `<span class="quick-tags-label">${t('hub.quickPick', 'Быстрый подбор:')}</span>`;
        config.quick.forEach(tag => {
            const isActive = activeTagFilters.has(tag);
            const count = getTagProjectedCount(tag, searchQuery);
            if (count === 0 && !isActive) return;

            const cls = getTagSemanticClass(tag);
            quickHTML += `
                <button type="button" class="filter-tag-pill ${cls} ${isActive ? 'active' : ''}" data-tag="${tag}">
                    ${translateTag(tag)}
                </button>
            `;
        });
        container.innerHTML = quickHTML;
    }

    // 2. Рендер категорий внутри панели "Все фильтры"
    if (drawerGrid) {
        let drawerHTML = "";
        for (const [categoryName, tagsList] of Object.entries(config.categories)) {
            let pillsHTML = "";
            tagsList.forEach(tag => {
                const isActive = activeTagFilters.has(tag);
                const count = getTagProjectedCount(tag, searchQuery);

                if (count === 0 && !isActive) return;

                const cls = getTagSemanticClass(tag);
                pillsHTML += `
                    <button type="button" 
                            class="filter-tag-pill ${cls} ${isActive ? 'active' : ''}" 
                            data-tag="${tag}">
                        ${translateTag(tag)} <span class="tag-count">${count}</span>
                    </button>
                `;
            });

            if (pillsHTML) {
                drawerHTML += `
                    <div class="filter-category-group">
                        <div class="filter-category-title">${translateFilterCategory(categoryName)}</div>
                        <div class="filter-category-pills">${pillsHTML}</div>
                    </div>
                `;
            }
        }
        drawerGrid.innerHTML = drawerHTML;
    }

    // 3. Счетчик и кнопка сброса
    const badge = document.getElementById("activeFiltersBadge");
    const clearBtn = document.getElementById("clearTagFilters");
    const activeCount = activeTagFilters.size;

    if (badge) {
        badge.textContent = activeCount;
        badge.style.display = activeCount > 0 ? "inline-flex" : "none";
    }
    if (clearBtn) {
        clearBtn.style.display = activeCount > 0 ? "inline-flex" : "none";
    }

    // 4. Обработчики клика
    document.querySelectorAll(".filter-tag-pill[data-tag]").forEach(btn => {
        btn.addEventListener("click", () => {
            toggleTagFilter(btn.getAttribute("data-tag"));
        });
    });
}

function toggleTagFilter(tag) {
    if (activeTagFilters.has(tag)) {
        activeTagFilters.delete(tag);
    } else {
        activeTagFilters.add(tag);
    }
    renderQuickTagsBar();
    renderSpots();
}











// ==========================================================================
// КАСТОМНЫЙ СЕЛЕКТ СОРТИРОВКИ (Красивая кнопка)
// ==========================================================================
function initGlassSort() {
    const nativeSelect = document.getElementById("spotSortSelect");
    
    // Если селекта нет, или он уже обернут (dataset.customized), выходим
    if (!nativeSelect || nativeSelect.dataset.customized) return;
    nativeSelect.dataset.customized = "true";

    nativeSelect.classList.add("hidden-native");

    const wrapper = document.createElement("div");
    wrapper.className = "custom-sort-ui";

    const selectedOption = nativeSelect.options[nativeSelect.selectedIndex];

    wrapper.innerHTML = `
        <button type="button" class="custom-sort-btn">
            <span class="custom-sort-text">${selectedOption.text}</span>
            <svg class="custom-sort-arrow" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
        </button>
        <div class="custom-sort-menu">
            ${Array.from(nativeSelect.options).map((opt, idx) => `
                <div class="custom-sort-item ${idx === nativeSelect.selectedIndex ? 'active' : ''}" data-value="${opt.value}">
                    ${opt.text}
                </div>
            `).join("")}
        </div>
    `;

    nativeSelect.parentNode.insertBefore(wrapper, nativeSelect.nextSibling);

    const btn = wrapper.querySelector(".custom-sort-btn");
    const textSpan = wrapper.querySelector(".custom-sort-text");
    const items = wrapper.querySelectorAll(".custom-sort-item");

    btn.addEventListener("click", (e) => {
        e.stopPropagation();
        wrapper.classList.toggle("open");
    });

    items.forEach(item => {
        item.addEventListener("click", () => {
            items.forEach(i => i.classList.remove("active"));
            item.classList.add("active");
            textSpan.textContent = item.textContent.trim();

            nativeSelect.value = item.dataset.value;
            nativeSelect.dispatchEvent(new Event("change", { bubbles: true }));

            wrapper.classList.remove("open");
        });
    });

    document.addEventListener("click", (e) => {
        if (!wrapper.contains(e.target)) {
            wrapper.classList.remove("open");
        }
    });
}









function renderSpots() {
    const grid = document.getElementById("spotsGrid");
    const countText = document.getElementById("spotsCountText");
    if (!grid || !currentHub) return;

    const searchInput = document.getElementById("spotSearchInput");
    const searchQuery = searchInput ? searchInput.value.toLowerCase().trim() : "";

    // Синхронизируем счетчики на тегах при живом поиске
    renderQuickTagsBar();

    // 1. Фильтрация
    let filteredSpots = currentHub.spots.filter(spot => doesSpotMatch(spot, searchQuery, activeTagFilters));

    // 2. Сортировка
   // Вело-маршруты рендерим отдельно, бег — ещё более отдельно
const isRouteItem = (item) => item.sport === "cycling" && (item.subType || "route") === "route";
const isRunningItem = (item) => item.sport === "running";

    if (currentSort === "rating-desc") {
        filteredSpots.sort((a, b) => {
            if (isRouteItem(a) !== isRouteItem(b)) return isRouteItem(a) ? 1 : -1;
            return (parseFloat(b.rating) || 0) - (parseFloat(a.rating) || 0);
        });
    } else if (currentSort === "price-asc") {
        filteredSpots.sort((a, b) => {
            if (isRouteItem(a) !== isRouteItem(b)) return isRouteItem(a) ? 1 : -1;
            return (a.priceLevel ? a.priceLevel.length : 99) - (b.priceLevel ? b.priceLevel.length : 99);
        });
    } else if (currentSort === "price-desc") {
        filteredSpots.sort((a, b) => {
            if (isRouteItem(a) !== isRouteItem(b)) return isRouteItem(a) ? 1 : -1;
            return (b.priceLevel ? b.priceLevel.length : 0) - (a.priceLevel ? a.priceLevel.length : 0);
        });
    }
if (countText) {
    countText.innerText = `${t('hub.shownCount', 'Показано локаций:')} ${filteredSpots.length}`;
}
    grid.innerHTML = "";

    if (filteredSpots.length === 0) {
        grid.innerHTML = `<div class="no-results" style="grid-column: 1/-1; text-align: center; padding: 48px 20px; color: var(--text-muted);">Локаций по выбранным параметрам не найдено. Попробуйте сбросить фильтры или изменить запрос.</div>`;
        return;
    }

        // 3. Генерация HTML карточек
    filteredSpots.forEach((spot, index) => { // 1. ДОБАВЛЯЕМ , index
        
        const isRoute = isRouteItem(spot);
        const card = document.createElement("article");
        card.className = isRoute ? "spot-card spot-card-route" : "spot-card";

        // Бейджи в шапке (для залов — цена и рейтинг)
        const sportBadge = isRoute
            ? (spot.sport === "cycling" ? "🗺️ Веломаршрут" : "🏃‍♂️ Беговой маршрут")
            : (sportLabels[spot.sport] || "⚡ Спорт");

        // Универсальная валюта ($ вместо €)
        const formattedPrice = spot.priceLevel ? spot.priceLevel.replace(/€/g, "$") : "";
        const priceBadgeHTML = formattedPrice
            ? `<span class="badge-price" title="${isRoute ? 'Дистанция маршрута' : 'Уровень цен'}">${formattedPrice}</span>`
            : "";

        const ratingBadgeHTML = spot.rating
            ? `<div class="spot-rating-badge"><span class="star-icon">★</span> ${spot.rating}</div>`
            : "";

       const mapLinkHTML = spot.mapUrl
    ? `<a href="${spot.mapUrl}" target="_blank" rel="noopener" class="spot-map-btn" title="${isRoute ? t('map.title.start', 'Открыть точку старта на карте') : t('map.title.point', 'Открыть точку на карте')}">${isRoute ? t('map.btn.start', '🚩 Старт ↗') : t('map.btn.point', '📍 Карта ↗')}</a>`
    : "";

        let metaHTML = "";
        if (spot.district || spot.hours) {
            metaHTML = `
                <div class="spot-meta-block">
                    ${spot.district ? `<div class="spot-meta-line"><span class="meta-dot">•</span><span class="meta-text">${spot.district}</span></div>` : ""}
                    ${spot.hours ? `<div class="spot-meta-line"><span class="meta-dot">•</span><span class="meta-text">${spot.hours}</span></div>` : ""}
                </div>
            `;
        }

        // Выводим на карточке максимум 4 главных тега (без mapCardTagToFilter)
        let tagsHTML = "";
        if (Array.isArray(spot.tags) && spot.tags.length > 0) {
            const visibleTags = spot.tags.slice(0, 4);
            tagsHTML = `
                <div class="spot-tags-list">
                    ${visibleTags.map(tag => {
                const colorClass = getTagSemanticClass(tag);
                const displayLabel = (tag === "Язык занятий" && spot.languages)
                    ? `🗣️ ${spot.languages}`
                    : tag;
                return `<button type="button" class="spot-tag ${colorClass}" onclick="toggleTagFilter('${tag.replace(/'/g, "\\'")}')">${displayLabel}</button>`;
            }).join("")}
                </div>
            `;
        }

       const teaserText = spot.paywallTeaser || (isRoute ? "GPX-трек + Точки с водой, душем и парковкой" : "Формат цен + Правила входа для туристов");
        
        // 2. ПОЛНОСТЬЮ ЗАМЕНЯЕМ старую строку isCurrentlyLocked на эти три:
        const isFreePreview = index < 3; 
        const isUnlocked = isPassportActive || isFreePreview; 
        const isCurrentlyLocked = spot.isLocked && !isUnlocked; 

        const lockIcon = isCurrentlyLocked
            ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>`
            : `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 9.9-1"></path></svg>`;
        const pricesBullets = formatTextToBulletList(spot.exactPrices);
        const hackBullets = formatTextToBulletList(spot.hack);

        // 1. Очищаем лишние префиксы (включая "Тел / WhatsApp:")
        const rawContactsClean = (spot.contacts || "")
            .replace(/\s*[·—-]\s*(?:Помощь|Запись|Актуальный).*$/i, '')
            .replace(/(?:Тел\s*\/\s*WhatsApp|Тел|Телефон|почта|Email|соцсети|Instagram|WhatsApp|Сайт):\s*/gi, '');

        // 2. Векторные иконки с индивидуальными цветами
        const icons = {
            wa: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#34D399" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>`,
            ig: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#F472B6" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>`,
            email: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FBBF24" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>`,
            phone: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#38BDF8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>`,
            web: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#818CF8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>`,
            route: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FBBF24" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"></polygon><line x1="9" y1="3" x2="9" y2="18"></line><line x1="15" y1="6" x2="15" y2="21"></line></svg>`
        };        // 3. Собираем компактные кнопки с короткими названиями (ссылки зашиты внутри)
        const contactChips = rawContactsClean
            .split(/[,·]/)
            .map(item => item.trim())
            .filter(Boolean)
            .map(item => {
                // WhatsApp
                if (/wa\.me\//i.test(item)) {
                    const url = item.startsWith('http') ? item : "https://" + item;
                    return `<a href="${url}" target="_blank" rel="noopener" class="contact-pill pill-wa">${icons.wa}<span class="pill-val">WhatsApp</span></a>`;
                }
                // Instagram (@username спрятан в ссылку)
                if (item.startsWith('@')) {
                    const username = item.slice(1).trim();
                    const fullUrl = new URL(username, 'https://instagram.com').href;
                    return '<a href="' + fullUrl + '" target="_blank" rel="noopener" class="contact-pill pill-ig">' + icons.ig + '<span class="pill-val">Instagram</span></a>';
                }


                // Email (адрес спрятан в mailto:)
                if (item.includes('@') && item.includes('.')) {
                    return `<a href="mailto:${item}" class="contact-pill pill-email">${icons.email}<span class="pill-val">Почта</span></a>`;
                }
                // Телефон (номер спрятан в tel:)
                if (/^\+[\d\s()-]{7,}$/.test(item)) {
                    const cleanTel = item.replace(/[\s()-]/g, '');
                    return `<a href="tel:${cleanTel}" class="contact-pill pill-phone">${icons.phone}<span class="pill-val">Телефон</span></a>`;
                }

                // GPS-трек (Strava, Komoot, Garmin, AllTrails или .gpx файл)
                if (/(strava\.com|komoot\.com|garmin\.com|alltrails\.com|\.gpx)/i.test(item)) {
                    const url = item.startsWith('http') ? item : "https://" + item;
                    return `<a href="${url}" target="_blank" rel="noopener" class="contact-pill pill-email">${icons.route}<span class="pill-val">GPX-трек</span></a>`;
                }

                // Сайт (домен спрятан в ссылку)
                if (/[a-zA-Z0-9.-]+\.[a-z]{2,}/.test(item)) {
                    const url = item.startsWith('http') ? item : "https://" + item;
                    return `<a href="${url}" target="_blank" rel="noopener" class="contact-pill pill-web">${icons.web}<span class="pill-val">Сайт</span></a>`;
                }
                return `<span class="contact-pill"><span class="pill-val">${item}</span></span>`;
            })
            .join('');



        // 3. Умная кнопка действия: поиск напарника (Telegram) или вопрос ИИ-гиду (ai-guide.html)
        const cityTitle = currentHub ? currentHub.cityName : "городе";

        const partnerSportsMap = {
            padel: "падела",
            tennis: "большого тенниса",
            squash: "сквоша",
            boxing: "бокса (спарринга)"
        };
        const isPartnerSport = Boolean(partnerSportsMap[spot.sport]);
        const sportGenitive = partnerSportsMap[spot.sport] || "";

        const assistantBtnText = isPartnerSport
            ? "Найти напарника · " + cityTitle
            : "Спросить ИИ-гида · " + cityTitle;

        const tgMessage = "Привет! Хочу найти напарника для " + sportGenitive + " в г. " + cityTitle + " через ассистента District.";
        const aiUrl = "ai-guide.html?city=" + encodeURIComponent(currentCityKey) + "&spot=" + encodeURIComponent(spot.name);

        const actionHref = isPartnerSport
            ? "https://t.me" + encodeURIComponent("https://district.sport") + "&text=" + encodeURIComponent(tgMessage)
            : aiUrl;

        const targetAttr = isPartnerSport ? 'target="_blank" rel="noopener"' : "";

        const clickableContacts = `
            <div class="contacts-pills-grid">${contactChips}</div>
            <a href="${actionHref}" ${targetAttr} class="assistant-action-banner">
                <div class="assistant-btn-left">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                    <span>${assistantBtnText}</span>
                </div>
                <span class="assistant-arrow">→</span>
            </a>
        `;

        const drawerIcons = {
            price: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"></rect><circle cx="12" cy="12" r="2"></circle><path d="M6 12h.01M18 12h.01"></path></svg>`,
            hack: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6"></path><path d="M10 22h4"></path><path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"></path></svg>`,
            contact: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>`,
            unlock: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 9.9-1"></path></svg>`,
        
        
    // Новые иконки для бега (строгие, в стиле остального дизайна)
    start: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>`,
    route: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"></polygon><line x1="9" y1="3" x2="9" y2="18"></line><line x1="15" y1="6" x2="15" y2="21"></line></svg>`,
    water: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"></path></svg>`,
    clock: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`,
    coffee: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8h1a4 4 0 0 1 0 8h-1"></path><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path><line x1="6" y1="1" x2="6" y2="4"></line><line x1="10" y1="1" x2="10" y2="4"></line><line x1="14" y1="1" x2="14" y2="4"></line></svg>`,
    gpx: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>`
        };

        // Заголовки секций внутри Paywall адаптируются под маршрут или зал
        const section1Title = isRoute 
    ? t('paywall.section1.route', 'Трек и прокат у старта') 
    : t('paywall.section1.venue', 'Формат цен');
const section2Title = isRoute 
    ? t('paywall.section2.route', 'Логистика и советы') 
    : t('paywall.section2.venue', 'Правила входа');
const section3Title = isRoute 
    ? t('paywall.section3.route', 'GPX-трек и ссылки') 
    : t('paywall.section3.venue', 'Контакты');
const lockedHintText = isRoute
    ? t('paywall.hint.route', 'Откройте GPX-трек, точки воды, душа и прокат на старте')
    : t('paywall.hint.venue', 'Откройте формат подписок, обход контрактов и правила входа');
        let drawerContentHTML = "";
        if (isCurrentlyLocked) {
            drawerContentHTML = `
                <div class="paywall-locked-view">
                    <div class="blurred-insights-list" aria-hidden="true">
                        <div class="insight-item">
                            <span class="insight-bullet">${isRoute ? '🗺️' : '💶'}</span>
                            <div class="insight-text"><strong>${section1Title}:</strong> ${isRoute ? 'Прямая ссылка на трек в Strava и тарифы проката на старте...' : 'Разовый Day Pass или месячный тариф без контракта...'}</div>
                        </div>
                        <div class="insight-item">
                            <span class="insight-bullet">💡</span>
                            <div class="insight-text"><strong>${section2Title}:</strong> ${isRoute ? 'Где оставить вещи, бесплатный душ и оптимальное время старта...' : 'Правила прохода через охрану, парковка и полотенца...'}</div>
                        </div>
                        <div class="insight-item">
                            <span class="insight-bullet">${isRoute ? '🔗' : '📞'}</span>
                            <div class="insight-text"><strong>${section3Title}:</strong> ${isRoute ? 'GPX-файл · Сайт проката · WhatsApp...' : 'WhatsApp · Instagram · Сайт клуба'}</div>
                        </div>
                    </div>

                    <div class="paywall-cta-overlay">
                        <p class="cta-hint">${lockedHintText}</p>
                        <button type="button" class="btn-unlock-passport" onclick="openPaywall()">
                            ${drawerIcons.unlock} Открыть по Паспорту (от $9)
                        </button>
                    </div>
                </div>
            `;
        } else {
            drawerContentHTML = `
                <div class="paywall-unlocked-view">
                    <div class="structured-insights-list">
                        ${pricesBullets ? `
                        <details class="insight-accordion" open>
                            <summary class="insight-accordion-header">
                                <span class="insight-badge badge-price-info">${drawerIcons.price} ${section1Title}</span>
                                <span class="accordion-chevron">▾</span>
                            </summary>
                            <div class="insight-accordion-body">
                                <ul class="insight-sublist">${pricesBullets}</ul>
                            </div>
                        </details>` : ""}

                        ${hackBullets ? `
                        <details class="insight-accordion">
                            <summary class="insight-accordion-header">
                                <span class="insight-badge badge-hack-info">${drawerIcons.hack} ${section2Title}</span>
                                <span class="accordion-chevron">▾</span>
                            </summary>
                            <div class="insight-accordion-body">
                                <ul class="insight-sublist">${hackBullets}</ul>
                            </div>
                        </details>` : ""}

                        ${spot.contacts ? `
                        <details class="insight-accordion">
                            <summary class="insight-accordion-header">
                                <span class="insight-badge badge-contact-info">${drawerIcons.contact} ${section3Title}</span>
                                <span class="accordion-chevron">▾</span>
                            </summary>
                            <div class="insight-accordion-body">
                                <span class="insight-value">${clickableContacts}</span>
                            </div>
                        </details>` : ""}
                    </div>
                </div>
            `;
        }








        
        // ==========================================
        // 🏃‍♂️ РЕНДЕР БЕГОВОГО МАРШРУТА
        // ==========================================
        if (isRunningItem(spot)) {
            
            // 1. Обрезаем дистанцию до километров (убираем "· Линейный")
            const distanceOnly = spot.distanceFormat ? spot.distanceFormat.split('·')[0].trim() : '—';

            // 2. Сетка теперь из 2 ячеек (Дистанция и Рельеф)
            const runningMetricsHTML = `
                <div class="running-metrics-grid">
                    <div class="running-metric running-metric--distance">
                        <span class="running-metric-label">${t('running.metric.distance', 'Дистанция')}</span>
                        <span class="running-metric-value">${distanceOnly}</span>
                    </div>
                    <div class="running-metric running-metric--terrain">
                        <span class="running-metric-label">${t('running.metric.terrain', 'Рельеф')}</span>
                        <span class="running-metric-value">${spot.terrain || '—'}</span>
                    </div>
                </div>
            `;

            // 3. Достопримечательности
            const landmarksHTML = Array.isArray(spot.landmarks) && spot.landmarks.length
                ? `<div class="running-landmarks">${spot.landmarks.map(l => `<span class="running-landmark-item">${l}</span>`).join('')}</div>`
                : '';



            // --- Paywall для бега ---
            let runningDrawerHTML = '';
            if (isCurrentlyLocked) {
                runningDrawerHTML = `
                    <div class="paywall-locked-view">
                        <div class="blurred-insights-list" aria-hidden="true">
                            <div class="insight-item">
                                <span class="insight-bullet">${drawerIcons.start}</span>
                                <div class="insight-text"><strong>${t('running.locked.start', 'Точка старта:')}</strong> ${spot.startPoint ? spot.startPoint.slice(0, 60) + '...' : t('running.locked.startFallback', 'Точный вход и как вернуться...')}</div>
                            </div>
                            <div class="insight-item">
                                <span class="insight-bullet">${drawerIcons.route}</span>
                                <div class="insight-text"><strong>${t('running.locked.route', 'Маршрут по км:')}</strong> ${spot.routeByKm?.length || 0} ${t('running.locked.routeFallback', 'контрольных точек с фото и развилками...')}</div>
                            </div>
                            <div class="insight-item">
                                <span class="insight-bullet">${drawerIcons.water}</span>
                                <div class="insight-text"><strong>${t('running.locked.water', 'Вода / WC / вещи:')}</strong> ${spot.amenities ? spot.amenities.slice(0, 60) + '...' : t('running.locked.waterFallback', 'Где фонтанчики, туалеты и душевые...')}</div>
                            </div>
                        </div>
                        <div class="paywall-cta-overlay">
                            <p class="cta-hint">${t('running.locked.ctaHint', 'Откройте точку старта, маршрут по км и GPX-трек')}</p>
                           <button type="button" class="btn-unlock-passport" onclick="openPaywall()">
    ${drawerIcons.unlock} ${t('running.locked.unlockBtn', 'Открыть по Паспорту (от $9)')}
</button>
                        </div>
                    </div>
                `;
            } else {
                // Утилита для разбивки текста на список (если он слитный)
                const formatToBullets = (text) => {
                    if (!text) return '';
                    // Разбиваем по точкам с запятой, точкам или переносам строк
                    const items = text.split(/(?:\s*·\s*|\.\s+|;\s+)/).map(s => s.trim()).filter(Boolean);
                    return `<ul class="running-list">${items.map(i => `<li>${i}</li>`).join('')}</ul>`;
                };

                const routeByKmHTML = Array.isArray(spot.routeByKm) && spot.routeByKm.length
                    ? spot.routeByKm.map(p => `
                        <div class="running-route-point">
                            <span class="running-route-km">${p.km === 'finish' ? t('running.finish', 'Финиш') : p.km + ' ' + t('running.km', 'км')}</span>
                            <span class="running-route-text">${p.text}</span>
                        </div>
                    `).join('')
                    : '';

                runningDrawerHTML = `
                    <div class="paywall-unlocked-view">
                        <div class="structured-insights-list">
                            <details class="insight-accordion" open>
                                <summary class="insight-accordion-header">
                                    <span class="insight-badge badge-price-info">${drawerIcons.start} ${t('running.unlocked.start', 'Точка старта и возврат')}</span>
                                    <span class="accordion-chevron">▾</span>
                                </summary>
                                <div class="insight-accordion-body">
                                    ${formatToBullets(spot.startPoint)}
                                </div>
                            </details>

                            <details class="insight-accordion" open>
                                <summary class="insight-accordion-header">
                                    <span class="insight-badge badge-hack-info">${drawerIcons.route} ${t('running.unlocked.route', 'Маршрут по километрам')}</span>
                                    <span class="accordion-chevron">▾</span>
                                </summary>
                                <div class="insight-accordion-body">
                                    <div class="running-route-list">${routeByKmHTML}</div>
                                </div>
                            </details>

                            <details class="insight-accordion">
                                <summary class="insight-accordion-header">
                                    <span class="insight-badge badge-contact-info">${drawerIcons.water} ${t('running.unlocked.water', 'Вода, WC и вещи')}</span>
                                    <span class="accordion-chevron">▾</span>
                                </summary>
                                <div class="insight-accordion-body">
                                    ${formatToBullets(spot.amenities)}
                                </div>
                            </details>

                            <details class="insight-accordion">
                                <summary class="insight-accordion-header">
                                    <span class="insight-badge badge-price-info">${drawerIcons.clock} ${t('running.unlocked.recommendations', 'Рекомендации')}</span>
                                    <span class="accordion-chevron">▾</span>
                                </summary>
                                <div class="insight-accordion-body">
                                    ${formatToBullets(spot.recommendations)}
                                </div>
                            </details>

                            <details class="insight-accordion">
                                <summary class="insight-accordion-header">
                                    <span class="insight-badge badge-hack-info">${drawerIcons.coffee} ${t('running.unlocked.reward', 'Награда на финише')}</span>
                                    <span class="accordion-chevron">▾</span>
                                </summary>
                                <div class="insight-accordion-body">
                                    ${formatToBullets(spot.finishReward)}
                                </div>
                            </details>

                            <details class="insight-accordion">
                                <summary class="insight-accordion-header">
                                    <span class="insight-badge badge-contact-info">${drawerIcons.gpx} ${t('running.unlocked.downloadGpx', 'Скачать GPX-трек')}</span>
                                    <span class="accordion-chevron">▾</span>
                                </summary>
                                <div class="insight-accordion-body">
                                    <a href="${spot.trackerLink || '#'}" target="_blank" rel="noopener" class="running-tracker-btn">
    ${drawerIcons.gpx} ${t('running.unlocked.openTrack', 'Открыть трек')}
</a>
                                </div>
                            </details>
                        </div>
                    </div>
                `;
            }

            card.innerHTML = `
                <div class="spot-card-header">
                    <div class="spot-badges-left">
                       <span class="badge-atmosphere">${spot.atmosphereBadge || t('running.badge.running', '🏃 Бег')}</span>
<span class="badge-cost">${spot.costNote || t('running.badge.free', 'Бесплатно')}</span>
                    </div>
                    ${mapLinkHTML}
                </div>

                <div class="spot-card-body">
                    <div class="spot-title-row">
                        <h3 class="spot-title">${spot.name}</h3>
                    </div>
                    ${runningMetricsHTML}
                    <p class="spot-desc">${spot.desc}</p>
                    ${landmarksHTML}
                    ${tagsHTML}
                </div>

                <div class="spot-paywall-container">
                    <button type="button" class="paywall-trigger-btn" onclick="toggleSpotPaywall(this)">
                        <div class="trigger-info">
                            <span class="trigger-lock">${lockIcon}</span>
                            <span class="trigger-title">${teaserText}</span>
                        </div>
                        <span class="trigger-chevron">▾</span>
                    </button>
                    <div class="paywall-drawer">
                        ${runningDrawerHTML}
                    </div>
                </div>
            `;
            
                       // Добавляем карточку в сетку
            grid.appendChild(card);

            // Внутри карточки бега одновременно открыт только 1 пункт (.insight-accordion)
            const runningAccordions = card.querySelectorAll('.insight-accordion');
            runningAccordions.forEach(targetDetail => {
                targetDetail.addEventListener('toggle', () => {
                    if (targetDetail.open) {
                        runningAccordions.forEach(otherDetail => {
                            if (otherDetail !== targetDetail) {
                                otherDetail.open = false;
                            }
                        });
                    }
                });
            });

            // Переходим к следующей карточке
            return;
        }











        // ==========================================
        // КОНЕЦ РЕНДЕРА БЕГА
        // ==========================================

        if (isRoute) {
            const parts = String(spot.rating || "").split('·').map(s => s.trim()).filter(Boolean);
            const levelText = parts[0] || t('route.level.any', 'Любой уровень');
const elevText = parts[1] || t('route.terrain.flat', 'Плоский');

            card.innerHTML = `
                <div class="spot-card-header">
                    <div class="spot-badges-left">
                        <span class="badge-type">${sportBadge}</span>
                    </div>
                    ${mapLinkHTML}
                </div>

                <div class="spot-card-body">
                    <div class="spot-title-row">
                        <h3 class="spot-title">${spot.name}</h3>
                    </div>

                    <div class="route-stats-strip">
                        <div class="route-stat-box">
                            <span class="route-stat-label">${t('route.stat.distance', 'Дистанция')}</span>
                            <span class="route-stat-value stat-dist">📏 ${spot.priceLevel || "—"}</span>
                        </div>
                        <div class="route-stat-divider"></div>
                        <div class="route-stat-box">
                            <span class="route-stat-label">${t('route.stat.elevation', 'Набор высоты')}</span>
                            <span class="route-stat-value stat-elev">⛰️ ${elevText}</span>
                        </div>
                        <div class="route-stat-divider"></div>
                        <div class="route-stat-box">
                            <span class="route-stat-label">${t('route.stat.difficulty', 'Сложность')}</span>
                            <span class="route-stat-value stat-lvl">⚡ ${levelText}</span>
                        </div>
                    </div>

                    ${metaHTML}
                    <p class="spot-desc">${spot.desc}</p>
                    ${tagsHTML}
                </div>

                <div class="spot-paywall-container">
                    <button type="button" class="paywall-trigger-btn" onclick="toggleSpotPaywall(this)">
                        <div class="trigger-info">
                            <span class="trigger-lock">${lockIcon}</span>
                            <span class="trigger-title">${teaserText}</span>
                        </div>
                        <span class="trigger-chevron">▾</span>
                    </button>
                    <div class="paywall-drawer">
                        ${drawerContentHTML}
                    </div>
                </div>
            `;
        } else {
            card.innerHTML = `
                <div class="spot-card-header">
                    <div class="spot-badges-left">
                        <span class="badge-type">${sportBadge}</span>
                        ${priceBadgeHTML}
                    </div>
                    ${ratingBadgeHTML}
                </div>

                <div class="spot-card-body">
                    <div class="spot-title-row">
                        <h3 class="spot-title">${spot.name}</h3>
                        ${mapLinkHTML}
                    </div>
                    ${metaHTML}
                    <p class="spot-desc">${spot.desc}</p>
                    ${tagsHTML}
                </div>

                <div class="spot-paywall-container">
                    <button type="button" class="paywall-trigger-btn" onclick="toggleSpotPaywall(this)">
                        <div class="trigger-info">
                            <span class="trigger-lock">${lockIcon}</span>
                            <span class="trigger-title">${teaserText}</span>
                        </div>
                        <span class="trigger-chevron">▾</span>
                    </button>
                    <div class="paywall-drawer">
                        ${drawerContentHTML}
                    </div>
                </div>
            `;
        }      
        
        
        
        grid.appendChild(card);

        // Внутри этой карточки одновременно открыт только 1 пункт (.insight-accordion)
        const accordions = card.querySelectorAll('.insight-accordion');
        accordions.forEach(targetDetail => {
            targetDetail.addEventListener('toggle', () => {
                if (targetDetail.open) {
                    accordions.forEach(otherDetail => {
                        if (otherDetail !== targetDetail) {
                            otherDetail.open = false;
                        }
                    });
                }
            });
        });

    }); // <-- Конец цикла filteredSpots.forEach

    // ВЫЗЫВАЕМ ВЫРАВНИВАНИЕ И КАСТОМНЫЙ СЕЛЕКТ ПОСЛЕ ОТРИСОВКИ ВСЕХ КАРТОЧЕК:
    if (typeof alignClosedCardsByRow === 'function') alignClosedCardsByRow();
    if (typeof initGlassSort === 'function') initGlassSort();
} // <-- Конец функции renderSpots

function toggleSpotPaywall(buttonEl) {
    const container = buttonEl.closest('.spot-paywall-container');
    if (container) {
        container.classList.toggle('is-open');
    }
}
function openPaywall() {
    // Ищем элемент по ID, который мы задали в HTML выше
    const modal = document.getElementById("paywallOverlay"); 
    if (modal) {
        modal.classList.add("active"); // Этот класс есть в твоем CSS (.paywall-overlay.active)
    } else {
        console.error("Модальное окно #paywallOverlay не найдено в HTML!");
    }
}

function closePaywall() {
    const modal = document.getElementById("paywallOverlay");
    if (modal) {
        modal.classList.remove("active");
    }
}

// Дополнительно: закрытие по клику на затемненный фон (для удобства пользователя)
document.addEventListener("DOMContentLoaded", () => {
    const overlay = document.getElementById("paywallOverlay");
    if (overlay) {
        overlay.addEventListener("click", (e) => {
            if (e.target === overlay) {
                closePaywall();
            }
        });
    }
});

function unlockAllSpots() {
    isPassportActive = true;
    localStorage.setItem('district_passport_active', 'true');
    const modal = document.getElementById("paywallModal");
    if (modal) modal.classList.remove("active");
    renderSpots();
}








// ==========================================================================
// АКТИВАЦИЯ ПОДПИСКИ (вариант Б) + динамические Tribute-ссылки
// ==========================================================================

function getStoredTgId() {
    return localStorage.getItem('district_telegram_id') || '';
}

function openActivateModal() {
    const modal = document.getElementById('activateModal');
    if (!modal) return;
    modal.classList.add('active');
    const input = document.getElementById('tgIdInput');
    if (input) input.value = getStoredTgId();
}

function closeActivateModal() {
    const modal = document.getElementById('activateModal');
    if (modal) modal.classList.remove('active');
}

// закрытие по клику на фон
document.addEventListener('DOMContentLoaded', () => {
    const am = document.getElementById('activateModal');
    if (am) {
        am.addEventListener('click', (e) => { if (e.target === am) closeActivateModal(); });
    }
});

// Проверка подписки через Vercel
async function checkSubscriptionStatus(telegramId) {
    try {
        const response = await fetch(`/api/check-status?telegram_id=${encodeURIComponent(telegramId)}`);
        const data = await response.json();
        return data.isPaid === true;
    } catch (error) {
        console.error("❌ Ошибка проверки подписки:", error);
        return false;
    }
}

// Кнопка "Проверить и активировать"
async function activatePassport() {
    const input = document.getElementById('tgIdInput');
    const status = document.getElementById('activateStatus');
    const btn = document.getElementById('activateBtn');
    if (!input || !status || !btn) return;

    const rawId = input.value.replace(/[^0-9]/g, '');
    if (!rawId) {
        status.className = 'activate-status err';
        status.textContent = 'Введите числовой Telegram ID';
        return;
    }

    btn.disabled = true;
    status.className = 'activate-status wait';
    status.textContent = 'Проверяем...';

    const isPaid = await checkSubscriptionStatus(rawId);

    btn.disabled = false;

    if (isPaid) {
        localStorage.setItem('district_telegram_id', rawId);
        localStorage.setItem('district_passport_active', 'true');
        isPassportActive = true;
        status.className = 'activate-status ok';
        status.textContent = '✅ Доступ открыт!';
        if (typeof renderSpots === 'function') renderSpots();
        setTimeout(() => {
            closeActivateModal();
            const pw = document.getElementById('paywallOverlay');
            if (pw) pw.classList.remove('active');
        }, 900);
    } else {
        status.className = 'activate-status err';
        status.textContent = 'Подписка не найдена для этого ID';
    }
}
// Переход в Tribute. Если ID уже известен — прокидываем ref (на случай оплаты картой).
// Если неизвестен — просто идём платить (Tribute сам вернёт ID в webhook, если оплата через Telegram).
function goToTribute(baseUrl) {
    const tgId = getStoredTgId();
    const sep = baseUrl.includes('?') ? '&' : '?';
    const url = tgId ? baseUrl + sep + 'ref=' + encodeURIComponent(tgId) : baseUrl;
    window.open(url, '_blank', 'noopener');
}