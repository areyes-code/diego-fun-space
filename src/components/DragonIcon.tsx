import type { DragonSpecies } from '../types'
import { assetUrl } from '../assets'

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
  const src = assetUrl(`assets/dragons/dragon-${String(species.dexNo).padStart(3, '0')}.png`)

  return (
    <img
      className={[
        'dragon-icon',
        className ?? '',
        battleMode ? 'dragon-cutout' : '',
        silhouette ? 'dragon-silhouette' : '',
      ].filter(Boolean).join(' ')}
      src={src}
      width={size}
      height={size}
      alt={silhouette ? 'Unknown dragon silhouette' : species.name}
    />
  )
}
