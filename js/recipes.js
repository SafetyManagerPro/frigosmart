        // TAB 2: GENERATORE RICETTE AI (TRADIZIONALE + MONSIEUR CUISINE SMART)
        // ====================================================================
        function setCookingMode(mode) {
            cookingMode = mode;
            updateRecipeControlStyles();
        }

        function setMealType(meal) {
            selectedMealType = meal;
            updateRecipeControlStyles();
        }

        function toggleQuickFilter(qf) {
            if (selectedQuickFilters.has(qf)) selectedQuickFilters.delete(qf);
            else selectedQuickFilters.add(qf);
            updateRecipeControlStyles();
        }

        function updateRecipeControlStyles() {
            const btnTrad = document.getElementById('mode-btn-trad');
            const btnMcs = document.getElementById('mode-btn-mcs');
            if (cookingMode === 'MCS') {
                btnMcs.className = 'p-3 rounded-xl border-2 border-indigo-600 bg-indigo-50 text-indigo-800 text-left transition-all flex flex-col gap-0.5 shadow-sm';
                btnTrad.className = 'p-3 rounded-xl border-2 border-slate-200 bg-white text-slate-600 hover:border-slate-300 text-left transition-all flex flex-col gap-0.5';
            } else {
                btnTrad.className = 'p-3 rounded-xl border-2 border-emerald-600 bg-emerald-50 text-emerald-800 text-left transition-all flex flex-col gap-0.5 shadow-sm';
                btnMcs.className = 'p-3 rounded-xl border-2 border-slate-200 bg-white text-slate-600 hover:border-slate-300 text-left transition-all flex flex-col gap-0.5';
            }

            document.querySelectorAll('.meal-type-btn').forEach(btn => {
                if (btn.dataset.meal === selectedMealType) {
                    btn.className = 'meal-type-btn py-2 px-2 rounded-xl text-xs font-bold border border-emerald-600 bg-emerald-600 text-white shadow-sm transition-all text-center';
                } else {
                    btn.className = 'meal-type-btn py-2 px-2 rounded-xl text-xs font-bold border border-slate-200 bg-white text-slate-600 hover:border-emerald-400 transition-all text-center';
                }
            });

            document.querySelectorAll('.qf-btn').forEach(btn => {
                if (selectedQuickFilters.has(btn.dataset.qf)) {
                    btn.className = 'qf-btn px-2.5 py-1 rounded-lg text-[11px] font-bold border border-indigo-600 bg-indigo-600 text-white transition-all';
                } else {
                    btn.className = 'qf-btn px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-slate-200 bg-white text-slate-600 hover:border-indigo-400 transition-all';
                }
            });

            renderLibraryMatches();
        }

        function renderRecipeIngredientSelectors() {
            const container = document.getElementById('recipe-main-ingredients');
            const validIds = new Set(inventory.map(i => i.id));
            selectedMainIds.forEach(id => { if (!validIds.has(id)) selectedMainIds.delete(id); });
            document.getElementById('selected-main-count').textContent = `${selectedMainIds.size} selezionat${selectedMainIds.size === 1 ? 'o' : 'i'}`;

            if (inventory.length === 0) {
                container.innerHTML = `<p class="text-xs text-slate-400 p-2">Inventario vuoto. Aggiungi prima degli alimenti!</p>`;
                renderLibraryMatches();
                return;
            }

            const sorted = [...inventory].sort((a, b) => (getDaysUntilExpiry(a.expiry) ?? 9999) - (getDaysUntilExpiry(b.expiry) ?? 9999));
            container.innerHTML = sorted.map(item => {
                const isSelected = selectedMainIds.has(item.id);
                const days = getDaysUntilExpiry(item.expiry);
                const expDot = (days !== null && days <= 3) ? `<span class="w-2 h-2 rounded-full bg-amber-400 inline-block" title="In scadenza"></span>` : '';
                return `
                    <button type="button" onclick="toggleMainIngredient('${item.id}')" class="px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 border ${isSelected ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm' : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-400'}">
                        ${expDot}
                        <span>${escapeHtml(item.name)}</span>
                        <span class="opacity-75 text-[10px]">(${formatQty(item.qty)} ${item.unit})</span>
                    </button>
                `;
            }).join('');
            renderLibraryMatches();
        }

        function toggleMainIngredient(id) {
            if (selectedMainIds.has(id)) selectedMainIds.delete(id);
            else selectedMainIds.add(id);
            renderRecipeIngredientSelectors();
        }

        // ====================================================================
