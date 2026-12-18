import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, externalizeDepsPlugin } from 'electron-vite'
import vue from '@vitejs/plugin-vue'

/**
 * Setzt die Icon-Sprites an der Marke "@sprites" in index.html ein.
 *
 * <use href="#name"> und die Verlaufs-Striche url(#urb-grad-*) lösen nur
 * innerhalb desselben Dokuments auf, das Sprite muss also inline im HTML
 * liegen. Früher war es von Hand hineinkopiert und veraltete bei jedem Stand
 * des Designsystems. Jetzt ist design/icons.svg die einzige Quelle.
 */
const SPRITES = ['src/renderer/src/design/icons.svg', 'src/renderer/src/design/marken.svg']

function inlineSprites() {
  return {
    name: 'urbdownload:inline-sprites',
    transformIndexHtml(html: string): string {
      const marker = '<!-- @sprites -->'
      if (!html.includes(marker)) throw new Error(`index.html: Marke ${marker} fehlt`)
      const sprites = SPRITES.map((file) =>
        // Die XML-Deklaration ist mitten in einem HTML-Dokument nicht erlaubt
        readFileSync(resolve(file), 'utf-8').replace(/^\s*<\?xml[^>]*\?>\s*/, '')
      ).join('\n')
      return html.replace(marker, () => sprites)
    }
  }
}

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin()],
    resolve: {
      alias: {
        '@main': resolve('src/main'),
        '@shared': resolve('src/shared')
      }
    }
  },
  preload: {
    plugins: [externalizeDepsPlugin()],
    resolve: {
      alias: {
        '@shared': resolve('src/shared')
      }
    }
  },
  renderer: {
    plugins: [vue(), inlineSprites()],
    resolve: {
      alias: {
        '@renderer': resolve('src/renderer/src'),
        '@shared': resolve('src/shared')
      }
    }
  }
})
