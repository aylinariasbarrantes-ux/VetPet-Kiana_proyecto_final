/**
 * Inserta un mapa de Google Maps mediante el modo de incrustación público
 * (no requiere API key). Se usa para mostrar la ubicación de la clínica en
 * el Home y en cualquier otra pantalla que necesite mostrar una dirección.
 */
export function GoogleMapEmbed({ query, height = 260, title = 'Mapa de ubicación' }) {
  if (!query) return null
  const src = `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`
  return (
    <div className="overflow-hidden rounded-card border border-mint-200" style={{ height }}>
      <iframe
        title={title}
        src={src}
        width="100%"
        height="100%"
        style={{ border: 0 }}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  )
}
