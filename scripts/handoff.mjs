import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const posix = (value) => value.replaceAll('\\', '/')
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex')
const textHash = (file) => hash(fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n'))
const snapshotBytes = (file) => {
  const bytes = fs.readFileSync(file)
  return /\.(?:md|json|ya?ml|[cm]?js|tsx?|css|html|svg|sql|txt)$|(?:^|[/\\])\.gitignore$|\.env\.example$/.test(file)
    ? Buffer.from(bytes.toString('utf8').replace(/\r\n/g, '\n')) : bytes
}
const git = (...args) => execFileSync('git', ['-c', `safe.directory=${posix(root)}`, ...args], { cwd: root, maxBuffer: 32 * 1024 * 1024 })
const sourceFiles = () => [...new Set(git('ls-files', '-z', '--cached', '--others', '--exclude-standard').toString().split('\0').filter(Boolean))]
  .filter((file) => !file.startsWith('output/') && fs.existsSync(path.join(root, file)))
  .sort()
const checkPath = (base, relative) => {
  const absolute = path.resolve(base, relative)
  if (!absolute.startsWith(`${path.resolve(base)}${path.sep}`)) throw new Error(`Path outside snapshot: ${relative}`)
  return absolute
}
const manifestFile = path.join(root, 'developer-handoff/MANIFEST.json')

function refresh() {
  const manifest = JSON.parse(fs.readFileSync(manifestFile, 'utf8'))
  for (const [target, source] of [
    ['requirements/RELEASE_1_WORKFLOW_AND_QUESTIONS.md', 'docs/requirements/RELEASE_1_WORKFLOW_AND_QUESTIONS.md'],
    ['current/HANDOFF_VALIDATION_2026_12_02.md', 'docs/current/HANDOFF_VALIDATION_2026_12_02.md'],
    ['current/RELEASE_1_CONTROL_REVIEW_2026_12_02.md', 'docs/current/RELEASE_1_CONTROL_REVIEW_2026_12_02.md'],
  ]) if (!manifest.files.some((entry) => entry.path === target)) manifest.files.push({ path: target, source })
  const targets = new Map(manifest.files.filter((entry) => entry.source).map((entry) => [posix(entry.source), `developer-handoff/${entry.path}`]))
  for (const entry of manifest.files) {
    const target = path.join(root, 'developer-handoff', entry.path)
    if (entry.source) {
      const source = path.join(root, entry.source)
      const content = fs.readFileSync(source, 'utf8').replace(/\r\n/g, '\n')
      const rebased = content.replace(/(!?\[[^\]]*\]\()([^\s)]+)(\))/g, (match, before, url, after) => {
        if (/^(?:[a-z]+:|\/|#)/i.test(url)) return match
        const [file, ...anchor] = url.split('#')
        const absolute = path.resolve(path.dirname(source), decodeURIComponent(file))
        const sourceRelative = posix(path.relative(root, absolute))
        const exported = targets.get(sourceRelative)
        const destination = exported ? path.join(root, exported) : absolute
        const link = posix(path.relative(path.dirname(target), destination)) + (anchor.length ? `#${anchor.join('#')}` : '')
        return before + link + after
      })
      fs.mkdirSync(path.dirname(target), { recursive: true })
      fs.writeFileSync(target, rebased)
      entry.sourceSha256 = textHash(source)
    }
    entry.sha256 = textHash(target)
  }
  manifest.version = '1.1'
  manifest.date = '2026-12-02'
  manifest.basePrototypeCommit = git('rev-parse', 'HEAD').toString().trim()
  manifest.currentPrototypeCommit = null
  manifest.codeState = 'basePrototypeCommit plus packaged working tree; use codeFiles/codeSnapshotSha256, not the base commit alone'
  manifest.codeFiles = sourceFiles().filter((file) => /^(wireframe\/|backend\/|database\/|scripts\/)/.test(file))
    .map((file) => ({ path: file, sha256: hash(snapshotBytes(path.join(root, file))) }))
  manifest.codeSnapshotSha256 = hash(JSON.stringify(manifest.codeFiles))
  manifest.helpFiles = sourceFiles().filter((file) => /^(docs\/mobile-app\/|knowledge-base\/mobile-app\/).*\.md$/.test(file))
    .map((file) => ({ path: file, sha256: hash(snapshotBytes(path.join(root, file))) }))
  manifest.helpContentSha256 = hash(JSON.stringify(manifest.helpFiles))
  manifest.screenshots = sourceFiles().filter((file) => file.startsWith('docs/mobile-app/images/') && file.endsWith('.png'))
    .map((file) => ({ path: file, sha256: hash(fs.readFileSync(path.join(root, file))), capturedOn: /\/(home|post-trip-start)\.png$/.test(file) ? '2026-12-02' : '2026-11-10' }))
  manifest.notes = [
    'Package 1.1 supersedes the standalone-docs delivery instructions. Send the complete source snapshot, not developer-handoff alone.',
    'docs/ remains authoritative; exported relative links resolve inside the complete snapshot.',
    'basePrototypeCommit is provenance only. WORKTREE.patch covers tracked changes; SOURCE_SNAPSHOT.json lists the actual packaged bytes including new files.',
    'referencePrototypeCommit remains historical COM-002. currentPrototypeCommit=null because this local increment is not committed.',
    'Existing local requirements and screenshots are included. New Post-trip start screen and Home were captured on 2026-12-02; other screenshots retain their recorded provenance.',
    'Historical current/DEVELOPMENT_PACKAGE_V1.0.json is not a checksum of package 1.1.',
    'No credentials, ignored DOCX, dependencies or generated application builds are packaged. Production integrations and native device acceptance remain open.',
    'Source text is normalized to UTF-8 LF in the snapshot; binary assets are byte-preserved. codeFiles hashes use the same normalization.',
    'docs.1: corrected RU/EN Quick Start, User Guide and linked Knowledge Base; helpFiles verifies help sources. Preview serves the app and help together; Open App stays on the same origin.',
  ]
  fs.writeFileSync(manifestFile, JSON.stringify(manifest, null, 2) + '\n')
  return manifest
}

function verify(base) {
  const manifest = JSON.parse(fs.readFileSync(path.join(base, 'developer-handoff/MANIFEST.json'), 'utf8'))
  let links = 0
  for (const entry of manifest.files) {
    const target = checkPath(base, `developer-handoff/${entry.path}`)
    if (textHash(target) !== entry.sha256) throw new Error(`Package hash mismatch: ${entry.path}`)
    if (entry.source && textHash(checkPath(base, entry.source)) !== entry.sourceSha256) throw new Error(`Source hash mismatch: ${entry.source}`)
    if (!target.endsWith('.md')) continue
    for (const match of fs.readFileSync(target, 'utf8').matchAll(/!?\[[^\]]*\]\(([^\s)]+)\)/g)) {
      const url = match[1]
      if (/^(?:[a-z]+:|\/|#)/i.test(url)) continue
      const filename = decodeURIComponent(url.split('#')[0])
      if (!fs.existsSync(path.resolve(path.dirname(target), filename))) throw new Error(`Broken link: ${entry.path} -> ${url}`)
      links++
    }
  }
  for (const entry of [...manifest.codeFiles, ...manifest.screenshots, ...(manifest.helpFiles ?? [])]) {
    if (hash(snapshotBytes(checkPath(base, entry.path))) !== entry.sha256) throw new Error(`Snapshot mismatch: ${entry.path}`)
  }
  if (hash(JSON.stringify(manifest.codeFiles)) !== manifest.codeSnapshotSha256) throw new Error('Code inventory mismatch')
  if (manifest.helpFiles && hash(JSON.stringify(manifest.helpFiles)) !== manifest.helpContentSha256) throw new Error('Help inventory mismatch')
  const snapshotFile = path.join(base, 'SOURCE_SNAPSHOT.json')
  let snapshotFiles = 0
  if (fs.existsSync(snapshotFile)) {
    const snapshot = JSON.parse(fs.readFileSync(snapshotFile, 'utf8'))
    for (const entry of snapshot.files) {
      if (hash(snapshotBytes(checkPath(base, entry.path))) !== entry.sha256) throw new Error(`Archive mismatch: ${entry.path}`)
      snapshotFiles++
    }
  }
  console.log(JSON.stringify({ version: manifest.version, revision: manifest.revision, documents: manifest.files.length, links, codeFiles: manifest.codeFiles.length, helpFiles: manifest.helpFiles?.length, screenshots: manifest.screenshots.length, snapshotFiles, codeSnapshotSha256: manifest.codeSnapshotSha256 }))
}

const [mode = 'verify', destination] = process.argv.slice(2)
if (mode === 'refresh') {
  refresh()
  verify(root)
} else if (mode === 'build') {
  if (!destination) throw new Error('Usage: node scripts/handoff.mjs build output/handoff/<new-directory>')
  const output = checkPath(root, destination)
  if (!posix(path.relative(root, output)).startsWith('output/handoff/')) throw new Error('Build output must be under output/handoff/')
  if (fs.existsSync(output)) throw new Error('Choose a new empty output directory; existing snapshots are not overwritten')
  const manifest = refresh()
  verify(root)
  const files = sourceFiles()
  fs.mkdirSync(output, { recursive: true })
  const entries = []
  for (const file of files) {
    if (/(?:^|\/)\.env(?:$|\.)/.test(file) && !file.endsWith('.env.example')) throw new Error(`Environment file rejected: ${file}`)
    const target = checkPath(output, file)
    fs.mkdirSync(path.dirname(target), { recursive: true })
    fs.writeFileSync(target, snapshotBytes(path.join(root, file)))
    entries.push({ path: file, sha256: hash(fs.readFileSync(target)) })
  }
  const patch = git('-c', 'core.safecrlf=false', 'diff', '--binary', '--no-ext-diff', '--no-renames', manifest.basePrototypeCommit, '--', '.')
  fs.writeFileSync(path.join(output, 'WORKTREE.patch'), patch)
  entries.push({ path: 'WORKTREE.patch', sha256: hash(patch) })
  fs.writeFileSync(path.join(output, 'SOURCE_SNAPSHOT.json'), JSON.stringify({ version: manifest.version, revision: manifest.revision, date: manifest.date, hashAlgorithm: 'SHA-256 of UTF-8 LF for source text; unchanged bytes for binary files and WORKTREE.patch', baseCommit: manifest.basePrototypeCommit, codeSnapshotSha256: manifest.codeSnapshotSha256, helpContentSha256: manifest.helpContentSha256, untrackedFiles: git('ls-files', '-z', '--others', '--exclude-standard').toString().split('\0').filter((file) => files.includes(file)), files: entries }, null, 2) + '\n')
  verify(output)
  console.log(`Snapshot ready: ${output}`)
} else if (mode === 'verify') verify(destination ? path.resolve(destination) : root)
else throw new Error(`Unknown mode: ${mode}`)
