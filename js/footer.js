// js/footer.js

const footerHTML = `
<!-- ================= FOOTER (Подвал сайта) ================= -->
<footer class="site-footer">
    <div class="footer-glow"></div>
    <div class="footer-container">
        
        <div class="footer-top">
            <!-- Колонка 1: Бренд и описание -->
            <div class="footer-brand">
                <a href="index.html" class="footer-logo">District</a>
                <p class="footer-tagline" data-i18n="footer_tagline">
                    Цифровой спортивный паспорт и гид для путешественников, экспатов и цифровых кочевников. Тренируйся в любой точке мира без годовых контрактов и местных ID.
                </p>
                <div class="footer-socials">
                    <a href="https://t.me" target="_blank" rel="noopener" class="social-pill">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                        <span>Telegram</span>
                    </a>
                    <a href="https://instagram.com" target="_blank" rel="noopener" class="social-pill">
                        <span>Instagram</span>
                    </a>
                    <a href="https://youtube.com" target="_blank" rel="noopener" class="social-pill">
                        <span>YouTube</span>
                    </a>
                </div>
            </div>

            <!-- Колонка 2: Навигация -->
            <div class="footer-links-group">
                <h4 class="footer-heading" data-i18n="footer_heading_platform">Платформа</h4>
                <ul class="footer-list">
                    <li><a href="index.html" data-i18n="footer_link_hubs">Спортивные хабы</a></li>
                    <li><a href="about.html" data-i18n="footer_link_about">О проекте</a></li>
                    <li><a href="how-it-works.html" data-i18n="footer_link_how">Как это работает</a></li>
                    <li><a href="pricing.html" data-i18n="footer_link_pricing">Тарифы</a></li>
                </ul>
            </div>

            <!-- Колонка 3: Топ-направления -->
            <div class="footer-links-group">
                <h4 class="footer-heading" data-i18n="footer_heading_destinations">Направления</h4>
                <ul class="footer-list">
                    <li>
                        <a href="hub.html?city=dubai&sport=all" class="footer-city-live">
                            <span data-i18n="footer_city_dubai">Дубай (ОАЭ)</span>
                            <span class="city-badge-live">Live</span>
                        </a>
                    </li>
                    <li class="footer-city-soon">
                        <span data-i18n="footer_city_bali">Бали (Индонезия)</span>
                        <span class="city-badge-soon" data-i18n="footer_badge_soon">Скоро</span>
                    </li>
                    <li class="footer-city-soon">
                        <span data-i18n="footer_city_lisbon">Лиссабон (Португалия)</span>
                        <span class="city-badge-soon" data-i18n="footer_badge_soon">Скоро</span>
                    </li>
                    <li class="footer-city-soon">
                        <span data-i18n="footer_city_barcelona">Барселона (Испания)</span>
                        <span class="city-badge-soon" data-i18n="footer_badge_soon">Скоро</span>
                    </li>
                </ul>
            </div>

            <!-- Колонка 4: Документы и поддержка -->
            <div class="footer-links-group">
                <h4 class="footer-heading" data-i18n="footer_heading_legal">Документы и помощь</h4>
                <ul class="footer-list">
                    <li><a href="legal.html?doc=terms" data-i18n="footer_link_terms">Пользовательское соглашение</a></li>
                    <li><a href="legal.html?doc=refund" data-i18n="footer_link_refund">Правила возврата (Refund Policy)</a></li>
                    <li><a href="legal.html?doc=privacy" data-i18n="footer_link_privacy">Политика конфиденциальности</a></li>
                    <li><a href="mailto:support@itsdistrict.com" class="footer-mail">support@itsdistrict.com</a></li>
                </ul>
            </div>
        </div>

        <!-- Нижняя полоса -->
        <div class="footer-bottom">
            <p class="footer-copyright" data-i18n="footer_copyright">© 2026 District. Все права защищены.</p>
            <div class="footer-payment-badges">
                <span class="pay-badge">Visa / Mastercard</span>
                <span class="pay-badge">Apple Pay</span>
                <span class="pay-badge">Telegram Pay</span>
                <span class="pay-badge">USDT</span>
            </div>
        </div>

    </div>
</footer>
`;

document.addEventListener("DOMContentLoaded", () => {
    // 1. Вставляем футер
    const footerPlaceholder = document.getElementById("footer-placeholder");
    if (footerPlaceholder) {
        footerPlaceholder.innerHTML = footerHTML;
        
        // Если i18n.js уже загружен, применяем переводы к новым элементам
        if (window.i18n && window.i18n.getLang) {
            const currentLang = window.i18n.getLang();
            const dict = window.LOCALES && window.LOCALES[currentLang] ? window.LOCALES[currentLang] : {};
            
            footerPlaceholder.querySelectorAll('[data-i18n]').forEach(el => {
                const key = el.dataset.i18n;
                if (dict[key]) el.innerHTML = dict[key];
            });
        }
    }

    // 2. Логика FAQ (аккордеон на странице "Как это работает")
    const faqItems = document.querySelectorAll('#districtFaqList .faq-bento-item');
    faqItems.forEach(item => {
        const btn = item.querySelector('.faq-bento-question');
        if (!btn) return;
        
        btn.addEventListener('click', () => {
            const isOpen = item.classList.contains('is-open');

            faqItems.forEach(other => {
                other.classList.remove('is-open');
                const otherBtn = other.querySelector('.faq-bento-question');
                if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
            });

            if (!isOpen) {
                item.classList.add('is-open');
                btn.setAttribute('aria-expanded', 'true');
            }
        });
    });
});