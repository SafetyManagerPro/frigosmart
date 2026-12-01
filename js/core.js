        // ====================================================================
        // STATO APPLICATIVO & COSTANTI
        // ====================================================================
        const STORAGE_KEYS = {
            INVENTORY: 'frigosmart_v2_inventory',
            SHOPPING: 'frigosmart_v2_shopping',
            MENU: 'frigosmart_v2_menu',
            SAVED_RECIPES: 'frigosmart_v2_saved_recipes',
            API_KEY: 'frigosmart_gemini_api_key',
            API_MODEL: 'frigosmart_gemini_model'
        };

        const DAYS_OF_WEEK = ['Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato', 'Domenica'];

        let inventory = [];
        let shoppingList = [];
        let weeklyMenu = {};
        let savedRecipes = [];

        let currentTab = 'inventory';
        let inventoryFilter = 'all';
        let cookingMode = 'MCS'; // 'Tradizionale' | 'MCS'
        let selectedMealType = 'Pranzo';
        let selectedMainIds = new Set();
        let selectedQuickFilters = new Set();

        let currentGeneratedRecipe = null;
        let currentRecipeAnalysis = [];
        let recipeAlreadyDeducted = false;
        let pendingSlotTarget = null;

        // Data locale in formato YYYY-MM-DD (toISOString usa l'UTC e sfasa di un giorno)
        function toLocalDateString(d) {
            const pad = n => String(n).padStart(2, '0');
            return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
        }

        function getRelativeDate(daysOffset) {
            const d = new Date();
            d.setDate(d.getDate() + daysOffset);
            return toLocalDateString(d);
        }

        function getDefaultInventory() {
            return [
                { id: 'inv_1', name: 'Uova fresche', location: 'Frigo', qty: 6, unit: 'pz', expiry: getRelativeDate(2), category: 'uova' },
                { id: 'inv_2', name: 'Zucchine', location: 'Frigo', qty: 3, unit: 'pz', expiry: getRelativeDate(1), category: 'ortaggi' },
                { id: 'inv_3', name: 'Latte fresco', location: 'Frigo', qty: 1, unit: 'L', expiry: getRelativeDate(2), category: 'formaggi' },
                { id: 'inv_4', name: 'Parmigiano Reggiano', location: 'Frigo', qty: 180, unit: 'g', expiry: getRelativeDate(15), category: 'formaggi' },
                { id: 'inv_5', name: 'Yogurt greco', location: 'Frigo', qty: 2, unit: 'conf', expiry: getRelativeDate(3), category: 'formaggi' },
                { id: 'inv_6', name: 'Petto di pollo surgelato', location: 'Freezer', qty: 500, unit: 'g', expiry: getRelativeDate(45), category: 'carne' },
                { id: 'inv_7', name: 'Piselli surgelati', location: 'Freezer', qty: 400, unit: 'g', expiry: getRelativeDate(90), category: 'surgelati' },
                { id: 'inv_8', name: 'Riso Carnaroli', location: 'Dispensa', qty: 1, unit: 'kg', expiry: getRelativeDate(180), category: 'pasta' },
                { id: 'inv_9', name: 'Pasta (Penne)', location: 'Dispensa', qty: 500, unit: 'g', expiry: getRelativeDate(200), category: 'pasta' },
                { id: 'inv_10', name: 'Farina 00', location: 'Dispensa', qty: 1, unit: 'kg', expiry: getRelativeDate(150), category: 'pasta' },
                { id: 'inv_11', name: 'Olio EVO', location: 'Dispensa', qty: 750, unit: 'ml', expiry: getRelativeDate(240), category: 'condimenti' }
            ];
        }

        // ====================================================================
        // PERSISTENZA & BACKUP JSON
        // ====================================================================
        // Gli id finiscono in attributi onclick: ammettiamo solo caratteri sicuri
        function safeId(id) {
            return String(id == null ? '' : id).replace(/[^A-Za-z0-9_-]/g, '_');
        }

        function sanitizeIds() {
            inventory.forEach(i => {
                i.id = safeId(i.id);
                // Quantità "tipica" da riacquistare quando l'alimento finisce
                if (!(i.buyQty > 0)) i.buyQty = i.qty;
            });
            shoppingList.forEach(i => { i.id = safeId(i.id); });
            savedRecipes.forEach(r => { r.id = safeId(r.id); });
            Object.values(weeklyMenu).forEach(day => Object.values(day || {}).forEach(slot => {
                if (slot && slot.recipeId) slot.recipeId = safeId(slot.recipeId);
            }));
        }

        function loadData() {
            try {
                const rawInv = localStorage.getItem(STORAGE_KEYS.INVENTORY);
                const st = normalizeState({
                    inventory: rawInv ? JSON.parse(rawInv) : [],
                    shoppingList: JSON.parse(localStorage.getItem(STORAGE_KEYS.SHOPPING) || '[]'),
                    weeklyMenu: JSON.parse(localStorage.getItem(STORAGE_KEYS.MENU) || '{}'),
                    savedRecipes: JSON.parse(localStorage.getItem(STORAGE_KEYS.SAVED_RECIPES) || '[]')
                });
                inventory = st.inventory; shoppingList = st.shoppingList;
                weeklyMenu = st.weeklyMenu; savedRecipes = st.savedRecipes;
            } catch (err) {
                // Dati del browser illeggibili: si riparte da vuoto (senza sovrascrivere finché l'utente non salva)
                inventory = []; shoppingList = []; weeklyMenu = {}; savedRecipes = [];
            }
        }

        // Carica alcuni alimenti di esempio (solo su richiesta dell'utente)
        function loadSampleInventory() {
            inventory = inventory.concat(getDefaultInventory().map(i => ({ ...i, buyQty: i.qty })));
            saveData();
            renderInventory();
            showToast('Alimenti di esempio caricati: puoi eliminarli quando vuoi.', 'info');
        }

        function saveData() {
            try {
                localStorage.setItem(STORAGE_KEYS.INVENTORY, JSON.stringify(inventory));
                localStorage.setItem(STORAGE_KEYS.SHOPPING, JSON.stringify(shoppingList));
                localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(weeklyMenu));
                localStorage.setItem(STORAGE_KEYS.SAVED_RECIPES, JSON.stringify(savedRecipes));
                updateShoppingBadges();
            } catch (err) {
                showToast('Errore nel salvataggio locale.', 'error');
            }
        }

        function exportBackup() {
            const backup = {
                version: 2,
                exportedAt: new Date().toISOString(),
                inventory, shoppingList, weeklyMenu, savedRecipes,
                barcodes: (typeof barcodeCache !== 'undefined') ? barcodeCache : {}
            };
            const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `frigosmart-backup-${toLocalDateString(new Date())}.json`;
            a.click();
            URL.revokeObjectURL(url);
            showToast('Backup JSON esportato!');
        }

        function importBackup(event) {
            const file = event.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target.result);
                    // Prima si valida tutto: se qualcosa non va, i dati attuali restano intatti
                    const st = normalizeState(data);
                    inventory = st.inventory;
                    shoppingList = st.shoppingList;
                    weeklyMenu = st.weeklyMenu;
                    savedRecipes = st.savedRecipes;
                    if (data.barcodes && typeof data.barcodes === 'object' && !Array.isArray(data.barcodes) && typeof barcodeCache !== 'undefined') {
                        Object.entries(data.barcodes).forEach(([code, v]) => {
                            if (isValidBarcode(code) && v && typeof v.name === 'string') rememberBarcode(code, v);
                        });
                    }
                    saveData();
                    switchTab(currentTab);
                    showToast(st.skipped > 0 ? `Backup importato (${st.skipped} elementi non validi ignorati).` : 'Backup importato con successo!');
                } catch (err) {
                    showToast('File di backup non valido.', 'error');
                }
            };
            reader.readAsText(file);
            event.target.value = '';
        }

        // ====================================================================
