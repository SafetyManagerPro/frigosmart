        // TAB 3: MENU SETTIMANALE (COLAZIONE, PRANZO, CENA)
        // ====================================================================
        function openSaveMenuModal() {
            if (!currentGeneratedRecipe) return;
            const mealMap = { 'Colazione': 'colazione', 'Pranzo': 'pranzo', 'Cena': 'cena' };
            document.getElementById('menu-modal-meal').value = mealMap[currentGeneratedRecipe.mealType] || 'pranzo';
            document.getElementById('save-menu-modal').classList.remove('hidden');
        }

        function closeSaveMenuModal() { document.getElementById('save-menu-modal').classList.add('hidden'); }

        function confirmSaveToMenu() {
            if (!currentGeneratedRecipe) return;
            const day = document.getElementById('menu-modal-day').value;
            const meal = document.getElementById('menu-modal-meal').value;

            let saved = savedRecipes.find(r => r.titolo === currentGeneratedRecipe.titolo && r.mode === currentGeneratedRecipe.mode);
            if (!saved) {
                saved = { ...currentGeneratedRecipe, id: 'rec_' + Date.now() };
                savedRecipes.unshift(saved);
            }
            if (!weeklyMenu[day]) weeklyMenu[day] = {};
            weeklyMenu[day][meal] = { title: saved.titolo, recipeId: saved.id, isMcs: saved.mode === 'MCS' };
            saveData(); closeSaveMenuModal();
            showToast(`Aggiunta a ${day} (${meal})!`);
        }

        function renderWeeklyMenu() {
            const grid = document.getElementById('weekly-menu-grid');
            grid.innerHTML = DAYS_OF_WEEK.map(day => {
                const d = weeklyMenu[day] || {};
                return `
                    <div class="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col">
                        <div class="bg-slate-50 px-3 py-2 border-b border-slate-100 font-extrabold text-xs uppercase tracking-wider text-slate-700 text-center">${day}</div>
                        <div class="p-2.5 space-y-2.5 flex-1">
                            ${renderMealSlot(day, 'colazione', '☀️ Colazione', d.colazione)}
                            ${renderMealSlot(day, 'pranzo', '🍝 Pranzo', d.pranzo)}
                            ${renderMealSlot(day, 'cena', '🌙 Cena', d.cena)}
                        </div>
                    </div>`;
            }).join('');
        }

        function renderMealSlot(day, mealKey, label, slotData) {
            const mealTypeMap = { colazione: 'Colazione', pranzo: 'Pranzo', cena: 'Cena' };
            if (slotData) {
                const clickAttr = slotData.recipeId ? `onclick="openSavedRecipeInGenerator('${slotData.recipeId}')" class="cursor-pointer hover:text-indigo-700"` : '';
                const mcsTag = slotData.isMcs ? `<span class="text-[9px] font-extrabold bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded">MCS</span>` : '';
                return `
                    <div class="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200/70 space-y-1">
                        <div class="flex items-center justify-between">
                            <span class="text-[10px] font-bold text-slate-500">${label}</span>
                            <div class="flex items-center gap-1">
                                ${mcsTag}
                                <button onclick="removeMealSlot('${day}', '${mealKey}')" class="text-slate-400 hover:text-rose-600 text-xs"><i class="fa-solid fa-xmark"></i></button>
                            </div>
                        </div>
                        <p ${clickAttr} class="text-xs font-bold text-slate-800 leading-snug line-clamp-2">${escapeHtml(slotData.title)}</p>
                    </div>`;
            }
            return `
                <div class="p-2 rounded-xl border border-dashed border-slate-200 hover:border-emerald-400 transition-all space-y-1.5">
                    <div class="flex items-center justify-between">
                        <span class="text-[10px] font-bold text-slate-400">${label}</span>
                        <button onclick="generateForMenuSlot('${mealTypeMap[mealKey]}')" class="text-[10px] font-bold text-indigo-600 hover:underline" title="Genera con AI">
                            <i class="fa-solid fa-wand-magic-sparkles"></i> AI
                        </button>
                    </div>
                    <button onclick="openAssignSlotModal('${day}', '${mealKey}')" class="w-full text-left text-xs text-slate-400 hover:text-emerald-600 font-semibold">+ Aggiungi</button>
                </div>`;
        }

        function generateForMenuSlot(mealType) {
            selectedMealType = mealType;
            switchTab('recipes');
            showToast(`Generatore pronto per: ${mealType}`, 'info');
        }

        function openAssignSlotModal(day, meal) {
            pendingSlotTarget = { day, meal };
            document.getElementById('assign-slot-title').textContent = `${day} — ${meal.charAt(0).toUpperCase() + meal.slice(1)}`;
            const sel = document.getElementById('assign-saved-select');
            sel.innerHTML = `<option value="">-- Seleziona una ricetta salvata --</option>` +
                savedRecipes.map(r => `<option value="${r.id}">${r.mode === 'MCS' ? '[MCS] ' : ''}${escapeHtml(r.titolo)}</option>`).join('');
            document.getElementById('assign-free-text').value = '';
            document.getElementById('assign-slot-modal').classList.remove('hidden');
        }

        function closeAssignSlotModal() { document.getElementById('assign-slot-modal').classList.add('hidden'); pendingSlotTarget = null; }

        function saveAssignedSlot() {
            if (!pendingSlotTarget) return;
            const savedId = document.getElementById('assign-saved-select').value;
            const freeText = document.getElementById('assign-free-text').value.trim();
            if (!savedId && !freeText) { showToast('Seleziona una ricetta o scrivi un pasto!', 'warning'); return; }

            const { day, meal } = pendingSlotTarget;
            if (!weeklyMenu[day]) weeklyMenu[day] = {};
            if (savedId) {
                const rec = savedRecipes.find(r => r.id === savedId);
                weeklyMenu[day][meal] = { title: rec.titolo, recipeId: rec.id, isMcs: rec.mode === 'MCS' };
            } else {
                weeklyMenu[day][meal] = { title: freeText, recipeId: null, isMcs: false };
            }
            saveData(); closeAssignSlotModal(); renderWeeklyMenu();
            showToast('Pasto aggiunto al menu!');
        }

        function removeMealSlot(day, meal) {
            if (weeklyMenu[day]) { delete weeklyMenu[day][meal]; saveData(); renderWeeklyMenu(); }
        }

        function confirmClearMenu() {
            openConfirmModal('Svuota Menu', 'Vuoi cancellare tutti i pasti della settimana?', () => {
                weeklyMenu = {}; saveData(); renderWeeklyMenu();
                showToast('Menu settimanale svuotato.', 'info');
            });
        }

        // ====================================================================
