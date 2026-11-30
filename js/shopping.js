        // TAB 4: LISTA DELLA SPESA SMART
        // ====================================================================
        function addInventoryItemToShopping(id) {
            const item = inventory.find(i => i.id === id);
            if (item) quickAddToShopping(item.name, item.qty, item.unit, item.location);
        }

        function quickAddToShopping(name, qty, unit, location = 'Frigo') {
            shoppingList.push({
                id: 'shop_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
                name, qty: parseFloat(qty) || 1, unit: unit || 'pz', location, checked: false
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

            shoppingList.push({ id: 'shop_' + Date.now(), name, qty, unit, location, checked: false });
            document.getElementById('shopping-form').reset();
            document.getElementById('shop-qty').value = 1;
            saveData(); renderShoppingList();
            showToast(`"${name}" aggiunto alla lista!`);
        }

        function toggleShoppingCheck(id) {
            const item = shoppingList.find(i => i.id === id);
            if (item) { item.checked = !item.checked; saveData(); renderShoppingList(); }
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

            container.innerHTML = shoppingList.map(item => `
                <div class="p-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/70">
                    <label class="flex items-center gap-3 flex-1 cursor-pointer">
                        <input type="checkbox" ${item.checked ? 'checked' : ''} onchange="toggleShoppingCheck('${item.id}')" class="w-5 h-5 text-emerald-600 rounded-md cursor-pointer">
                        <div class="${item.checked ? 'line-through text-slate-400' : 'text-slate-800'}">
                            <p class="text-sm font-bold">${escapeHtml(item.name)}</p>
                            <p class="text-xs text-slate-500">${formatQty(item.qty)} ${escapeHtml(item.unit)} · <span class="font-semibold">${item.location}</span></p>
                        </div>
                    </label>
                    <button onclick="deleteShoppingItem('${item.id}')" class="p-2 text-slate-400 hover:text-rose-600 rounded-lg"><i class="fa-solid fa-trash text-xs"></i></button>
                </div>`).join('');
        }

        function movePurchasedToInventory() {
            const purchased = shoppingList.filter(i => i.checked);
            if (purchased.length === 0) return;
            purchased.forEach(p => {
                const existing = inventory.find(inv => inv.name.toLowerCase().trim() === p.name.toLowerCase().trim() && inv.location === p.location);
                if (existing) {
                    const pBase = toBaseUnit(p.qty, p.unit);
                    const eBase = toBaseUnit(existing.qty, existing.unit);
                    if (pBase.base === eBase.base) {
                        existing.qty = parseFloat(fromBaseUnit(pBase.qty + eBase.qty, existing.unit).toFixed(2));
                        return;
                    }
                }
                inventory.push({
                    id: 'inv_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
                    name: p.name, location: p.location, qty: p.qty, unit: p.unit, expiry: ''
                });
            });
            shoppingList = shoppingList.filter(i => !i.checked);
            saveData(); renderShoppingList();
            showToast(`${purchased.length} articoli spostati nell'Inventario!`);
        }

        function copyShoppingForWhatsApp() {
            const toBuy = shoppingList.filter(i => !i.checked);
            if (toBuy.length === 0) { showToast('Nessun articolo da comprare da copiare.', 'warning'); return; }
            const text = `🛒 *Lista della Spesa (FrigoSmart)*\n\n` +
                toBuy.map(i => `☐ ${i.name} — ${formatQty(i.qty)} ${i.unit} (${i.location})`).join('\n');
            const ta = document.createElement('textarea');
            ta.value = text;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
            showToast('Lista copiata negli appunti per WhatsApp!');
        }

        // ====================================================================
