        // ====================================================================
        // RICETTE PRONTE: ricerca in base a inventario, filtri e scadenze
        // ====================================================================
        function libNameMatches(recipeIngName, invName) {
            const a = recipeIngName.toLowerCase().trim();
            const b = invName.toLowerCase().trim();
            return b.includes(a) || a.includes(b);
        }

        function findInventoryFor(recipeIngName) {
            return inventory.find(i => libNameMatches(recipeIngName, i.name)) || null;
        }

        function libraryRecipePassesFilters(r) {
            if (r.mode !== cookingMode) return false;
            if (!r.pasti.includes(selectedMealType)) return false;
            if (selectedQuickFilters.has('Veloce <25 min') && r.tempoMinuti >= 25) return false;
            if (selectedQuickFilters.has('Vegetariano') && !r.tags.includes('vegetariano')) return false;
            if (selectedQuickFilters.has('Senza glutine') && !r.tags.includes('senzaGlutine')) return false;
            if (selectedQuickFilters.has('Senza lattosio') && !r.tags.includes('senzaLattosio')) return false;
            if (selectedQuickFilters.has('Leggero/Fit') && !r.tags.includes('leggero')) return false;
            return true;
        }

        function scoreLibraryRecipe(r) {
            const mains = inventory.filter(i => selectedMainIds.has(i.id));
            const coveredMains = mains.filter(m => r.ingredienti.some(ing => libNameMatches(ing.nome, m.name))).length;
            let have = 0, expiring = 0;
            r.ingredienti.forEach(ing => {
                const inv = findInventoryFor(ing.nome);
                if (inv) {
                    have++;
                    const d = getDaysUntilExpiry(inv.expiry);
                    if (d !== null && d <= 3) expiring++;
                }
            });
            return { coveredMains, have, expiring, total: r.ingredienti.length,
                     score: coveredMains * 10 + expiring * 3 + have * 2 - (r.ingredienti.length - have) };
        }

        function getLibraryMatches() {
            return RECIPE_LIBRARY
                .filter(libraryRecipePassesFilters)
                .map(r => ({ r, s: scoreLibraryRecipe(r) }))
                .filter(x => selectedMainIds.size === 0 || x.s.coveredMains > 0)
                .sort((a, b) => b.s.score - a.s.score);
        }

        function renderLibraryMatches() {
            const box = document.getElementById('library-matches');
            if (!box) return;
            const matches = getLibraryMatches();
            document.getElementById('library-count').textContent = matches.length ? `${matches.length} trovate` : '';
            if (matches.length === 0) {
                box.innerHTML = `<p class="text-xs text-slate-500 bg-slate-50 rounded-xl p-3">Nessuna ricetta pronta corrisponde a questa selezione. Prova a cambiare filtri o pasto, oppure usa l'AI.</p>`;
                return;
            }
            box.innerHTML = matches.slice(0, 6).map(({ r, s }) => `
                <button type="button" onclick="openLibraryRecipe('${r.id}')" class="w-full text-left p-3 rounded-xl border border-slate-200 bg-white hover:border-emerald-400 hover:bg-emerald-50/40 transition-all">
                    <span class="block text-sm font-extrabold text-slate-800 leading-snug">${escapeHtml(r.titolo)}</span>
                    <span class="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1 text-[11px] text-slate-500">
                        <span><i class="fa-regular fa-clock mr-0.5"></i>${r.tempoMinuti} min</span>
                        <span><i class="fa-solid fa-basket-shopping mr-0.5"></i>${s.have}/${s.total} in casa</span>
                        ${s.expiring > 0 ? `<span class="font-bold text-amber-600"><i class="fa-solid fa-bolt mr-0.5"></i>usa ${s.expiring} in scadenza</span>` : ''}
                    </span>
                </button>
            `).join('');
        }

        function scaleLibraryQty(q, unit, factor) {
            const v = q * factor;
            if (unit === 'pz') return Math.max(1, Math.round(v));
            if (unit === 'g' || unit === 'ml') return v >= 50 ? Math.round(v / 5) * 5 : Math.max(1, Math.round(v));
            return Math.round(v * 100) / 100;
        }

        function openLibraryRecipe(id) {
            const base = RECIPE_LIBRARY.find(r => r.id === id);
            if (!base) return;
            const wanted = parseInt(document.getElementById('recipe-servings').value, 10) || base.porzioni;
            // Le dosi MCS (liquidi nel boccale) non si scalano: restano quelle originali
            const servings = base.mode === 'MCS' ? base.porzioni : wanted;
            const factor = servings / base.porzioni;

            const recipe = {
                titolo: base.titolo, descrizione: base.descrizione, tempoMinuti: base.tempoMinuti,
                difficolta: base.difficolta, porzioni: servings,
                ingredienti: base.ingredienti.map(i => ({
                    nome: i.nome, quantita: scaleLibraryQty(i.quantita, i.unita, factor), unita: i.unita, inventoryId: ''
                })),
                procedimento: base.procedimento.map(s => ({ ...s })),
                mode: base.mode, mealType: selectedMealType, fonte: 'libreria'
            };

            currentGeneratedRecipe = recipe;
            recipeAlreadyDeducted = false;
            document.getElementById('recipe-empty-state').classList.add('hidden');
            document.getElementById('recipe-loading-state').classList.add('hidden');
            renderGeneratedRecipe(recipe);
            if (base.mode === 'MCS' && wanted !== base.porzioni) {
                showToast(`Ricetta MCS: dosi originali per ${base.porzioni} persone.`, 'info');
            }
            document.getElementById('recipe-result-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
