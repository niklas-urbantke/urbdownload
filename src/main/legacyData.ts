import { app } from 'electron'
import { cpSync, existsSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'

/**
 * Die App hiess bis 5.3.0 „MyDownloader“. Electron leitet den Datenordner aus
 * dem Produktnamen ab, mit der Umbenennung zeigt userData deshalb auf einen
 * neuen, leeren Ordner — Einstellungen, Verlauf, Warteschlange, Vorlagen und
 * Abos wären scheinbar weg.
 *
 * Beim ersten Start unter dem neuen Namen wird der alte Stand daher einmalig
 * übernommen. Kopiert, nicht verschoben: eine noch installierte alte Version
 * behält ihre Daten.
 *
 * Bewusst nur die eigenen Dateien. Der Rest des alten Ordners sind
 * Chromium-Daten (Cache, Sitzungen), deren Verschlüsselung am alten App-Namen
 * hängt, und das selbst aktualisierte yt-dlp, das die App neu anlegt.
 */
const LEGACY_FOLDER = 'MyDownloader'
const OWN_FILES = [
  'settings.json',
  'history.json',
  'queue.json',
  'templates.json',
  'subscriptions.json',
  'spotify.json'
]
const OWN_FOLDERS = ['cookies']

function adoptLegacyUserData(): void {
  try {
    const current = app.getPath('userData')
    const legacy = join(app.getPath('appData'), LEGACY_FOLDER)
    // Auf Dateisystemen ohne Gross-/Kleinschreibung könnten beide Pfade
    // derselbe Ordner sein, dann gibt es nichts zu übernehmen.
    if (legacy.toLowerCase() === current.toLowerCase()) return
    if (!existsSync(join(legacy, 'settings.json'))) return
    // Es gibt schon einen Stand unter dem neuen Namen: nichts überschreiben
    if (existsSync(join(current, 'settings.json'))) return

    mkdirSync(current, { recursive: true })
    for (const name of [...OWN_FILES, ...OWN_FOLDERS]) {
      const from = join(legacy, name)
      if (existsSync(from)) cpSync(from, join(current, name), { recursive: true })
    }
  } catch {
    /* Die Übernahme ist ein Komfort — ein Fehler darf den Start nicht verhindern */
  }
}

// Läuft beim Import. Dieses Modul muss in index.ts deshalb als ERSTES
// importiert werden: die Warteschlange liest ihren Stand schon, während ihr
// Modul geladen wird.
adoptLegacyUserData()
