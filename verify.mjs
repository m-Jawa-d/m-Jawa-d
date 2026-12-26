// Recomputes every block in chain.json. Edit one character and it breaks.
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

const chain = JSON.parse(readFileSync(new URL('chain.json', import.meta.url)))
let prev = '0'.repeat(64)

for (const b of chain) {
  const hash = createHash('sha256')
    .update(JSON.stringify([b.index, b.title, b.text, b.link, b.prev, b.nonce]))
    .digest('hex')
  const ok = hash === b.hash && b.prev === prev && hash.startsWith('00000')
  console.log(ok ? '✓' : '✗', `block ${b.index}`, hash, b.title)
  if (!ok) { console.error('Chain broken.'); process.exit(1) }
  prev = hash
}
console.log(`${chain.length} blocks, chain intact.`)
