        // AVVIO APPLICAZIONE
        // ====================================================================
        window.addEventListener('DOMContentLoaded', () => {
            loadData();
            updateShoppingBadges();
            updateApiKeyStatusBadge();
            switchTab('inventory');
        });
