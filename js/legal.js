// js/legal.js
document.addEventListener('DOMContentLoaded', () => {
    const tabs = document.querySelectorAll('.legal-tab');
    const docs = document.querySelectorAll('.legal-doc');

    // Функция переключения вкладок
    function switchTab(docName) {
        tabs.forEach(t => {
            t.classList.toggle('active', t.getAttribute('data-doc') === docName);
        });
        docs.forEach(doc => {
            doc.classList.toggle('active', doc.id === 'doc-' + docName);
        });
    }

    // 1. Обработка кликов по вкладкам
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const targetDoc = tab.getAttribute('data-doc');
            switchTab(targetDoc);
            // Обновляем URL без перезагрузки
            const url = new URL(location.href);
            url.searchParams.set('doc', targetDoc);
            history.replaceState(null, '', url);
        });
    });

    // 2. Открываем нужную вкладку при загрузке страницы (из URL)
    const urlDoc = new URLSearchParams(location.search).get('doc');
    if (urlDoc && ['terms', 'refund', 'privacy'].includes(urlDoc)) {
        switchTab(urlDoc);
    }
});