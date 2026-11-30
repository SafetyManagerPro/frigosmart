        // ====================================================================
        // LIBRERIA RICETTE PRONTE (funziona senza AI e senza chiave API)
        // Formato identico a quello generato da Gemini. I nomi ingredienti sono
        // volutamente brevi ("Uova", "Pollo") per combaciare con l'inventario.
        // ====================================================================
        const _T = testo => ({ testo, programma: '', tempo: '', temperatura: '', velocita: '', antiorario: false, accessorio: '' });
        const _M = (testo, programma, tempo, temperatura, velocita, antiorario, accessorio) =>
            ({ testo, programma, tempo, temperatura, velocita, antiorario, accessorio });
        const _MCS_NOTE = ' Parametri indicativi: confrontali con il ricettario del tuo Monsieur Cuisine Smart.';

        const RECIPE_LIBRARY = [
            // ---------------------------- TRADIZIONALE ----------------------------
            {
                id: 'lib_frittata_zucchine', mode: 'Tradizionale', pasti: ['Pranzo', 'Cena'],
                titolo: 'Frittata di zucchine', descrizione: 'Classica frittata morbida con zucchine e parmigiano.',
                tempoMinuti: 20, difficolta: 'Facile', porzioni: 2, tags: ['vegetariano', 'senzaGlutine'],
                ingredienti: [
                    { nome: 'Uova', quantita: 4, unita: 'pz' }, { nome: 'Zucchine', quantita: 2, unita: 'pz' },
                    { nome: 'Parmigiano', quantita: 40, unita: 'g' }, { nome: 'Olio', quantita: 15, unita: 'ml' }
                ],
                procedimento: [
                    _T('Lava le zucchine e tagliale a rondelle sottili.'),
                    _T('Scalda l\'olio in una padella antiaderente e cuoci le zucchine a fuoco medio per 8-10 minuti, finché sono morbide. Sala.'),
                    _T('Sbatti le uova con il parmigiano grattugiato, un pizzico di sale e pepe.'),
                    _T('Versa le uova sulle zucchine e cuoci a fuoco basso con il coperchio per 5 minuti.'),
                    _T('Gira la frittata aiutandoti con un piatto e cuoci ancora 3 minuti. Servi tiepida.')
                ]
            },
            {
                id: 'lib_risotto_zucchine', mode: 'Tradizionale', pasti: ['Pranzo', 'Cena'],
                titolo: 'Risotto alle zucchine', descrizione: 'Risotto cremoso con zucchine saltate e parmigiano.',
                tempoMinuti: 30, difficolta: 'Media', porzioni: 2, tags: ['vegetariano', 'senzaGlutine'],
                ingredienti: [
                    { nome: 'Riso', quantita: 160, unita: 'g' }, { nome: 'Zucchine', quantita: 2, unita: 'pz' },
                    { nome: 'Parmigiano', quantita: 30, unita: 'g' }, { nome: 'Olio', quantita: 15, unita: 'ml' }
                ],
                procedimento: [
                    _T('Porta a ebollizione del brodo vegetale e tienilo caldo: ne serviranno circa 2,5 volte il peso del riso.'),
                    _T('Taglia le zucchine a dadini e rosolale in una casseruola con l\'olio per 5 minuti. Tieni da parte un paio di cucchiai per decorare.'),
                    _T('Aggiungi il riso e tostalo 2 minuti mescolando.'),
                    _T('Unisci il brodo un mestolo alla volta, aspettando che venga assorbito, per 16-18 minuti.'),
                    _T('Spegni il fuoco, manteca con il parmigiano, lascia riposare 2 minuti e servi con le zucchine tenute da parte.')
                ]
            },
            {
                id: 'lib_pasta_piselli', mode: 'Tradizionale', pasti: ['Pranzo', 'Cena'],
                titolo: 'Pasta e piselli', descrizione: 'Un primo cremoso e confortante, perfetto con i piselli surgelati.',
                tempoMinuti: 25, difficolta: 'Facile', porzioni: 2, tags: ['vegetariano'],
                ingredienti: [
                    { nome: 'Pasta', quantita: 160, unita: 'g' }, { nome: 'Piselli', quantita: 200, unita: 'g' },
                    { nome: 'Olio', quantita: 20, unita: 'ml' }, { nome: 'Parmigiano', quantita: 20, unita: 'g' }
                ],
                procedimento: [
                    _T('In una pentola scalda l\'olio, aggiungi i piselli e due mestoli di acqua calda. Cuoci con il coperchio per 10 minuti.'),
                    _T('Se vuoi una consistenza più cremosa, frulla una parte dei piselli con un mixer a immersione.'),
                    _T('Unisci la pasta e acqua calda quanto basta a coprirla. Cuoci mescolando finché è al dente, aggiungendo acqua se si asciuga troppo.'),
                    _T('Manteca con il parmigiano e servi subito.')
                ]
            },
            {
                id: 'lib_pollo_piselli', mode: 'Tradizionale', pasti: ['Pranzo', 'Cena'],
                titolo: 'Pollo e piselli in padella', descrizione: 'Bocconcini di pollo morbidi con piselli, leggero e senza lattosio.',
                tempoMinuti: 25, difficolta: 'Facile', porzioni: 2, tags: ['senzaGlutine', 'senzaLattosio', 'leggero'],
                ingredienti: [
                    { nome: 'Pollo', quantita: 300, unita: 'g' }, { nome: 'Piselli', quantita: 200, unita: 'g' },
                    { nome: 'Olio', quantita: 20, unita: 'ml' }
                ],
                procedimento: [
                    _T('Se il pollo è surgelato, scongelalo prima in frigorifero. Tagliarlo a bocconcini.'),
                    _T('Rosola il pollo nell\'olio in una padella per 5 minuti, girandolo spesso.'),
                    _T('Aggiungi i piselli e mezzo bicchiere d\'acqua. Copri e cuoci 12-15 minuti.'),
                    _T('Sala e controlla che il pollo sia cotto bene all\'interno, senza parti rosa.')
                ]
            },
            {
                id: 'lib_pollo_forno_zucchine', mode: 'Tradizionale', pasti: ['Pranzo', 'Cena'],
                titolo: 'Pollo al forno con zucchine', descrizione: 'Teglia unica, poco da lavare e tanto sapore.',
                tempoMinuti: 40, difficolta: 'Facile', porzioni: 2, tags: ['senzaGlutine', 'senzaLattosio', 'leggero'],
                ingredienti: [
                    { nome: 'Pollo', quantita: 400, unita: 'g' }, { nome: 'Zucchine', quantita: 3, unita: 'pz' },
                    { nome: 'Olio', quantita: 20, unita: 'ml' }
                ],
                procedimento: [
                    _T('Scongela il pollo in frigorifero se è surgelato. Preriscalda il forno a 200°C.'),
                    _T('Taglia le zucchine a rondelle e il pollo a fette spesse. Disponili in una teglia.'),
                    _T('Condisci con olio, sale e pepe e mescola bene.'),
                    _T('Cuoci per 25-30 minuti, girando a metà cottura. Il pollo è pronto quando all\'interno non è più rosa.')
                ]
            },
            {
                id: 'lib_penne_zucchine', mode: 'Tradizionale', pasti: ['Pranzo', 'Cena'],
                titolo: 'Penne zucchine e parmigiano', descrizione: 'Primo velocissimo, pronto mentre bolle la pasta.',
                tempoMinuti: 20, difficolta: 'Facile', porzioni: 2, tags: ['vegetariano'],
                ingredienti: [
                    { nome: 'Pasta', quantita: 160, unita: 'g' }, { nome: 'Zucchine', quantita: 2, unita: 'pz' },
                    { nome: 'Parmigiano', quantita: 30, unita: 'g' }, { nome: 'Olio', quantita: 15, unita: 'ml' }
                ],
                procedimento: [
                    _T('Cuoci la pasta in abbondante acqua salata.'),
                    _T('Nel frattempo taglia le zucchine a cubetti e saltale in padella con l\'olio per 8 minuti.'),
                    _T('Scola la pasta tenendo da parte mezzo bicchiere di acqua di cottura.'),
                    _T('Salta la pasta con le zucchine, il parmigiano e un po\' di acqua di cottura fino a ottenere una cremina.')
                ]
            },
            {
                id: 'lib_pasta_crema_zucchine', mode: 'Tradizionale', pasti: ['Pranzo', 'Cena'],
                titolo: 'Pasta con crema di zucchine', descrizione: 'Zucchine frullate con parmigiano per un condimento vellutato.',
                tempoMinuti: 25, difficolta: 'Facile', porzioni: 2, tags: ['vegetariano'],
                ingredienti: [
                    { nome: 'Pasta', quantita: 160, unita: 'g' }, { nome: 'Zucchine', quantita: 3, unita: 'pz' },
                    { nome: 'Parmigiano', quantita: 30, unita: 'g' }, { nome: 'Olio', quantita: 15, unita: 'ml' }
                ],
                procedimento: [
                    _T('Taglia le zucchine a pezzi e cuocile in padella con l\'olio e un mestolo d\'acqua per 10 minuti.'),
                    _T('Frullale con il parmigiano fino a ottenere una crema liscia. Aggiusta di sale.'),
                    _T('Cuoci la pasta al dente, scolala e condiscila con la crema, allungando con acqua di cottura.')
                ]
            },
            {
                id: 'lib_risotto_piselli', mode: 'Tradizionale', pasti: ['Pranzo', 'Cena'],
                titolo: 'Risotto ai piselli', descrizione: 'Risotto delicato con piselli e parmigiano.',
                tempoMinuti: 30, difficolta: 'Media', porzioni: 2, tags: ['vegetariano', 'senzaGlutine'],
                ingredienti: [
                    { nome: 'Riso', quantita: 160, unita: 'g' }, { nome: 'Piselli', quantita: 200, unita: 'g' },
                    { nome: 'Olio', quantita: 15, unita: 'ml' }, { nome: 'Parmigiano', quantita: 30, unita: 'g' }
                ],
                procedimento: [
                    _T('Tieni in caldo del brodo vegetale: ne serviranno circa 2,5 volte il peso del riso.'),
                    _T('Scalda l\'olio, aggiungi il riso e tostalo 2 minuti.'),
                    _T('Aggiungi i piselli e il brodo un mestolo alla volta, mescolando, per 16-18 minuti.'),
                    _T('Fuori dal fuoco manteca con il parmigiano e lascia riposare 2 minuti.')
                ]
            },
            {
                id: 'lib_minestra_riso_piselli', mode: 'Tradizionale', pasti: ['Pranzo', 'Cena'],
                titolo: 'Minestra di riso e piselli', descrizione: 'Minestra semplice e leggera, ideale la sera.',
                tempoMinuti: 25, difficolta: 'Facile', porzioni: 2, tags: ['vegetariano', 'senzaGlutine', 'leggero'],
                ingredienti: [
                    { nome: 'Riso', quantita: 100, unita: 'g' }, { nome: 'Piselli', quantita: 200, unita: 'g' },
                    { nome: 'Olio', quantita: 15, unita: 'ml' }, { nome: 'Parmigiano', quantita: 20, unita: 'g' }
                ],
                procedimento: [
                    _T('Porta a bollore circa mezzo litro d\'acqua o brodo vegetale con un filo d\'olio.'),
                    _T('Aggiungi piselli e riso e cuoci a fuoco medio per 15-18 minuti, aggiungendo brodo caldo se serve.'),
                    _T('Sala, spolvera con il parmigiano e servi.')
                ]
            },
            {
                id: 'lib_crema_piselli', mode: 'Tradizionale', pasti: ['Cena', 'Pranzo'],
                titolo: 'Crema di piselli', descrizione: 'Vellutata leggera senza latticini.',
                tempoMinuti: 20, difficolta: 'Facile', porzioni: 2, tags: ['vegetariano', 'senzaGlutine', 'senzaLattosio', 'leggero'],
                ingredienti: [{ nome: 'Piselli', quantita: 300, unita: 'g' }, { nome: 'Olio', quantita: 15, unita: 'ml' }],
                procedimento: [
                    _T('Metti i piselli in una pentola con l\'olio e acqua o brodo fino quasi a coprirli.'),
                    _T('Cuoci per 12 minuti.'),
                    _T('Frulla con il mixer a immersione fino a ottenere una crema liscia e aggiusta di sale.')
                ]
            },
            {
                id: 'lib_zucchine_trifolate', mode: 'Tradizionale', pasti: ['Pranzo', 'Cena'],
                titolo: 'Zucchine trifolate', descrizione: 'Contorno veloce e leggero.',
                tempoMinuti: 15, difficolta: 'Facile', porzioni: 2, tags: ['vegetariano', 'senzaGlutine', 'senzaLattosio', 'leggero'],
                ingredienti: [{ nome: 'Zucchine', quantita: 3, unita: 'pz' }, { nome: 'Olio', quantita: 15, unita: 'ml' }],
                procedimento: [
                    _T('Taglia le zucchine a rondelle o a bastoncini.'),
                    _T('Cuocile in padella con l\'olio a fuoco vivace per 8-10 minuti, mescolando, finché sono dorate.'),
                    _T('Sala e servi come contorno.')
                ]
            },
            {
                id: 'lib_frittelle_zucchine', mode: 'Tradizionale', pasti: ['Cena', 'Spuntino/Dolce'],
                titolo: 'Frittelle di zucchine', descrizione: 'Piccole frittelle croccanti, ottime anche come antipasto.',
                tempoMinuti: 25, difficolta: 'Facile', porzioni: 2, tags: ['vegetariano'],
                ingredienti: [
                    { nome: 'Zucchine', quantita: 2, unita: 'pz' }, { nome: 'Farina', quantita: 60, unita: 'g' },
                    { nome: 'Uova', quantita: 1, unita: 'pz' }, { nome: 'Parmigiano', quantita: 30, unita: 'g' },
                    { nome: 'Olio', quantita: 40, unita: 'ml' }
                ],
                procedimento: [
                    _T('Grattugia le zucchine e strizzale bene per eliminare l\'acqua.'),
                    _T('Mescola con uovo, farina, parmigiano e sale fino a ottenere un impasto denso.'),
                    _T('Scalda l\'olio in padella e cuoci cucchiaiate di impasto per 3 minuti per lato.'),
                    _T('Scola su carta assorbente e servi calde.')
                ]
            },
            {
                id: 'lib_uova_strapazzate', mode: 'Tradizionale', pasti: ['Colazione', 'Pranzo', 'Cena'],
                titolo: 'Uova strapazzate al parmigiano', descrizione: 'Pronte in 10 minuti, anche per colazione.',
                tempoMinuti: 10, difficolta: 'Facile', porzioni: 2, tags: ['vegetariano', 'senzaGlutine'],
                ingredienti: [
                    { nome: 'Uova', quantita: 4, unita: 'pz' }, { nome: 'Parmigiano', quantita: 20, unita: 'g' },
                    { nome: 'Olio', quantita: 5, unita: 'ml' }
                ],
                procedimento: [
                    _T('Sbatti le uova con il parmigiano, sale e pepe.'),
                    _T('Scalda l\'olio in una padella antiaderente a fuoco basso.'),
                    _T('Versa le uova e mescola con una spatola per 3-4 minuti, finché sono cremose. Servi subito.')
                ]
            },
            {
                id: 'lib_pancake', mode: 'Tradizionale', pasti: ['Colazione', 'Spuntino/Dolce'],
                titolo: 'Pancake al latte', descrizione: 'Pancake soffici per una colazione golosa.',
                tempoMinuti: 20, difficolta: 'Facile', porzioni: 2, tags: ['vegetariano'],
                ingredienti: [
                    { nome: 'Farina', quantita: 150, unita: 'g' }, { nome: 'Latte', quantita: 200, unita: 'ml' },
                    { nome: 'Uova', quantita: 1, unita: 'pz' }, { nome: 'Zucchero', quantita: 20, unita: 'g' },
                    { nome: 'Lievito per dolci', quantita: 8, unita: 'g' }, { nome: 'Olio', quantita: 10, unita: 'ml' }
                ],
                procedimento: [
                    _T('Mescola farina, zucchero e lievito.'),
                    _T('Aggiungi latte e uovo e mescola fino a un impasto liscio. Lascia riposare 5 minuti.'),
                    _T('Ungi leggermente una padella antiaderente con l\'olio e scaldala a fuoco medio.'),
                    _T('Versa un mestolino di impasto e cuoci circa 2 minuti per lato, finché compaiono le bollicine. Servi con frutta o miele.')
                ]
            },
            {
                id: 'lib_crepes', mode: 'Tradizionale', pasti: ['Colazione', 'Spuntino/Dolce'],
                titolo: 'Crêpes', descrizione: 'Sottili e versatili, dolci o salate.',
                tempoMinuti: 45, difficolta: 'Facile', porzioni: 2, tags: ['vegetariano'],
                ingredienti: [
                    { nome: 'Farina', quantita: 100, unita: 'g' }, { nome: 'Latte', quantita: 250, unita: 'ml' },
                    { nome: 'Uova', quantita: 2, unita: 'pz' }, { nome: 'Olio', quantita: 10, unita: 'ml' }
                ],
                procedimento: [
                    _T('Sbatti le uova, poi aggiungi la farina setacciata e il latte a filo, mescolando per evitare i grumi.'),
                    _T('Lascia riposare la pastella 30 minuti in frigorifero.'),
                    _T('Ungi una padella antiaderente e cuoci un mestolino di pastella per volta, circa 1 minuto per lato.'),
                    _T('Farcisci a piacere.')
                ]
            },
            {
                id: 'lib_riso_latte', mode: 'Tradizionale', pasti: ['Colazione', 'Spuntino/Dolce'],
                titolo: 'Riso al latte', descrizione: 'Cremoso e semplice, da servire tiepido.',
                tempoMinuti: 45, difficolta: 'Facile', porzioni: 4, tags: ['vegetariano', 'senzaGlutine'],
                ingredienti: [
                    { nome: 'Riso', quantita: 150, unita: 'g' }, { nome: 'Latte', quantita: 800, unita: 'ml' },
                    { nome: 'Zucchero', quantita: 60, unita: 'g' }
                ],
                procedimento: [
                    _T('Porta a bollore il latte a fuoco medio.'),
                    _T('Versa il riso e cuoci a fuoco basso per 35-40 minuti, mescolando spesso.'),
                    _T('Aggiungi lo zucchero negli ultimi 10 minuti.'),
                    _T('Servi tiepido, con cannella a piacere.')
                ]
            },
            {
                id: 'lib_torta_yogurt', mode: 'Tradizionale', pasti: ['Colazione', 'Spuntino/Dolce'],
                titolo: 'Torta allo yogurt', descrizione: 'La torta semplice per eccellenza, morbida e veloce.',
                tempoMinuti: 55, difficolta: 'Facile', porzioni: 8, tags: ['vegetariano'],
                ingredienti: [
                    { nome: 'Uova', quantita: 3, unita: 'pz' }, { nome: 'Yogurt', quantita: 125, unita: 'g' },
                    { nome: 'Zucchero', quantita: 150, unita: 'g' }, { nome: 'Farina', quantita: 250, unita: 'g' },
                    { nome: 'Olio', quantita: 80, unita: 'ml' }, { nome: 'Lievito per dolci', quantita: 16, unita: 'g' }
                ],
                procedimento: [
                    _T('Preriscalda il forno a 180°C e imburra e infarina uno stampo da 22-24 cm.'),
                    _T('Sbatti uova e zucchero per 5 minuti, finché sono chiare e spumose.'),
                    _T('Aggiungi yogurt e olio, poi la farina setacciata con il lievito.'),
                    _T('Versa nello stampo e cuoci per 35-40 minuti. Verifica la cottura con uno stecchino: deve uscire asciutto.')
                ]
            },
            {
                id: 'lib_crema_pasticcera', mode: 'Tradizionale', pasti: ['Spuntino/Dolce'],
                titolo: 'Crema pasticcera', descrizione: 'Per farcire dolci o da mangiare al cucchiaio.',
                tempoMinuti: 20, difficolta: 'Media', porzioni: 4, tags: ['vegetariano'],
                ingredienti: [
                    { nome: 'Latte', quantita: 500, unita: 'ml' }, { nome: 'Uova', quantita: 4, unita: 'pz' },
                    { nome: 'Zucchero', quantita: 100, unita: 'g' }, { nome: 'Farina', quantita: 40, unita: 'g' }
                ],
                procedimento: [
                    _T('Separa i tuorli dagli albumi (usa solo i tuorli; gli albumi puoi usarli per altre ricette).'),
                    _T('Sbatti i tuorli con lo zucchero, poi aggiungi la farina.'),
                    _T('Scalda il latte e versalo a filo sui tuorli mescolando.'),
                    _T('Rimetti sul fuoco basso e mescola 5-8 minuti, finché la crema si addensa.'),
                    _T('Lascia raffreddare con pellicola a contatto, così non si forma la crosticina.')
                ]
            },
            {
                id: 'lib_pasta_fresca', mode: 'Tradizionale', pasti: ['Pranzo', 'Cena'],
                titolo: 'Pasta fresca all\'uovo', descrizione: 'Tagliatelle fatte in casa con due soli ingredienti.',
                tempoMinuti: 55, difficolta: 'Media', porzioni: 2, tags: ['vegetariano', 'senzaLattosio'],
                ingredienti: [{ nome: 'Farina', quantita: 200, unita: 'g' }, { nome: 'Uova', quantita: 2, unita: 'pz' }],
                procedimento: [
                    _T('Disponi la farina a fontana e rompi al centro le uova.'),
                    _T('Impasta per circa 10 minuti, finché è liscio ed elastico. Fai riposare 30 minuti coperto.'),
                    _T('Stendi la sfoglia sottile e taglia le tagliatelle.'),
                    _T('Cuoci in acqua salata per 2-3 minuti e condisci a piacere.')
                ]
            },
            // ------------------------ MONSIEUR CUISINE SMART ------------------------
            {
                id: 'lib_mcs_risotto_zucchine', mode: 'MCS', pasti: ['Pranzo', 'Cena'],
                titolo: 'Risotto alle zucchine (MCS)', descrizione: 'Risotto cremoso nel boccale, senza stare ai fornelli.' + _MCS_NOTE,
                tempoMinuti: 25, difficolta: 'Facile', porzioni: 2, tags: ['vegetariano', 'senzaGlutine'],
                ingredienti: [
                    { nome: 'Riso', quantita: 160, unita: 'g' }, { nome: 'Zucchine', quantita: 2, unita: 'pz' },
                    { nome: 'Parmigiano', quantita: 30, unita: 'g' }, { nome: 'Olio', quantita: 15, unita: 'ml' }
                ],
                procedimento: [
                    _M('Taglia le zucchine a dadini piccoli. Metti olio e zucchine nel boccale e rosola.', 'Rosolare', '4 min', '100°C', 'Vel. 1', false, 'Spatola'),
                    _M('Aggiungi il riso e tostalo.', '', '2 min', '100°C', 'Vel. 1', true, 'Farfalla (max vel. 4)'),
                    _M('Aggiungi 450 ml di brodo vegetale caldo e un pizzico di sale. Cuoci.', '', '14 min', '100°C', 'Vel. 1', true, 'Farfalla (max vel. 4)'),
                    _M('Aggiungi il parmigiano e manteca.', '', '1 min', 'No calore', 'Vel. 1', true, 'Farfalla (max vel. 4)'),
                    _M('Lascia riposare 2 minuti con il coperchio e servi.', '', '', '', '', false, '')
                ]
            },
            {
                id: 'lib_mcs_vellutata_zucchine', mode: 'MCS', pasti: ['Pranzo', 'Cena'],
                titolo: 'Vellutata di zucchine (MCS)', descrizione: 'Vellutata liscia e leggera, cotta e frullata nel boccale.' + _MCS_NOTE,
                tempoMinuti: 25, difficolta: 'Facile', porzioni: 2, tags: ['vegetariano', 'senzaGlutine', 'senzaLattosio', 'leggero'],
                ingredienti: [{ nome: 'Zucchine', quantita: 3, unita: 'pz' }, { nome: 'Olio', quantita: 15, unita: 'ml' }],
                procedimento: [
                    _M('Taglia le zucchine a pezzi. Metti olio e zucchine nel boccale e rosola.', 'Rosolare', '4 min', '100°C', 'Vel. 1', false, 'Spatola'),
                    _M('Aggiungi 300 ml di acqua e sale. Cuoci.', '', '15 min', '100°C', 'Vel. 1', false, ''),
                    _M('Frulla aumentando gradualmente la velocità, fino a una crema liscia.', 'Frullare', '1 min', 'No calore', 'Vel. 8', false, ''),
                    _M('Assaggia, aggiusta di sale e servi con un filo d\'olio.', '', '', '', '', false, '')
                ]
            },
            {
                id: 'lib_mcs_crema_piselli', mode: 'MCS', pasti: ['Pranzo', 'Cena'],
                titolo: 'Crema di piselli (MCS)', descrizione: 'Crema vellutata, senza latticini.' + _MCS_NOTE,
                tempoMinuti: 20, difficolta: 'Facile', porzioni: 2, tags: ['vegetariano', 'senzaGlutine', 'senzaLattosio', 'leggero'],
                ingredienti: [{ nome: 'Piselli', quantita: 300, unita: 'g' }, { nome: 'Olio', quantita: 15, unita: 'ml' }],
                procedimento: [
                    _M('Metti olio e piselli nel boccale e rosola.', 'Rosolare', '3 min', '100°C', 'Vel. 1', false, 'Spatola'),
                    _M('Aggiungi 350 ml di acqua e sale. Cuoci.', '', '12 min', '100°C', 'Vel. 1', false, ''),
                    _M('Frulla aumentando gradualmente la velocità.', 'Frullare', '1 min 30 sec', 'No calore', 'Vel. 8', false, ''),
                    _M('Servi calda con un filo d\'olio.', '', '', '', '', false, '')
                ]
            },
            {
                id: 'lib_mcs_pollo_zucchine_vapore', mode: 'MCS', pasti: ['Pranzo', 'Cena'],
                titolo: 'Pollo e zucchine al vapore (MCS)', descrizione: 'Cottura a vapore leggera e senza grassi in eccesso.' + _MCS_NOTE,
                tempoMinuti: 30, difficolta: 'Facile', porzioni: 2, tags: ['senzaGlutine', 'senzaLattosio', 'leggero'],
                ingredienti: [
                    { nome: 'Pollo', quantita: 300, unita: 'g' }, { nome: 'Zucchine', quantita: 2, unita: 'pz' },
                    { nome: 'Olio', quantita: 10, unita: 'ml' }
                ],
                procedimento: [
                    _M('Se il pollo è surgelato, scongelalo in frigorifero. Taglialo a fettine sottili (circa 1 cm) e le zucchine a rondelle.', '', '', '', '', false, ''),
                    _M('Versa 800 ml di acqua nel boccale e sistema nel cestello pollo e zucchine in un solo strato.', '', '', '', '', false, 'Cestello vapore'),
                    _M('Cuoci a vapore.', 'Cottura a vapore', '20 min', '120°C', 'Vel. 1', false, 'Cestello vapore'),
                    _M('Controlla che il pollo sia cotto all\'interno, senza parti rosa. Condisci con olio e sale.', '', '', '', '', false, '')
                ]
            }
        ];
