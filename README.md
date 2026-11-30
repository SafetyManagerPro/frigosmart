# FrigoSmart

Web app per gestire frigo, freezer e dispensa, con scadenze, lista della spesa,
menu settimanale e ricette generate con Google Gemini (anche per Monsieur Cuisine Smart).

## Funzioni
- Inventario con scadenze e filtro "in scadenza"
- Svuota-Frigo: ricette che usano per primi gli alimenti in scadenza
- Menu settimanale, lista della spesa (copia per WhatsApp), ricette salvate
- Backup e ripristino in JSON

## Uso
App statica, nessuna build: apri `index.html` oppure usa GitHub Pages.
Per le ricette AI serve una chiave gratuita di [Google AI Studio](https://aistudio.google.com/apikey),
da incollare in **API Key** nell'app.

## Dati e privacy
Tutti i dati e la chiave API restano nel `localStorage` del tuo browser. La chiave non
viene salvata nei backup JSON. Se svuoti i dati del browser, perdi l'inventario: esporta
un backup ogni tanto.

## Struttura
- `index.html`: markup
- `css/styles.css`: stili
- `js/`: `core` (stato, backup), `ui`, `inventory`, `recipes`, `gemini`, `menu`, `shopping`, `saved`, `main`
