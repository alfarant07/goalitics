import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const here = (p) => fileURLToPath(new URL(p, import.meta.url))

test('seed.js is in sync with server/db/data.sql (run npm run gen:seed)', () => {
  const generated = execFileSync('python3', ['-I', here('../../scripts/gen-seed.py'), here('../../../server/db/data.sql')], { encoding: 'utf8' })
  expect(readFileSync(here('./seed.js'), 'utf8')).toBe(generated)
})
