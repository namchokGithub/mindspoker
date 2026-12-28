import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import type { Plugin } from 'vite'
import { defineConfig } from 'vitest/config'

const LICENSE_FILE = 'third-party-licenses.md'

/** Packages that only `src/index.css` imports. Vite does not see them, so it leaves them out. */
const cssPackages = [
  '@fontsource-variable/cinzel',
  '@fontsource/chakra-petch',
  '@fontsource/ibm-plex-sans-thai',
  'shadcn',
  'tailwindcss',
  'tw-animate-css',
]

/** Adds the licenses of the fonts and styles to the file that Vite makes for the scripts. */
function addCssLicenses(): Plugin {
  const getUrl = (path: string) => new URL(`./node_modules/${path}`, import.meta.url)
  const read = (path: string) => readFileSync(getUrl(path), 'utf8')

  return {
    name: 'add-css-licenses',
    apply: 'build',
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const file = bundle[LICENSE_FILE]
        if (file?.type !== 'asset') this.error(`${LICENSE_FILE} is missing`)
        const sections = cssPackages.map((name) => {
          const { version, license } = JSON.parse(read(`${name}/package.json`))
          // Some packages call it LICENSE.md.
          const file = readdirSync(getUrl(name)).find((entry) => /^licen[cs]e/i.test(entry))
          if (!file) this.error(`${name} has no license file`)
          return `## ${name} - ${version} (${license})\n\n${read(`${name}/${file}`).trim()}\n`
        })
        file.source = [String(file.source).trimEnd() + '\n', ...sections].join('\n')
      },
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), addCssLicenses()],
  build: {
    // The licenses of everything in the build must be published with it.
    license: { fileName: LICENSE_FILE },
  },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    passWithNoTests: true,
  },
})
