#!/usr/bin/env node
/**
 * Erzeugt THIRD-PARTY-NOTICES.txt: die Lizenzhinweise zu allem, was mit
 * urbDownload ausgeliefert wird und nicht von urbDownload selbst stammt.
 *
 * Verwendung:
 *   node scripts/make-notices.mjs            # Datei schreiben
 *   node scripts/make-notices.mjs --check    # nur prüfen, Exitcode 1 wenn veraltet
 *
 * Warum es die Datei gibt: yt-dlp (als fertiges Programm) und der gebündelte
 * FFmpeg-Build stehen unter der GPL. Wer sie weitergibt, muss den Lizenztext
 * mitgeben und sagen, wo der Quelltext zu bekommen ist. Die MIT-, BSD- und
 * ISC-Lizenzen der Bibliotheken verlangen, dass ihr Copyright-Vermerk in
 * Kopien erhalten bleibt, die OFL dasselbe für die Schrift.
 *
 * Was hineinkommt:
 *   - feste Abschnitte zu den mitgelieferten Programmen, Electron, Schrift
 *     und Icons (Texte unten in dieser Datei)
 *   - jede npm-Bibliothek, die im Paket landet, mit ihrem Lizenztext. Die
 *     Liste kommt aus package-lock.json: alles ohne "dev"-Kennzeichen packt
 *     electron-builder ins Paket. Dazu die Bibliotheken aus BUNDLED_DEV, die
 *     zwar Entwicklungs-Abhängigkeiten sind, vom Bundler aber in den Code des
 *     Hauptprozesses kopiert werden.
 *
 * Der beforePack-Hook ruft dieses Skript vor jedem Packvorgang auf, die Datei
 * im Paket passt also immer zum gebauten Stand. Die Fassung im Repository ist
 * dieselbe Datei, eingecheckt, damit sie auch auf GitHub lesbar ist.
 */
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import process from 'node:process'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'THIRD-PARTY-NOTICES.txt')

/** devDependencies, deren Code der Bundler in out/main kopiert. */
const BUNDLED_DEV = ['@electron-toolkit/utils']

/** Muss zu FFMPEG_STATIC_RELEASE in fetch-binaries.mjs passen. */
const FFMPEG_STATIC_RELEASE = 'b6.0'

const RULE = '='.repeat(78)
const THIN = '-'.repeat(78)

const read = (...parts) => readFileSync(join(ROOT, ...parts), 'utf-8')
/** Zeilenenden vereinheitlichen und Leerraum am Zeilenende entfernen. */
const tidy = (text) =>
  text
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n')
    .trim()

