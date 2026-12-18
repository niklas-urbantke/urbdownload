import { app } from 'electron'
import { join } from 'node:path'
import type { AppSettings } from '@shared/types'
import { JsonStore } from './store'

export function defaultSettings(): AppSettings {
  return {
    downloadFolder: join(app.getPath('downloads'), 'urbDownload'),
    mode: 'audio',
    audioFormat: 'mp3',
    audioQuality: '0',
    videoContainer: 'mp4',
    videoQuality: 'best',
    embedThumbnail: true,
    embedMetadata: true,
    writeSubtitles: false,
    subtitleLanguages: 'de,en',
    speedLimit: '',
    concurrency: 2,
    scheduleEnabled: false,
    scheduleFrom: '02:00',
    scheduleTo: '06:00',
    sponsorBlock: false,
    extraArgs: '',
    playlistSubfolder: true,
    filenameTemplate: 'title',
    customFilenameTemplate: '{artist}/{album}/{track} - {title}',
    normalizeAudio: 'off',
    targetLufs: -14,
    fetchLyrics: false,
    theme: 'system',
    accent: 'azure',
    glass: true,
    gradients: true,
    locale: 'system',
    notifyOnComplete: true,
    clipboardWatcher: false,
    sidebarOpen: true,
    onboardingDone: false,
    closeToTray: true,
    autoUpdate: 'notify',
    useAccountCookies: false,
    spotifyClientId: '',
    // Standard YouTube Music: die normale Suche liefert fast immer das
    // Musikvideo, eine Live- oder Lyric-Fassung statt der Albumversion
    musicSource: 'ytmusic',
    ytDlpAutoUpdate: 'auto'
  }
}

let store: JsonStore<AppSettings> | null = null
let cached: AppSettings | null = null

function getStore(): JsonStore<AppSettings> {
  if (!store) store = new JsonStore<AppSettings>('settings.json', defaultSettings())
  return store
}

/**
 * Alte Staende sanft nachziehen.
 *
 * - "colorful" und "flat" waren frueher eigene Themes. Heute sind Glas und
 *   Verlaeufe zwei Schalter neben dem Erscheinungsbild, beide landen deshalb
 *   auf Hell; "flat" schaltet zusaetzlich das Glas ab.
 * - Bis 5.3.0 gab es neben urbDesign den Stil "classic" und den Schalter
 *   "vivid". Beide gibt es nicht mehr, ihre Felder werden aus dem
 *   gespeicherten Stand entfernt, statt fuer immer mitzuwandern.
 */
function migrate(stored: AppSettings): AppSettings {
  const { style: _style, vivid: _vivid, ...s } = stored as AppSettings & {
    style?: unknown
    vivid?: unknown
  }
  const legacy = s.theme as string
  if (legacy === 'colorful') return { ...s, theme: 'light' }
  if (legacy === 'flat') return { ...s, theme: 'light', glass: false }
  return s
}

export function getSettings(): AppSettings {
  if (!cached) cached = migrate(getStore().load())
  return cached
}

export function updateSettings(patch: Partial<AppSettings>): AppSettings {
  cached = { ...getSettings(), ...patch }
  getStore().save(cached)
  return cached
}
