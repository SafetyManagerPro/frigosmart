        // ====================================================================
        // SCANSIONE CODICE A BARRE (EAN/UPC) + RICERCA SU OPEN FOOD FACTS
        // - Lettore nativo del browser (Chrome Android) se disponibile
        // - Altrimenti libreria ZXing inclusa nel repo (iPhone, Firefox...)
        // - Inserimento manuale del codice sempre possibile
        // I dati prodotto vengono da Open Food Facts (licenza ODbL).
        // ====================================================================
        const BARCODE_CACHE_KEY = 'frigosmart_v2_barcodes';
        const BARCODE_FORMATS = ['ean_13', 'ean_8', 'upc_a', 'upc_e'];
        let barcodeCache = {};
        let pendingItemBarcode = '';
        let pendingShopBarcode = '';
        let scannerOnResult = null;
        let scannerSession = 0;     // invalida le scansioni vecchie
        let scannerStream = null;
        let scannerTimer = null;
        let zxingReader = null;
        let zxingLoading = null;

        function loadBarcodeCache() {
            try {
                const parsed = JSON.parse(localStorage.getItem(BARCODE_CACHE_KEY) || '{}');
                barcodeCache = (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) ? parsed : {};
            } catch (err) { barcodeCache = {}; }
        }

        function saveBarcodeCache() {
            try { localStorage.setItem(BARCODE_CACHE_KEY, JSON.stringify(barcodeCache)); } catch (err) { /* quota piena: si ignora */ }
        }

        // Ricorda il nome scelto dall'utente: alla prossima scansione lo propone subito
        function rememberBarcode(code, data) {
            if (!isValidBarcode(code) || !data || !data.name) return;
            barcodeCache[code] = { name: String(data.name).slice(0, 120), qty: data.qty || null, unit: data.unit || '' };
            saveBarcodeCache();
        }

        // Controlla lunghezza e cifra di controllo GS1 (scarta le letture sbagliate)
        function isValidBarcode(code) {
            if (!/^(\d{8}|\d{12}|\d{13})$/.test(String(code))) return false;
            const d = String(code).split('').map(Number);
            const check = d.pop();
            let sum = 0;
            for (let i = d.length - 1, w = 3; i >= 0; i--, w = (w === 3 ? 1 : 3)) sum += d[i] * w;
            return (10 - (sum % 10)) % 10 === check;
        }

        // "500 g", "1,5 l", "6 x 125 g", "75 cl" -> { qty, unit } con unità dell'app
        function parseProductQuantity(text) {
            if (!text) return null;
            const t = String(text).toLowerCase().replace(',', '.');
            const multi = t.match(/(\d+)\s*[x×]\s*(\d+(?:\.\d+)?)\s*(kg|g|ml|cl|l)\b/);
            const single = t.match(/(\d+(?:\.\d+)?)\s*(kg|g|ml|cl|l)\b/);
            let n, u;
            if (multi) { n = parseFloat(multi[1]) * parseFloat(multi[2]); u = multi[3]; }
            else if (single) { n = parseFloat(single[1]); u = single[2]; }
            else return null;
            if (u === 'cl') { n *= 10; u = 'ml'; }
            if (u === 'g' && n >= 1000) { n /= 1000; u = 'kg'; }
            if (u === 'ml' && n >= 1000) { n /= 1000; u = 'l'; }
            if (u === 'l') u = 'L';
            if (!(n > 0)) return null;
            return { qty: Math.round(n * 100) / 100, unit: u };
        }

        // Codici per uso interno del negozio (peso variabile, banco): non identificano un prodotto reale
        function isStoreInternalCode(code) {
            const c = String(code);
            if (c.length === 13) return /^2/.test(c) || /^0[24]/.test(c);
            if (c.length === 12) return /^[24]/.test(c);
            return false;
        }

        const sleep = ms => new Promise(r => setTimeout(r, ms));

        // Un tentativo ripetuto: il servizio a volte risponde con una pagina HTML (troppe richieste)
        async function fetchProductJson(url) {
            for (let attempt = 0; attempt < 2; attempt++) {
                const ctrl = new AbortController();
                const timer = setTimeout(() => ctrl.abort(), 8000);
                try {
                    const res = await fetch(url, { signal: ctrl.signal });
                    if (res.status === 404) return null;
                    if (res.ok) {
                        const text = await res.text();
                        try { return JSON.parse(text); } catch (e) { /* non è JSON: si riprova */ }
                    }
                } catch (e) {
                    if (typeof navigator !== 'undefined' && navigator.onLine === false) { const err = new Error('offline'); err.code = 'offline'; throw err; }
                } finally {
                    clearTimeout(timer);
                }
                if (attempt === 0) await sleep(1200);
            }
            const err = new Error('service');
            err.code = (typeof navigator !== 'undefined' && navigator.onLine === false) ? 'offline' : 'service';
            throw err;
        }

        async function lookupBarcode(code) {
            if (barcodeCache[code]) return { found: true, fromCache: true, brand: '', ...barcodeCache[code] };
            if (isStoreInternalCode(code)) return { found: false, internal: true };

            const url = `https://world.openfoodfacts.org/api/v3/product/${encodeURIComponent(code)}.json?fields=product_name,product_name_it,generic_name_it,brands,quantity,categories_tags`;
            const data = await fetchProductJson(url);
            const p = data && data.product;
            if (!p) return { found: false };
            const name = String(p.product_name_it || p.product_name || p.generic_name_it || '').trim();
            if (!name) return { found: false };
            const q = parseProductQuantity(p.quantity) || {};
            return {
                found: true, name: name.slice(0, 120), brand: String(p.brands || '').split(',')[0].trim(),
                qty: q.qty || null, unit: q.unit || '', offTags: Array.isArray(p.categories_tags) ? p.categories_tags.slice(0, 30) : []
            };
        }

        // ---------------------------- Interfaccia scanner ----------------------------
        function setScannerStatus(text, tone = 'info') {
            const el = document.getElementById('scanner-status');
            el.textContent = text;
            el.className = 'text-xs font-semibold ' + ({
                info: 'text-slate-600', ok: 'text-emerald-700', warn: 'text-amber-700', error: 'text-rose-600'
            }[tone] || 'text-slate-600');
        }

        function openScanner(onResult) {
            scannerOnResult = onResult;
            document.getElementById('scanner-manual').value = '';
            document.getElementById('scanner-modal').classList.remove('hidden');
            startScanner();
        }

        function closeScanner() {
            stopScanner();
            scannerOnResult = null;
            document.getElementById('scanner-modal').classList.add('hidden');
        }

        function stopScanner() {
            scannerSession++;
            if (scannerTimer) { clearTimeout(scannerTimer); scannerTimer = null; }
            if (zxingReader) { try { zxingReader.reset(); } catch (e) { /* già fermo */ } zxingReader = null; }
            if (scannerStream) { scannerStream.getTracks().forEach(t => t.stop()); scannerStream = null; }
            const video = document.getElementById('scanner-video');
            if (video) { try { video.pause(); } catch (e) { /* ignora */ } video.srcObject = null; }
        }

        function loadZxing() {
            if (window.ZXing) return Promise.resolve();
            if (!zxingLoading) {
                zxingLoading = new Promise((resolve, reject) => {
                    const s = document.createElement('script');
                    s.src = 'js/vendor/zxing-library.min.js';
                    s.onload = resolve;
                    s.onerror = () => { zxingLoading = null; reject(new Error('zxing')); };
                    document.head.appendChild(s);
                });
            }
            return zxingLoading;
        }

        async function startScanner() {
            const session = ++scannerSession;
            const video = document.getElementById('scanner-video');
            video.setAttribute('playsinline', '');
            video.muted = true;

            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                setScannerStatus('Fotocamera non disponibile qui: digita il codice a mano.', 'warn');
                return;
            }
            setScannerStatus('Avvio fotocamera…');
            const constraints = { video: { facingMode: { ideal: 'environment' } }, audio: false };

            try {
                let detector = null;
                if ('BarcodeDetector' in window) {
                    try {
                        const supported = await BarcodeDetector.getSupportedFormats();
                        const formats = BARCODE_FORMATS.filter(f => supported.includes(f));
                        if (formats.length) detector = new BarcodeDetector({ formats });
                    } catch (e) { detector = null; }
                }

                if (detector) {
                    const stream = await navigator.mediaDevices.getUserMedia(constraints);
                    if (session !== scannerSession) { stream.getTracks().forEach(t => t.stop()); return; }
                    scannerStream = stream;
                    video.srcObject = stream;
                    await video.play();
                    setScannerStatus('Inquadra il codice a barre sulla confezione.');
                    const tick = async () => {
                        if (session !== scannerSession) return;
                        try {
                            const found = await detector.detect(video);
                            if (session !== scannerSession) return;
                            const hit = found.find(c => isValidBarcode(c.rawValue));
                            if (hit) { handleScannedCode(hit.rawValue); return; }
                        } catch (e) { /* frame non leggibile: riprova */ }
                        scannerTimer = setTimeout(tick, 200);
                    };
                    tick();
                } else {
                    setScannerStatus('Carico il lettore…');
                    await loadZxing();
                    if (session !== scannerSession) return;
                    const Z = window.ZXing;
                    const hints = new Map();
                    hints.set(Z.DecodeHintType.POSSIBLE_FORMATS, [Z.BarcodeFormat.EAN_13, Z.BarcodeFormat.EAN_8, Z.BarcodeFormat.UPC_A, Z.BarcodeFormat.UPC_E]);
                    hints.set(Z.DecodeHintType.TRY_HARDER, true);
                    zxingReader = new Z.BrowserMultiFormatReader(hints, 250);
                    const reader = zxingReader;
                    setScannerStatus('Inquadra il codice a barre sulla confezione.');
                    await reader.decodeFromConstraints(constraints, video, (result) => {
                        if (session !== scannerSession || !result) return;
                        const text = result.getText();
                        if (isValidBarcode(text)) handleScannedCode(text);
                    });
                }
            } catch (err) {
                if (session !== scannerSession) return;
                const denied = err && (err.name === 'NotAllowedError' || err.name === 'SecurityError');
                setScannerStatus(denied
                    ? 'Permesso alla fotocamera negato: consentilo nelle impostazioni del browser, oppure digita il codice.'
                    : 'Impossibile avviare la fotocamera: digita il codice a mano.', 'warn');
            }
        }

        function submitManualBarcode() {
            const code = document.getElementById('scanner-manual').value.replace(/\s+/g, '');
            if (!isValidBarcode(code)) {
                setScannerStatus('Codice non valido: servono 8, 12 o 13 cifre corrette.', 'error');
                return;
            }
            handleScannedCode(code);
        }

        async function handleScannedCode(code) {
            const onResult = scannerOnResult;
            stopScanner();
            setScannerStatus(`Codice ${code}: cerco il prodotto…`);
            let result;
            try {
                result = { code, ...(await lookupBarcode(code)) };
            } catch (err) {
                result = { code, found: false, error: (err && err.code) || 'service' };
            }
            if (scannerOnResult !== onResult) return;
            document.getElementById('scanner-modal').classList.add('hidden');
            scannerOnResult = null;
            if (onResult) onResult(result);

            if (result.found) showToast(`Trovato: ${result.name}${result.fromCache ? '' : (result.brand ? ' (' + result.brand + ')' : '')}`);
            else if (result.internal) showToast('Codice interno del negozio (peso variabile): scrivi il nome a mano, lo ricorderò.', 'warning');
            else if (result.error === 'offline') showToast('Sei offline: scrivi il nome a mano, lo ricorderò per la prossima volta.', 'warning');
            else if (result.error) showToast('Open Food Facts non risponde ora: scrivi il nome, riprova più tardi.', 'warning');
            else showToast('Prodotto non presente nell\'archivio: scrivi il nome, lo ricorderò per la prossima volta.', 'warning');
        }

        // ---------------------------- Collegamento ai form ----------------------------
        function scanForInventoryItem() {
            openScanner(r => {
                pendingItemBarcode = r.code;
                if (r.found) {
                    document.getElementById('item-name').value = r.name;
                    if (r.qty) {
                        document.getElementById('item-qty').value = r.qty;
                        const unitSel = document.getElementById('item-unit');
                        if ([...unitSel.options].some(o => o.value === r.unit)) unitSel.value = r.unit;
                    }
                    // Auto-detect categoria da nome + tag OFF
                    const catSelect = document.getElementById('item-category');
                    if (catSelect) {
                        const detectedCat = detectCategory(r.name, r.offTags);
                        populateCategorySelect(catSelect, detectedCat);
                    }
                }
                document.getElementById('item-name').focus();
            });
        }

        function scanForShoppingItem() {
            openScanner(r => {
                pendingShopBarcode = r.code;
                if (r.found) {
                    document.getElementById('shop-name').value = r.name;
                    if (r.qty) {
                        document.getElementById('shop-qty').value = r.qty;
                        const unitSel = document.getElementById('shop-unit');
                        if ([...unitSel.options].some(o => o.value === r.unit)) unitSel.value = r.unit;
                    }
                }
                document.getElementById('shop-name').focus();
            });
        }
