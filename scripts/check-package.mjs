/**
 * Packaging gate.
 *
 * Verifies everything a publish would ship: the built artifacts exist, the
 * version is stated once, the display metadata resolves, the icon is a real
 * image of the declared type, and every `files` entry matches something.
 */

import { readFile, readdir, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const failures = []
const notes = []

/**
 * Record one failure.
 *
 * @param message - what is wrong.
 */
function fail(message) {
  failures.push(message)
}

/**
 * Assert a condition.
 *
 * @param condition - result to assert.
 * @param message - failure message.
 */
function check(condition, message) {
  if (!condition) fail(message)
}

/**
 * Read a file relative to the package root.
 *
 * @param relative - package-relative path.
 * @returns the UTF-8 text.
 */
async function read(relative) {
  return readFile(path.join(root, relative), 'utf8')
}

/**
 * Assert a file exists and return its size.
 *
 * @param relative - package-relative path.
 * @returns the byte size.
 */
async function sizeOf(relative) {
  try {
    const info = await stat(path.join(root, relative))
    check(info.isFile(), `${relative} is not a file`)
    return info.size
  } catch {
    fail(`missing required file: ${relative}`)
    return 0
  }
}

/**
 * Expand one `files` entry into the paths it matches.
 *
 * @param entry - a `files` entry such as `lib/index.js`, `docs`, or `locale/*.json`.
 * @returns matched package-relative paths.
 */
async function expand(entry) {
  if (entry.includes('*')) {
    const directory = path.posix.dirname(entry)
    const pattern = path.posix.basename(entry)
    const names = await readdir(path.join(root, directory)).catch(() => [])
    const regex = new RegExp(`^${pattern.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`)
    return names.filter(name => regex.test(name)).map(name => path.posix.join(directory, name))
  }
  try {
    const info = await stat(path.join(root, entry))
    return info.isDirectory() ? [`${entry}/`] : [entry]
  } catch {
    return []
  }
}

const pkg = JSON.parse(await read('package.json'))
const versionSource = await read('src/shared/version.ts')
const statedVersion = /PLUGIN_VERSION\s*=\s*'([^']+)'/.exec(versionSource)?.[1]
check(statedVersion === pkg.version, `src/shared/version.ts (${String(statedVersion)}) must match package.json (${pkg.version})`)

check(pkg.dsh?.bundle?.patch === './cordis.patch.yml', 'dsh.bundle.patch must point at ./cordis.patch.yml')
check(pkg.dsh?.client?.platform === 'web', 'dsh.client.platform must be "web"')
check(pkg.dsh?.manifestVersion === 1, 'dsh.manifestVersion must be 1')
check(Array.isArray(pkg.dsh?.client?.inject) && pkg.dsh.client.inject.length > 0,
  'dsh.client.inject must list the packages whose slots this plugin fills')

for (const [exportName, target] of Object.entries(pkg.exports ?? {})) {
  check(typeof target === 'string', `exports["${exportName}"] must be a string path`)
  if (typeof target === 'string' && !target.includes('*')) {
    const size = await sizeOf(target.replace(/^\.\//, ''))
    check(size > 0, `exports["${exportName}"] points at an empty or missing file: ${target}`)
  }
}

const required = [
  'lib/index.js',
  'lib/client.js',
  'cordis.patch.yml',
  'locale/en.json',
  'locale/zh.json',
  'icon.svg',
  'docs/DETAIL.md',
  'docs/DETAIL.zh.md',
  'docs/preview.svg',
  'README.md',
  'README_EN.md',
  'LICENSE',
  'THIRD_PARTY_NOTICES.md',
]
for (const relative of required) await sizeOf(relative)

const iconSize = await sizeOf('icon.svg')
check(iconSize > 0 && iconSize <= 256 * 1024, `icon.svg must be at most 256 KiB (is ${String(iconSize)} bytes)`)
const icon = await read('icon.svg')
check(icon.trimStart().startsWith('<svg'), 'icon.svg must be a standalone SVG document')
check(/viewBox=/.test(icon), 'icon.svg must declare a viewBox')

const clientBundle = await read('lib/client.js').catch(() => '')
check(new RegExp(`__ModuleLoader__\\.load\\(\\s*\\{\\s*id:\\s*"${pkg.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`).test(clientBundle),
  `lib/client.js must register the module id ${pkg.name}`)
check(clientBundle.includes('window.__ModuleLoader__'), 'lib/client.js must register through window.__ModuleLoader__')

const hostBundle = await read('lib/index.js').catch(() => '')
for (const name of ['apply', 'Config', 'name']) {
  check(new RegExp(`export\\s*\\{[^}]*\\b${name}\\b`).test(hostBundle) || hostBundle.includes(`export function ${name}`),
    `lib/index.js must export ${name}`)
}

for (const locale of ['en', 'zh']) {
  const file = `locale/${locale}.json`
  let parsed
  try {
    parsed = JSON.parse(await read(file))
  } catch (error) {
    fail(`${file} is not valid JSON: ${error.message}`)
    continue
  }
  const meta = parsed.meta ?? {}
  check(typeof meta.title === 'string' && meta.title.length > 0, `${file} needs meta.title`)
  check(typeof meta.description === 'string' && meta.description.length > 40, `${file} needs meta.description`)
  check(typeof meta.detail === 'string' && meta.detail.endsWith('.md'), `${file} needs meta.detail pointing at a .md file`)
  if (typeof meta.detail === 'string') await sizeOf(meta.detail)
}

const detailDocs = { 'docs/DETAIL.md': 'docs/DETAIL.md', 'docs/DETAIL.zh.md': 'docs/DETAIL.zh.md' }
for (const [file, label] of Object.entries(detailDocs)) {
  const text = await read(file).catch(() => '')
  const lines = text.trim().split(/\r?\n/).filter(line => line.trim() !== '')
  check(lines.length === 1, `${label} must contain exactly one image line (found ${String(lines.length)} lines)`)
  check(/^!\[[^\]]+\]\(preview\.svg\)$/.test(lines[0] ?? ''), `${label} must be ![alt](preview.svg)`)
}

const files = Array.isArray(pkg.files) ? pkg.files : []
check(files.length > 0, 'package.json must declare a files list')
const packed = new Set()
for (const entry of files) {
  const matches = await expand(entry)
  if (matches.length === 0) fail(`files entry matches nothing: ${entry}`)
  for (const match of matches) packed.add(match)
}
for (const relative of required) {
  const covered = packed.has(relative)
    || [...packed].some(match => match.endsWith('/') && relative.startsWith(match))
  check(covered, `${relative} is not covered by the files list`)
}

for (const noise of ['src/', 'tests/', 'scripts/', 'node_modules/', '.build/']) {
  check(!packed.has(noise), `files must not ship ${noise}`)
}

const hostBytes = (await stat(path.join(root, 'lib/index.js')).catch(() => ({ size: 0 }))).size
const clientBytes = (await stat(path.join(root, 'lib/client.js')).catch(() => ({ size: 0 }))).size
notes.push(`host bundle ${(hostBytes / 1024).toFixed(1)} KiB`)
notes.push(`client bundle ${(clientBytes / 1024).toFixed(1)} KiB`)
notes.push(`${String(packed.size)} packaged paths`)

if (failures.length > 0) {
  console.error(`check-package: ${String(failures.length)} problem(s)`)
  for (const failure of failures) console.error(`  - ${failure}`)
  process.exit(1)
}
console.log(`check-package: ok (${notes.join(', ')})`)
