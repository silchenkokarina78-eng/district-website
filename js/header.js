const headerHTML = `
<nav class="navbar">
    <div class="nav-container">
        <a href="index.html" class="logo">District</a>
        
        <ul class="nav-links">
            <li><a href="about.html" class="nav-link" data-i18n="nav.about">О проекте</a></li>
            <li><a href="how-it-works.html" class="nav-link" data-i18n="nav.how">Как это работает</a></li>
            <li><a href="pricing.html" class="nav-link" data-i18n="nav.pricing">Тарифы</a></li>
        </ul>

        <div class="nav-right-actions">
            <div class="lang-switch">
                <button type="button" data-lang-switch="ru" class="lang-btn">RU</button>
                <button type="button" data-lang-switch="en" class="lang-btn">EN</button>
            </div>
            <button type="button" class="btn-nav btn-partner-nav" id="openPartnerModalBtn" data-i18n="nav.findPartner">Найти напарника</button>
            <button type="button" class="burger-menu" id="burgerMenuBtn" aria-label="Меню">
                <span class="burger-line"></span>
                <span class="burger-line"></span>
                <span class="burger-line"></span>
            </button>
        </div>
    </div>
</nav>

<!-- Мобильное меню -->
<div class="mobile-menu-overlay" id="mobileMenuOverlay">
    <div class="mobile-menu">
        <ul class="mobile-nav-links">
            <li><a href="about.html" class="mobile-nav-link" data-i18n="nav.about">О проекте</a></li>
            <li><a href="how-it-works.html" class="mobile-nav-link" data-i18n="nav.how">Как это работает</a></li>
            <li><a href="pricing.html" class="mobile-nav-link" data-i18n="nav.pricing">Тарифы</a></li>
            <li><a href="#" class="mobile-nav-link mobile-nav-link-cta" id="openPartnerModalBtnMobile" data-i18n="nav.findPartner">Найти напарника</a></li>
        </ul>
    </div>
</div>
`;




document.addEventListener('click', function(e) {
    // Клик по бургеру
    if (e.target.closest('#burgerMenuBtn')) {
        const burger = e.target.closest('#burgerMenuBtn');
        const overlay = document.getElementById('mobileMenuOverlay');
        if (!overlay) return;
        
        burger.classList.toggle('active');
        overlay.classList.toggle('active');
        
        if (overlay.classList.contains('active')) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
    }
    
    // Клик по ссылке в мобильном меню
    if (e.target.closest('.mobile-nav-link')) {
        const link = e.target.closest('.mobile-nav-link');
        const overlay = document.getElementById('mobileMenuOverlay');
        const burger = document.getElementById('burgerMenuBtn');
        
        if (link.id === 'openPartnerModalBtnMobile') {
            e.preventDefault();
            const openPartnerModalBtn = document.getElementById('openPartnerModalBtn');
            if (openPartnerModalBtn) openPartnerModalBtn.click();
        }
        
        if (overlay) {
            overlay.classList.remove('active');
            document.body.style.overflow = '';
        }
        if (burger) burger.classList.remove('active');
    }
    
    // Клик по overlay (вне меню)
    if (e.target.id === 'mobileMenuOverlay') {
        const overlay = document.getElementById('mobileMenuOverlay');
        const burger = document.getElementById('burgerMenuBtn');
        overlay.classList.remove('active');
        if (burger) burger.classList.remove('active');
        document.body.style.overflow = '';
    }
});

