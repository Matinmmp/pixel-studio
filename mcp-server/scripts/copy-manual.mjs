import { chmodSync, copyFileSync } from 'node:fs'

const entrypoint = new URL('../dist/index.js', import.meta.url)
copyFileSync(
  new URL('../../docs/AGENT_MANUAL.md', import.meta.url),
  new URL('../dist/AGENT_MANUAL.md', import.meta.url),
)
chmodSync(entrypoint, 0o755)
