        // AVVIO APPLICAZIONE
        // ====================================================================
        window.addEventListener('DOMContentLoaded', () => {
            loadData();
            loadBarcodeCache();
            updateShoppingBadges();
            updateApiKeyStatusBadge();
            initIngredientsResize();
            switchTab('inventory');
        });

        // PWA + avviso aggiornamenti
        // Un nuovo service worker resta "in attesa" finché l'utente non preme Aggiorna.
        let updateRequested = false;

        function showUpdateBanner(worker) {
            const banner = document.getElementById('update-banner');
            banner.classList.remove('hidden');
            document.getElementById('update-now').onclick = () => {
                updateRequested = true;
                worker.postMessage('SKIP_WAITING');
            };
            document.getElementById('update-later').onclick = () => banner.classList.add('hidden');
        }

        if ('serviceWorker' in navigator) {
            // Ricarica solo se l'utente ha chiesto l'aggiornamento (non alla prima installazione)
            navigator.serviceWorker.addEventListener('controllerchange', () => {
                if (updateRequested) window.location.reload();
            });

            window.addEventListener('load', () => {
                navigator.serviceWorker.register('sw.js').then(reg => {
                    if (reg.waiting && navigator.serviceWorker.controller) showUpdateBanner(reg.waiting);

                    reg.addEventListener('updatefound', () => {
                        const nw = reg.installing;
                        if (!nw) return;
                        nw.addEventListener('statechange', () => {
                            if (nw.state === 'installed' && navigator.serviceWorker.controller) showUpdateBanner(nw);
                        });
                    });

                    const check = () => reg.update().catch(() => {});
                    setInterval(check, 60 * 60 * 1000);
                    document.addEventListener('visibilitychange', () => {
                        if (document.visibilityState === 'visible') check();
                    });
                }).catch(() => {});
            });
        }
