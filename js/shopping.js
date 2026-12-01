        // TAB 4: LISTA DELLA SPESA SMART
        // ====================================================================
        function addInventoryItemToShopping(id) {
            const item = inventory.find(i => i.id === id);
            if (item) quickAddToShopping(item.name, item.qty, item.unit, item.location, item.category);
        }

        function quickAddToShopping(name, qty, unit, location = 'Frigo', category = '') {
            shoppingList.push({
                id: 'shop_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
                name, qty: parseFloat(qty) || 1, unit: unit || 'pz', location, checked: false,
                category: category || detectCategory(name)
            });
            saveData();
            showToast(`"${name}" aggiunto alla Lista Spesa!`);
        }

        function addShoppingItem(e) {
            e.preventDefault();
            const name = document.getElementById('shop-name').value.trim();
            const qty = parseFloat(document.getElementById('shop-qty').value);
            const unit = document.getElementById('shop-unit').value;
            const location = document.getElementById('shop-loc').value;
            if (!name || isNaN(qty) || qty <= 0) return;
            if (pendingShopBarcode) { rememberBarcode(pendingShopBarcode, { name, qty, unit }); pendingShopBarcode = ''; }

            shoppingList.push({ id: 'shop_' + Date.now(), name, qty, unit, location, checked: false, category: detectCategory(name) });
            document.getElementById('shopping-form').reset();
            document.getElementById('shop-qty').value = 1;
            saveData(); renderShoppingList();
            showToast(`"${name}" aggiunto alla lista!`);
        }

        // Aggiunge alla lista della spesa un alimento terminato (senza duplicati)
        function autoAddFinishedToShopping(item, lastQty) {
            const name = item.name.trim();
            const dup = shoppingList.some(s => !s.checked && s.name.toLowerCase().trim() === name.toLowerCase());
            if (dup) return false;
            shoppingList.push({
                id: 'shop_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
                name, qty: parseFloat(item.buyQty) || parseFloat(lastQty) || 1,
                unit: item.unit || 'pz', location: item.location || 'Frigo',
                checked: false, auto: true, category: item.category || detectCategory(name)
            });
            saveData();
            if (currentTab === 'shopping') renderShoppingList();
            return true;
        }

        // Inserisce un articolo acquistato tra i prodotti disponibili (somma se esiste già)
        function addPurchasedToInventory(p) {
            const existing = inventory.find(inv => inv.name.toLowerCase().trim() === p.name.toLowerCase().trim() && inv.location === p.location);
            if (existing) {
                const pBase = toBaseUnit(p.qty, p.unit);
                const eBase = toBaseUnit(existing.qty, existing.unit);
                if (pBase.base === eBase.base) {
                    existing.qty = parseFloat(fromBaseUnit(pBase.qty + eBase.qty, existing.unit).toFixed(2));
                    existing.buyQty = Math.max(existing.buyQty || 0, p.qty);
                    // Con due lotti si tiene la scadenza più vicina (scelta prudente)
                    if (p.expiry && (!existing.expiry || p.expiry < existing.expiry)) existing.expiry = p.expiry;
                    return;
                }
            }
            inventory.push({
                id: 'inv_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
                name: p.name, location: p.location, qty: p.qty, unit: p.unit, expiry: p.expiry || '', buyQty: p.qty,
                category: p.category || detectCategory(p.name)
            });
        }

        // Spunta = acquisto effettuato: chiede la scadenza (facoltativa) e passa l'articolo ai prodotti disponibili
        let pendingPurchaseId = null;

        function toggleShoppingCheck(id) {
            const item = shoppingList.find(i => i.id === id);
            if (!item) return;
            if (item.checked) { item.checked = false; saveData(); renderShoppingList(); return; }
            pendingPurchaseId = id;
            document.getElementById('purchase-name').textContent = item.name;
            document.getElementById('purchase-expiry').value = '';
            document.getElementById('purchase-modal').classList.remove('hidden');
            renderShoppingList(); // riporta la spunta allo stato reale finché non si conferma
        }

        function closePurchaseModal() {
            pendingPurchaseId = null;
            document.getElementById('purchase-modal').classList.add('hidden');
        }

        function setPurchaseExpiryIn(days) {
            const d = new Date();
            d.setDate(d.getDate() + days);
            document.getElementById('purchase-expiry').value = toLocalDateString(d);
        }

        function confirmPurchase(withExpiry) {
            const item = shoppingList.find(i => i.id === pendingPurchaseId);
            const expiry = withExpiry ? document.getElementById('purchase-expiry').value : '';
            closePurchaseModal();
            if (!item) return;

            const snapshot = { inventory: JSON.stringify(inventory), shoppingList: JSON.stringify(shoppingList) };
            addPurchasedToInventory({ ...item, expiry });
            shoppingList = shoppingList.filter(i => i.id !== item.id);
            saveData(); renderShoppingList();
            showToast(`"${item.name}" acquistato e aggiunto in ${item.location}.`, 'success', {
                label: 'Annulla',
                onClick: () => {
                    inventory = JSON.parse(snapshot.inventory);
                    shoppingList = JSON.parse(snapshot.shoppingList);
                    saveData(); renderShoppingList();
                    if (currentTab === 'inventory') renderInventory();
                }
            });
        }

        // Modifica la quantità da comprare (minimo: un passo)
        function adjustShoppingQty(id, dir) {
            const item = shoppingList.find(i => i.id === id);
            if (!item) return;
            const step = qtyStep(item.unit);
            item.qty = Math.max(step, parseFloat((item.qty + dir * step).toFixed(2)));
            saveData(); renderShoppingList();
        }

        function deleteShoppingItem(id) {
            shoppingList = shoppingList.filter(i => i.id !== id);
            saveData(); renderShoppingList();
        }

        function renderShoppingList() {
            const container = document.getElementById('shopping-list');
            const checkedCount = shoppingList.filter(i => i.checked).length;
            document.getElementById('shopping-summary').textContent = `${shoppingList.length} articoli (${checkedCount} spuntati)`;
            document.getElementById('btn-move-purchased').classList.toggle('hidden', checkedCount === 0);

            if (shoppingList.length === 0) {
                container.innerHTML = `<div class="p-10 text-center text-slate-400"><i class="fa-solid fa-basket-shopping text-3xl mb-2"></i><p class="text-sm font-bold text-slate-600">Lista della spesa vuota</p></div>`;
                return;
            }

            // Raggruppa per categoria
            const groups = {};
            shoppingList.forEach(item => {
                const cat = item.category || 'altro';
                if (!groups[cat]) groups[cat] = [];
                groups[cat].push(item);
            });

            // Ordina i gruppi come in FOOD_CATEGORIES
            const orderedCats = FOOD_CATEGORIES.map(c => c.id).filter(id => groups[id]);
            let html = '';
            orderedCats.forEach(catId => {
                const meta = getCategoryMeta(catId);
                const items = groups[catId];
                html += `<div class="px-3.5 pt-3 pb-1"><p class="text-xs font-bold ${meta.headerText} uppercase tracking-wide"><i class="fa-solid ${meta.icon} mr-1"></i>${meta.label}</p></div>`;
                html += items.map(item => `
                    <div class="p-3.5 flex items-center justify-between gap-2 hover:bg-slate-50/70">
                        <label class="flex items-center gap-3 flex-1 min-w-0 cursor-pointer">
                            <input type="checkbox" ${item.checked ? 'checked' : ''} onchange="toggleShoppingCheck('${item.id}')" class="w-5 h-5 text-emerald-600 rounded-md cursor-pointer flex-shrink-0">
                            <div class="min-w-0 ${item.checked ? 'line-through text-slate-400' : 'text-slate-800'}">
                                <p class="text-sm font-bold truncate">${escapeHtml(item.name)}${item.auto ? ' <span class="ml-1 px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-700 text-[10px] font-bold align-middle">Finito</span>' : ''}</p>
                                <p class="text-xs text-slate-500 font-semibold">${escapeHtml(item.location)}</p>
                            </div>
                        </label>
                        <div class="flex items-center gap-1 flex-shrink-0">
                            <button onclick="adjustShoppingQty('${item.id}', -1)" class="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-sm" title="Diminuisci">−</button>
                            <span class="min-w-[4.5rem] text-center text-xs font-bold text-slate-700">${formatQty(item.qty)} ${escapeHtml(item.unit)}</span>
                            <button onclick="adjustShoppingQty('${item.id}', 1)" class="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-sm" title="Aumenta">+</button>
                        </div>
                        <button onclick="deleteShoppingItem('${item.id}')" class="p-2 text-slate-400 hover:text-rose-600 rounded-lg flex-shrink-0"><i class="fa-solid fa-trash text-xs"></i></button>
                    </div>`).join('');
            });
            container.innerHTML = html;
        }

        function movePurchasedToInventory() {
            const purchased = shoppingList.filter(i => i.checked);
            if (purchased.length === 0) return;
            purchased.forEach(p => addPurchasedToInventory(p));
            shoppingList = shoppingList.filter(i => !i.checked);
            saveData(); renderShoppingList();
            showToast(`${purchased.length} articoli spostati nell'Inventario!`);
        }

        function copyShoppingForWhatsApp() {
            const toBuy = shoppingList.filter(i => !i.checked);
            if (toBuy.length === 0) { showToast('Nessun articolo da comprare da copiare.', 'warning'); return; }
            // Raggruppa per categoria anche nel testo WhatsApp
            const shopGroups = {};
            toBuy.forEach(i => { const c = i.category || 'altro'; if (!shopGroups[c]) shopGroups[c] = []; shopGroups[c].push(i); });
            const ordCats = FOOD_CATEGORIES.map(c => c.id).filter(id => shopGroups[id]);
            const text = `🛒 *Lista della Spesa (FrigoSmart)*\n\n` +
                ordCats.map(catId => {
                    const meta = getCategoryMeta(catId);
                    return `*${meta.label}*\n` + shopGroups[catId].map(i => `☐ ${i.name} — ${formatQty(i.qty)} ${i.unit}`).join('\n');
                }).join('\n\n');
            const ta = document.createElement('textarea');
            ta.value = text;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
            showToast('Lista copiata negli appunti per WhatsApp!');
        }

        // ====================================================================
