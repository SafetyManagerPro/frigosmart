        // ====================================================================
        // NORMALIZZAZIONE DEI DATI IN INGRESSO
        // Usata a caricamento, import backup e per le ricette dell'AI: tipi e valori
        // sono forzati a quelli attesi, così il resto dell'app (e l'HTML che genera)
        // non dipende da file di backup o risposte esterne scritti male.
        // ====================================================================
        const VALID_UNITS = ['g', 'kg', 'ml', 'L', 'pz', 'conf'];
        const VALID_LOCATIONS = ['Frigo', 'Freezer', 'Dispensa'];
        const VALID_MEAL_KEYS = ['colazione', 'pranzo', 'cena'];
        const VALID_MENU_DAYS = ['Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato', 'Domenica'];

        function normStr(v, max = 120) {
            return String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);
        }

        function normNum(v, fallback = 0) {
            const n = typeof v === 'number' ? v : parseFloat(String(v == null ? '' : v).replace(',', '.'));
            return Number.isFinite(n) ? n : fallback;
        }

        function normDate(v) {
            const s = normStr(v, 10);
            return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : '';
        }

        function normUnit(v) {
            if (v === 'l') return 'L';
            return VALID_UNITS.includes(v) ? v : 'pz';
        }

        function normLocation(v) {
            return VALID_LOCATIONS.includes(v) ? v : 'Frigo';
        }

        function newLocalId(prefix) {
            return prefix + '_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
        }

        function normalizeInventoryItem(raw) {
            if (!raw || typeof raw !== 'object') return null;
            const name = normStr(raw.name);
            const qty = normNum(raw.qty, NaN);
            if (!name || !(qty > 0)) return null;
            const buyQty = normNum(raw.buyQty, 0);
            return {
                id: safeId(raw.id) || newLocalId('inv'),
                name, location: normLocation(raw.location), qty: Math.round(qty * 100) / 100,
                unit: normUnit(raw.unit), expiry: normDate(raw.expiry),
                buyQty: buyQty > 0 ? buyQty : qty
            };
        }

        function normalizeShoppingItem(raw) {
            if (!raw || typeof raw !== 'object') return null;
            const name = normStr(raw.name);
            const qty = normNum(raw.qty, NaN);
            if (!name || !(qty > 0)) return null;
            const item = {
                id: safeId(raw.id) || newLocalId('shop'),
                name, qty: Math.round(qty * 100) / 100, unit: normUnit(raw.unit),
                location: normLocation(raw.location), checked: raw.checked === true
            };
            if (raw.auto === true) item.auto = true;
            return item;
        }

        function normalizeRecipe(raw) {
            if (!raw || typeof raw !== 'object') return null;
            const titolo = normStr(raw.titolo, 160);
            if (!titolo || !Array.isArray(raw.ingredienti)) return null;
            const ingredienti = raw.ingredienti.slice(0, 60).map(i => {
                if (!i || typeof i !== 'object') return null;
                const nome = normStr(i.nome, 120);
                if (!nome) return null;
                return { nome, quantita: Math.max(0, normNum(i.quantita, 0)), unita: normStr(i.unita, 20), inventoryId: normStr(i.inventoryId, 60) };
            }).filter(Boolean);
            const procedimento = (Array.isArray(raw.procedimento) ? raw.procedimento : []).slice(0, 60).map(s => {
                if (typeof s === 'string') s = { testo: s };
                if (!s || typeof s !== 'object') return null;
                const testo = normStr(s.testo, 1200);
                if (!testo) return null;
                return {
                    testo, programma: normStr(s.programma, 60), tempo: normStr(s.tempo, 40),
                    temperatura: normStr(s.temperatura, 40), velocita: normStr(s.velocita, 40),
                    antiorario: s.antiorario === true, accessorio: normStr(s.accessorio, 60)
                };
            }).filter(Boolean);
            const rec = {
                titolo, descrizione: normStr(raw.descrizione, 600),
                tempoMinuti: Math.max(0, Math.round(normNum(raw.tempoMinuti, 0))),
                difficolta: normStr(raw.difficolta, 30),
                porzioni: Math.max(1, Math.round(normNum(raw.porzioni, 2))),
                ingredienti, procedimento,
                mode: raw.mode === 'MCS' ? 'MCS' : 'Tradizionale',
                mealType: normStr(raw.mealType, 30)
            };
            if (raw.id) rec.id = safeId(raw.id);
            if (raw.fonte) rec.fonte = normStr(raw.fonte, 30);
            return rec;
        }

        function normalizeMenu(raw) {
            const menu = {};
            Object.keys(raw).forEach(day => {
                if (!VALID_MENU_DAYS.includes(day) || !raw[day] || typeof raw[day] !== 'object') return;
                VALID_MEAL_KEYS.forEach(meal => {
                    const slot = raw[day][meal];
                    if (!slot || typeof slot !== 'object') return;
                    const title = normStr(slot.title, 160);
                    if (!title) return;
                    if (!menu[day]) menu[day] = {};
                    menu[day][meal] = { title, recipeId: safeId(slot.recipeId), isMcs: slot.isMcs === true };
                });
            });
            return menu;
        }

        // Valida e normalizza un intero insieme di dati. Lancia un errore se la struttura
        // non è valida; restituisce anche quanti elementi singoli sono stati scartati.
        function normalizeState(data) {
            if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Formato non valido');
            if (!Array.isArray(data.inventory)) throw new Error('Formato non valido');
            if (data.shoppingList !== undefined && !Array.isArray(data.shoppingList)) throw new Error('Formato non valido');
            if (data.savedRecipes !== undefined && !Array.isArray(data.savedRecipes)) throw new Error('Formato non valido');
            if (data.weeklyMenu !== undefined && (typeof data.weeklyMenu !== 'object' || data.weeklyMenu === null || Array.isArray(data.weeklyMenu))) throw new Error('Formato non valido');

            let skipped = 0;
            const keep = (list, fn) => list.map(x => { const r = fn(x); if (!r) skipped++; return r; }).filter(Boolean);
            const state = {
                inventory: keep(data.inventory, normalizeInventoryItem),
                shoppingList: keep(data.shoppingList || [], normalizeShoppingItem),
                savedRecipes: keep(data.savedRecipes || [], normalizeRecipe),
                weeklyMenu: normalizeMenu(data.weeklyMenu || {})
            };
            state.skipped = skipped;
            return state;
        }
