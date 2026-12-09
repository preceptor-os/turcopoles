> **Independent Fork Notice:** **Turcopoles** (`preceptor-os/turcopoles`) is an independent MIT fork of [**Yogurt (`FrigadeHQ/yogurt`)**](https://github.com/FrigadeHQ/yogurt) by [Frigade](https://frigade.com) (base tag `v0.3.109`, commit `c04c56a8`), maintained by [Preceptor OS](https://github.com/preceptor-os) without affiliation or endorsement from Frigade. See [README.md](README.md#credits--upstream-attribution) for full credits.

<div align="center"><a href="README.md">English</a><span> · </span><a href="README.fr.md">Français</a><span> · </span><a href="README.de.md">Deutsch</a><span> · </span><a href="README.es.md">Español</a><span> · </span><a href="README.pt-BR.md">Português (Brasil)</a><span> · </span><strong>Italiano</strong><span> · </span><a href="README.ja.md">日本語</a><span> · </span><a href="README.zh-CN.md">简体中文</a><span> · </span><a href="README.ar.md">العربية</a><span> · </span><a href="README.tr.md">Türkçe</a><span> · </span><a href="README.vi.md">Tiếng Việt</a><span> · </span><a href="README.ru.md">Русский</a><span> · </span><a href="README.uk.md">Українська</a></div>
<br />

<p align="center"><a href="https://github.com/preceptor-os/turcopoles"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme-banner-app-dark.webp"><img src="docs/assets/readme-banner-app-light.webp" width="880" alt="Turcopoles. Appunti delle riunioni con l’IA, senza bot. L’app mostra una riunione per pianificare un lancio, con il pannello Chiedi aperto."></picture></a></p>

<div align="center"><strong>Turcopoles</strong></div>
<div align="center">Appunti privati per le tue riunioni, con l’IA e senza bot in chiamata.<br />Un’alternativa gratuita e open source a Granola, Otter e Fireflies.</div>
<br />
<div align="center">
<a href="https://github.com/preceptor-os/turcopoles">Sito web</a>
<span> · </span>
<a href="https://github.com/preceptor-os/turcopoles">GitHub</a>
</div>
<div align="center"><sub><i>Traduzione del <a href="README.md">README in inglese</a>. In caso di differenze, fa fede la versione inglese.</i></sub></div>

## Introduzione

Turcopoles registra l’audio del microfono e della chiamata, poi trascrive e riassume la conversazione sul tuo computer Mac, Windows o Linux. Indica i nomi di chi parla su Zoom, Teams e Meet e risponde a domande su più riunioni citando le fonti.

## Perché Turcopoles

Le nostre conversazioni dovrebbero restare private. Per avere dei buoni appunti non dovrebbero servire né un account né i server di terzi. Per questo abbiamo creato Turcopoles, che registra, trascrive e riassume sul tuo computer. Si collega a Internet solo per scaricare i modelli e verificare se ci sono aggiornamenti.

## Scopri Turcopoles

https://github.com/user-attachments/assets/0d5ea4bd-7c03-4f00-9da4-a591dcf5c482

## Scarica Turcopoles

Turcopoles è gratuito per [Mac](https://github.com/preceptor-os/turcopoles/releases/latest/download/Turcopoles-mac-arm64.dmg), [Windows](https://github.com/preceptor-os/turcopoles/releases/latest/download/Turcopoles-windows-x64-setup.exe) e [Linux](https://github.com/preceptor-os/turcopoles/releases/latest/download/Turcopoles-linux-x86_64-setup.AppImage).

Su Mac puoi usare anche [Homebrew](https://brew.sh).

```sh

## Cosa fa

- **Trascrizione in tempo reale.** Turcopoles registra le chiamate e trascrive le parole mentre parli.
- **Riepiloghi delle riunioni.** Turcopoles riassume la conversazione tenendo conto anche degli appunti che aggiungi.
- **Privacy di serie.** L’audio, le trascrizioni e l’elaborazione con l’IA restano sul tuo computer.
- **Gratuito e open source.** Puoi usare Turcopoles senza un account.
- **Chi ha detto cosa.** Su Mac, Windows e Linux, Turcopoles indica i nomi di chi parla su Zoom, Teams e Meet.
- **Lingue.** Per le riunioni in una sola lingua puoi scegliere tra 99 lingue, oppure puoi usare la modalità Auto, che segue ciascun lato della chiamata nella sua lingua, anche quando qualcuno cambia lingua a metà riunione.
- **Promemoria di registrazione.** Turcopoles ti propone di registrare quando inizia una chiamata in un’app supportata.
- **Risposte con le fonti.** Turcopoles risponde a domande su più riunioni e include un link alla fonte.
- **Cartelle e ricerca.** Puoi trovare le riunioni per cartella, titolo, appunti o trascrizione.
- **Copia ed esportazione.** Puoi copiare gli appunti o la trascrizione, oppure salvare entrambi in formato Markdown.
- **Server MCP locale.** Se lo attivi, le app sul tuo computer possono leggere gli appunti, le trascrizioni, l’audio salvato e i dettagli di calendario di ogni riunione (nomi e indirizzi email dei partecipanti).
- **Arresto automatico.** Per impostazione predefinita, Turcopoles interrompe la registrazione quando rileva che la chiamata è terminata. Se hai avviato la registrazione con Nuova nota, Turcopoles ti chiede prima conferma, perché potrebbe trattarsi di qualcosa di diverso da una chiamata.

## Guarda la demo

https://github.com/user-attachments/assets/da16b894-beb1-491a-89e1-fd10666dc9b8

## Come funziona

1. **Registra.** Avvia la registrazione del microfono e dell’audio della chiamata e, se vuoi, aggiungi i tuoi appunti.
2. **Trascrivi.** Turcopoles usa whisper.cpp e, sui Mac compatibili, Apple SpeechAnalyzer.
3. **Riassumi e fai domande.** Turcopoles esegue in locale un modello a pesi aperti tramite llama.cpp.

I dati delle riunioni restano sul tuo computer e Turcopoles si collega a Internet per scaricare i modelli e verificare se ci sono aggiornamenti.

<details><summary>Dove trovi riunioni, registrazioni, impostazioni e modelli</summary>

- Su Mac, in `~/Library/Application Support/Turcopoles`.
- Su Windows, in `%APPDATA%\Turcopoles`.
- Su Linux, in `~/.config/Turcopoles` oppure, se hai impostato la variabile, in `$XDG_CONFIG_HOME/Turcopoles`.

</details>

## Domande frequenti

<details><summary><strong>Che computer mi serve?</strong></summary>

<br>

> Un Mac con chip Apple e macOS 14.4 o successivo, un PC a 64 bit con Windows 10 (versione 2004) o successivo oppure un computer Linux a 64 bit con Ubuntu 22.04 o successivo. In tutti i casi servono almeno 8 GB di memoria. Se il computer è troppo lento per la trascrizione in tempo reale, Turcopoles trascrive ogni riunione appena finisce. Su Windows e Linux puoi collegare il calendario tramite un link privato al calendario.

</details>

<details><summary><strong>Turcopoles partecipa alle mie riunioni?</strong></summary>

<br>

> No. Turcopoles registra l’audio del microfono e quello riprodotto dal computer. Nessun bot entra in chiamata, quindi avvisa gli altri partecipanti che stai registrando.

</details>

<details><summary><strong>Le registrazioni vengono salvate?</strong></summary>

<br>

> Per impostazione predefinita Turcopoles salva l’audio, ma puoi disattivare il salvataggio per le riunioni future nelle Impostazioni.

</details>

<details><summary><strong>Turcopoles è gratuito?</strong></summary>

<br>

> Sì. Turcopoles è gratuito e open source, con licenza MIT. Non serve un account.

</details>

<details><summary><strong>Turcopoles funziona offline?</strong></summary>

<br>

> Sì. Basta scaricare una volta i modelli di IA, poi Turcopoles trascrive e riassume le riunioni direttamente sul tuo computer.

</details>

<details><summary><strong>Turcopoles usa le mie riunioni per addestrare l’IA? Chi lavora a Turcopoles può leggerle?</strong></summary>

<br>

> No. Le registrazioni, le trascrizioni e gli appunti restano sul tuo computer e Turcopoles non ha server che li ricevano, quindi nessuno a Turcopoles può leggerli. I modelli di IA vengono eseguiti sul tuo computer e non imparano dalle tue riunioni. Turcopoles si collega a Internet solo per scaricare i modelli, verificare se ci sono aggiornamenti e leggere il calendario, se ne aggiungi il link.

</details>

<details><summary><strong>Posso usare Turcopoles per riunioni riservate?</strong></summary>

<br>

> Turcopoles conserva tutto sul tuo computer: l’audio, le trascrizioni e gli appunti non vengono mai caricati online e Turcopoles trascrive e riassume offline. È quindi adatto alle chiamate con i clienti, alle sedute di terapia, al lavoro legale e alle riunioni del consiglio di amministrazione in cui l’audio non può essere inviato a un servizio cloud. Puoi anche disattivare il salvataggio dell’audio nelle **Impostazioni** e, dato che Turcopoles è open source, chiunque può verificarne il funzionamento. Per ottenere il consenso alla registrazione, segui le regole previste nel tuo caso.

</details>

<details><summary><strong>Quanta memoria mi serve?</strong></summary>

<br>

> Almeno 8 GB. Durante la configurazione, Turcopoles verifica le caratteristiche del computer e sceglie i modelli migliori che riesce a eseguire bene per la trascrizione e gli appunti. Con almeno 16 GB, Turcopoles riesce in genere a usare un modello più grande che scrive appunti migliori.

</details>

<details><summary><strong>Posso ricavare appunti da una registrazione esistente?</strong></summary>

<br>

> Sì. Usa **Carica un file** per aggiungere una registrazione in formato MP3, M4A o WAV. Turcopoles la trascrive sul tuo computer e scrive gli appunti come farebbe per una riunione in diretta.

</details>

<details><summary><strong>Posso fare domande su tutte le mie riunioni?</strong></summary>

<br>

> Sì. Con **Chiedi** puoi fare domande su una riunione, su una cartella o su tutte le riunioni insieme, ad esempio «Cosa abbiamo deciso sui prezzi?». Le risposte rimandano alle riunioni da cui provengono e tutto viene elaborato sul tuo computer.

</details>

<details><summary><strong>Quanto è precisa la trascrizione rispetto a quella in cloud?</strong></summary>

<br>

> Turcopoles usa Parakeet di NVIDIA per l’inglese e altre 24 lingue europee e Whisper per tutte le altre lingue, con una precisione vicina a quella della trascrizione in cloud. Sui computer troppo lenti per Parakeet, Turcopoles usa un modello Whisper più piccolo che commette più errori, soprattutto nelle lingue diverse dall’inglese. Puoi aggiungere nomi e parole a un vocabolario personalizzato per farli trascrivere correttamente.

</details>

<details><summary><strong>Quanti dati vengono scaricati durante la configurazione?</strong></summary>

<br>

> Dipende dal tuo computer. Turcopoles configura prima la trascrizione, poi scarica i modelli per gli appunti scelti per il tuo computer. Puoi registrare appena termina la configurazione e, una volta scaricato il modello per gli appunti, puoi ottenere appunti e risposte anche offline.

</details>

<details><summary><strong>Come collego l’app del mio assistente?</strong></summary>

<br>

> In **Impostazioni → App IA**, attiva l’accesso, copia il comando del programma ausiliario e usalo per aggiungere un server MCP locale nell’app del tuo assistente. L’accesso è disattivato per impostazione predefinita. L’app può leggere le riunioni (compresi l’evento in calendario, i nomi e gli indirizzi email dei partecipanti), gli appunti e le trascrizioni, ma non può modificarli. Potrebbe inviare ciò che legge al proprio modello online. Disattiva l’accesso in Turcopoles per impedire ulteriori letture.

</details>

<details><summary><strong>Altre app possono leggere i miei appunti tramite MCP?</strong></summary>

<br>

> L’accesso resta disattivato finché non lo abiliti in **Impostazioni → App IA**. Le app possono accedere in sola lettura alle riunioni (compresi l’evento in calendario, i nomi e gli indirizzi email dei partecipanti), agli appunti e alle trascrizioni. Su Mac e Linux, Turcopoles usa un socket nella cartella del tuo profilo con permessi `0600`, quindi solo il tuo account utente può aprirlo. Su Windows usa una named pipe con un nuovo nome casuale a ogni avvio, salvato solo nella cartella del tuo profilo. Non c’è un token per ogni app, quindi, finché l’accesso è attivo, qualsiasi app in esecuzione con il tuo account può leggere questi dati. Nelle Impostazioni, le app connesse compaiono con il nome che dichiarano.

</details>

<details><summary><strong>Quali modelli di IA usa Turcopoles?</strong></summary>

<br>

> Per la trascrizione, Turcopoles usa Parakeet TDT 0.6B v3 (NVIDIA, CC BY 4.0) per le 25 lingue che supporta e Whisper per le altre, entrambi tramite whisper.cpp. La versione di Whisper è large-v3-turbo oppure un modello più piccolo, a seconda del computer. Sui Mac compatibili, Apple SpeechAnalyzer trascrive le parole in tempo reale, mentre Parakeet o Whisper produce la trascrizione che viene salvata. Dopo la riunione, Turcopoles distingue le voci degli interlocutori all’altro capo della chiamata con TitaNet Large (NVIDIA, CC BY 4.0) tramite sherpa-onnx e ONNX Runtime. Per i riepiloghi e le risposte, Turcopoles sceglie un modello a pesi aperti delle famiglie Gemma 4, gpt-oss o Qwen3 in base al tuo hardware e lo esegue in locale tramite llama.cpp. L’app usa Electron e non richiede un account.

</details>

<details><summary><strong>Quali lingue supporta Turcopoles?</strong></summary>

<br>

> Per impostazione predefinita, **Lingua parlata** è impostata su solo inglese. Per usare altre lingue, scegli **Altra lingua** in **Impostazioni → Registrazione e appunti → Lingua** oppure dal menu **Inglese** sotto una nota, prima o durante la registrazione. La modalità iniziale è **Auto** e rileva la lingua per te, ma se le tue riunioni si svolgono tutte nella stessa lingua puoi sceglierla dall’elenco delle 99 disponibili. Quando scegli la lingua, Turcopoles usa sempre quella: nessuna riga viene trascritta in un’altra lingua per un errore di rilevamento.
>
> In modalità Auto, tu e chi è all’altro capo della chiamata potete parlare ciascuno nella propria lingua e Turcopoles continua a trascrivere anche se qualcuno cambia lingua a metà riunione. I riepiloghi usano la lingua principale della riunione o quella che scegli in **Impostazioni → Lingua dei riepiloghi**. In Chiedi, le risposte sono nella lingua della domanda. Nelle Impostazioni puoi anche scegliere tra 32 lingue per l’interfaccia.

</details>

<details><summary><strong>Con quali app per le chiamate funziona Turcopoles?</strong></summary>

<br>

> Puoi registrare le chiamate in qualsiasi app perché Turcopoles acquisisce l’audio del microfono e quello di sistema. Turcopoles rileva le chiamate su Zoom, Teams e Meet. Su Mac, se concedi il permesso di Accessibilità, Turcopoles può anche leggere i nomi di chi parla quando l’app li mostra.

</details>

<details><summary><strong>Come fa Turcopoles a capire che è iniziata una chiamata?</strong></summary>

<br>

> Controlla quali app stanno usando il microfono. Per le chiamate nel browser controlla anche il titolo della scheda o un evento in calendario con un orario vicino a quello della chiamata e un link per partecipare. Quando rileva una chiamata, Turcopoles ti propone di registrarla e avvia la registrazione solo se accetti.

</details>

<details><summary><strong>Come collego il mio calendario?</strong></summary>

<br>

> Su Mac, consenti l’accesso al Calendario nelle Impostazioni. Turcopoles legge i calendari già presenti sul computer e ti lascia scegliere quali mostrare. Non serve accedere a un account del calendario da Turcopoles.

</details>

## Assistenza

- [Guida](docs/README.md)
- [Discord](https://github.com/preceptor-os/turcopoles/issues)
- [Segnala un bug](https://github.com/preceptor-os/turcopoles/issues)

## Sviluppo

- [Compilare ed eseguire Turcopoles in locale](docs/building.md)
- [Come contribuire](CONTRIBUTING.md)

---

Realizzato da [Frigade](https://github.com/FrigadeHQ/yogurt), [licenza MIT](LICENSE).