// Закрытие по Escape
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        const overlay = document.getElementById('mobileMenuOverlay');
        const burger = document.getElementById('burgerMenuBtn');
        if (overlay && overlay.classList.contains('active')) {
            overlay.classList.remove('active');
            if (burger) burger.classList.remove('active');
            document.body.style.overflow = '';
        }
    }
});
const partnerModalHTML = `
<div class="partner-modal-overlay" id="partnerModal" hidden>
    <div class="concierge-form-container partner-modal-card">
        <button type="button" class="partner-modal-close" id="closePartnerModal" aria-label="Close" data-i18n-aria-label="modal.close">&times;</button>

        <div class="form-header">
            <h3 data-i18n="modal.title">Быстрая заявка на ручной подбор оппонента</h3>
            <p data-i18n="modal.subtitle">Нет времени искать? Свяжем с идеальным оппонентом или тренером. <br> Прием заявок — минимум за 48 часов до игры.</p>
        </div>

        <form class="concierge-form" id="modalConciergeForm">
            <div class="form-row">
                <div class="input-field">
                    <label data-i18n="modal.name.label">Ваше имя</label>
                    <input type="text" name="name" required placeholder="Например, Александр" data-i18n-placeholder="modal.name.placeholder">
                </div>
                <div class="input-field">
                    <label data-i18n="modal.contact.label">Контактные данные</label>
                    <input type="text" name="contact" required placeholder="Telegram @username или Телефон" data-i18n-placeholder="modal.contact.placeholder">
                </div>
            </div>

            <div class="form-row inputs-three">
                <!-- СЕЛЕКТ: ГОРОД -->
                <div class="select-field">
                    <label data-i18n="modal.city.label">Город</label>
                    <div class="custom-select-container" id="modal-select-city">
                        <div class="custom-select-trigger"><span data-i18n="modal.city.dubai">Дубай</span><div class="select-arrow"></div></div>
                        <div class="custom-options">
                            <div class="custom-option selected" data-value="dubai" data-i18n="modal.city.dubai">Дубай</div>
                            <div class="custom-option is-disabled" data-value="abu-dhabi"><span data-i18n="modal.city.abuDhabi">Абу-Даби</span> <span class="option-tag" data-i18n="modal.soon">Скоро</span></div>
                            <div class="custom-option is-disabled" data-value="riyadh"><span data-i18n="modal.city.riyadh">Эр-Рияд</span> <span class="option-tag" data-i18n="modal.soon">Скоро</span></div>
                            <div class="custom-option is-disabled" data-value="tbilisi"><span data-i18n="modal.city.tbilisi">Тбилиси</span> <span class="option-tag" data-i18n="modal.soon">Скоро</span></div>
                            <div class="custom-option is-disabled" data-value="lisbon"><span data-i18n="modal.city.lisbon">Лиссабон</span> <span class="option-tag" data-i18n="modal.soon">Скоро</span></div>
                            <div class="custom-option is-disabled" data-value="barcelona"><span data-i18n="modal.city.barcelona">Барселона</span> <span class="option-tag" data-i18n="modal.soon">Скоро</span></div>
                            <div class="custom-option is-disabled" data-value="london"><span data-i18n="modal.city.london">Лондон</span> <span class="option-tag" data-i18n="modal.soon">Скоро</span></div>
                            <div class="custom-option is-disabled" data-value="milan"><span data-i18n="modal.city.milan">Милан</span> <span class="option-tag" data-i18n="modal.soon">Скоро</span></div>
                            <div class="custom-option is-disabled" data-value="bali"><span data-i18n="modal.city.bali">Бали</span> <span class="option-tag" data-i18n="modal.soon">Скоро</span></div>
                            <div class="custom-option is-disabled" data-value="phuket"><span data-i18n="modal.city.phuket">Пхукет</span> <span class="option-tag" data-i18n="modal.soon">Скоро</span></div>
                            <div class="custom-option is-disabled" data-value="bangkok"><span data-i18n="modal.city.bangkok">Бангкок</span> <span class="option-tag" data-i18n="modal.soon">Скоро</span></div>
                            <div class="custom-option is-disabled" data-value="tokyo"><span data-i18n="modal.city.tokyo">Токио</span> <span class="option-tag" data-i18n="modal.soon">Скоро</span></div>
                            <div class="custom-option is-disabled" data-value="new-york"><span data-i18n="modal.city.newYork">Нью-Йорк</span> <span class="option-tag" data-i18n="modal.soon">Скоро</span></div>
                            <div class="custom-option is-disabled" data-value="miami"><span data-i18n="modal.city.miami">Майами</span> <span class="option-tag" data-i18n="modal.soon">Скоро</span></div>
                            <div class="custom-option is-disabled" data-value="mexico-city"><span data-i18n="modal.city.mexicoCity">Мехико</span> <span class="option-tag" data-i18n="modal.soon">Скоро</span></div>
                        </div>
                        <input type="hidden" name="city" value="Дубай" required>
                    </div>
                </div>

                <!-- СЕЛЕКТ: СПОРТ -->
                <div class="select-field">
                    <label data-i18n="modal.sport.label">Вид спорта</label>
                    <div class="custom-select-container" id="modal-select-sport">
                        <div class="custom-select-trigger"><span class="is-placeholder" data-i18n="modal.sport.placeholder">Выбери спорт</span><div class="select-arrow"></div></div>
                        <div class="custom-options">
                            <div class="custom-option" data-value="padel" data-i18n="modal.sport.padel">Падел</div>
                            <div class="custom-option" data-value="tennis" data-i18n="modal.sport.tennis">Теннис</div>
                        </div>
                        <input type="hidden" name="sport" required>
                    </div>
                </div>

                <!-- СЕЛЕКТ: УРОВЕНЬ ИГРЫ -->
                <div class="select-field">
                    <label data-i18n="modal.level.label">Уровень игры</label>
                    <div class="custom-select-container" id="modal-select-level">
                        <div class="custom-select-trigger"><span class="is-placeholder" data-i18n="modal.level.placeholder">Твой уровень</span><div class="select-arrow"></div></div>
                        <div class="custom-options">
                            <div class="custom-option" data-value="beginner" data-i18n="modal.level.beginner">Новичок (Учусь)</div>
                            <div class="custom-option" data-value="middle" data-i18n="modal.level.middle">Любитель (Играю)</div>
                            <div class="custom-option" data-value="advanced" data-i18n="modal.level.advanced">Продвинутый (Уверенно)</div>
                            <div class="custom-option" data-value="pro" data-i18n="modal.level.pro">Профи (Турниры)</div>
                        </div>
                        <input type="hidden" name="level" required>
                    </div>
                </div>
            </div>

            <!-- БЛОК: ДАТА И ВРЕМЯ -->
            <div class="form-row date-time-row">
                <!-- Поле ДАТА -->
                <div class="input-field date-field">
                    <label for="modalDate"><span data-i18n="modal.date.label">Дата игры</span> <span class="label-hint" data-i18n="modal.date.hint">(от 48 часов)</span></label>
                    <div class="date-input-wrapper" id="datePickerTrigger">
                        <input type="text" id="modalDate" name="date" placeholder="Выберите дату" data-i18n-placeholder="modal.date.placeholder" readonly required class="custom-date-input">
                        <svg class="calendar-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                        
                        <div class="custom-calendar-dropdown" id="customCalendarDropdown">
                            <div class="calendar-header">
                                <button type="button" class="cal-nav-btn" id="calPrevMonth">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 18l-6-6 6-6"/></svg>
                                </button>
                                <span class="cal-month-year" id="calMonthYear" data-i18n="modal.calendar.month">Декабрь 2026</span>
                                <button type="button" class="cal-nav-btn" id="calNextMonth">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg>
                                </button>
                            </div>
                            <div class="calendar-weekdays">
                                <span data-i18n="modal.calendar.mon">Пн</span>
                                <span data-i18n="modal.calendar.tue">Вт</span>
                                <span data-i18n="modal.calendar.wed">Ср</span>
                                <span data-i18n="modal.calendar.thu">Чт</span>
                                <span data-i18n="modal.calendar.fri">Пт</span>
                                <span data-i18n="modal.calendar.sat">Сб</span>
                                <span data-i18n="modal.calendar.sun">Вс</span>
                            </div>
                            <div class="calendar-days" id="calDaysGrid">
                                <!-- Дни генерируются через JS -->
                            </div>
                        </div>
                    </div>
                    <input type="hidden" id="modalDateRaw" name="date_raw">
                </div>

                <!-- Поле ВРЕМЯ -->
                <div class="input-field time-field">
                    <label data-i18n="modal.time.label">Время игры</label>
                    
                    <div class="time-input-wrapper" id="modalTimePickerTrigger">
                        <input type="text" id="modalTimeDisplay" placeholder="Выберите время" data-i18n-placeholder="modal.time.placeholder" readonly required class="custom-time-input">
                        <svg class="clock-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                        
                        <div class="custom-time-dropdown" id="modalCustomTimeDropdown">
                            <div class="time-group">
                                <span class="time-group-label" data-i18n="modal.time.morning">Утро</span>
                                <div class="time-slots-container">
                                    <button type="button" class="time-slot" data-time="07:00">07:00</button>
                                    <button type="button" class="time-slot" data-time="08:00">08:00</button>
                                    <button type="button" class="time-slot" data-time="09:00">09:00</button>
                                    <button type="button" class="time-slot" data-time="10:00">10:00</button>
                                    <button type="button" class="time-slot" data-time="11:00">11:00</button>
                                </div>
                            </div>
                            
                            <div class="time-group">
                                <span class="time-group-label" data-i18n="modal.time.day">День</span>
                                <div class="time-slots-container">
                                    <button type="button" class="time-slot" data-time="12:00">12:00</button>
                                    <button type="button" class="time-slot" data-time="13:00">13:00</button>
                                    <button type="button" class="time-slot" data-time="14:00">14:00</button>
                                    <button type="button" class="time-slot" data-time="15:00">15:00</button>
                                    <button type="button" class="time-slot" data-time="16:00">16:00</button>
                                </div>
                            </div>

                            <div class="time-group">
                                <span class="time-group-label" data-i18n="modal.time.evening">Вечер</span>
                                <div class="time-slots-container">
                                    <button type="button" class="time-slot" data-time="17:00">17:00</button>
                                    <button type="button" class="time-slot" data-time="18:00">18:00</button>
                                    <button type="button" class="time-slot" data-time="19:00">19:00</button>
                                    <button type="button" class="time-slot" data-time="20:00">20:00</button>
                                    <button type="button" class="time-slot" data-time="21:00">21:00</button>
                                    <button type="button" class="time-slot" data-time="22:00">22:00</button>
                                </div>
                            </div>
                        </div>
                    </div>
                    <input type="hidden" name="time" id="modalTime" required>
                </div>
            </div>

            <button type="submit" class="btn-submit" data-i18n="modal.submit">Отправить заявку на поиск партнера</button>
        </form>
    </div>
</div>
`;
document.addEventListener("DOMContentLoaded", () => {
    // 1. Вставляем шапку
    const placeholder = document.getElementById("header-placeholder");
    if (placeholder) {
        placeholder.innerHTML = headerHTML;
        
        const navbar = placeholder.querySelector('.navbar');
        if (navbar) {
            const hasVideoBg = document.querySelector('.video-bg-container');
            
            if (hasVideoBg) {
                navbar.classList.add('navbar-hero');
                window.addEventListener('scroll', () => {
                    if (window.scrollY > 50) {
                        navbar.classList.add('navbar-scrolled');
                    } else {
                        navbar.classList.remove('navbar-scrolled');
                    }
                });
            } else {
                navbar.classList.add('navbar-dark');
            }
        }
    }

    // 2. Вставляем модальное окно в конец страницы
    if (!document.getElementById('partnerModal')) {
        document.body.insertAdjacentHTML('beforeend', partnerModalHTML);
    }



    
    const modal = document.getElementById('partnerModal');
    const closeBtn = document.getElementById('closePartnerModal');
    const modalForm = document.getElementById('modalConciergeForm');

    // Элементы для работы с датой и временем
    const dateInput = document.getElementById('modalDate');
    const dateRawInput = document.getElementById('modalDateRaw');
    const timeHiddenInput = document.getElementById('modalTime');
    const timeSlots = document.querySelectorAll('.time-slot');

    // Вспомогательная функция для форматирования даты
    const pad = (n) => String(n).padStart(2, '0');
    const formatDateForDisplay = (date) => {
        const days = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
        const months = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
        return `${days[date.getDay()]}, ${date.getDate()} ${months[date.getMonth()]}`;
    };

    // 3. Открытие и закрытие модального окна
    document.addEventListener('click', (e) => {
        const trigger = e.target.closest('#openPartnerModalBtn, .open-partner-modal');
        if (trigger && modal) {
            e.preventDefault();
            modal.hidden = false;
            document.body.style.overflow = 'hidden';
        }
    });

    const closeModal = () => {
        if (modal) {
            modal.hidden = true;
            document.body.style.overflow = '';
            modal.querySelectorAll('.custom-select-container.open').forEach(el => el.classList.remove('open'));
            
            // Сбрасываем выбранное время при закрытии, если нужно
            // timeSlots.forEach(s => s.classList.remove('selected'));
            // timeHiddenInput.value = '';
        }
    };

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });
    }
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal && !modal.hidden) closeModal();
    });

    // 4. Работа кастомных селектов внутри модального окна
    if (modal) {
        const selectContainers = modal.querySelectorAll('.custom-select-container');

        selectContainers.forEach(container => {
            const trigger = container.querySelector('.custom-select-trigger');
            const triggerText = trigger.querySelector('span');
            const options = container.querySelectorAll('.custom-option');
            const hiddenInput = container.querySelector('input[type="hidden"]');

            trigger.addEventListener('click', (e) => {
                e.stopPropagation();
                selectContainers.forEach(other => {
                    if (other !== container) other.classList.remove('open');
                });
                container.classList.toggle('open');
            });

            options.forEach(option => {
                option.addEventListener('click', (e) => {
                    e.stopPropagation();
                    if (option.classList.contains('is-disabled')) return;
                    
                    options.forEach(opt => opt.classList.remove('selected'));
                    option.classList.add('selected');
                    
                    const selectedLabel = option.textContent.trim();
                    triggerText.textContent = selectedLabel;
                    triggerText.classList.remove('is-placeholder');
                    hiddenInput.value = selectedLabel;
                    container.classList.remove('open');
                });
            });
        });

        modal.addEventListener('click', () => {
            selectContainers.forEach(c => c.classList.remove('open'));
        });
    }   
    
    
    











        // ==========================================
    // УНИВЕРСАЛЬНЫЙ СКРИПТ ДЛЯ ДАТЫ И ВРЕМЕНИ
    // ==========================================
    
    function setupDateTimePicker(config) {
        const { 
            triggerId, dropdownId, inputId, rawId, monthYearId, daysGridId, prevBtnId, nextBtnId, 
            timeSlotsClass, hiddenTimeId, timeTriggerId, timeDropdownId, timeDisplayId 
        } = config;
        
        const dateTrigger = document.getElementById(triggerId);
        const calendarDropdown = document.getElementById(dropdownId);
        const dateInput = document.getElementById(inputId);
        const dateRawInput = document.getElementById(rawId);
        const timeHiddenInput = document.getElementById(hiddenTimeId);
        
        // Ищем плитки времени ТОЛЬКО внутри конкретного выпадающего окна
        const timeDropdown = document.getElementById(timeDropdownId);
        const timeSlots = timeDropdown ? timeDropdown.querySelectorAll(`.${timeSlotsClass}`) : [];
        
        if (!dateTrigger || !calendarDropdown) return;

        const calMonthYear = document.getElementById(monthYearId);
        const calDaysGrid = document.getElementById(daysGridId);
        const prevMonthBtn = document.getElementById(prevBtnId);
        const nextMonthBtn = document.getElementById(nextBtnId);

        // Логика календаря
        let currentViewDate = new Date();
        let selectedDate = null;

        const updateCalendar = () => {
            if (!calDaysGrid) return;

            const year = currentViewDate.getFullYear();
            const month = currentViewDate.getMonth();

            const monthNames = ["Январь", "Февраль", "Март", "Апрель", "Май", "Июнь", "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"];
            calMonthYear.textContent = `${monthNames[month]} ${year}`;

            const firstDay = new Date(year, month, 1).getDay();
            const startOffset = firstDay === 0 ? 6 : firstDay - 1;
            const daysInMonth = new Date(year, month + 1, 0).getDate();

            calDaysGrid.innerHTML = '';

            for (let i = 0; i < startOffset; i++) {
                calDaysGrid.innerHTML += `<div class="cal-day empty"></div>`;
            }

            const minAllowedTime = Date.now() + 48 * 60 * 60 * 1000;
            const minDate = new Date(minAllowedTime);
            minDate.setHours(0, 0, 0, 0);

            for (let day = 1; day <= daysInMonth; day++) {
                const dateObj = new Date(year, month, day);
                const compareDate = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
                
                const isDisabled = compareDate < minDate;
                
                let classes = "cal-day";
                if (isDisabled) classes += " disabled";
                
                if (selectedDate && compareDate.getTime() === selectedDate.getTime()) {
                    classes += " selected";
                }

                calDaysGrid.innerHTML += `<div class="${classes}" data-day="${day}" data-date="${year}-${pad(month + 1)}-${pad(day)}">${day}</div>`;
            }
        };

        // Открытие/закрытие календаря
        dateTrigger.addEventListener('click', (e) => {
            if (e.target.closest('.custom-calendar-dropdown')) return;
            
            const isOpen = calendarDropdown.classList.contains('open');
            if (isOpen) {
                calendarDropdown.classList.remove('open');
            } else {
                if (!selectedDate) {
                    currentViewDate = new Date();
                } else {
                    currentViewDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
                }
                updateCalendar();
                calendarDropdown.classList.add('open');
            }
        });

        // Клик по дню
        calDaysGrid.addEventListener('click', (e) => {
            const dayEl = e.target.closest('.cal-day');
            if (!dayEl || dayEl.classList.contains('disabled') || dayEl.classList.contains('empty')) return;

            const dateStr = dayEl.dataset.date;
            if (!dateStr) return;

            selectedDate = new Date(dateStr + 'T00:00:00');
            
            const days = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
            const months = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
            dateInput.value = `${days[selectedDate.getDay()]}, ${selectedDate.getDate()} ${months[selectedDate.getMonth()]} ${selectedDate.getFullYear()}`;
            
            dateRawInput.value = dateStr;

            calendarDropdown.classList.remove('open');
            updateCalendar();
        });

        // Переключение месяцев
        prevMonthBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            currentViewDate.setMonth(currentViewDate.getMonth() - 1);
            updateCalendar();
        });
        nextMonthBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            currentViewDate.setMonth(currentViewDate.getMonth() + 1);
            updateCalendar();
        });

        // Закрытие при клике вне календаря
        document.addEventListener('click', (e) => {
            if (!dateTrigger.contains(e.target)) {
                calendarDropdown.classList.remove('open');
            }
        });

        // ==========================================
        // ЛОГИКА ВЫБОРА ВРЕМЕНИ (ВЫПАДАЮЩИЙ СПИСОК)
        // ==========================================
        const timeTrigger = document.getElementById(timeTriggerId);
        const timeDisplayInput = document.getElementById(timeDisplayId);

        if (timeTrigger && timeDropdown && timeDisplayInput && timeSlots.length > 0) {
            // Открытие/закрытие выпадашки
            timeTrigger.addEventListener('click', (e) => {
                if (e.target.closest('.custom-time-dropdown')) return;
                // Закрываем календарь, если он открыт
                calendarDropdown.classList.remove('open');
                timeDropdown.classList.toggle('open');
            });

            // Клик по плитке времени
            timeSlots.forEach(slot => {
                slot.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    
                    timeSlots.forEach(s => s.classList.remove('selected'));
                    slot.classList.add('selected');
                    
                    // Обновляем текстовое поле и скрытый инпут
                    timeDisplayInput.value = slot.dataset.time;
                    timeHiddenInput.value = slot.dataset.time;
                    
                    // Закрываем выпадашку
                    timeDropdown.classList.remove('open');
                });
            });

            // Закрытие при клике вне
            document.addEventListener('click', (e) => {
                if (!timeTrigger.contains(e.target)) {
                    timeDropdown.classList.remove('open');
                }
            });
        }

        // Возвращаем функции для отправки формы
        return {
            getDate: () => dateRawInput.value,
            getTime: () => timeHiddenInput.value,
            reset: () => {
                dateInput.value = '';
                dateRawInput.value = '';
                if (timeDisplayInput) timeDisplayInput.value = '';
                timeSlots.forEach(s => s.classList.remove('selected'));
                timeHiddenInput.value = '';
            }
        };
    }

    // ==========================================
    // ИНИЦИАЛИЗАЦИЯ ПИКЕРОВ ДЛЯ МОДАЛКИ И СТРАНИЦЫ
    // ==========================================
    
    // 1. Для модального окна (header.js)
    const modalPicker = setupDateTimePicker({
        triggerId: 'datePickerTrigger',
        dropdownId: 'customCalendarDropdown',
        inputId: 'modalDate',
        rawId: 'modalDateRaw',
        monthYearId: 'calMonthYear',
        daysGridId: 'calDaysGrid',
        prevBtnId: 'calPrevMonth',
        nextBtnId: 'calNextMonth',
        timeSlotsClass: 'time-slot',
        hiddenTimeId: 'modalTime',
        // ID для выпадающего времени в модалке:
        timeTriggerId: 'modalTimePickerTrigger',
        timeDropdownId: 'modalCustomTimeDropdown',
        timeDisplayId: 'modalTimeDisplay'
    });

    // 2. Для формы на странице (index.html)
    const pagePicker = setupDateTimePicker({
        triggerId: 'pageDatePickerTrigger',
        dropdownId: 'pageCalendarDropdown',
        inputId: 'pageModalDate',
        rawId: 'pageModalDateRaw',
        monthYearId: 'pageCalMonthYear',
        daysGridId: 'pageCalDaysGrid',
        prevBtnId: 'pageCalPrevMonth',
        nextBtnId: 'pageCalNextMonth',
        timeSlotsClass: 'time-slot',
        hiddenTimeId: 'pageModalTime',
        // ID для выпадающего времени на странице:
        timeTriggerId: 'pageTimePickerTrigger',
        timeDropdownId: 'pageCustomTimeDropdown',
        timeDisplayId: 'pageModalTimeDisplay'
    });
    // ==========================================
    // ОТПРАВКА ФОРМЫ ИЗ МОДАЛКИ (уже было)
    // ==========================================
    if (modalForm) {
        modalForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const name = modalForm.querySelector('input[name="name"]').value.trim();
            const contact = modalForm.querySelector('input[name="contact"]').value.trim();
            const city = modalForm.querySelector('input[name="city"]').value || 'Дубай';
            const sport = modalForm.querySelector('input[name="sport"]').value;
            const level = modalForm.querySelector('input[name="level"]').value;
            
            const dateRaw = modalPicker ? modalPicker.getDate() : '';
            const timeVal = modalPicker ? modalPicker.getTime() : '';

            if (!dateRaw || !timeVal) {
                alert('Пожалуйста, выберите дату и время игры.');
                return;
            }

            const selectedDateTime = new Date(`${dateRaw}T${timeVal}:00`);
            const minAllowedTime = Date.now() + 48 * 60 * 60 * 1000;

            if (selectedDateTime.getTime() < minAllowedTime) {
                alert('Пожалуйста, выберите дату и время не ранее чем через 48 часов от текущего момента.');
                return;
            }

            if (!sport || !level) {
                alert('Пожалуйста, выберите вид спорта и ваш уровень игры.');
                return;
            }

            const d = new Date(`${dateRaw}T${timeVal}:00`);
            const prettyDate = `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} в ${timeVal}`;

            const message = `Привет, District! Заявка на подбор оппонента:\n• Имя: ${name}\n• Контакт: ${contact}\n• Город: ${city}\n• Спорт: ${sport}\n• Уровень: ${level}\n• Когда: ${prettyDate}`;

            const tgUrl = `https://t.me/kar1a1ass?text=${encodeURIComponent(message)}`;

            window.open(tgUrl, '_blank');
            closeModal();
            modalForm.reset();
            
            if (modalPicker) modalPicker.reset();
        });
    }

    // ==========================================
    // ОТПРАВКА ФОРМЫ СО СТРАНИЦЫ
    // ==========================================
    const pageForm = document.getElementById('pageConciergeForm');
    if (pageForm) {
        pageForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const name = pageForm.querySelector('input[name="name"]').value.trim();
            const contact = pageForm.querySelector('input[name="contact"]').value.trim();
            const city = pageForm.querySelector('input[name="city"]').value || 'Дубай';
            const sport = pageForm.querySelector('input[name="sport"]').value;
            const level = pageForm.querySelector('input[name="level"]').value;
            
            const dateRaw = pagePicker ? pagePicker.getDate() : '';
            const timeVal = pagePicker ? pagePicker.getTime() : '';

            if (!dateRaw || !timeVal) {
                alert('Пожалуйста, выберите дату и время игры.');
                return;
            }

            const selectedDateTime = new Date(`${dateRaw}T${timeVal}:00`);
            const minAllowedTime = Date.now() + 48 * 60 * 60 * 1000;

            if (selectedDateTime.getTime() < minAllowedTime) {
                alert('Пожалуйста, выберите дату и время не ранее чем через 48 часов от текущего момента.');
                return;
            }

            if (!sport || !level) {
                alert('Пожалуйста, выберите вид спорта и ваш уровень игры.');
                return;
            }

            const d = new Date(`${dateRaw}T${timeVal}:00`);
            const prettyDate = `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} в ${timeVal}`;

            const message = `Привет, District! Заявка на подбор оппонента (со страницы):\n• Имя: ${name}\n• Контакт: ${contact}\n• Город: ${city}\n• Спорт: ${sport}\n• Уровень: ${level}\n• Когда: ${prettyDate}`;

            const tgUrl = `https://t.me/kar1a1ss?text=${encodeURIComponent(message)}`;

            window.open(tgUrl, '_blank');
            pageForm.reset();
            if (pagePicker) pagePicker.reset();
        });
    }
}); // Конец DOMContentLoaded