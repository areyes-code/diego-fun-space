import type { DragonSpecies } from '../types'
import { assetSrcSet, assetVariantUrl } from '../assets'

interface DragonIconProps {
  species: DragonSpecies
  size?: number
  silhouette?: boolean
  battleMode?: boolean
  className?: string
}

export function DragonIcon({
  species,
  size = 180,
  silhouette = false,
  battleMode = false,
  className,
}: DragonIconProps) {
  const path = `assets/dragons/dragon-${String(species.dexNo).padStart(3, '0')}.png`

  return (
    <img
      className={[
        'dragon-icon',
        className ?? '',
        battleMode ? 'dragon-cutout' : '',
        silhouette ? 'dragon-silhouette' : '',
      ].filter(Boolean).join(' ')}
      src={assetVariantUrl(path, 512)}
      srcSet={assetSrcSet(path, [256, 512])}
      sizes={`${size}px`}
      width={size}
      height={size}
      loading={battleMode ? 'eager' : 'lazy'}
      decoding="async"
      alt={silhouette ? 'Unknown dragon silhouette' : species.name}
    />
  )
}
