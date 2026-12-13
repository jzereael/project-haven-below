import { strict as assert } from 'node:assert'
import { createHash } from 'node:crypto'
import { setTimeout as wait } from 'node:timers/promises'
import { version, base } from './settings.js'

const root = new URL(process.env.HAVEN_URL)
assert.equal(root.protocol, 'https:')
assert.equal(root.pathname.replace(/\/?$/, '/'), base)
root.pathname = base
const revision = process.env.GITHUB_SHA
assert.match(revision || '', /^[\da-f]{40}$/)
async function get(key) {
  const url = new URL(key, root)
  assert(url.href.startsWith(root.href), 'Refuse an off-site path')
  const response = await fetch(url, {
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
    cache: 'no-store',
  })
  assert.equal(response.status, 200, 'GET ' + url + ' returned HTTP ' + response.status)
  return response
}
// Pages CDN edges can serve a previous release briefly after deployment.
for (let attempt = 1; attempt <= 12; attempt++) {
  try {
    const manifest = await (await get('release.json?revision=' + revision)).json()
    assert.equal(manifest.version, version)
    assert.equal(manifest.base, base)
    assert.equal(manifest.revision, revision)
    assert.ok(manifest.files['index.html'] && manifest.files['licenses.txt'])
    for (const [key, expected] of Object.entries(manifest.files)) {
      const response = await get(key)
      const digest = createHash('sha256')
        .update(new Uint8Array(await response.arrayBuffer()))
        .digest('hex')
      assert.equal(digest, expected, 'Unexpected served bytes for ' + key)
    }
    console.log('Verified all assets for ' + revision + ' at ' + root)
    break
  } catch (error) {
    if (attempt === 12) throw error
    console.warn('Waiting for verified deployment', error.message)
    await wait(5000)
  }
}
