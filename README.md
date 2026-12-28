# In Time

**Tells you which cuts in your video miss the beat of the song, and fixes them.**

![In Time](docs/screenshot-en.png)

### [Download and install In Time](https://luigicarmone.com/in-time?lang=en) (Windows and Mac, Premiere 25.6 or later)

The page has the steps for Premiere 2025 before 25.6 too (Windows). This is a trial version: use a copy of your project.

1. Put the song on an audio track (WAV, AIFF, MP3): In Time finds the beats on its own.
2. The panel shows one off-beat cut at a time: the frame going out, the one coming in, and how many frames early or late you are. With ‹ and › you go to the others, and Premiere's playhead follows.
3. **Move to the beat** fixes that cut, **Move them all** fixes them in one go. Until you press them, your edit isn't touched.
4. At the bottom there's a bar for each cut: yellow = to be moved, the taller the farther from the beat. When everything is in time it turns green.
5. *Settings* can put the beats on Premiere's ruler as markers: red = one beat in 4, blue = the others.

The panel follows Premiere's language, Italian or English; you can change it in *Settings*. It updates itself: when a new version is out, press **Update now** in the strip at the top.

If something goes wrong: *Settings > Copy technical report*, and send it with a screenshot.

### Limits

- Cuts with a transition, or on a clip whose speed was changed, aren't moved: the panel shows them and tells you to do it by hand.
- Previews are frames of the original file, without colour or effects.
- The song needs a steady tempo, in 4/4. If it wavers, the panel says so.
- A cut can only fall on a whole frame: at 25 fps the unavoidable distance from the beat is up to 20 ms.
- Only the video moves: audio linked to the clip stays where it was.

---

## Italiano

**Ti dice quali tagli del video sono fuori tempo con la canzone, e li sistema.**

### [Scarica e installa In Time](https://luigicarmone.com/in-time?lang=it) (Windows e Mac, Premiere 25.6 o successivo)

Premiere 2025 più vecchio della 25.6, su Windows: [scarica questa versione](https://github.com/luigicarmone/intime/raw/main/update/cep/In-Time-Premiere-2025.zip), estrai lo zip e apri `Install In Time.bat`. È ancora in prova: usala su una copia del progetto.

Versione di prova: usa una copia del progetto.

1. Metti la canzone su una traccia audio (WAV, AIFF, MP3): In Time trova i beat da solo.
2. Il pannello ti mostra un taglio fuori tempo alla volta: il fotogramma che esce, quello che entra, e di quanti fotogrammi sei in anticipo o in ritardo. Con ‹ e › passi agli altri, e il playhead di Premiere ti segue.
3. **Sposta sul beat** sistema quel taglio, **Spostali tutti** li sistema in un colpo. Finché non li premi, il montaggio non viene toccato.
4. In basso c'è una barra per ogni taglio: gialla = da spostare, più è alta più è lontana dal beat. Quando è tutto a tempo diventa verde.
5. Se vuoi, in *Impostazioni* metti i beat sul righello di Premiere come marker: rosso = un beat ogni 4, blu = gli altri.

Se i beat sono fuori posto, apri *Impostazioni*: puoi spostarli un po' alla volta, metterne uno dov'è il playhead o scrivere i BPM.

### Installare

1. Avvia Premiere almeno una volta, poi chiudilo.
2. Doppio clic su `In-Time.ccx`: si apre Creative Cloud e avvisa che il plugin non viene dal Marketplace. Conferma l'installazione.
3. In Premiere: *Finestra > Plug-in UXP > In Time* (*Window > UXP Plugins > In Time*). Allarga il pannello o aggancialo a una colonna.

Si aggiorna da solo: quando esce una versione nuova compare una fascia in alto, premi **Aggiorna ora**. Non serve reinstallare né riavviare Premiere.

### Se qualcosa non va

*Impostazioni > Copia rapporto tecnico*, e mandalo insieme a uno screenshot.

### Limiti

- I tagli con una transizione o con una clip a velocità modificata non vengono spostati: il pannello te li mostra e ti dice di farli a mano.
- Le anteprime sono i fotogrammi del file originale, senza colore né effetti. Per i formati che il pannello non sa leggere vedi solo il nome della clip: il resto funziona uguale.
- Serve un tempo costante, in 4/4. Se la canzone oscilla, il pannello avvisa.
- Un taglio può cadere solo su un fotogramma intero: a 25 fps lo scarto inevitabile dal beat arriva a 20 ms.
- Correggere sposta solo il video: l'audio collegato alla clip resta dov'era.
- Non sposta un taglio se la clip non ha altro materiale: lo salta e dice perché.

## Sviluppo

`npm install`, poi `npm test` e `npm run demo` (il pannello nel browser, con una sequenza simulata).

Pubblicare un aggiornamento: aggiungi la versione in cima a `CHANGELOG.json`, `npm run release`, poi commit e push su `main`. I testi sono in coppia dove servono, `T("italiano", "english")` (`src/i18n.js`). I pannelli installati leggono `update/latest.json` da lì, controllano lo SHA-256 e sostituiscono `app.js`. Se la versione nuova non parte, tornano alla precedente.
`src/shell.js` e `src/boot.js` stanno solo nel pacchetto: se cambiano loro o il manifest, alza `SHELL` e il pannello proporrà di scaricare il `.ccx`.

Premiere 27.0 ogni tanto rovina la propria memoria mentre risponde a un plugin, e poi si chiude: circa una volta ogni qualche migliaio di `await` verso la sua API. Per questo la sequenza si legge con una sola richiesta (esportazione OTIO, `src/host/otio.js`), solo quando cambia. Niente letture clip per clip, niente `Promise.all`, niente letture periodiche.

La decodifica MP3 usa [js-mp3](https://github.com/soundbus-technologies/js-mp3) (MIT).
