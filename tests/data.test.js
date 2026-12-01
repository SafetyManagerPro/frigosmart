// Test locali: `node --test tests/`  (nessuna dipendenza, nessuna CI)
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const vm = require('vm');

function load(files) {
  const store = {};
  const el = () => new Proxy(function () {}, { get: (t, k) => (k === 'classList' ? { add() {}, remove() {}, toggle() {} } : k === 'value' ? '' : el()), apply: () => el(), set: () => true });
  const ctx = {
    console, setTimeout, clearTimeout, URL, AbortController, Blob: function () {}, FileReader: function () {},
    localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } },
    document: { getElementById: () => el(), querySelectorAll: () => [], createElement: () => el(), addEventListener() {} },
    navigator: { onLine: true }, window: {},
    showToast: () => {}, updateShoppingBadges: () => {}, switchTab: () => {}, renderInventory: () => {},
  };
  vm.createContext(ctx);
  files.forEach(f => vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f }));
  ctx.__store = store;
  return ctx;
}

test('normalizeInventoryItem scarta elementi senza nome o quantità e corregge i campi', () => {
  const c = load(['js/core.js', 'js/normalize.js']);
  assert.strictEqual(vm.runInContext('normalizeInventoryItem({name:"",qty:1})', c), null);
  assert.strictEqual(vm.runInContext('normalizeInventoryItem({name:"x",qty:0})', c), null);
  const r = vm.runInContext(`normalizeInventoryItem({id:"a'b<",name:" Latte ",qty:"1,5",unit:"xx",location:"<img>",expiry:"boh"})`, c);
  assert.strictEqual(r.id, 'a_b_');
  assert.strictEqual(r.name, 'Latte');
  assert.strictEqual(r.qty, 1.5);
  assert.strictEqual(r.unit, 'pz');
  assert.strictEqual(r.location, 'Frigo');
  assert.strictEqual(r.expiry, '');
});

test('normalizeState rifiuta strutture non valide e conta gli scarti', () => {
  const c = load(['js/core.js', 'js/normalize.js']);
  assert.throws(() => vm.runInContext('normalizeState({foo:1})', c));
  assert.throws(() => vm.runInContext('normalizeState(null)', c));
  const st = vm.runInContext('normalizeState({inventory:[{name:"a",qty:1},{name:"",qty:1},5],shoppingList:[],weeklyMenu:{}})', c);
  assert.strictEqual(st.inventory.length, 1);
  assert.strictEqual(st.skipped, 2);
});

test('normalizeRecipe richiede titolo e ingredienti e ripulisce i testi', () => {
  const c = load(['js/core.js', 'js/normalize.js']);
  assert.strictEqual(vm.runInContext('normalizeRecipe({titolo:"x"})', c), null);
  const r = vm.runInContext('normalizeRecipe({titolo:"Pasta",ingredienti:[{nome:"Sale",quantita:"2",unita:"g"},{}],procedimento:["Cuoci"],mode:"MCS"})', c);
  assert.strictEqual(r.ingredienti.length, 1);
  assert.strictEqual(r.procedimento[0].testo, 'Cuoci');
  assert.strictEqual(r.mode, 'MCS');
});

test('importBackup non tocca i dati se il file è malformato', () => {
  const c = load(['js/core.js', 'js/normalize.js']);
  vm.runInContext('inventory=[{id:"i1",name:"Pane",qty:1,unit:"pz",location:"Dispensa",expiry:"",buyQty:1}]', c);
  let onload;
  c.FileReader = function () { this.readAsText = () => onload({ target: { result: '{"inventory":"no"}' } }); Object.defineProperty(this, 'onload', { set: f => { onload = f; } }); };
  vm.runInContext('importBackup({target:{files:[{}],value:""}})', c);
  assert.strictEqual(vm.runInContext('inventory.length', c), 1);
  assert.strictEqual(vm.runInContext('inventory[0].name', c), 'Pane');
});

test('loadData: primo avvio vuoto, dati corrotti non rompono', () => {
  const c = load(['js/core.js', 'js/normalize.js']);
  vm.runInContext('loadData()', c);
  assert.strictEqual(vm.runInContext('inventory.length', c), 0);
  c.localStorage.setItem('x', '1');
  vm.runInContext('localStorage.setItem(STORAGE_KEYS.INVENTORY, "{rotto")', c);
  vm.runInContext('loadData()', c);
  assert.strictEqual(vm.runInContext('inventory.length', c), 0);
});

