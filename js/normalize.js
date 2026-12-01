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

        // ====================================================================
        // CATEGORIE ALIMENTARI
        // ====================================================================
        const FOOD_CATEGORIES = [
            { id: 'pasta',       label: 'Pasta & Cereali',    icon: 'fa-wheat-awn',      badgeBg: 'bg-amber-50',   badgeText: 'text-amber-700',   headerText: 'text-amber-600' },
            { id: 'carne',       label: 'Carne',              icon: 'fa-drumstick-bite', badgeBg: 'bg-red-50',     badgeText: 'text-red-700',     headerText: 'text-red-600' },
            { id: 'pesce',       label: 'Pesce',              icon: 'fa-fish',           badgeBg: 'bg-cyan-50',    badgeText: 'text-cyan-700',    headerText: 'text-cyan-600' },
            { id: 'salumi',      label: 'Salumi & Affettati', icon: 'fa-bacon',          badgeBg: 'bg-rose-50',    badgeText: 'text-rose-700',    headerText: 'text-rose-600' },
            { id: 'formaggi',    label: 'Formaggi & Latticini', icon: 'fa-cheese',       badgeBg: 'bg-yellow-50',  badgeText: 'text-yellow-700',  headerText: 'text-yellow-600' },
            { id: 'uova',        label: 'Uova',               icon: 'fa-egg',            badgeBg: 'bg-orange-50',  badgeText: 'text-orange-700',  headerText: 'text-orange-600' },
            { id: 'ortaggi',     label: 'Ortaggi & Verdure',  icon: 'fa-carrot',         badgeBg: 'bg-green-50',   badgeText: 'text-green-700',   headerText: 'text-green-600' },
            { id: 'frutta',      label: 'Frutta',             icon: 'fa-apple-whole',    badgeBg: 'bg-pink-50',    badgeText: 'text-pink-700',    headerText: 'text-pink-600' },
            { id: 'conserve',    label: 'Conserve & Scatolame', icon: 'fa-jar',          badgeBg: 'bg-stone-50',   badgeText: 'text-stone-700',   headerText: 'text-stone-600' },
            { id: 'surgelati',   label: 'Surgelati',          icon: 'fa-snowflake',      badgeBg: 'bg-sky-50',     badgeText: 'text-sky-700',     headerText: 'text-sky-600' },
            { id: 'bevande',     label: 'Bevande',            icon: 'fa-glass-water',    badgeBg: 'bg-blue-50',    badgeText: 'text-blue-700',    headerText: 'text-blue-600' },
            { id: 'condimenti',  label: 'Condimenti & Spezie', icon: 'fa-pepper-hot',   badgeBg: 'bg-lime-50',    badgeText: 'text-lime-700',    headerText: 'text-lime-600' },
            { id: 'dolci',       label: 'Dolci & Snack',      icon: 'fa-cookie-bite',    badgeBg: 'bg-fuchsia-50', badgeText: 'text-fuchsia-700', headerText: 'text-fuchsia-600' },
            { id: 'panetteria',  label: 'Pane & Panetteria',  icon: 'fa-bread-slice',    badgeBg: 'bg-amber-50',   badgeText: 'text-amber-700',   headerText: 'text-amber-600' },
            { id: 'altro',       label: 'Altro',              icon: 'fa-box',            badgeBg: 'bg-slate-50',   badgeText: 'text-slate-700',   headerText: 'text-slate-600' }
        ];

        const VALID_CATEGORIES = FOOD_CATEGORIES.map(c => c.id);

        function getCategoryMeta(catId) {
            return FOOD_CATEGORIES.find(c => c.id === catId) || FOOD_CATEGORIES[FOOD_CATEGORIES.length - 1];
        }

        // Keywords per auto-detect dal nome prodotto (italiano, case-insensitive)
        const CATEGORY_KEYWORDS = {
            pasta: ['pasta', 'penne', 'spaghetti', 'fusilli', 'rigatoni', 'farfalle', 'lasagn', 'riso', 'carnaroli', 'arborio', 'basmati', 'farro', 'orzo', 'couscous', 'gnocchi', 'tortellini', 'ravioli', 'tagliatelle', 'linguine', 'maccheroni', 'fettuccine', 'orecchiette', 'bucatini', 'paccheri', 'crespelle', 'noodle', 'farina', 'polenta', 'semola', 'cereali', 'cornflakes', 'muesli', 'avena', 'quinoa'],
            carne: ['pollo', 'manzo', 'maiale', 'vitello', 'tacchino', 'agnello', 'coniglio', 'anatra', 'carne', 'bistecca', 'scaloppina', 'arrosto', 'macinato', 'macinata', 'hamburger', 'salsiccia', 'spezzatino', 'fettina', 'braciola', 'petto di', 'coscia', 'sovracoscia', 'arista'],
            pesce: ['pesce', 'salmone', 'tonno', 'merluzzo', 'orata', 'branzino', 'spigola', 'gambero', 'gamberetto', 'calamaro', 'polpo', 'cozz', 'vongol', 'alice', 'acciuga', 'sardina', 'sgombro', 'pesce spada', 'trota', 'baccalà', 'stoccafisso', 'frutti di mare', 'scampi', 'seppia'],
            salumi: ['prosciutto', 'salame', 'mortadella', 'bresaola', 'speck', 'pancetta', 'guanciale', 'coppa', 'lardo', 'würstel', 'salumi', 'affettato', 'affettati', 'crudo', 'cotto'],
            formaggi: ['formaggio', 'mozzarella', 'parmigiano', 'grana', 'pecorino', 'ricotta', 'mascarpone', 'gorgonzola', 'provolone', 'fontina', 'taleggio', 'asiago', 'emmental', 'brie', 'stracchino', 'squacquerone', 'scamorza', 'burrata', 'caciotta', 'philadelphia', 'robiola', 'latte', 'yogurt', 'panna', 'burro', 'latticini'],
            uova: ['uov', 'albume', 'tuorlo'],
            conserve: ['pelati', 'passata', 'conserva', 'scatola', 'latta', 'barattolo', 'sottoli', 'sottaceti', 'marmellata', 'confettura', 'miele', 'sugo pronto', 'pesto', 'ragù'],
            ortaggi: ['zucchin', 'pomodor', 'melanzane', 'peperoni', 'cipolla', 'aglio', 'carota', 'patata', 'insalata', 'lattuga', 'rucola', 'spinaci', 'bietol', 'cavol', 'broccol', 'cavolfiore', 'verza', 'finocchio', 'carciofo', 'asparagi', 'fagiolini', 'piselli', 'fava', 'lenticchi', 'ceci', 'fagioli', 'sedano', 'porro', 'radicchio', 'funghi', 'champignon', 'basilico', 'prezzemolo', 'verdur', 'ortaggi', 'zucca', 'rape', 'barbabietola', 'cetriolo', 'mais', 'olive', 'legumi'],
            frutta: ['mela', 'mele', 'pera', 'pere', 'banana', 'arancia', 'arance', 'mandarini', 'limone', 'limoni', 'fragol', 'lamponi', 'mirtilli', 'ciliegi', 'pesche', 'pesca', 'albicocca', 'prugna', 'kiwi', 'ananas', 'mango', 'melograno', 'uva', 'fichi', 'cocomero', 'anguria', 'melone', 'frutta', 'cocco', 'avocado', 'frutta secca', 'noci', 'mandorle', 'nocciole', 'pistacchi', 'arachidi', 'castagne'],
            surgelati: ['surgelat', 'congelat', 'frozen', 'bastoncini', 'gelato', 'ghiaccio'],
            bevande: ['acqua', 'birra', 'vino', 'succo', 'coca cola', 'pepsi', 'aranciata', 'sprite', 'fanta', 'bevand', 'bibita', 'caffè', 'tè', 'tisana', 'spremuta', 'limonata', 'prosecco', 'spumante'],
            condimenti: ['olio', 'aceto', 'sale', 'pepe', 'zucchero', 'spezia', 'spezie', 'origano', 'rosmarino', 'salvia', 'timo', 'cannella', 'noce moscata', 'paprika', 'curry', 'curcuma', 'maionese', 'ketchup', 'senape', 'salsa', 'dado', 'brodo', 'lievito', 'vaniglia', 'bicarbonato', 'amido'],
            dolci: ['biscott', 'cioccolat', 'torta', 'nutella', 'merendina', 'cracker', 'grissini', 'fette biscottate', 'crostata', 'brioche', 'cornetto', 'wafer', 'snack', 'patatine', 'chips', 'caramell', 'budino'],
            panetteria: ['pane', 'panino', 'focaccia', 'piadina', 'pizza', 'pizzetta', 'pancarrè', 'frisella', 'tarallo', 'taralli', 'grissino']
        };

        // Mapping tag OFF → categorie (en: prefix)
        const OFF_TAG_MAP = {
            'en:pastas': 'pasta', 'en:rices': 'pasta', 'en:cereals': 'pasta', 'en:noodles': 'pasta', 'en:flours': 'pasta', 'en:grains': 'pasta',
            'en:meats': 'carne', 'en:poultry': 'carne', 'en:beef': 'carne', 'en:pork': 'carne',
            'en:fishes': 'pesce', 'en:seafood': 'pesce', 'en:smoked-fishes': 'pesce', 'en:shrimp': 'pesce',
            'en:sausages': 'salumi', 'en:hams': 'salumi', 'en:cured-meats': 'salumi', 'en:deli-meats': 'salumi',
            'en:cheeses': 'formaggi', 'en:milks': 'formaggi', 'en:yogurts': 'formaggi', 'en:creams': 'formaggi', 'en:butters': 'formaggi', 'en:dairy': 'formaggi',
            'en:eggs': 'uova',
            'en:vegetables': 'ortaggi', 'en:legumes': 'ortaggi', 'en:salads': 'ortaggi', 'en:mushrooms': 'ortaggi',
            'en:fruits': 'frutta', 'en:nuts': 'frutta', 'en:dried-fruits': 'frutta',
            'en:canned-foods': 'conserve', 'en:sauces': 'conserve', 'en:jams': 'conserve', 'en:honeys': 'conserve',
            'en:frozen-foods': 'surgelati', 'en:ice-creams': 'surgelati',
            'en:beverages': 'bevande', 'en:waters': 'bevande', 'en:juices': 'bevande', 'en:sodas': 'bevande', 'en:beers': 'bevande', 'en:wines': 'bevande', 'en:coffees': 'bevande', 'en:teas': 'bevande',
            'en:condiments': 'condimenti', 'en:spices': 'condimenti', 'en:vinegars': 'condimenti', 'en:olive-oils': 'condimenti', 'en:plant-based-oils-and-fats': 'condimenti',
            'en:biscuits': 'dolci', 'en:chocolates': 'dolci', 'en:snacks': 'dolci', 'en:confectioneries': 'dolci', 'en:sweet-snacks': 'dolci', 'en:sweets': 'dolci',
            'en:breads': 'panetteria', 'en:pizzas': 'panetteria', 'en:flatbreads': 'panetteria'
        };

        /**
         * Auto-detect categoria da nome prodotto e (opzionalmente) tag OFF.
         * @param {string} name - Nome prodotto
         * @param {string[]} [offTags] - Tag categories_tags da Open Food Facts
         * @returns {string} - ID categoria (default: 'altro')
         */
        function detectCategory(name, offTags) {
            // 1) Prima prova dai tag OFF (più affidabili)
            if (Array.isArray(offTags)) {
                for (const tag of offTags) {
                    const cat = OFF_TAG_MAP[tag];
                    if (cat) return cat;
                }
                // Prova con match parziale su tag OFF
                for (const tag of offTags) {
                    for (const [prefix, cat] of Object.entries(OFF_TAG_MAP)) {
                        if (tag.includes(prefix.replace('en:', ''))) return cat;
                    }
                }
            }
            // 2) Fallback: keywords sul nome
            const lower = (name || '').toLowerCase();
            for (const [cat, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
                for (const kw of keywords) {
                    if (lower.includes(kw)) return cat;
                }
            }
            return 'altro';
        }

        function normCategory(v) {
            return VALID_CATEGORIES.includes(v) ? v : '';
        }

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
            const cat = normCategory(raw.category) || detectCategory(name, raw._offTags);
            return {
                id: safeId(raw.id) || newLocalId('inv'),
                name, location: normLocation(raw.location), qty: Math.round(qty * 100) / 100,
                unit: normUnit(raw.unit), expiry: normDate(raw.expiry),
                buyQty: buyQty > 0 ? buyQty : qty,
                category: cat
            };
        }

        function normalizeShoppingItem(raw) {
            if (!raw || typeof raw !== 'object') return null;
            const name = normStr(raw.name);
            const qty = normNum(raw.qty, NaN);
            if (!name || !(qty > 0)) return null;
            const cat = normCategory(raw.category) || detectCategory(name);
            const item = {
                id: safeId(raw.id) || newLocalId('shop'),
                name, qty: Math.round(qty * 100) / 100, unit: normUnit(raw.unit),
                location: normLocation(raw.location), checked: raw.checked === true,
                category: cat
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
