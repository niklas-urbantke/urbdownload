# urbDownload

> Moderner Musik- & Video-Downloader — Electron + Vue 3, mit gebündeltem
> yt-dlp und FFmpeg. Keine Abhängigkeiten, einfach installieren und loslegen.

urbDownload 5 baut auf dem kompletten Neuaufbau von v4 (Electron + Vue 3) auf,
trägt das Designsystem [urbDesign](https://github.com/niklas-urbantke/urbdesign-basic)
und bringt einen großen Schwung neuer Funktionen:
Abos, Spotify-Import, Metadaten-Editor, Auto-Updates, System-Tray u. v. m.

> **Früher „MyDownloader“.** Bis Version 5.3.0 hieß die App MyDownloader, das
> Repository `niklas-urbantke/MyDownloader`. Was das für eine bestehende
> Installation heißt, steht unter [Umstieg von MyDownloader](#umstieg-von-mydownloader).

## Features

### Downloads
- **Downloads**: einzelne Videos/Songs, komplette Playlists (eigene
  Unterordner), **ganze Kanäle** (Videos/Shorts/Livestreams wählbar) und
  Shorts — Warteschlange mit bis zu 5 parallelen Downloads
- **Pausieren & Fortsetzen** einzelner Downloads; die Warteschlange übersteht
  App-Neustarts (unterbrochene Downloads werden fortgesetzt)
- **Zeitplaner**: Downloads zu einem Zeitpunkt planen oder die Queue auf ein
  tägliches Zeitfenster begrenzen (z. B. nachts)
- **Playlist-Abos**: abonnierte Playlists/Kanäle werden automatisch geprüft,
  nur neue Videos werden geladen
- **Mehrere Qualitätsstufen gleichzeitig** (z. B. 1080p + 480p) — pro Download
  oder in Vorlagen
- **Kapitel-Splitting** (lange Videos anhand der Kapitel in Einzeldateien)
  und **Ausschnitt-Download** (nur einen Zeitbereich laden)
- **Vorlagen**: Download-Presets mit Format, Qualität und eigenen
  Speicherorten — auf Wunsch Video **und** Audio in einem Rutsch
- **Untertitel** (.srt) und **SponsorBlock**-Integration

### Audio & Metadaten
- **Audio**: MP3, M4A, OPUS, FLAC, WAV — Cover & Metadaten automatisch
- **Video**: MP4, MKV, WEBM — Auflösung begrenzbar (480p bis 4K)
- **Metadaten-Editor** mit MusicBrainz-Vorschlägen und Cover-Tausch
- **Lautstärke-Normalisierung** (ReplayGain-Tags oder EBU-R128-loudnorm)
- **Songtexte** automatisch einbetten (LRCLIB, synchronisierte .lrc-Dateien)
- **Eigenes Datei-Schema** mit Platzhaltern (`{artist}/{album}/{track} - {title}`)

### Integration & Komfort
- **Hörprobe** vor dem Download (30 Sekunden, auch für Playlist-Einträge)
- **Spotify-Import**: einen Spotify-Songlink einfügen, der Titel wird bei
  YouTube Music oder YouTube gesucht und geladen — ohne Anmeldung (ganze
  Playlists und Alben folgen später)
- **Musikquelle wählbar**: YouTube Music liefert meist die Albumfassung statt
  des Musikvideos
- **YouTube-Konto-Anbindung** über Browserfenster — für 18+-Inhalte (Cookies
  bleiben lokal)
- **System-Tray** mit Hintergrund-Downloads, **Drag & Drop** für Links und
  URL-Listen, **Clipboard-Watcher**, native Benachrichtigungen mit
  Ordner-Sprung, Dock-/Taskbar-Fortschritt
- **Deep-Links**: `urbdownload://download?url=…` aus Browser/Bookmarklet
- **Auto-Updates** über GitHub Releases + Offline-Updates per
  `.urbupdate`-Datei (`node scripts/make-urbupdate.mjs`)
- **Statistik-Dashboard**, durchsuchbarer Verlauf mit Zeitraum-Filtern,
  Onboarding-Assistent, Hell-/Dunkel-Modus, sechs Akzentfarben, Glas und
  Verläufe abschaltbar, Deutsch & Englisch
- **Import aus v3** (Einstellungen + Download-Verlauf)
- **Alles gebündelt**: yt-dlp, FFmpeg und die nötige JavaScript-Runtime sind
  in der App enthalten — keine Installation von Python, Node oder FFmpeg nötig

## Installation

Alle Installer gibt es auf der
[Releases-Seite](https://github.com/niklas-urbantke/urbdownload/releases).

| Plattform | Datei | Hinweis |
| --- | --- | --- |
| **Windows** | `urbDownload-Setup-<version>.exe` | Setup-Assistent (Installationsordner wählbar) |
| **Windows (portable)** | `urbDownload-<version>-portable.exe` | Keine Installation, direkt starten |
| **macOS** | `urbDownload-<version>-arm64.dmg` (Apple Silicon) / `…-x64.dmg` (Intel) | Unsigniert: beim ersten Start Rechtsklick → „Öffnen“ |
| **Linux (universal)** | `urbDownload-<version>-x86_64.AppImage` | Ausführbar machen (`chmod +x`) und starten |
| **Debian/Ubuntu** | `urbdownload_<version>_amd64.deb` | `sudo apt install ./urbdownload_<version>_amd64.deb` |
| **Arch Linux** | `urbdownload-<version>-x64.pacman` | `sudo pacman -U urbdownload-<version>-x64.pacman` |

### Arch Linux über AUR

Das Paket-Rezept liegt unter [`packaging/aur/PKGBUILD`](packaging/aur/PKGBUILD)
(`urbdownload-bin`, repackt das offizielle `.deb`). Lokal bauen:

```bash
cd packaging/aur
updpkgsums && makepkg -si
```

Zum Veröffentlichen im AUR: PKGBUILD in ein AUR-Git-Repo
(`ssh://aur@aur.archlinux.org/urbdownload-bin.git`) pushen.

### Umstieg von MyDownloader

Mit der Umbenennung haben sich Paketname, App-ID
(`com.niklasurbantke.urbdownload`), Datenordner und Link-Protokoll geändert.

- **Daten bleiben erhalten.** Beim ersten Start übernimmt urbDownload
  Einstellungen, Verlauf, Warteschlange, Vorlagen, Abos und die
  YouTube-Cookies einmalig aus dem alten Datenordner `MyDownloader`.
  Der alte Ordner wird kopiert, nicht verschoben. Der eingestellte
  Download-Ordner bleibt der bisherige; neue Installationen laden nach
  `Downloads/urbDownload`.
- **Windows und macOS:** urbDownload installiert sich als eigene App **neben**
  einem vorhandenen MyDownloader. Die alte Version danach von Hand
  deinstallieren.
- **Debian/Ubuntu, Arch (pacman und AUR):** Die neuen Pakete lösen
  `mydownloader` bzw. `mydownloader-bin` ab, die alte Version wird bei der
  Installation entfernt.
- **AppImage:** die alte Datei löschen und die neue benutzen.
- **Deep-Links:** `mydownloader://` gibt es nicht mehr. Bookmarklets auf
  `urbdownload://download?url=…` umstellen.
- **Stil „Bisher“:** Den früheren zweiten Stil und den Schalter „Bunte
  Verläufe“ gibt es nicht mehr. Die App trägt durchgehend urbDesign; Glas und
  Verläufe lassen sich in den Einstellungen abschalten.
- **Alte Links** auf `github.com/niklas-urbantke/MyDownloader` leitet GitHub
  auf das umbenannte Repository weiter. Darüber finden auch installierte
  5.3.0-Versionen weiterhin ihre Updates.

## Entwicklung

Voraussetzungen: Node.js ≥ 20, npm.

```bash
npm install                  # Abhängigkeiten
node scripts/fetch-binaries.mjs   # yt-dlp + FFmpeg für die eigene Plattform
npm run dev                  # App im Dev-Modus (Hot Reload)
```

Weitere Befehle:

```bash
npm run typecheck            # TypeScript-Prüfung (main + renderer)
npm run build                # Bundles bauen (out/)
npm run build:mac            # macOS-Installer (release/)
npm run build:win            # Windows-Installer
npm run build:linux          # Linux-Pakete
```

### Projektstruktur

```
src/main/        Electron-Main-Process: Download-Engine (yt-dlp), Queue,
                 Settings/History-Stores, Binary-Resolver, IPC
src/preload/     Typisierte IPC-Bridge (window.api)
src/renderer/    Vue-3-App: Views, Pinia-Stores, Komponenten
  src/design/    urbDesign (Tokens, Baukasten, Icons) + App-Styles
src/shared/      Gemeinsame Typen & IPC-Kanäle (einzige Vertragsquelle)
scripts/         fetch-binaries.mjs (yt-dlp/FFmpeg samt Lizenzdateien je Plattform),
                 before-pack.cjs (bricht Pakete ohne Binaries oder Lizenztexte ab),
                 make-notices.mjs (erzeugt THIRD-PARTY-NOTICES.txt),
                 make-urbupdate.mjs (Offline-Update-Archiv)
build/           App-Icon (icon.svg und die daraus erzeugten PNGs)
packaging/aur/   PKGBUILD für Arch Linux
packaging/licenses/  Lizenztexte, die in die Lizenzhinweise einfließen
.github/         CI (Typecheck/Build) + Release-Pipeline
```

### Design

Die Oberfläche ist das Designsystem
[urbdesign-basic](https://github.com/niklas-urbantke/urbdesign-basic)
(urbDesign, Theme „Aero Plasma“). Unter `src/renderer/src/design/` liegen:

| Datei | Herkunft |
| --- | --- |
| `tokens.css`, `components.css`, `icons.svg` | **wörtliche Kopien** aus urbdesign-basic, hier nie anfassen. Neuer Stand: die drei Dateien ersetzen |
| `accents.css` | Akzentwahl der App (`data-accent`), nach dem Muster aus dem README des Designsystems |
| `app.css` | Grundriss und alles, was der Baukasten nicht mitbringt — nur semantische Tokens |
| `marken.svg` | Markenzeichen (Spotify), bewusst getrennt vom Icon-Set |

Die Darstellung hängt an vier Attributen am `<html>`-Element, alle aus dem
Designsystem: `data-theme`, `data-accent`, `data-glass`, `data-gradients`.
Die Icon-Sprites setzt der Build in `index.html` ein (`inlineSprites()` in
`electron.vite.config.ts`).

Das App-Icon entsteht aus `build/icon.svg`:

```bash
rsvg-convert -w 1024 -h 1024 build/icon.svg -o build/icon.png
for s in 16 24 32 48 64 128 256 512 1024; do rsvg-convert -w $s -h $s build/icon.svg -o build/icons/${s}x${s}.png; done
```

### Oberfläche ohne Klicken prüfen

Der Main-Process kennt ein paar Schalter über Umgebungsvariablen, mit denen
sich eine Ansicht starten, fotografieren und wieder beenden lässt. Erst
`npm run build`, dann zum Beispiel:

```bash
URBDL_ROUTE=/settings URBDL_SCROLL=bottom URBDL_SCREENSHOT=/tmp/einstellungen.png npx electron .
```

| Variable | Wirkung |
| --- | --- |
| `URBDL_ROUTE` | Ansicht, die beim Start geöffnet wird (`/`, `/download`, `/queue`, `/settings` …) |
| `URBDL_SCREENSHOT` | Pfad für ein PNG; danach beendet sich die App |
| `URBDL_SCREENSHOT_DELAY` | Wartezeit vor dem Bild in ms (Standard 2500) |
| `URBDL_WIN_HEIGHT` | Fensterhöhe für lange Seiten |
| `URBDL_SCROLL` | Inhaltsbereich rollen: Pixel oder `bottom` |
| `URBDL_ZOOM` | Zoomfaktor, etwa `0.6` |
| `URBDL_CLICK_CTA` | So oft die Hauptschaltfläche eines Dialogs klicken (Einrichtungsassistent) |
| `URBDL_E2E_URL` | Beim Start einen Download mit dieser URL in die Warteschlange legen |

Wer dabei die eigenen Daten nicht anfassen will, setzt zusätzlich
`XDG_CONFIG_HOME` (Linux) auf einen leeren Ordner.

### Wie die App self-contained bleibt

- **yt-dlp** und **FFmpeg** werden beim Build als statische Binaries unter
  `resources/bin/<platform>-<arch>/` mitgeliefert (`extraResources`).
- yt-dlp braucht für YouTube eine JavaScript-Runtime (Node ≥ 22): dafür wird
  die eigene Electron-Executable im `ELECTRON_RUN_AS_NODE`-Modus als Runtime
  übergeben — kein zusätzlicher Download nötig.

### yt-dlp aktuell halten (wichtig für Releases)

YouTube sperrt in unregelmäßigen Abständen die Zugriffswege, die ältere
yt-dlp-Stände benutzen. Ein Release mit veraltetem yt-dlp fällt deshalb nicht
sofort auf, sondern erst Wochen später beim Nutzer: der Download startet und
bricht mitten im Vorgang mit `HTTP Error 403` ab. Dagegen greifen drei Dinge:

1. **Der Build zieht immer den neuesten Stand.** `scripts/fetch-binaries.mjs`
   vergleicht das vorhandene Binary mit der neuesten Veröffentlichung, statt nur
   auf Vorhandensein zu prüfen, und notiert den geladenen Stand in
   `resources/bin/<ziel>/yt-dlp.version`. `npm run build:mac|win|linux` und
   `npm run release` rufen das automatisch auf, ein altes lokales Binary kann
   also nicht mehr versehentlich ins Release wandern. Die tatsächlich gebündelte
   Version steht im Build-Log (`Bundled yt-dlp version: …`).

   ```bash
   node scripts/fetch-binaries.mjs                          # neuesten Stand holen
   node scripts/fetch-binaries.mjs --ytdlp-version 2026.08.19  # Version festnageln
   node scripts/fetch-binaries.mjs --offline                # ohne Netz bauen
   ```

2. **Die App aktualisiert sich selbst.** Beim Start prüft sie den Stand gegen
   die neueste Veröffentlichung (Einstellung „yt-dlp aktuell halten“:
   automatisch / nur melden / aus).

3. **Das Update landet in einem beschreibbaren Ordner.** Aktualisiert wird eine
   Kopie unter `userData/bin/`, die anschließend dem ausgelieferten Binary
   vorgezogen wird. Der Programmordner selbst ist auf den meisten Installationen
   schreibgeschützt (Linux-AppImage ist ein read-only Mount, Windows-Setups nach
   `Program Files` gehören dem Administrator), dort scheiterte das frühere
   In-Place-Update mit `Unable to write to …`. Bringt eine neue App-Version ein
   neueres Binary mit, wird die veraltete Kopie beim Start automatisch verworfen.

## Lizenz

urbDownload selbst steht unter der [MIT-Lizenz](LICENSE).

Mitgeliefert werden Komponenten anderer Projekte. Was genau, unter welcher Lizenz
und wo der Quelltext liegt, steht in
[THIRD-PARTY-NOTICES.txt](THIRD-PARTY-NOTICES.txt). Die Datei liegt jedem Paket bei
und lässt sich in der App unter **Info → Lizenzhinweise öffnen** aufrufen.

| Bestandteil | Lizenz | Anmerkung |
| --- | --- | --- |
| yt-dlp (mitgeliefertes Programm) | GPLv3 oder später | Der Quelltext von yt-dlp ist „Unlicense“. Die fertigen Programme enthalten zusätzlich GPL-Code anderer Projekte und stehen deshalb als Ganzes unter der GPL. |
| FFmpeg (mitgeliefertes Programm) | GPLv3 | Statischer Build 6.0 aus [ffmpeg-static](https://github.com/eugeneware/ffmpeg-static), übersetzt mit `--enable-gpl --enable-version3`. |
| Electron, Chromium | MIT und weitere | Lizenztexte liegen dem Programm bei. |
| Vue, Pinia, vue-i18n und weitere Bibliotheken | MIT, ISC, BSD und ähnliche | Vollständige Liste in den Lizenzhinweisen. |
| Open Sans | SIL Open Font License 1.1 | |
| Symbole | MIT | Ein Teil stammt aus [Feather Icons](https://github.com/feathericons/feather). |

yt-dlp und FFmpeg sind eigenständige Programme, die urbDownload als getrennte
Prozesse aufruft. Ihre Lizenz gilt für diese Programme, nicht für den Code von
urbDownload. Ihre Lizenztexte liegen im Paket unter `resources/bin/licenses/`.

`THIRD-PARTY-NOTICES.txt` wird erzeugt, nicht von Hand gepflegt: nach jeder
Änderung an den Abhängigkeiten `npm run notices` ausführen und die Datei mit
einchecken. Die CI prüft, ob sie zum Lockfile passt, und der Pack-Schritt
erzeugt sie vor jedem Build neu.

Bitte nur Inhalte herunterladen, für die du die nötigen Rechte hast.
