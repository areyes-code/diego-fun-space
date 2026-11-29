import { readFile, readdir, stat } from 'node:fs/promises'
import { join, relative } from 'node:path'

const root = 'public/assets'
const errors = []

const dragonIds = Array.from({ length: 121 }, (_, index) => String(index + 1).padStart(3, '0'))
const planetIds = ['willowvale', 'emberfall', 'mossgrove', 'voltspire', 'cloudrest', 'tidehaven', 'frostveil', 'umbralis', 'luminara']
const locations = ['wild', 'gym', 'healing', 'market', 'portal']
const routePlanets = planetIds.filter((id) => id !== 'willowvale')
const mapNames = [
  'solar-system-space',
  'willowvale',
  'emberfall',
  'emberfall-layered',
  'mossgrove',
  'mossgrove-layered',
  ...routePlanets.slice(2).map((planet) => `${planet}-layered`),
]
const battleNames = [
  'gang-dark',
  'champion-luminara',
  ...routePlanets.flatMap((planet) => [`wild-${planet}`, `gym-${planet}`]),
].filter((name) => name !== 'wild-???')

const expected = new Map()

function expectAsset(path, variants) {
  expected.set(path, variants)
}

for (const dexNo of dragonIds) {
  expectAsset(`dragons/dragon-${dexNo}`, new Set([
    '256.webp',
    '512.webp',
  ]))
}

for (const planet of planetIds) {
  expectAsset(`planet-globes/${planet}`, new Set([
    '512.webp', '512.avif', '1024.webp', '1024.avif',
  ]))
}

for (const planet of routePlanets) {
  for (const location of locations) {
    expectAsset(`map-locations/${planet}/${location}`, new Set([
      '512.webp', '512.avif', '1024.webp', '1024.avif',
    ]))
  }
}
expectAsset('map-locations/umbralis/jake-fortress', new Set(['512.webp', '512.avif', '1024.webp', '1024.avif']))
expectAsset('map-locations/luminara/champion-arena', new Set(['512.webp', '512.avif', '1024.webp', '1024.avif']))

for (const map of mapNames) {
  expectAsset(`maps/${map}`, new Set(['1280.webp', '1280.avif', '1536.webp', '1536.avif']))
}

for (const battle of battleNames) {
  expectAsset(`battlegrounds/${battle}`, new Set(['1280.webp', '1280.avif', '1536.webp', '1536.avif']))
}

expectAsset('characters/mark', new Set(['512.webp', '512.avif', '1024.webp', '1024.avif']))
expectAsset('characters/champion-player', new Set(['1280.webp', '1280.avif', '1536.webp', '1536.avif']))
expectAsset('characters/champion-crowning', new Set(['1280.webp', '1280.avif', '1536.webp', '1536.avif']))

function webpDimensions(buffer) {
  if (buffer.toString('ascii', 0, 4) !== 'RIFF' || buffer.toString('ascii', 8, 12) !== 'WEBP') return null
  const chunkType = buffer.toString('ascii', 12, 16)
  if (chunkType === 'VP8X') {
    return {
      width: 1 + buffer[24] + (buffer[25] << 8) + (buffer[26] << 16),
      height: 1 + buffer[27] + (buffer[28] << 8) + (buffer[29] << 16),
    }
  }
  if (chunkType === 'VP8 ') {
    const width = buffer.readUInt16LE(26) & 0x3fff
    const height = buffer.readUInt16LE(28) & 0x3fff
    return { width, height }
  }
  if (chunkType === 'VP8L' && buffer[20] === 0x2f) {
    const bits = buffer.readUInt32LE(21)
    return {
      width: (bits & 0x3fff) + 1,
      height: ((bits >> 14) & 0x3fff) + 1,
    }
  }
  return null
}

function avifDimensions(buffer) {
  const index = buffer.indexOf(Buffer.from('ispe'))
  if (index < 0 || buffer.length < index + 16) return null
  return {
    width: buffer.readUInt32BE(index + 8),
    height: buffer.readUInt32BE(index + 12),
  }
}

async function walk(directory) {
  const files = []
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) files.push(...await walk(path))
    else files.push(path)
  }
  return files
}

for (const [logicalPath, variants] of expected) {
  for (const variant of variants) {
    const path = `${root}/${logicalPath}-${variant}`
    try {
      const fileStat = await stat(path)
      if (fileStat.size === 0) errors.push(`${relative('.', path)} is empty`)
    } catch {
      errors.push(`Missing ${relative('.', path)}`)
    }
  }
}

const actualOptimizedFiles = (await walk(root)).filter((path) => /\.(webp|avif)$/i.test(path))
for (const path of actualOptimizedFiles) {
  const normalized = relative(root, path).replaceAll('\\', '/')
  const match = normalized.match(/^(.+)-(\d+)\.(webp|avif)$/)
  if (!match) {
    errors.push(`Unexpected optimized filename: ${normalized}`)
    continue
  }

  const [, logicalPath, targetEdge, format] = match
  const requiredVariants = expected.get(logicalPath)
  if (!requiredVariants?.has(`${targetEdge}.${format}`)) {
    errors.push(`Unexpected optimized asset: ${normalized}`)
    continue
  }

  const buffer = await readFile(path)
  const dimensions = format === 'webp' ? webpDimensions(buffer) : avifDimensions(buffer)
  if (!dimensions) {
    errors.push(`Could not read dimensions for ${normalized}`)
  } else if (Math.max(dimensions.width, dimensions.height) !== Number(targetEdge)) {
    errors.push(`${normalized} has ${dimensions.width}x${dimensions.height}; expected long edge ${targetEdge}`)
  }
}

const originalRasterFiles = (await walk(root)).filter((path) => /\.(png|jpe?g)$/i.test(path))
for (const path of originalRasterFiles) {
  errors.push(`Do not commit full raster masters under public/assets: ${relative('.', path)}`)
}

if (errors.length > 0) {
  console.error(`Asset audit failed with ${errors.length} issue(s):`)
  errors.forEach((error) => console.error(`- ${error}`))
  process.exitCode = 1
} else {
  console.log(`Asset audit passed: ${expected.size} logical assets, ${actualOptimizedFiles.length} optimized files.`)
}
