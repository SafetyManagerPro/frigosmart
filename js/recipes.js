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

            const searchInput = document.getElementById('ingredient-search');
            const search = (searchInput ? searchInput.value : '').toLowerCase().trim();

            // Sort: selected first, then alphabetical
            const sorted = [...inventory].sort((a, b) => {
                const aSelected = selectedMainIds.has(a.id) ? 0 : 1;
                const bSelected = selectedMainIds.has(b.id) ? 0 : 1;
                if (aSelected !== bSelected) return aSelected - bSelected;
                return a.name.localeCompare(b.name, 'it');
            });

            // Filter by search
            const filtered = search ? sorted.filter(item => item.name.toLowerCase().includes(search)) : sorted;

            if (filtered.length === 0 && search) {
                container.innerHTML = `<p class="text-xs text-slate-400 p-2">Nessun alimento corrisponde a "${escapeHtml(search)}"</p>`;
                renderLibraryMatches();
                return;
            }

            container.innerHTML = filtered.map(item => {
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
            renderRecipeIngredientSelectors();
        }

        // Resize handle for ingredient list (touch + mouse)
        function initIngredientsResize() {
            const handle = document.getElementById('ingredients-resize-handle');
            const panel = document.getElementById('recipe-main-ingredients');
            if (!handle || !panel) return;

            let startY = 0, startH = 0, dragging = false;

            function onStart(y) {
                startY = y;
                startH = panel.offsetHeight;
                dragging = true;
                document.body.style.userSelect = 'none';
                document.body.style.cursor = 'ns-resize';
            }
            function onMove(y) {
                if (!dragging) return;
                const newH = Math.max(80, Math.min(window.innerHeight * 0.7, startH + (y - startY)));
                panel.style.height = newH + 'px';
            }
            function onEnd() {
                if (!dragging) return;
                dragging = false;
                document.body.style.userSelect = '';
                document.body.style.cursor = '';
            }

            handle.addEventListener('mousedown', e => { e.preventDefault(); onStart(e.clientY); });
            document.addEventListener('mousemove', e => onMove(e.clientY));
            document.addEventListener('mouseup', onEnd);

            handle.addEventListener('touchstart', e => { e.preventDefault(); onStart(e.touches[0].clientY); }, { passive: false });
            document.addEventListener('touchmove', e => { if (dragging) onMove(e.touches[0].clientY); }, { passive: true });
            document.addEventListener('touchend', onEnd);
        }

        // ====================================================================
