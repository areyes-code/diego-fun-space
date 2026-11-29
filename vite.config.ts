import { createHash } from 'node:crypto'
import { readFile, readdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { defineConfig, type Plugin, type ResolvedConfig } from 'vite'
import react from '@vitejs/plugin-react'

async function hashBuildFiles(directory: string, relativePath = ''): Promise<string> {
  const hash = createHash('sha256')
  const entries = await readdir(directory, { withFileTypes: true })
  for (const entry of entries.sort((left, right) => left.name.localeCompare(right.name))) {
    if (entry.name === 'sw.js') continue
    const entryPath = resolve(directory, entry.name)
    const entryRelativePath = `${relativePath}${entry.name}`
    if (entry.isDirectory()) {
      const nestedHash = await hashBuildFiles(entryPath, `${entryRelativePath}/`)
      hash.update(nestedHash)
    } else {
      hash.update(entryRelativePath)
      hash.update(await readFile(entryPath))
    }
  }
  return hash.digest('hex')
}

function versionedServiceWorker(): Plugin {
  let config: ResolvedConfig

  return {
    name: 'versioned-service-worker',
    apply: 'build',
    configResolved(resolvedConfig) {
      config = resolvedConfig
    },
    async closeBundle() {
      const outDir = resolve(config.root, config.build.outDir)
      const indexHtml = await readFile(resolve(outDir, 'index.html'), 'utf8')
      const emittedShellUrls = [...indexHtml.matchAll(/(?:href|src)="([^"]+\.(?:css|js))"/g)]
        .map((match) => match[1])
      const baseUrl = config.base
      const staticAssetUrl = (path: string) => `${baseUrl.replace(/\/$/, '')}/${path.replace(/^\//, '')}`
      const precacheUrls = [
        './',
        staticAssetUrl('manifest.webmanifest'),
        staticAssetUrl('favicon.svg'),
        ...emittedShellUrls,
        staticAssetUrl('assets/dragons/dragon-001-256.webp'),
        staticAssetUrl('assets/dragons/dragon-001-512.webp'),
        staticAssetUrl('assets/dragons/dragon-004-256.webp'),
        staticAssetUrl('assets/dragons/dragon-004-512.webp'),
        staticAssetUrl('assets/dragons/dragon-013-256.webp'),
        staticAssetUrl('assets/dragons/dragon-013-512.webp'),
        staticAssetUrl('assets/maps/willowvale-1280.avif'),
        staticAssetUrl('assets/maps/willowvale-1280.webp'),
        staticAssetUrl('assets/maps/willowvale-1536.avif'),
        staticAssetUrl('assets/maps/willowvale-1536.webp'),
      ]
      const buildId = (await hashBuildFiles(outDir)).slice(0, 12)
      const template = await readFile(resolve(outDir, 'sw.js'), 'utf8')
      const generated = template
        .replace('__STARCREST_CACHE_NAME__', `starcrest-app-${buildId}`)
        .replace('__STARCREST_RUNTIME_CACHE_NAME__', `starcrest-app-runtime-${buildId}`)
        .replace(
          /const PRECACHE_URLS = \[\/\* __STARCREST_PRECACHE_URLS__ \*\/.*?\]/,
          `const PRECACHE_URLS = ${JSON.stringify([...new Set(precacheUrls)])}`,
        )
      await writeFile(resolve(outDir, 'sw.js'), generated)
    },
  }
}

export default defineConfig({
  base: process.env.GITHUB_PAGES
    ? '/diego-fun-space/starcrest-dragons/'
    : '/',
  plugins: [react(), versionedServiceWorker()],
})
