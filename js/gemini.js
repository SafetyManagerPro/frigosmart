        // GESTIONE CHIAVE API GOOGLE AI STUDIO
        // ====================================================================
        function getStoredApiKey() {
            return (localStorage.getItem(STORAGE_KEYS.API_KEY) || '').trim();
        }

        function getStoredApiModel() {
            return localStorage.getItem(STORAGE_KEYS.API_MODEL) || 'gemini-2.5-flash';
        }

        function updateApiKeyStatusBadge() {
            const dot = document.getElementById('api-status-dot');
            if (!dot) return;
            const hasKey = getStoredApiKey().length > 0;
            dot.className = hasKey
                ? 'w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0'
                : 'w-2 h-2 rounded-full bg-amber-500 flex-shrink-0';
        }

        function openApiSettingsModal() {
            document.getElementById('api-key-input').value = getStoredApiKey();
            document.getElementById('api-key-input').type = 'password';
            document.getElementById('api-key-eye-icon').className = 'fa-solid fa-eye text-sm';
            document.getElementById('api-model-select').value = getStoredApiModel();
            const statusBox = document.getElementById('api-test-status');
            statusBox.classList.add('hidden');
            statusBox.textContent = '';
            document.getElementById('api-settings-modal').classList.remove('hidden');
        }

        function closeApiSettingsModal() {
            document.getElementById('api-settings-modal').classList.add('hidden');
        }

        function toggleApiKeyVisibility() {
            const input = document.getElementById('api-key-input');
            const icon = document.getElementById('api-key-eye-icon');
            if (input.type === 'password') {
                input.type = 'text';
                icon.className = 'fa-solid fa-eye-slash text-sm';
            } else {
                input.type = 'password';
                icon.className = 'fa-solid fa-eye text-sm';
            }
        }

        function saveApiSettings() {
            const key = document.getElementById('api-key-input').value.trim();
            const model = document.getElementById('api-model-select').value;
            if (key) localStorage.setItem(STORAGE_KEYS.API_KEY, key);
            else localStorage.removeItem(STORAGE_KEYS.API_KEY);
            localStorage.setItem(STORAGE_KEYS.API_MODEL, model);
            updateApiKeyStatusBadge();
            closeApiSettingsModal();
            showToast(key ? 'Chiave API e modello salvati nel browser!' : 'Impostazioni modello salvate.');
        }

        function removeApiKey() {
            localStorage.removeItem(STORAGE_KEYS.API_KEY);
            document.getElementById('api-key-input').value = '';
            updateApiKeyStatusBadge();
            const statusBox = document.getElementById('api-test-status');
            statusBox.className = 'p-2.5 rounded-xl text-xs font-semibold bg-slate-100 text-slate-600';
            statusBox.textContent = 'Chiave API rimossa dal browser.';
            statusBox.classList.remove('hidden');
            showToast('Chiave API rimossa.', 'info');
        }

        async function testApiConnection() {
            const key = document.getElementById('api-key-input').value.trim();
            const model = document.getElementById('api-model-select').value;
            const statusBox = document.getElementById('api-test-status');
            const btn = document.getElementById('btn-test-api');

            statusBox.className = 'p-2.5 rounded-xl text-xs font-semibold bg-indigo-50 text-indigo-700';
            statusBox.innerHTML = '<i class="fa-solid fa-spinner fa-spin mr-1.5"></i>Verifica connessione in corso...';
            statusBox.classList.remove('hidden');
            btn.disabled = true;

            try {
                const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
                const res = await fetch(apiUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
                    body: JSON.stringify({ contents: [{ parts: [{ text: 'Rispondi solo: OK' }] }] })
                });
                if (!res.ok) {
                    const errData = await res.json().catch(() => ({}));
                    throw new Error(errData?.error?.message || `Errore HTTP ${res.status}`);
                }
                statusBox.className = 'p-2.5 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200';
                statusBox.innerHTML = `<i class="fa-solid fa-circle-check mr-1.5"></i>Connessione riuscita con <strong>${model}</strong>! Ricorda di cliccare Salva.`;
            } catch (err) {
                statusBox.className = 'p-2.5 rounded-xl text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200';
                statusBox.innerHTML = `<i class="fa-solid fa-circle-xmark mr-1.5"></i>Connessione fallita: ${escapeHtml(err.message)}`;
            } finally {
                btn.disabled = false;
            }
        }

        async function callGeminiWithBackoff(payload, maxRetries = 3) {
            const apiKey = getStoredApiKey();
            const model = getStoredApiModel();
            const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
            let delay = 1000;
            for (let attempt = 0; attempt <= maxRetries; attempt++) {
                try {
                    const res = await fetch(apiUrl, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
                        body: JSON.stringify(payload)
                    });
                    if (res.status === 403 || res.status === 400) {
                        const err = new Error('API_KEY_ERROR');
                        err.code = 'API_KEY_ERROR';
                        throw err;
                    }
                    if (!res.ok) {
                        if (attempt < maxRetries && (res.status === 429 || res.status >= 500)) {
                            await new Promise(r => setTimeout(r, delay));
                            delay *= 2;
                            continue;
                        }
                        throw new Error(`Errore API (${res.status})`);
                    }
                    return await res.json();
                } catch (err) {
                    if (err.code === 'API_KEY_ERROR') throw err;
                    if (attempt < maxRetries) {
                        await new Promise(r => setTimeout(r, delay));
                        delay *= 2;
                        continue;
                    }
                    throw err;
                }
            }
        }

        async function generateRecipe() {
            if (selectedMainIds.size === 0) {
                showToast('Seleziona almeno 1 ingrediente principale!', 'warning');
                return;
            }

            const autoPick = document.getElementById('auto-pick-toggle').checked;
            const servings = parseInt(document.getElementById('recipe-servings').value, 10);
            const filters = Array.from(selectedQuickFilters).join(', ') || 'Nessuno';
            const customPrompt = (document.getElementById('recipe-custom-prompt')?.value || '').trim();
            const mainItems = inventory.filter(i => selectedMainIds.has(i.id));

            const invSummary = inventory.map(i => {
                const days = getDaysUntilExpiry(i.expiry);
                const exp = days !== null ? (days <= 3 ? `IN SCADENZA (${days} gg)` : `scade tra ${days} gg`) : 'nessuna scadenza';
                return `- [ID: ${i.id}] ${i.name}: ${i.qty} ${i.unit} (${i.location}, ${exp})`;
            }).join('\n');

            const mcsRules = cookingMode === 'MCS' ? `
MODALITÀ OBBLIGATORIA: MONSIEUR CUISINE SMART (MCS).
Rispetta rigorosamente i limiti reali dell'MCS: boccale max 3L utili, temperatura 37°C-130°C (o "No calore"), velocità da 1 a 10 o Turbo, con la Farfalla NON superare MAI velocità 4.
Per OGNI passaggio in "procedimento", compila i campi mcs:
- programma: es. "Rosolare", "Impastare", "Cottura a vapore", "Frullare", "Cottura lenta", "Sous-vide", "Cuocere uova" oppure "" se manuale.
- tempo: es. "10 min" o "15 sec" o "".
- temperatura: es. "100°C", "120°C", "37°C", "No calore" o "".
- velocita: es. "Vel. 1", "Vel. 5", "Turbo" o "".
- antiorario: true se serve rotazione inversa per non tritare, altrimenti false.
- accessorio: es. "Farfalla (max vel. 4)", "Cestello vapore", "Cestello interno", "Spatola", "Misurino" o "".` : `
MODALITÀ: CUCINA TRADIZIONALE (fornelli/forno/padella). Lascia vuoti i campi mcs ("" e antiorario: false).`;

            const prompt = `Crea una ricetta gustosa e realistica in italiano per: ${selectedMealType}.
INGREDIENTI PRINCIPALI OBBLIGATORI:
${mainItems.map(i => `- [ID: ${i.id}] ${i.name} (${i.qty} ${i.unit})`).join('\n')}

INVENTARIO DISPONIBILE:
${invSummary}

OPZIONI:
- Porzioni: ${servings}
- Filtri richiesti: ${filters}
- Auto-aggiunta altri ingredienti: ${autoPick ? 'SI (usa ingredienti disponibili dando priorità a quelli IN SCADENZA, aggiungi solo 1-2 ingredienti extra se davvero necessari).' : 'NO (usa principalmente quelli scelti + basi essenziali).'}
${mcsRules}
- Per ogni ingrediente presente nell'inventario riporta esattamente il suo "inventoryId" (es. "inv_1") e usa unità compatibili (g, kg, ml, L, pz, conf). Se non è in inventario, lascia "inventoryId": "".
${customPrompt ? `\nRICHIESTA SPECIALE DELL'UTENTE:\n${customPrompt}` : ''}`;

            const payload = {
                contents: [{ parts: [{ text: prompt }] }],
                systemInstruction: {
                    parts: [{ text: "Sei uno chef italiano esperto di cucina anti-spreco e di robot da cucina Monsieur Cuisine Smart. Rispondi esclusivamente con il JSON richiesto." }]
                },
                generationConfig: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: "OBJECT",
                        properties: {
                            titolo: { type: "STRING" },
                            descrizione: { type: "STRING" },
                            tempoMinuti: { type: "INTEGER" },
                            difficolta: { type: "STRING" },
                            porzioni: { type: "INTEGER" },
                            ingredienti: {
                                type: "ARRAY",
                                items: {
                                    type: "OBJECT",
                                    properties: {
                                        nome: { type: "STRING" },
                                        quantita: { type: "NUMBER" },
                                        unita: { type: "STRING" },
                                        inventoryId: { type: "STRING" }
                                    },
                                    required: ["nome", "quantita", "unita", "inventoryId"]
                                }
                            },
                            procedimento: {
                                type: "ARRAY",
                                items: {
                                    type: "OBJECT",
                                    properties: {
                                        testo: { type: "STRING" },
                                        programma: { type: "STRING" },
                                        tempo: { type: "STRING" },
                                        temperatura: { type: "STRING" },
                                        velocita: { type: "STRING" },
                                        antiorario: { type: "BOOLEAN" },
                                        accessorio: { type: "STRING" }
                                    },
                                    required: ["testo", "programma", "tempo", "temperatura", "velocita", "antiorario", "accessorio"]
                                }
                            }
                        },
                        required: ["titolo", "descrizione", "tempoMinuti", "difficolta", "porzioni", "ingredienti", "procedimento"]
                    }
                }
            };

            document.getElementById('recipe-empty-state').classList.add('hidden');
            document.getElementById('recipe-result-card').classList.add('hidden');
            document.getElementById('loading-subtitle').textContent = cookingMode === 'MCS'
                ? 'Calcolo programmi, temperature, velocità e accessori per Monsieur Cuisine Smart...'
                : 'Calcolo dosi, tempi e rimanenze dal tuo inventario...';
            document.getElementById('recipe-loading-state').classList.remove('hidden');
            document.getElementById('btn-generate-recipe').disabled = true;

            try {
                const result = await callGeminiWithBackoff(payload);
                const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
                if (!text) throw new Error('Risposta vuota.');

                const recipe = normalizeRecipe({ ...JSON.parse(text), mode: cookingMode, mealType: selectedMealType });
                if (!recipe) throw new Error('La risposta dell\'AI non contiene una ricetta valida. Riprova.');

                currentGeneratedRecipe = recipe;
                recipeAlreadyDeducted = false;
                renderGeneratedRecipe(recipe);
                showToast('Ricetta generata con successo!');
            } catch (err) {
                console.error(err);
                if (err.code === 'API_KEY_ERROR') {
                    showToast('Chiave API mancante o non valida. Inserisci la tua chiave gratuita di Google AI Studio nelle Impostazioni.', 'error');
                    openApiSettingsModal();
                } else {
                    showToast('Errore nella generazione della ricetta. Riprova tra poco.', 'error');
                }
                document.getElementById('recipe-empty-state').classList.remove('hidden');
            } finally {
                document.getElementById('recipe-loading-state').classList.add('hidden');
                document.getElementById('btn-generate-recipe').disabled = false;
            }
        }

        function analyzeRecipeIngredients(recipe) {
            return recipe.ingredienti.map(ing => {
                let invItem = ing.inventoryId ? inventory.find(i => i.id === ing.inventoryId) : null;
                if (!invItem) {
                    const norm = ing.nome.toLowerCase().trim();
                    invItem = inventory.find(i => i.name.toLowerCase().includes(norm) || norm.includes(i.name.toLowerCase()));
                }

                if (!invItem) {
                    return {
                        ...ing, status: 'missing', invItem: null,
                        missingQty: ing.quantita, missingUnit: ing.unita,
                        message: `Mancante — servono ${formatQty(ing.quantita)} ${ing.unita}`
                    };
                }

                const reqBase = toBaseUnit(ing.quantita, ing.unita);
                const invBase = toBaseUnit(invItem.qty, invItem.unit);

                if (reqBase.base === invBase.base) {
                    const diff = invBase.qty - reqBase.qty;
                    if (diff >= -0.001) {
                        return {
                            ...ing, status: 'ok', invItem,
                            usedInInvUnit: fromBaseUnit(reqBase.qty, invItem.unit),
                            message: `Disponibile (${formatSmartBase(invBase.qty, invBase.base)}) → Restano ${formatSmartBase(Math.max(0, diff), invBase.base)}`
                        };
                    } else {
                        const missBase = Math.abs(diff);
                        return {
                            ...ing, status: 'insufficient', invItem,
                            usedInInvUnit: invItem.qty,
                            missingQty: formatQty(fromBaseUnit(missBase, ing.unita)), missingUnit: ing.unita,
                            message: `Parziale: hai ${formatSmartBase(invBase.qty, invBase.base)}, mancano ${formatSmartBase(missBase, reqBase.base)}`
                        };
                    }
                } else {
                    return {
                        ...ing, status: 'ok', invItem, usedInInvUnit: 0,
                        message: `In inventario: ${formatQty(invItem.qty)} ${invItem.unit}`
                    };
                }
            });
        }

        function renderGeneratedRecipe(recipe) {
            currentRecipeAnalysis = analyzeRecipeIngredients(recipe);

            const isMcs = recipe.mode === 'MCS';
            document.getElementById('res-header-bg').className = isMcs
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 p-6 text-white'
                : 'bg-gradient-to-r from-emerald-600 to-teal-600 p-6 text-white';

            document.getElementById('res-mcs-badge').classList.toggle('hidden', !isMcs);
            document.getElementById('res-meal-badge').textContent = recipe.mealType || 'Pasto';
            document.getElementById('res-title').textContent = recipe.titolo;
            document.getElementById('res-desc').textContent = recipe.descrizione;
            document.getElementById('res-time').innerHTML = `<i class="fa-regular fa-clock mr-1"></i>${recipe.tempoMinuti} min`;
            document.getElementById('res-diff').innerHTML = `<i class="fa-solid fa-signal mr-1"></i>${escapeHtml(recipe.difficolta)}`;
            document.getElementById('res-servings').innerHTML = `<i class="fa-solid fa-users mr-1"></i>${recipe.porzioni} porz.`;

            const missingItems = currentRecipeAnalysis.filter(a => a.status !== 'ok');
            document.getElementById('btn-add-all-missing').classList.toggle('hidden', missingItems.length === 0);

            document.getElementById('res-ingredients-list').innerHTML = currentRecipeAnalysis.map((item, idx) => {
                if (item.status === 'ok') {
                    return `
                        <div class="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/80 flex items-center justify-between gap-2">
                            <div>
                                <p class="text-sm font-bold text-slate-800 flex items-center gap-2">
                                    <i class="fa-solid fa-circle-check text-emerald-600"></i>
                                    ${escapeHtml(item.nome)} <span class="font-normal text-slate-600">(${formatQty(item.quantita)} ${escapeHtml(item.unita)})</span>
                                </p>
                                <p class="text-xs font-medium text-emerald-700 mt-0.5 ml-6">${escapeHtml(item.message)}</p>
                            </div>
                        </div>`;
                }
                const isPartial = item.status === 'insufficient';
                const boxCls = isPartial ? 'bg-amber-50/80 border-amber-200' : 'bg-rose-50/80 border-rose-200';
                const iconCls = isPartial ? 'fa-triangle-exclamation text-amber-600' : 'fa-circle-xmark text-rose-600';
                const txtCls = isPartial ? 'text-amber-800' : 'text-rose-700';
                return `
                    <div class="p-3 rounded-xl ${boxCls} border flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                            <p class="text-sm font-bold text-slate-800 flex items-center gap-2">
                                <i class="fa-solid ${iconCls}"></i>
                                ${escapeHtml(item.nome)} <span class="font-normal text-slate-600">(${formatQty(item.quantita)} ${escapeHtml(item.unita)})</span>
                            </p>
                            <p class="text-xs font-semibold ${txtCls} mt-0.5 ml-6">${escapeHtml(item.message)}</p>
                        </div>
                        <button onclick="addSingleMissingToShopping(${idx})" class="self-start sm:self-center px-2.5 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-bold flex items-center gap-1 flex-shrink-0">
                            <i class="fa-solid fa-cart-plus text-emerald-600"></i> + Spesa
                        </button>
                    </div>`;
            }).join('');

            // Procedimento con Badge MCS
            document.getElementById('res-steps-list').innerHTML = recipe.procedimento.map((step, i) => {
                const badges = [];
                if (isMcs) {
                    if (step.programma) badges.push(`<span class="px-2 py-0.5 rounded-md bg-violet-100 text-violet-800 font-bold text-[11px]"><i class="fa-solid fa-microchip mr-1"></i>${escapeHtml(step.programma)}</span>`);
                    if (step.tempo) badges.push(`<span class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-bold text-[11px]"><i class="fa-regular fa-clock mr-1"></i>${escapeHtml(step.tempo)}</span>`);
                    if (step.temperatura) badges.push(`<span class="px-2 py-0.5 rounded-md bg-rose-100 text-rose-700 font-bold text-[11px]"><i class="fa-solid fa-temperature-half mr-1"></i>${escapeHtml(step.temperatura)}</span>`);
                    if (step.velocita) badges.push(`<span class="px-2 py-0.5 rounded-md bg-sky-100 text-sky-800 font-bold text-[11px]"><i class="fa-solid fa-gauge-high mr-1"></i>${escapeHtml(step.velocita)}</span>`);
                    if (step.antiorario) badges.push(`<span class="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 font-bold text-[11px]">🔄 Antiorario</span>`);
                    if (step.accessorio) badges.push(`<span class="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 font-bold text-[11px]">${step.accessorio.toLowerCase().includes('farfalla') ? '🦋 ' : '🔧 '}${escapeHtml(step.accessorio)}</span>`);
                }
                const badgeRow = badges.length > 0 ? `<div class="flex flex-wrap gap-1.5 mt-2">${badges.join('')}</div>` : '';
                return `
                    <li class="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/70 flex gap-3 items-start">
                        <span class="w-6 h-6 rounded-full ${isMcs ? 'bg-indigo-100 text-indigo-700' : 'bg-emerald-100 text-emerald-700'} font-extrabold text-xs flex items-center justify-center flex-shrink-0 mt-0.5">${i + 1}</span>
                        <div class="flex-1">
                            <p class="leading-relaxed text-slate-700">${escapeHtml(step.testo || step)}</p>
                            ${badgeRow}
                        </div>
                    </li>`;
            }).join('');

            const btnDeduct = document.getElementById('btn-cook-deduct');
            btnDeduct.disabled = recipeAlreadyDeducted;
            btnDeduct.innerHTML = recipeAlreadyDeducted
                ? `<i class="fa-solid fa-check"></i><span>Già scalata</span>`
                : `<i class="fa-solid fa-check-double"></i><span>Ho cucinato! Scala</span>`;

            document.getElementById('recipe-empty-state').classList.add('hidden');
            document.getElementById('recipe-result-card').classList.remove('hidden');
        }

        function addSingleMissingToShopping(idx) {
            const item = currentRecipeAnalysis[idx];
            if (item) quickAddToShopping(item.nome, item.missingQty, item.missingUnit, 'Frigo');
        }

        function addAllMissingToShopping() {
            const missing = currentRecipeAnalysis.filter(a => a.status !== 'ok');
            missing.forEach(item => {
                shoppingList.push({
                    id: 'shop_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
                    name: item.nome, qty: item.missingQty, unit: item.missingUnit, location: 'Frigo', checked: false
                });
            });
            saveData();
            showToast(`${missing.length} ingredienti aggiunti alla Lista Spesa!`);
        }

        function deductRecipeFromInventory() {
            if (!currentGeneratedRecipe || recipeAlreadyDeducted) return;
            let count = 0;
            const finished = [];
            currentRecipeAnalysis.forEach(item => {
                if (item.invItem && item.usedInInvUnit > 0) {
                    const idx = inventory.findIndex(i => i.id === item.invItem.id);
                    if (idx !== -1) {
                        const rem = parseFloat((inventory[idx].qty - item.usedInInvUnit).toFixed(2));
                        if (rem <= 0.01) {
                            const gone = inventory.splice(idx, 1)[0];
                            selectedMainIds.delete(gone.id);
                            if (autoAddFinishedToShopping(gone, gone.qty)) finished.push(gone.name);
                        } else inventory[idx].qty = rem;
                        count++;
                    }
                }
            });
            recipeAlreadyDeducted = true;
            saveData();
            renderGeneratedRecipe(currentGeneratedRecipe);
            renderRecipeIngredientSelectors();
            showToast(`Ingredienti scalati dal frigo (${count} aggiornati)!`);
            if (finished.length > 0) {
                showToast(`Finiti e aggiunti alla Lista Spesa: ${finished.join(', ')}`, 'info');
            }
        }

        function saveCurrentRecipeOnly() {
            if (!currentGeneratedRecipe) return;
            const exists = savedRecipes.find(r => r.titolo === currentGeneratedRecipe.titolo && r.mode === currentGeneratedRecipe.mode);
            if (!exists) {
                savedRecipes.unshift({ ...currentGeneratedRecipe, id: 'rec_' + Date.now() });
                saveData();
                showToast('Ricetta salvata nel tuo archivio!');
            } else {
                showToast('Questa ricetta è già salvata.', 'info');
            }
        }

        // ====================================================================
