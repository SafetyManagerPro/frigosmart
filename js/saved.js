        // TAB 5: RICETTE SALVATE
        // ====================================================================
        function renderSavedRecipes() {
            const mealF = document.getElementById('saved-filter-meal').value;
            const modeF = document.getElementById('saved-filter-mode').value;
            const filtered = savedRecipes.filter(r => {
                if (mealF !== 'all' && r.mealType !== mealF) return false;
                if (modeF !== 'all' && r.mode !== modeF) return false;
                return true;
            });

            const grid = document.getElementById('saved-recipes-grid');
            if (filtered.length === 0) {
                grid.innerHTML = `<div class="col-span-full bg-white rounded-2xl p-10 border border-dashed border-slate-300 text-center text-slate-400">
                    <i class="fa-solid fa-bookmark text-3xl mb-2"></i>
                    <p class="text-sm font-bold text-slate-600">Nessuna ricetta salvata</p>
                </div>`;
                return;
            }

            grid.innerHTML = filtered.map(r => `
                <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-3">
                    <div class="space-y-2">
                        <div class="flex items-center justify-between gap-2">
                            <div class="flex items-center gap-1.5">
                                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${r.mode === 'MCS' ? 'bg-indigo-100 text-indigo-700' : 'bg-emerald-100 text-emerald-700'}">
                                    ${r.mode === 'MCS' ? '🤖 MCS' : '🍳 Tradizionale'}
                                </span>
                                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">${escapeHtml(r.mealType || 'Pasto')}</span>
                            </div>
                            <button onclick="deleteSavedRecipe('${r.id}')" class="text-slate-400 hover:text-rose-600 p-1"><i class="fa-solid fa-trash text-xs"></i></button>
                        </div>
                        <h4 onclick="openSavedRecipeInGenerator('${r.id}')" class="font-extrabold text-slate-800 text-base cursor-pointer hover:text-indigo-600 leading-snug">${escapeHtml(r.titolo)}</h4>
                        <p class="text-xs text-slate-500 line-clamp-2">${escapeHtml(r.descrizione)}</p>
                    </div>
                    <div class="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
                        <span class="text-slate-500 font-medium"><i class="fa-regular fa-clock mr-1 text-emerald-600"></i>${Number(r.tempoMinuti) || 0} min · ${Number(r.porzioni) || 0} porz.</span>
                        <button onclick="openSavedRecipeInGenerator('${r.id}')" class="font-bold text-indigo-600 hover:underline">Apri & Ricalcola →</button>
                    </div>
                </div>`).join('');
        }

        function openSavedRecipeInGenerator(id) {
            const rec = savedRecipes.find(r => r.id === id);
            if (!rec) return;
            currentGeneratedRecipe = rec;
            recipeAlreadyDeducted = false;
            switchTab('recipes');
            renderGeneratedRecipe(rec);
            showToast('Ricetta caricata con rimanenze aggiornate!', 'info');
        }

        function deleteSavedRecipe(id) {
            savedRecipes = savedRecipes.filter(r => r.id !== id);
            saveData(); renderSavedRecipes();
            showToast('Ricetta eliminata.', 'info');
        }

        // ====================================================================
