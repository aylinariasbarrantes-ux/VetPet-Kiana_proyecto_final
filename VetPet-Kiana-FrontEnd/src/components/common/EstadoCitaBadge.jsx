import { Badge } from '@/components/ui/badge'

// El backend entrega un color textual (amarillo, azul, morado, verde, rojo).
// Lo traducimos a una variante visual consistente con la paleta del proyecto.
const MAPA_VARIANTE = {
  amarillo: 'warning',
  azul: 'info',
  morado: 'purple',
  verde: 'success',
  rojo: 'danger',
}

export function EstadoCitaBadge({ estado }) {
  if (!estado) return null
  const variante = MAPA_VARIANTE[estado.color] || 'default'
  return <Badge variant={variante}>{estado.nombre}</Badge>
}