test('codici interni del negozio riconosciuti, EAN reali no', () => {
  const c = load(['js/core.js', 'js/normalize.js', 'js/scanner.js']);
  const f = code => vm.runInContext(`isStoreInternalCode("${code}")`, c);
  assert.strictEqual(f('2012345678905'), true);
  assert.strictEqual(f('0212345678905'), true);
  assert.strictEqual(f('8001234567893'), false);
  assert.strictEqual(f('5449000000996'), false);
});

test('lookupBarcode: riprova su risposta HTML, poi errore "service"; 404 = non trovato', async () => {
  const c = load(['js/core.js', 'js/normalize.js', 'js/scanner.js']);
  let calls = 0;
  c.fetch = async () => { calls++; return { ok: true, status: 200, text: async () => '<html>429</html>' }; };
  c.sleep = () => Promise.resolve();
  await assert.rejects(vm.runInContext('lookupBarcode("8001234567893")', c), e => e.code === 'service');
  assert.strictEqual(calls, 2);
  c.fetch = async () => ({ ok: false, status: 404, text: async () => '' });
  const r = await vm.runInContext('lookupBarcode("8001234567893")', c);
  assert.strictEqual(r.found, false);
});

test('detectCategory: auto-detect da nome prodotto (italiano)', () => {
  const c = load(['js/core.js', 'js/normalize.js']);
  const detect = name => vm.runInContext(`detectCategory(${JSON.stringify(name)})`, c);
  assert.strictEqual(detect('Spaghetti Barilla'), 'pasta');
  assert.strictEqual(detect('Riso Carnaroli'), 'pasta');
  assert.strictEqual(detect('Petto di pollo'), 'carne');
  assert.strictEqual(detect('Salmone fresco'), 'pesce');
  assert.strictEqual(detect('Prosciutto crudo'), 'salumi');
  assert.strictEqual(detect('Mozzarella di bufala'), 'formaggi');
  assert.strictEqual(detect('Latte fresco'), 'formaggi');
  assert.strictEqual(detect('Uova fresche'), 'uova');
  assert.strictEqual(detect('Zucchine bio'), 'ortaggi');
  assert.strictEqual(detect('Pomodori pelati'), 'conserve');
  assert.strictEqual(detect('Mele Golden'), 'frutta');
  assert.strictEqual(detect('Passata di pomodoro'), 'conserve');
  assert.strictEqual(detect('Bastoncini di pesce surgelati'), 'pesce');
  assert.strictEqual(detect('Acqua naturale'), 'bevande');
  assert.strictEqual(detect('Birra artigianale'), 'bevande');
  assert.strictEqual(detect('Olio extravergine'), 'condimenti');
  assert.strictEqual(detect('Sale fino'), 'condimenti');
  assert.strictEqual(detect('Biscotti al cioccolato'), 'dolci');
  assert.strictEqual(detect('Nutella'), 'dolci');
  assert.strictEqual(detect('Pane integrale'), 'panetteria');
  assert.strictEqual(detect('Focaccia'), 'panetteria');
  assert.strictEqual(detect('Prodotto misterioso'), 'altro');
});

test('detectCategory: auto-detect da tag OFF (con priorità su keywords)', () => {
  const c = load(['js/core.js', 'js/normalize.js']);
  // I tag OFF devono avere priorità
  const r = vm.runInContext(`detectCategory("Pasta al tonno", ["en:fishes", "en:pastas"])`, c);
  assert.strictEqual(r, 'pesce');
  // Tag OFF singolo
  const r2 = vm.runInContext(`detectCategory("Prodotto generico", ["en:cheeses"])`, c);
  assert.strictEqual(r2, 'formaggi');
  // Tag vuoto: fallback su keywords
  const r3 = vm.runInContext(`detectCategory("Penne rigate", [])`, c);
  assert.strictEqual(r3, 'pasta');
});

test('normalizeInventoryItem: auto-detect categoria e campo category', () => {
  const c = load(['js/core.js', 'js/normalize.js']);
  const r = vm.runInContext(`normalizeInventoryItem({name:"Parmigiano",qty:200,unit:"g",location:"Frigo"})`, c);
  assert.strictEqual(r.category, 'formaggi');
  // Categoria esplicita: mantienila
  const r2 = vm.runInContext(`normalizeInventoryItem({name:"Parmigiano",qty:200,unit:"g",location:"Frigo",category:"carne"})`, c);
  assert.strictEqual(r2.category, 'carne');
  // Categoria con offTags
  const r3 = vm.runInContext(`normalizeInventoryItem({name:"Prodotto",qty:1,unit:"pz",location:"Frigo",_offTags:["en:beverages"]})`, c);
  assert.strictEqual(r3.category, 'bevande');
});
