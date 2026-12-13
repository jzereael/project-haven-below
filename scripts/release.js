import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { strict as assert } from 'node:assert'
import { version, base } from './settings.js'
const folder = 'dist'
const files = {}
function record(path) {
  for (const entry of readdirSync(path, { withFileTypes: true }).sort((a, b) =>
    a.name.localeCompare(b.name),
  )) {
    const file = join(path, entry.name)
    if (entry.isDirectory()) {
      record(file)
      continue
    }
    assert(entry.isFile(), 'Unexpected deployment entry ' + file)
    const key = relative(folder, file).split(sep).join('/')
    if (key === 'release.json') continue
    assert(
      /^(index\.html|licenses\.txt|assets\/[a-z0-9_-]+\.(js|css))$/i.test(key),
      'Unexpected public file ' + key,
    )
    files[key] = createHash('sha256').update(readFileSync(file)).digest('hex')
  }
}
record(folder)
const html = readFileSync(join(folder, 'index.html'), 'utf8')
assert(html.includes(`name="haven-version" content="${version}"`))
for (const [, url] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  if (url.startsWith('data:')) continue
  assert(url.startsWith(base) && Object.hasOwn(files, url.slice(base.length)), 'Bad asset URL ' + url)
}
assert(
  Object.keys(files).some((k) => k.startsWith('assets/three-') && k.endsWith('.js')),
  'Missing local Three.js',
)
assert(existsSync(join(folder, 'licenses.txt')), 'Missing runtime licenses')
const revision = process.env.GITHUB_SHA || 'local'
writeFileSync(
  join(folder, 'release.json'),
  JSON.stringify({ version, revision, base, files }, null, 2) + '\n',
)
console.log(`Checked ${Object.keys(files).length} files for ${version} at ${base}`)
