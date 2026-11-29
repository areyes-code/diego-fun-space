import { assetSrcSet, assetVariantUrl } from '../assets'

interface MapLocationCardProps {
  eyebrow?: string
  title: string
  className: string
  onClick: () => void
  detail?: string
  status?: string
  previewClass?: string
  artSrc?: string
  artAlt?: string
  baseClassName?: string
  disabled?: boolean
}

export function MapLocationCard({
  eyebrow,
  title,
  className,
  onClick,
  detail,
  status,
  previewClass,
  artSrc,
  artAlt = '',
  baseClassName = 'map-location',
  disabled = false,
}: MapLocationCardProps) {
  return (
    <button className={`${baseClassName} ${className}`} type="button" onClick={onClick} disabled={disabled}>
      {previewClass ? <span className={`planet-preview ${previewClass}`} /> : null}
      {artSrc ? (
        <img
          className="map-location-art"
          src={assetVariantUrl(artSrc, 1024)}
          srcSet={assetSrcSet(artSrc, [512, 1024])}
          sizes="(max-width: 680px) 150px, 240px"
          alt={artAlt}
          loading="lazy"
          decoding="async"
        />
      ) : null}
      <span className="map-location-copy">
        {eyebrow ? <span className="map-location-eyebrow">{eyebrow}</span> : null}
        <strong>{title}</strong>
        {detail ? <small>{detail}</small> : null}
        {status ? <i>{status}</i> : null}
      </span>
    </button>
  )
}
