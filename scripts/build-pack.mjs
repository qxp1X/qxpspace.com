// Take only the reviewed files from a pinned, independent source revision.
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { strict as assert } from 'node:assert'

const revision = '2db88be3c9ea11e408e3c1ffe261fee6997d1798'
const file = 'site/explore/qxp-agent-workflow-pack.zip'
const repo = process.argv[2]
assert(repo, 'Pass the local setup repository path')
const archive = execFileSync('git', ['-C', repo, 'archive', '--format=zip', '--prefix=qxp-agent-setup/', revision])
if (process.argv.includes('--check')) assert.deepEqual(readFileSync(file), archive)
else writeFileSync(file, archive)
console.log('Setup snapshot', revision, archive.length, 'bytes')
