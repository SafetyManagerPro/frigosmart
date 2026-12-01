# FrigoSmart

Web app per gestire frigo, freezer e dispensa, con scadenze, lista della spesa,
menu settimanale e ricette generate con Google Gemini (anche per Monsieur Cuisine Smart).

## Funzioni
- Inventario con scadenze e filtro "in scadenza"
- Svuota-Frigo: ricette che usano per primi gli alimenti in scadenza
- Libreria di 23 ricette pronte (anche per Monsieur Cuisine) che funziona senza AI e senza chiave API
- Lista della spesa automatica: quando un alimento finisce viene aggiunto da solo; spuntandolo come acquistato (con scadenza facoltativa) torna tra i prodotti disponibili, con Annulla
- Scansione del codice a barre per inserire gli alimenti (fotocamera o numero digitato), con nome e quantità da Open Food Facts
- Menu settimanale, lista della spesa (copia per WhatsApp), ricette salvate
- Backup e ripristino in JSON

## Uso
App statica, nessuna build: apri `index.html` oppure usa GitHub Pages.
Per le ricette AI serve una chiave gratuita di [Google AI Studio](https://aistudio.google.com/apikey),
da incollare in **API Key** nell'app.

## Installazione sul telefono (PWA)
Apri l'app in Chrome e scegli **Installa app** / **Aggiungi a schermata Home**.
Dopo la prima visita funziona anche offline (le ricette AI richiedono comunque la rete).

## Dati e privacy
Tutti i dati e la chiave API restano nel `localStorage` del tuo browser. La chiave non
viene salvata nei backup JSON. Se svuoti i dati del browser, perdi l'inventario: esporta
un backup ogni tanto.

## Struttura
- `index.html`: markup
- `css/styles.css`: stili
- `manifest.webmanifest`, `sw.js`, `icons/`: installazione come app e uso offline
- `js/`: `core` (stato, backup), `ui`, `inventory`, `recipes`, `gemini`, `menu`, `shopping`, `saved`, `main`

## Rilasciare un aggiornamento
1. Modifica il codice e incrementa `VERSION` in `sw.js`.
2. Pubblica su `main`: GitHub Pages aggiorna il sito.
3. Chi ha l'app aperta o installata vede l'avviso **Nuova versione disponibile**; con **Aggiorna** la pagina si ricarica. I dati salvati non vengono toccati.

## Aggiungere ricette alla libreria
Aggiungi un oggetto in `js/recipes-data.js` (stesso formato delle altre). Usa nomi di ingredienti brevi ("Uova", "Pollo")
per farli combaciare con l'inventario. I parametri delle ricette MCS sono indicativi: verificali sul ricettario ufficiale.

## Codici a barre
- Lettura: lettore integrato del browser (Chrome Android) oppure [ZXing](https://github.com/zxing-js/library) v0.23.0 (Apache-2.0, in `js/vendor/`, usato su iPhone e dove manca il lettore nativo).
- Dati prodotto: [Open Food Facts](https://world.openfoodfacts.org), database aperto con licenza [ODbL](https://opendatacommons.org/licenses/odbl/1-0/) (attribuzione e condivisione alle stesse condizioni). Il numero del codice viene inviato al loro servizio.
- I nomi che correggi vengono ricordati nel browser (e inclusi nel backup JSON) e usati alla scansione successiva.
- La fotocamera richiede HTTPS (GitHub Pages va bene).

## Test locali

Nessuna CI: i test si lanciano a mano, senza installare nulla (serve solo Node 18+):

```
node --test tests/*.test.js
```

Coprono normalizzazione dei dati, import backup atomico, codici interni del negozio e ritentativo su Open Food Facts.