function repoUrl(pkg) {
  const repo = typeof pkg.repository === 'string' ? pkg.repository : pkg.repository?.url
  if (!repo) return pkg.homepage ?? null
  return repo
    .replace(/^git\+/, '')
    .replace(/^git:\/\//, 'https://')
    .replace(/^github:/, 'https://github.com/')
    .replace(/\.git$/, '')
}

/** Lizenz- und Hinweisdateien eines Pakets, in fester Reihenfolge. */
function licenseTexts(dir) {
  return readdirSync(dir)
    .filter((name) => /^(licen[sc]e|copying|notice)([.-].*)?$/i.test(name))
    .sort((a, b) => a.localeCompare(b, 'en'))
    .map((name) => tidy(readFileSync(join(dir, name), 'utf-8')))
    .filter(Boolean)
}

function npmPackages() {
  const lock = JSON.parse(read('package-lock.json'))
  const paths = Object.entries(lock.packages)
    .filter(([path, meta]) => path.startsWith('node_modules/') && !meta.dev && !meta.devOptional)
    // Optionale Pakete fehlen auf Plattformen, für die sie nicht gedacht sind,
    // und werden dort auch nicht ausgeliefert
    .filter(([path, meta]) => !meta.optional || existsSync(join(ROOT, path, 'package.json')))
    .map(([path]) => path)
  for (const name of BUNDLED_DEV) paths.push(`node_modules/${name}`)

  const seen = new Map()
  for (const path of paths) {
    const dir = join(ROOT, path)
    if (!existsSync(join(dir, 'package.json'))) {
      throw new Error(`${path} ist nicht installiert — erst "npm ci" ausführen`)
    }
    const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf-8'))
    const key = `${pkg.name}@${pkg.version}`
    if (seen.has(key)) continue
    seen.set(key, {
      name: pkg.name,
      version: pkg.version,
      license: typeof pkg.license === 'string' ? pkg.license : 'siehe Lizenztext',
      url: repoUrl(pkg),
      texts: licenseTexts(dir)
    })
  }
  return [...seen.values()].sort(
    (a, b) => a.name.localeCompare(b.name, 'en') || a.version.localeCompare(b.version, 'en')
  )
}

function build() {
  const app = JSON.parse(read('package.json'))
  const packages = npmPackages()
  const electronVersion = JSON.parse(read('node_modules', 'electron', 'package.json')).version
  const ffmpegBase = `https://github.com/eugeneware/ffmpeg-static/releases/tag/${FFMPEG_STATIC_RELEASE}`
  const out = []
  const section = (title) => out.push('', RULE, title, RULE, '')

  out.push(
    `${app.productName} — Lizenzhinweise zu Drittkomponenten`,
    `Third-party notices`,
    '',
    `${app.productName} selbst steht unter der MIT-Lizenz (Datei LICENSE,`,
    `im installierten Programm LICENSE.${app.productName}.txt).`,
    '',
    'Diese Datei nennt alles, was mitgeliefert wird und von anderen stammt,',
    'mit Lizenz, Copyright-Vermerk und, wo die Lizenz es verlangt, dem Ort des',
    'Quelltexts. Sie wird von scripts/make-notices.mjs erzeugt.',
    '',
    'Inhalt',
    '  1. Mitgelieferte Programme: yt-dlp und FFmpeg (GPL)',
    '  2. Electron und Chromium',
    '  3. Schrift: Open Sans',
    '  4. Icons: Feather Icons',
    `  5. Bibliotheken (${packages.length} npm-Pakete)`,
    '  Anhang: GNU General Public License, Version 3'
  )

  section('1. Mitgelieferte Programme: yt-dlp und FFmpeg')
  out.push(
    `${app.productName} bringt zwei eigenständige Programme mit und ruft sie als`,
    'getrennte Prozesse auf. Sie liegen unverändert im Programmordner unter',
    'resources/bin/ (macOS: Contents/Resources/bin/). Ihre Lizenz gilt für',
    `diese Programme, nicht für ${app.productName}.`,
    '',
    THIN,
    'yt-dlp',
    THIN,
    'Lizenz:    Der Quelltext von yt-dlp steht unter der Unlicense. Das hier',
    '           mitgelieferte fertige Programm enthält zusätzlich Code anderer',
    '           Projekte, darunter GPLv3+-lizenzierten, und steht deshalb als',
    '           Ganzes unter der GNU General Public License, Version 3 oder',
    '           später (GPLv3+). Text im Anhang.',
    'Version:   steht in resources/bin/yt-dlp.version',
    'Quelltext: https://github.com/yt-dlp/yt-dlp (Tag = Versionsnummer),',
    '           als Archiv: https://github.com/yt-dlp/yt-dlp/releases',
    '           (Datei yt-dlp.tar.gz der jeweiligen Version)',
    'Enthaltene Drittkomponenten und ihre Lizenztexte:',
    '           resources/bin/licenses/yt-dlp.THIRD_PARTY_LICENSES.txt',
    '           Die Betreuer von yt-dlp stellen den Quelltext dieser',
    '           Komponenten auf Anfrage bereit: maintainers@yt-dlp.org',
    'Hinweis:   Die App kann yt-dlp selbst aktualisieren. Die neuere Fassung',
    '           liegt dann im Datenordner der App; es gelten dieselben',
    '           Bedingungen, die Lizenzdateien der jeweiligen Version stehen',
    '           im Repository von yt-dlp.',
    '',
    THIN,
    'FFmpeg',
    THIN,
    'Lizenz:    GNU General Public License, Version 3 (GPLv3). Das Projekt',
    '           ffmpeg-static gibt alle seine Builds unter GPL-3.0 weiter; der',
    '           Linux- und der Windows-Build weisen sich selbst als GPLv3 aus.',
    '           Text im Anhang. Die Lizenzdatei, die dem Build der jeweiligen',
    '           Plattform beiliegt: resources/bin/licenses/ffmpeg.LICENSE.txt',
    'Version:   6.0, statischer Build',
    `Herkunft:  ${ffmpegBase}`,
    '           (Projekt eugeneware/ffmpeg-static, das die Builds der unten',
    '           genannten Anbieter unverändert weitergibt)',
    'Quelltext: FFmpeg selbst: https://ffmpeg.org/releases/ffmpeg-6.0.tar.xz',
    '           Der Quelltext der eingebundenen Bibliotheken (x264, x265,',
    '           libvpx und weitere) und die Bauanleitung liegen beim',
    '           jeweiligen Anbieter des Builds:',
    '             Linux    John Van Sickle  https://johnvansickle.com/ffmpeg/',
    '             Windows  Gyan Doshi       https://www.gyan.dev/ffmpeg/builds/',
    '             macOS    evermeet.cx (Intel) https://evermeet.cx/ffmpeg/',
    '                      OSXExperts (Apple Silicon) https://www.osxexperts.net/',
    'Bestandteile des Builds mit Versionen:',
    '           resources/bin/licenses/ffmpeg.README.txt',
    '',
    'FFmpeg ist eine Marke von Fabrice Bellard, dem Urheber des FFmpeg-Projekts.'
  )

  section('2. Electron und Chromium')
  out.push(
    'Electron steht unter der MIT-Lizenz, Copyright (c) Electron contributors,',
    'Copyright (c) 2013-2020 GitHub Inc. Es enthält Chromium und Node.js mit',
    'zahlreichen weiteren Komponenten. Deren Lizenztexte liegen dem Programm',
    'unter Windows und Linux unverändert bei, im Programmordner neben der',
    'ausführbaren Datei:',
    '',
    '  LICENSE.electron.txt     Lizenz von Electron',
    '  LICENSES.chromium.html   Lizenzen von Chromium und allen Bestandteilen',
    '',
    'Dieselben Texte für die verwendete Version stehen unter',
    `https://github.com/electron/electron/tree/v${electronVersion}`,
    '(Dateien LICENSE und, in den Veröffentlichungen, LICENSES.chromium.html).'
  )

  section('3. Schrift: Open Sans')
  out.push(
    'Die Oberfläche verwendet die Schrift Open Sans, eingebunden über das',
    'Paket @fontsource/open-sans. Lizenz: SIL Open Font License 1.1.',
    '',
    tidy(read('node_modules', '@fontsource', 'open-sans', 'LICENSE'))
  )

  section('4. Icons: Feather Icons')
  out.push(
    'Das Icon-Set der Oberfläche (aus dem Designsystem urbDesign) übernimmt',
    'einen Teil seiner Symbole aus Feather Icons oder leitet sie davon ab.',
    'https://github.com/feathericons/feather — MIT-Lizenz.',
    '',
    tidy(read('packaging', 'licenses', 'Feather-MIT.txt'))
  )

  section(`5. Bibliotheken (${packages.length} npm-Pakete)`)
  out.push(
    'Diese Pakete werden mit der App ausgeliefert, im Code der Oberfläche,',
    'im Hauptprozess oder als Abhängigkeit davon.',
    ''
  )
  for (const p of packages) out.push(`  ${p.name}@${p.version}  —  ${p.license}`)
  for (const p of packages) {
    out.push('', THIN, `${p.name}@${p.version}`, THIN, `Lizenz: ${p.license}`)
    if (p.url) out.push(`Quelle: ${p.url}`)
    out.push('')
    if (p.texts.length > 0) out.push(p.texts.join('\n\n'))
    else out.push(`(Das Paket enthält keine Lizenzdatei. Es gilt: ${p.license}.)`)
  }

  section('Anhang: GNU General Public License, Version 3')
  out.push(tidy(read('packaging', 'licenses', 'GPL-3.0.txt')))

  return out.join('\n') + '\n'
}

const text = build()
if (process.argv.includes('--check')) {
  const current = existsSync(OUT) ? readFileSync(OUT, 'utf-8') : ''
  if (current !== text) {
    console.error('THIRD-PARTY-NOTICES.txt ist veraltet — "npm run notices" ausführen')
    process.exit(1)
  }
  console.log('THIRD-PARTY-NOTICES.txt ist aktuell')
} else {
  writeFileSync(OUT, text, 'utf-8')
  console.log(`THIRD-PARTY-NOTICES.txt geschrieben (${(text.length / 1024).toFixed(0)} kB)`)
}
