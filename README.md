# In Time

**La griglia di FL Studio dentro Premiere: vedi subito se i tagli del video sono a tempo con la canzone.**

![In Time](docs/screenshot.png)

### [Scarica In Time](https://github.com/luigicarmone/intime/raw/main/update/In-Time.ccx) (Windows e Mac, Premiere 25.6 o successivo)

Versione di prova: usa una copia del progetto.

- Trova BPM, beat e battute dalla canzone sulla timeline (WAV, AIFF, MP3). Se sbaglia lo correggi a mano.
- Verde: taglio a tempo. Rosso: fuori tempo, con lo scarto in fotogrammi.
- **Correggi tutti** sposta sul beat i tagli rossi. Finché non lo premi, il montaggio non viene toccato.
- Mette i marker dei beat sulla timeline di Premiere.
- Al primo avvio una guida mostra come si usa.

## Installare

1. Avvia Premiere almeno una volta, poi chiudilo.
2. Doppio clic su `In-Time.ccx`: si apre Creative Cloud e avvisa che il plugin non viene dal Marketplace. Conferma l'installazione.
3. In Premiere: *Window > UXP Plugins > In Time*. Aggancia il pannello sotto la timeline.

Si aggiorna da solo: quando esce una versione nuova compare una fascia in alto, premi **Aggiorna ora**. Non serve reinstallare né riavviare Premiere.

## Se qualcosa non va

*Impostazioni > Copia rapporto tecnico*, e mandalo insieme a uno screenshot.

## Limiti

- La griglia sta nel pannello: Adobe non permette ai plugin di disegnare sopra la timeline.
- Serve un tempo costante, in 4/4. Se la canzone oscilla, il pannello avvisa.
- Un taglio può cadere solo su un fotogramma intero: a 25 fps lo scarto inevitabile dal beat arriva a 20 ms.
- Correggere sposta solo il video: l'audio collegato alla clip resta dov'era.
- Non corregge clip con velocità modificata, transizioni sul taglio o senza materiale in più. Le salta e dice perché.

## Sviluppo

`npm install`, poi `npm test` e `npm run demo` (il pannello nel browser, con una sequenza simulata).

Pubblicare un aggiornamento: aggiungi la versione in cima a `CHANGELOG.json`, `npm run release`, poi commit e push su `main`. I pannelli installati leggono `update/latest.json` da lì, controllano lo SHA-256 e sostituiscono `app.js`. Se la versione nuova non parte, tornano alla precedente.
`src/shell.js` e `src/boot.js` stanno solo nel pacchetto: se cambiano loro o il manifest, alza `SHELL` e il pannello proporrà di scaricare il `.ccx`.

La decodifica MP3 usa [js-mp3](https://github.com/soundbus-technologies/js-mp3) (MIT).
