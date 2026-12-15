document.addEventListener('DOMContentLoaded', () => {
    // Замени на юзернейм своего реального Telegram-бота или аккаунта (без @)
    const TG_USERNAME = 'your_concierge_bot';

    // Валидные ключи доступа для этапа MVP (можешь добавлять свои)
    const VALID_KEYS = ['DISTRICT-2026', 'VIP-PASS', 'NOMAD-PRO'];

    // Элементы модальных окон
    const checkoutModal = document.getElementById('checkoutModal');
    const closeCheckoutModal = document.getElementById('closeCheckoutModal');
    const selectedPlanTitle = document.getElementById('selectedPlanTitle');
    const tgPayLink = document.getElementById('tgPayLink');
    const demoActivateBtn = document.getElementById('demoActivateBtn');

    const keyModal = document.getElementById('keyModal');
    const openKeyModalBtn = document.getElementById('openKeyModalBtn');
    const closeKeyModal = document.getElementById('closeKeyModal');
    const accessKeyForm = document.getElementById('accessKeyForm');
    const accessKeyInput = document.getElementById('accessKeyInput');
    const keyStatusMsg = document.getElementById('keyStatusMsg');

    // Проверка, активен ли уже паспорт у пользователя
    function updateAccessStatusUI() {
        const isUnlocked = localStorage.getItem('district_passport_active') === 'true';
        const activePlan = localStorage.getItem('district_active_plan') || 'Паспорт активен';

        if (isUnlocked && openKeyModalBtn) {
            openKeyModalBtn.textContent = `✓ ${activePlan}`;
            openKeyModalBtn.style.borderColor = '#22c55e';
            openKeyModalBtn.style.color = '#4ade80';
        }
    }

    // Функция активации доступа
    function activatePassport(planName = 'Global Nomad') {
        localStorage.setItem('district_passport_active', 'true');
        localStorage.setItem('district_active_plan', planName);
        updateAccessStatusUI();
    }

    // 1. Обработка кликов по кнопкам выбора тарифов и Add-ons
    const selectPlanButtons = document.querySelectorAll('.select-plan-btn');
    selectPlanButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const planName = btn.getAttribute('data-plan-name');
            selectedPlanTitle.textContent = planName;

            // Формируем предзаполненное сообщение для перехода в Telegram
            const messageText = encodeURIComponent(`Привет! Хочу оформить тариф «${planName}» на платформе District.`);
            tgPayLink.href = `https://t.me{TG_USERNAME}?text=${messageText}`;

            checkoutModal.hidden = false;
        });
    });

    // Закрытие окна оформления
    if (closeCheckoutModal) {
        closeCheckoutModal.addEventListener('click', () => {
            checkoutModal.hidden = true;
        });
    }

    // Кнопка быстрой демо-активации внутри окна оформления
    if (demoActivateBtn) {
        demoActivateBtn.addEventListener('click', () => {
            const currentPlan = selectedPlanTitle.textContent;
            activatePassport(currentPlan);
            checkoutModal.hidden = true;
            alert(`Демо-доступ по тарифу «${currentPlan}» активирован! Теперь все карточки и ИИ-гид открыты.`);
        });
    }

    // 2. Открытие и закрытие окна ввода ключа
    if (openKeyModalBtn) {
        openKeyModalBtn.addEventListener('click', () => {
            keyStatusMsg.textContent = '';
            accessKeyInput.value = '';
            keyModal.hidden = false;
        });
    }

    if (closeKeyModal) {
        closeKeyModal.addEventListener('click', () => {
            keyModal.hidden = true;
        });
    }

    // Проверка введенного ключа доступа
    if (accessKeyForm) {
        accessKeyForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const enteredKey = accessKeyInput.value.trim().toUpperCase();

            if (VALID_KEYS.includes(enteredKey)) {
                activatePassport('Global Nomad');
                keyStatusMsg.style.color = '#4ade80';
                keyStatusMsg.textContent = '✓ Ключ принят! Доступ ко всем локациям открыт.';

                setTimeout(() => {
                    keyModal.hidden = true;
                }, 1200);
            } else {
                keyStatusMsg.style.color = '#f87171';
                keyStatusMsg.textContent = '✕ Неверный ключ. Проверьте код или напишите консьержу.';
            }
        });
    }

    // Закрытие модальных окон по клику на темный фон
    window.addEventListener('click', (e) => {
        if (e.target === checkoutModal) checkoutModal.hidden = true;
        if (e.target === keyModal) keyModal.hidden = true;
    });

    // Закрытие по клавише Escape
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            checkoutModal.hidden = true;
            keyModal.hidden = true;
        }
    });

    // Инициализация при загрузке страницы
    updateAccessStatusUI();
});






document.addEventListener('DOMContentLoaded', () => {
    const faqItems = document.querySelectorAll('.faq-list .faq-item');

    faqItems.forEach((item) => {
        // Обязательно оставляем стандартное поведение details
        const summary = item.querySelector('summary');
        
        item.addEventListener('toggle', () => {
            if (item.open) {
                // Если открылась эта карточка — закрываем остальные
                faqItems.forEach((other) => {
                    if (other !== item && other.open) {
                        other.removeAttribute('open');
                    }
                });
                // Добавляем класс для плавной анимации
                item.classList.add('is-open');
            } else {
                item.classList.remove('is-open');
            }
        });
    });
});