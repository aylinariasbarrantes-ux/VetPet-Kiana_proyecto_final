import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil, Clock, Tag, BadgeCheck } from 'lucide-react'
import { serviciosService } from '@/services/servicios.service'
import { getApiErrorMessage, imageUrl } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { LoadingBlock } from '@/components/ui/spinner'
import { formatColones } from '@/lib/utils'
import { Stethoscope } from 'lucide-react'

export default function ServicioDetalle() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { esAdministrador } = useAuth()
  const toast = useToast()
  const [servicio, setServicio] = useState(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    serviciosService
      .obtenerPorId(id)
      .then((r) => setServicio(r.data))
      .catch((error) => {
        toast.error(getApiErrorMessage(error, 'No fue posible cargar el servicio.'))
        navigate('/servicios')
      })
      .finally(() => setCargando(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  if (cargando) return <LoadingBlock label="Cargando servicio…" />
  if (!servicio) return null

  return (
    <div className="max-w-3xl mx-auto">
      <Button variant="ghost" size="sm" onClick={() => navigate('/servicios')} className="mb-4">
        <ArrowLeft size={15} /> Volver al listado
      </Button>
      <Card className="overflow-hidden">
        <div className="h-56 bg-mint-100">
          {servicio.imagen ? (
            <img src={imageUrl(servicio.imagen)} alt={servicio.nombre} className="h-full w-full object-cover" />
          ) : (
            <div className="h-full w-full flex items-center justify-center text-mint-400">
              <Stethoscope size={40} />
            </div>
          )}
        </div>
        <CardContent className="flex flex-col gap-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs text-teal-600 font-semibold uppercase">{servicio.especialidad?.nombre}</p>
              <h1 className="font-display text-2xl text-teal-900">{servicio.nombre}</h1>
            </div>
            <Badge variant={servicio.activo ? 'success' : 'danger'}>{servicio.activo ? 'Activo' : 'Inactivo'}</Badge>
          </div>
          <p className="text-ink-700">{servicio.descripcion}</p>
          <div className="flex flex-wrap gap-4">
            <span className="flex items-center gap-2 text-sm text-ink-700"><Tag size={16} className="text-teal-600" /> {formatColones(servicio.precioBase)}</span>
            <span className="flex items-center gap-2 text-sm text-ink-700"><Clock size={16} className="text-teal-600" /> {servicio.duracionMinutos} minutos</span>
            <span className="flex items-center gap-2 text-sm text-ink-700"><BadgeCheck size={16} className="text-teal-600" /> {servicio.especialidad?.nombre}</span>
          </div>
          {esAdministrador && (
            <Button asChild className="w-fit">
              <Link to={`/servicios/${servicio.id}/editar`}><Pencil size={15} /> Editar servicio</Link>
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
