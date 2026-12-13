// Renders the app to static HTML after `vite build`, so the page reads with scripting off.
import { readFile, rm, writeFile } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const htmlPath = `${root}dist/index.html`
const serverEntry = pathToFileURL(`${root}dist-ssr/entry-server.js`).href

const { render } = await import(serverEntry)
const html = await readFile(htmlPath, 'utf8')
if (!html.includes('<!--app-->')) throw new Error('prerender: <!--app--> marker missing from dist/index.html')
await writeFile(htmlPath, html.replace('<!--app-->', render()))
await rm(`${root}dist-ssr`, { recursive: true, force: true })
console.log('prerender: dist/index.html written')
