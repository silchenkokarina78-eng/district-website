/* ==========================================================================
   DISTRICT STARTUP — CORE SCRIPTS (FULL ASSEMBLED COMPONENT)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
    // ==========================================================================
    // 1. ГИБРИДНЫЙ ПОИСК ГОРОДА (Ввод + Полный список) И КАСТОМНЫЙ СЕЛЕКТ СПОРТА
    // ==========================================================================
    const cityWrapper = document.getElementById("heroCitySelect");
    const cityInput = document.getElementById("mainCityInput");
    const cityDropdown = document.getElementById("cityOptionsDropdown");
    const cityItems = cityDropdown ? cityDropdown.querySelectorAll(".hero-dropdown-item") : [];

    const sportWrapper = document.getElementById("heroSportSelect");
    const sportTrigger = sportWrapper ? sportWrapper.querySelector(".hero-sport-trigger") : null;
    const sportSelectedText = sportWrapper ? sportWrapper.querySelector(".selected-text") : null;
    const sportHiddenInput = document.getElementById("mainSportSelect");
    const sportDropdown = document.getElementById("sportOptionsDropdown");
    const sportItems = sportDropdown ? sportDropdown.querySelectorAll(".hero-dropdown-item") : [];

    const searchBtn = document.getElementById("mainSearchBtn");
    let selectedCitySlug = "";

    // Фильтрация списка городов при вводе текста
    function filterCities(query) {
        if (!cityDropdown) return;
        const clean = query.trim().toLowerCase();
        let hasVisible = false;

        cityItems.forEach(item => {
            const nameEl = item.querySelector("span");
            const cityName = nameEl ? nameEl.textContent.toLowerCase() : "";
            const citySlug = (item.dataset.value || "").toLowerCase();

            // Ищем только по названию города или его коду (без тега «Скоро»)
            if (!clean || cityName.includes(clean) || citySlug.includes(clean)) {
                item.style.display = "flex";
                hasVisible = true;
            } else {
                item.style.display = "none";
            }
        });

        // Показываем заглушку, если город пока не добавлен
        let emptyMsg = cityDropdown.querySelector(".empty-city-msg");
        if (!hasVisible) {
            const isEn = document.documentElement.lang === "en";
            if (!emptyMsg) {
                emptyMsg = document.createElement("div");
                emptyMsg.className = "hero-dropdown-item empty-city-msg";
                emptyMsg.style.color = "rgba(255,255,255,0.4)";
                emptyMsg.style.cursor = "default";
                cityDropdown.appendChild(emptyMsg);
            }
            emptyMsg.textContent = isEn ? "City coming soon..." : "Город скоро добавим...";
            emptyMsg.style.display = "flex";
        } else if (emptyMsg) {
            emptyMsg.style.display = "none";
        }
    }

    if (cityInput && cityDropdown && cityWrapper) {
        // При клике в поле сразу открываем весь список городов
        cityInput.addEventListener("focus", () => {
            if (sportDropdown) sportDropdown.classList.remove("open");
            if (sportWrapper) sportWrapper.classList.remove("open");

            filterCities(cityInput.value);
            cityDropdown.classList.add("open");
            cityWrapper.classList.add("open");
        });

        const cityArrow = document.getElementById("cityArrowToggle");
        if (cityArrow) {
            cityArrow.addEventListener("click", (e) => {
                e.stopPropagation();
                const isOpen = cityDropdown.classList.contains("open");
                if (isOpen) {
                    cityDropdown.classList.remove("open");
                    cityWrapper.classList.remove("open");
                } else {
                    cityInput.focus();
                }
            });
        }

        // При вводе букв — фильтруем список на лету
        cityInput.addEventListener("input", () => {
            selectedCitySlug = "";
            filterCities(cityInput.value);
            cityDropdown.classList.add("open");
            cityWrapper.classList.add("open");
        });

        // Выбор города кликом из списка (только активные)
        cityItems.forEach(item => {
            item.addEventListener("click", () => {
                if (item.classList.contains("is-disabled")) return;

                cityItems.forEach(i => i.classList.remove("selected"));
                item.classList.add("selected");

                const nameEl = item.querySelector("span");
                cityInput.value = nameEl ? nameEl.textContent : "";
                selectedCitySlug = item.dataset.value || "";

                cityDropdown.classList.remove("open");
                cityWrapper.classList.remove("open");
            });
        });
    }

    // Логика выпадающего списка видов спорта
    if (sportTrigger && sportDropdown && sportWrapper) {
        sportTrigger.addEventListener("click", (e) => {
            e.stopPropagation();
            if (cityDropdown) cityDropdown.classList.remove("open");
            if (cityWrapper) cityWrapper.classList.remove("open");

            sportDropdown.classList.toggle("open");
            sportWrapper.classList.toggle("open");
        });

        sportItems.forEach(item => {
            item.addEventListener("click", () => {
                if (item.classList.contains("is-disabled")) return;

                sportItems.forEach(i => i.classList.remove("selected"));
                item.classList.add("selected");

                if (sportSelectedText) {
                    sportSelectedText.textContent = item.textContent.trim();
                    sportSelectedText.classList.remove("placeholder");
                }
                if (sportHiddenInput) {
                    sportHiddenInput.value = item.dataset.value || "";
                }

                sportDropdown.classList.remove("open");
                sportWrapper.classList.remove("open");
            });
        });
    }

    // Закрытие списков при клике мимо
    document.addEventListener("click", (e) => {
        if (cityWrapper && cityDropdown && !cityWrapper.contains(e.target)) {
            cityDropdown.classList.remove("open");
            cityWrapper.classList.remove("open");
        }
        if (sportWrapper && sportDropdown && !sportWrapper.contains(e.target)) {
            sportDropdown.classList.remove("open");
            sportWrapper.classList.remove("open");
        }
    });

    // Переход на страницу города при нажатии «Найти локацию» или Enter
    const executeSearch = (e) => {
        if (e) e.preventDefault();
        const rawCity = cityInput ? cityInput.value.trim().toLowerCase() : "";
        const selectedSport = (sportHiddenInput && sportHiddenInput.value) ? sportHiddenInput.value : "all";

        if (!rawCity) {
            if (cityInput) cityInput.focus();
            return;
        }

        // Ищем совпадение только среди открытых (не is-disabled) городов
        if (!selectedCitySlug) {
            cityItems.forEach(item => {
                if (item.classList.contains("is-disabled")) return;
                const nameEl = item.querySelector("span");
                const name = nameEl ? nameEl.textContent.toLowerCase() : "";
                const slug = (item.dataset.value || "").toLowerCase();
                if (name.startsWith(rawCity) || slug.startsWith(rawCity)) {
                    selectedCitySlug = item.dataset.value || "";
                }
            });
        }

        const finalCity = selectedCitySlug || "dubai";
        window.location.href = `hub.html?city=${encodeURIComponent(finalCity)}&sport=${encodeURIComponent(selectedSport)}`;
    };

    if (searchBtn) searchBtn.addEventListener("click", executeSearch);
    if (cityInput) {
        cityInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter") executeSearch(e);
        });
    }

    // ==========================================================================
    // 2. ИНТЕРАКТИВНЫЙ ХОВЕР-ЭФФЕКТ НА КАРТОЧКАХ (Audience Section)
    // ==========================================================================
    const cards = document.querySelectorAll('.card-audience');

    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            // Вычисляем координаты мыши относительно конкретной карточки
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            // Передаем координаты в CSS-переменные внутри карточки
            card.style.setProperty('--x', `${x}px`);
            card.style.setProperty('--y', `${y}px`);
        });
    });

    // ==========================================================================
    // 3. ЛОГИКА КАСТОМНЫХ ВЫПАДАЮЩИХ СПИСКОВ (Custom Selects)
    // ==========================================================================
    const customSelects = document.querySelectorAll('.custom-select-container');

    customSelects.forEach(select => {
        const trigger = select.querySelector('.custom-select-trigger');
        if (!trigger) return;
        
        const triggerText = trigger.querySelector('span');
        const options = select.querySelectorAll('.custom-option');
        const hiddenInput = select.querySelector('input[type="hidden"]') || select.querySelector('input');

        if (!triggerText || !options) return; // Защита от падения, если элементов нет

        // Открытие/закрытие списка по клику на триггер
        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            
            // Сначала закрываем все остальные списки на странице
            customSelects.forEach(otherSelect => {
                if (otherSelect !== select) {
                    otherSelect.classList.remove('open');
                }
            });
            
            // Переключаем текущий
            select.classList.toggle('open');
        });

        // Клик по пункту из списка
        options.forEach(option => {
            option.addEventListener('click', (e) => {
                e.stopPropagation();
                
                const value = option.getAttribute('data-value');
                const text = option.textContent;

                // Записываем значения
                triggerText.textContent = text;
                if (hiddenInput) hiddenInput.value = value;
                
                select.classList.add('has-value');

                // Переключаем активный класс подсветки пункта
                options.forEach(opt => opt.classList.remove('selected'));
                option.classList.add('selected');

                // Закрываем меню после выбора
                select.classList.remove('open');
            });
        });
    });

    // Закрытие всех списков при клике в любое пустое место экрана
    document.addEventListener('click', () => {
        customSelects.forEach(select => select.classList.remove('open'));
    });

    // ==========================================================================
    // 4. ВАЛИДАЦИЯ И ОТПРАВКА ФОРМЫ БЫСТРОЙ ЗАЯВКИ (Concierge Form)
    // ==========================================================================
    const conciergeForm = document.querySelector('.concierge-form');
    
    if (conciergeForm) {
        conciergeForm.addEventListener('submit', async (e) => {
            e.preventDefault(); // Предотвращаем перезагрузку страницы
            
            const submitBtn = conciergeForm.querySelector('.btn-submit');
            if (!submitBtn) return;
            
            // Безопасно собираем данные с текстовых полей и кастомных селектов
            const nameField = conciergeForm.querySelector('.input-field:nth-child(1) input');
            const contactField = conciergeForm.querySelector('.input-field:nth-child(2) input');
            
            const cityInputHidden = conciergeForm.querySelector('#select-city input');
            const sportInputHidden = conciergeForm.querySelector('#select-sport input');
            const levelInputHidden = conciergeForm.querySelector('#select-level input');
            
            const formData = {
                name: nameField ? nameField.value.trim() : '',
                contact: contactField ? contactField.value.trim() : '',
                city: cityInputHidden ? cityInputHidden.value : '',
                sport: sportInputHidden ? sportInputHidden.value : '',
                level: levelInputHidden ? levelInputHidden.value : '',
                timestamp: new Date().toISOString()
            };

            // Проверка: выбрал ли пользователь значения из кастомных списков
            if (!formData.city || !formData.sport || !formData.level) {
                alert('Пожалуйста, выберите Город, Вид спорта и Уровень игры из выпадающих списков.');
                return;
            }

            // Визуальный фидбек: анимация загрузки на кнопке
            const originalBtnText = submitBtn.textContent;
            submitBtn.disabled = true;
            submitBtn.style.opacity = '0.7';
            submitBtn.textContent = 'Отправка заявки...';

            // Имитация отправки данных на сервер (стейджинг/локалхост)
            try {
                await new Promise(resolve => setTimeout(resolve, 1200));
                
                // Выводим структурированный лог в консоль разработчика
                console.log('%c🚀 [District API] Новая заявка на консьержа:', 'color: #00E5FF; font-weight: bold;', formData);
                
                // Успешный исход отправки
                submitBtn.textContent = 'Заявка принята! Свяжемся в TG';
                submitBtn.style.background = '#00E5FF';
                submitBtn.style.color = '#000000';
                submitBtn.style.borderColor = '#00E5FF';
                submitBtn.style.opacity = '1';
                
                // Сброс всех полей формы и возвращение дефолтных текстов селектов через 3 секунды
                setTimeout(() => {
                    conciergeForm.reset();
                    
                    customSelects.forEach(select => {
                        select.classList.remove('has-value');
                        if (select.id === 'select-city') select.querySelector('.custom-select-trigger span').textContent = 'Выбери город';
                        if (select.id === 'select-sport') select.querySelector('.custom-select-trigger span').textContent = 'Выбери спорт';
                        if (select.id === 'select-level') select.querySelector('.custom-select-trigger span').textContent = 'Твой уровень';
                        
                        const activeOpt = select.querySelector('.custom-option.selected');
                        if (activeOpt) activeOpt.classList.remove('selected');
                        
const input = select.querySelector('input');
if (input) input.value = '';
});
submitBtn.disabled = false;
submitBtn.style = '';
submitBtn.textContent = originalBtnText;
}, 3000);
} catch (error) {
console.error('Ошибка при отправке:', error);
submitBtn.disabled = false;
submitBtn.textContent = 'Ошибка. Попробуйте еще раз';
submitBtn.style.background = '#FF3B30';
setTimeout(() => {
submitBtn.style = '';
submitBtn.textContent = originalBtnText;
}, 2000);
}
});
}
});