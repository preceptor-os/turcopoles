> **Independent Fork Notice:** **Turcopoles** (`preceptor-os/turcopoles`) is an independent MIT fork of [**Yogurt (`FrigadeHQ/yogurt`)**](https://github.com/FrigadeHQ/yogurt) by [Frigade](https://frigade.com) (base tag `v0.3.109`, commit `c04c56a8`), maintained by [Preceptor OS](https://github.com/preceptor-os) without affiliation or endorsement from Frigade. See [README.md](README.md#credits--upstream-attribution) for full credits.

<div align="center"><a href="README.md">English</a><span> · </span><a href="README.fr.md">Français</a><span> · </span><strong>Deutsch</strong><span> · </span><a href="README.es.md">Español</a><span> · </span><a href="README.pt-BR.md">Português (Brasil)</a><span> · </span><a href="README.it.md">Italiano</a><span> · </span><a href="README.ja.md">日本語</a><span> · </span><a href="README.zh-CN.md">简体中文</a><span> · </span><a href="README.ar.md">العربية</a><span> · </span><a href="README.tr.md">Türkçe</a><span> · </span><a href="README.vi.md">Tiếng Việt</a><span> · </span><a href="README.ru.md">Русский</a><span> · </span><a href="README.uk.md">Українська</a></div>
<br />

<p align="center"><a href="https://github.com/preceptor-os/turcopoles"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme-banner-app-dark.webp"><img src="docs/assets/readme-banner-app-light.webp" width="880" alt="Turcopoles. KI-Meetingnotizen ohne Bot. Die App zeigt ein Meeting zur Launchplanung mit geöffnetem Bereich „Fragen“."></picture></a></p>

<div align="center"><strong>Turcopoles</strong></div>
<div align="center">Private KI-Meetingnotizen ohne Bot im Gespräch.<br />Eine kostenlose Open-Source-Alternative zu Granola, Otter und Fireflies.</div>
<br />
<div align="center">
<a href="https://github.com/preceptor-os/turcopoles">Website</a>
<span> · </span>
<a href="https://github.com/preceptor-os/turcopoles">GitHub</a>
</div>

<div align="center"><sub><i>Übersetzt aus der <a href="README.md">englischen README</a>. Bei Abweichungen gilt die englische Fassung.</i></sub></div>

## Einführung

Turcopoles nimmt dein Mikrofon und den Ton des Anrufs auf, transkribiert das Gespräch und fasst es auf deinem Mac, Windows- oder Linux-Rechner zusammen. Turcopoles ordnet Wortbeiträgen die Namen aus Zoom, Teams und Meet zu und beantwortet Fragen zu mehreren Meetings mit Quellenangaben.

## Warum Turcopoles?

Unsere Gespräche sollten unsere Sache bleiben. Für gute Notizen sollte man weder fremde Server noch ein Konto brauchen. Deshalb haben wir Turcopoles so gebaut, dass Aufnahme, Transkription und Zusammenfassung auf deinem Rechner laufen. Turcopoles geht nur online, um Modelle herunterzuladen und nach Updates zu suchen.

## Turcopoles kennenlernen

https://github.com/user-attachments/assets/0d5ea4bd-7c03-4f00-9da4-a591dcf5c482

## Download

Turcopoles ist kostenlos für [Mac](https://github.com/preceptor-os/turcopoles/releases/latest/download/Turcopoles-mac-arm64.dmg), [Windows](https://github.com/preceptor-os/turcopoles/releases/latest/download/Turcopoles-windows-x64-setup.exe) und [Linux](https://github.com/preceptor-os/turcopoles/releases/latest/download/Turcopoles-linux-x86_64-setup.AppImage) verfügbar.

Auf dem Mac kannst du Turcopoles auch mit [Homebrew](https://brew.sh) installieren.

```sh

## Das kann Turcopoles

- **Live-Transkripte.** Turcopoles nimmt Anrufe auf und schreibt schon während des Gesprächs mit.
- **Meeting-Zusammenfassungen.** Turcopoles fasst das Gespräch zusammen und bezieht deine eigenen Notizen ein.
- **Standardmäßig privat.** Deine Aufnahmen und Transkripte bleiben auf deinem Rechner, und auch die KI läuft dort.
- **Kostenlos und quelloffen.** Du kannst Turcopoles ohne Konto nutzen.
- **Wer hat was gesagt?** Auf dem Mac sowie unter Windows und Linux zeigt Turcopoles anhand der Namen aus Zoom, Teams und Meet, wer was gesagt hat.
- **Sprachen.** Für einsprachige Meetings kannst du eine von 99 Sprachen wählen, mit „Automatisch“ folgt Turcopoles beiden Seiten in ihrer jeweiligen Sprache, auch wenn jemand mitten im Meeting die Sprache wechselt.
- **Aufnahmeerinnerungen.** Wenn Turcopoles einen unterstützten Anruf erkennt, bietet es dir an, ihn aufzunehmen.
- **Antworten mit Quellen.** Turcopoles beantwortet Fragen zu mehreren Meetings und verlinkt die jeweilige Quelle.
- **Ordner und Suche.** Du findest Meetings über den Ordner, den Titel, deine Notizen oder das Transkript.
- **Kopieren und exportieren.** Du kannst Notizen oder Transkripte kopieren oder beides als Markdown speichern.
- **Lokaler MCP-Server.** Wenn du ihn aktivierst, können Apps auf deinem Rechner deine Notizen, Transkripte und gespeicherten Audioaufnahmen sowie die Kalenderdetails jedes Meetings lesen (Namen und E-Mail-Adressen der Teilnehmenden).
- **Automatisches Aufnahmeende.** Standardmäßig beendet Turcopoles die Aufnahme, sobald es erkennt, dass dein Anruf vorbei ist. Hast du die Aufnahme selbst über „Neue Notiz“ gestartet, fragt Turcopoles vor dem Beenden nach, weil es sich nicht unbedingt um einen Anruf handelt.

## Demo ansehen

https://github.com/user-attachments/assets/da16b894-beb1-491a-89e1-fd10666dc9b8

## So funktioniert’s

1. **Aufnehmen.** Starte die Aufnahme von Mikrofon und Anrufton und ergänze bei Bedarf eigene Notizen.
2. **Transkribieren.** Turcopoles nutzt whisper.cpp und auf unterstützten Macs auch Apple SpeechAnalyzer.
3. **Zusammenfassen und Fragen stellen.** Über llama.cpp läuft auf deinem Rechner ein Modell mit öffentlich verfügbaren Gewichten.

Deine Meetingdaten bleiben auf deinem Rechner, und Turcopoles geht nur online, um Modelle herunterzuladen und nach Updates zu suchen.

<details><summary>Wo Turcopoles deine Meetings, Aufnahmen, Einstellungen und Modelle speichert</summary>

- Auf dem Mac liegen die Daten unter `~/Library/Application Support/Turcopoles`.
- Unter Windows liegen sie unter `%APPDATA%\Turcopoles`.
- Unter Linux liegen sie unter `~/.config/Turcopoles` oder, wenn die Variable gesetzt ist, unter `$XDG_CONFIG_HOME/Turcopoles`.

</details>

## Häufige Fragen

<details><summary><strong>Was für einen Rechner brauche ich?</strong></summary>

<br>

> Einen Mac mit Apple-Chip und macOS 14.4 oder neuer, einen 64-Bit-PC mit Windows 10 (Version 2004) oder neuer oder einen 64-Bit-Linux-Rechner mit Ubuntu 22.04 oder neuer. In allen Fällen brauchst du mindestens 8 GB Arbeitsspeicher. Ist dein Rechner für die Live-Transkription zu langsam, transkribiert Turcopoles jedes Meeting direkt im Anschluss. Unter Windows und Linux bindest du deinen Kalender über einen privaten Kalenderlink ein.

</details>

<details><summary><strong>Nimmt Turcopoles an meinen Meetings teil?</strong></summary>

<br>

> Nein. Turcopoles nimmt dein Mikrofon und den Ton auf, den dein Rechner wiedergibt. Da kein Bot am Anruf teilnimmt, sag den anderen bitte Bescheid, dass du aufnimmst.

</details>

<details><summary><strong>Speichert Turcopoles die Aufnahmen?</strong></summary>

<br>

> Standardmäßig speichert Turcopoles die Audioaufnahmen, aber du kannst das für künftige Meetings in den Einstellungen ausschalten.

</details>

<details><summary><strong>Ist Turcopoles kostenlos?</strong></summary>

<br>

> Ja. Turcopoles ist kostenlos und als Open-Source-Software unter der MIT-Lizenz verfügbar. Du brauchst kein Konto.

</details>

<details><summary><strong>Funktioniert Turcopoles offline?</strong></summary>

<br>

> Ja. Nach dem einmaligen Download der KI-Modelle transkribiert Turcopoles deine Meetings und fasst sie lokal auf deinem Rechner zusammen.

</details>

<details><summary><strong>Trainiert Turcopoles KI mit meinen Meetings? Kann jemand bei Turcopoles mitlesen?</strong></summary>

<br>

> Nein. Deine Aufnahmen, Transkripte und Notizen bleiben auf deinem Rechner, und da Turcopoles keinen Server hat, der diese Daten empfängt, hat niemand bei Turcopoles Einblick. Die KI-Modelle laufen auf deinem Rechner und lernen nicht aus deinen Meetings. Turcopoles geht nur online, um Modelle herunterzuladen, nach Updates zu suchen und deinen Kalender abzurufen, falls du einen Kalenderlink hinterlegt hast.

</details>

<details><summary><strong>Eignet sich Turcopoles für vertrauliche Meetings?</strong></summary>

<br>

> Bei Turcopoles bleibt alles auf deinem Rechner, denn Audioaufnahmen, Transkripte und Notizen werden nie hochgeladen, und Transkription und Zusammenfassung funktionieren offline. Damit eignet sich Turcopoles für Kundengespräche, Therapiesitzungen, juristische Arbeit und Vorstandssitzungen, bei denen keine Audioaufnahmen in die Cloud gelangen dürfen. In den **Einstellungen** kannst du auch das Speichern von Audioaufnahmen ausschalten, und da Turcopoles quelloffen ist, kann jeder die Funktionsweise überprüfen. Halte dich an die für dich geltenden Regeln zur Einwilligung in die Aufnahme.

</details>

<details><summary><strong>Wie viel Arbeitsspeicher brauche ich?</strong></summary>

<br>

> Mindestens 8 GB. Bei der Einrichtung prüft Turcopoles deinen Rechner und wählt für Transkription und Notizen die besten Modelle aus, die darauf flüssig laufen. Mit mindestens 16 GB kann Turcopoles in der Regel ein größeres Modell verwenden, das bessere Notizen schreibt.

</details>

<details><summary><strong>Kann ich aus einer vorhandenen Aufnahme Notizen erstellen?</strong></summary>

<br>

> Ja. Über **Datei hochladen** kannst du eine Aufnahme im Format MP3, M4A oder WAV hinzufügen. Turcopoles transkribiert sie auf deinem Rechner und erstellt daraus Notizen wie bei einem Live-Meeting.

</details>

<details><summary><strong>Kann ich Fragen zu allen meinen Meetings auf einmal stellen?</strong></summary>

<br>

> Ja. Unter **Fragen** kannst du ein einzelnes Meeting, einen Ordner oder alle Meetings auf einmal einbeziehen und zum Beispiel fragen: „Was haben wir zu den Preisen beschlossen?“ Die Antworten verweisen auf die Meetings, aus denen sie stammen, und alles läuft auf deinem Rechner.

</details>

<details><summary><strong>Wie genau ist die Transkription im Vergleich zur Cloud?</strong></summary>

<br>

> Turcopoles nutzt Parakeet von NVIDIA für Englisch und 24 weitere europäische Sprachen und Whisper für alle übrigen Sprachen und erreicht damit eine ähnliche Genauigkeit wie bei der Transkription in der Cloud. Auf Rechnern, die für Parakeet zu langsam sind, kommt ein kleineres Whisper-Modell zum Einsatz, das vor allem in anderen Sprachen als Englisch mehr Fehler macht. Du kannst Namen und Wörter in ein eigenes Wörterbuch eintragen, damit Turcopoles sie richtig schreibt.

</details>

<details><summary><strong>Wie groß ist der Download bei der Einrichtung?</strong></summary>

<br>

> Das hängt von deinem Rechner ab. Turcopoles richtet zuerst die Transkription ein und lädt dann die für deinen Rechner ausgewählten Notizmodelle herunter. Sobald die Einrichtung abgeschlossen ist, kannst du aufnehmen, und sobald das Notizmodell bereit ist, kannst du offline Notizen erstellen lassen und Fragen stellen.

</details>

<details><summary><strong>Wie verbinde ich meine Assistenz-App mit Turcopoles?</strong></summary>

<br>

> Aktiviere unter **Einstellungen → KI-Apps** den Zugriff, kopiere den angezeigten Befehl und trage ihn in deiner Assistenz-App als lokalen MCP-Server ein. Standardmäßig ist der Zugriff ausgeschaltet. Die App kann deine Meetings samt Kalendertermin, Namen und E-Mail-Adressen der Teilnehmenden sowie deine Notizen und Transkripte lesen, aber nichts davon ändern. Sie kann die gelesenen Daten an ihr eigenes Online-Modell senden. Schalte den Zugriff in Turcopoles aus, um weitere Lesezugriffe zu verhindern.

</details>

<details><summary><strong>Können andere Apps meine Notizen über MCP lesen?</strong></summary>

<br>

> Der Zugriff ist ausgeschaltet, bis du ihn unter **Einstellungen → KI-Apps** aktivierst. Apps können deine Meetings samt Kalendertermin, Namen und E-Mail-Adressen der Teilnehmenden sowie deine Notizen und Transkripte ausschließlich lesen. Auf dem Mac und unter Linux nutzt Turcopoles einen Socket in deinem Profilordner mit den Zugriffsrechten `0600`, sodass nur dein Benutzerkonto ihn öffnen kann. Unter Windows nutzt Turcopoles eine Named Pipe, deren Name bei jedem Start zufällig neu vergeben und nur in deinem Profilordner gespeichert wird. Es gibt kein separates Token pro App, deshalb kann bei aktiviertem Zugriff jede App, die unter deinem Benutzerkonto läuft, die Daten lesen. In den Einstellungen siehst du die verbundenen Apps unter den Namen, die sie selbst angeben.

</details>

<details><summary><strong>Welche KI-Modelle nutzt Turcopoles?</strong></summary>

<br>

> Für die Transkription nutzt Turcopoles über whisper.cpp Parakeet TDT 0.6B v3 (NVIDIA, CC BY 4.0) für die 25 unterstützten Sprachen und Whisper für alle übrigen, je nach Rechner in der Variante large-v3-turbo oder als kleineres Modell. Auf unterstützten Macs liefert Apple SpeechAnalyzer den Text in Echtzeit, während Parakeet oder Whisper das Transkript erstellt, das gespeichert wird. Nach dem Meeting unterscheidet Turcopoles die Personen auf der anderen Seite des Anrufs anhand ihrer Stimmen mit TitaNet Large (NVIDIA, CC BY 4.0), ausgeführt über sherpa-onnx und ONNX Runtime. Für Zusammenfassungen und Antworten wählt Turcopoles passend zu deiner Hardware ein Modell mit öffentlich verfügbaren Gewichten aus den Modellfamilien Gemma 4, gpt-oss oder Qwen3 aus und führt es lokal über llama.cpp aus. Die App nutzt Electron und kommt ohne Konto aus.

</details>

<details><summary><strong>Welche Sprachen unterstützt Turcopoles?</strong></summary>

<br>

> Unter **Gesprochene Sprache** ist standardmäßig nur Englisch eingestellt. Für andere Sprachen wählst du **Andere Sprache** unter **Einstellungen → Aufnahme und Notizen → Sprache** oder vor oder während der Aufnahme im Menü **Englisch** unter einer Notiz. Zunächst ist **Automatisch** ausgewählt und Turcopoles erkennt die Sprache selbst, doch wenn alle deine Meetings in derselben Sprache stattfinden, kannst du diese aus der Liste mit 99 Sprachen auswählen. Bei fester Sprachauswahl entfällt die automatische Erkennung, sodass keine Zeile wegen einer falsch erkannten Sprache in einer anderen Sprache erscheint.
>
> Mit „Automatisch“ könnt ihr auf beiden Seiten des Anrufs jeweils eure eigene Sprache sprechen, und Turcopoles kommt auch dann mit, wenn jemand mitten im Meeting die Sprache wechselt. Zusammenfassungen erscheinen in der Hauptsprache des Meetings oder in der Sprache, die du unter **Einstellungen → Sprache der Zusammenfassung** auswählst. Unter „Fragen“ antwortet Turcopoles in der Sprache deiner Frage. In den Einstellungen stehen außerdem 32 Sprachen für die App-Oberfläche zur Wahl.

</details>

<details><summary><strong>Mit welchen Apps kann ich Anrufe aufnehmen?</strong></summary>

<br>

> Du kannst Anrufe in jeder App aufnehmen, weil Turcopoles dein Mikrofon und den Systemton erfasst. Anrufe in Zoom, Teams und Meet erkennt Turcopoles automatisch. Auf dem Mac kann Turcopoles mit der Berechtigung für Bedienungshilfen auch die Namen der Sprechenden auslesen, wenn die jeweilige App anzeigt, wer gerade spricht.

</details>

<details><summary><strong>Woran erkennt Turcopoles, dass ein Anruf begonnen hat?</strong></summary>

<br>

> Turcopoles prüft, welche Apps dein Mikrofon verwenden. Bei Anrufen im Browser prüft Turcopoles außerdem den Tab-Titel oder einen zeitlich passenden Kalendertermin mit Anruflink. Daraufhin bietet Turcopoles dir die Aufnahme an und startet sie erst, wenn du dich dafür entscheidest.

</details>

<details><summary><strong>Wie verbinde ich meinen Kalender?</strong></summary>

<br>

> Erlaube auf dem Mac in den Einstellungen den Kalenderzugriff. Turcopoles liest die Kalender ein, die bereits auf deinem Rechner eingerichtet sind, und du wählst aus, welche angezeigt werden. Du brauchst dich in Turcopoles bei keinem Kalenderkonto anzumelden.

</details>

## Hilfe und Support

- [Hilfe](docs/README.md)
- [Discord](https://github.com/preceptor-os/turcopoles/issues)
- [Fehler melden](https://github.com/preceptor-os/turcopoles/issues)

## Entwicklung

- [Lokal bauen und starten](docs/building.md)
- [Mitwirken](CONTRIBUTING.md)

---

Entwickelt von [Frigade](https://github.com/FrigadeHQ/yogurt), veröffentlicht unter der [MIT-Lizenz](LICENSE).