/**
 * Build the two artifacts the plugin ships.
 *
 * - `lib/index.js`  — Node ESM Host entry, bundled (Schemastery is inlined so
 *   the package has no runtime dependencies).
 * - `lib/client.js` — browser bundle in the format the DSH client module system
 *   expects: a `window.__ModuleLoader__.load({ id, factory })` registration
 *   whose factory returns the Cordis plugin (`inject` and `apply`).
 *
 * The browser bundle is emitted as CommonJS and wrapped, so `require('react')`
 * inside it resolves against the shell's frozen module table instead of a
 * second copy of React.
 */

import { build } from 'esbuild'
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = fileURLToPath(new URL('..', import.meta.url))
const pkg = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'))
const libDir = path.join(root, 'lib')
const tempDir = path.join(root, '.build')

const banner = `/*! ${pkg.name} ${pkg.version} | ${pkg.license} | ${pkg.author} */`

await rm(libDir, { recursive: true, force: true })
await rm(tempDir, { recursive: true, force: true })
await mkdir(libDir, { recursive: true })
await mkdir(tempDir, { recursive: true })

// ── Host ─────────────────────────────────────────────────────────────────────
await build({
  entryPoints: [path.join(root, 'src/host/index.ts')],
  outfile: path.join(libDir, 'index.js'),
  bundle: true,
  format: 'esm',
  platform: 'node',
  target: ['node22'],
  sourcemap: false,
  legalComments: 'eof',
  banner: { js: banner },
  logLevel: 'warning',
})

// ── Client ───────────────────────────────────────────────────────────────────
const clientBodyPath = path.join(tempDir, 'client.body.cjs')
await build({
  entryPoints: [path.join(root, 'src/client/index.tsx')],
  outfile: clientBodyPath,
  bundle: true,
  format: 'cjs',
  platform: 'browser',
  target: ['chrome110', 'firefox115', 'safari16'],
  // React is provided by the shell's frozen module table; everything else is
  // inlined, including the stylesheets (imported as text and injected by the
  // plugin's own effect).
  external: ['react'],
  jsx: 'transform',
  loader: { '.css': 'text', '.svg': 'text' },
  sourcemap: false,
  legalComments: 'none',
  logLevel: 'warning',
})

const body = await readFile(clientBodyPath, 'utf8')
const clientModule = `/*! ${pkg.name} ${pkg.version} | browser bundle | ${pkg.license} */
window.__ModuleLoader__.load({
  id: ${JSON.stringify(pkg.name)},
  factory(require) {
    "use strict";
    var module = { exports: {} };
    var exports = module.exports;
${body}
    return module.exports;
  },
});
`
await writeFile(path.join(libDir, 'client.js'), clientModule, 'utf8')
await rm(tempDir, { recursive: true, force: true })

const hostBytes = (await readFile(path.join(libDir, 'index.js'))).byteLength
const clientBytes = (await readFile(path.join(libDir, 'client.js'))).byteLength
console.log(`built lib/index.js (${(hostBytes / 1024).toFixed(1)} KiB)`)
console.log(`built lib/client.js (${(clientBytes / 1024).toFixed(1)} KiB)`)
