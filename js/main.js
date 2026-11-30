        // AVVIO APPLICAZIONE
        // ====================================================================
        window.addEventListener('DOMContentLoaded', () => {
            loadData();
            updateShoppingBadges();
            updateApiKeyStatusBadge();
            switchTab('inventory');
        });

        // PWA: registra il service worker (richiede https o localhost)
        if ('serviceWorker' in navigator) {
            window.addEventListener('load', () => {
                navigator.serviceWorker.register('sw.js').catch(() => {});
            });
        }
