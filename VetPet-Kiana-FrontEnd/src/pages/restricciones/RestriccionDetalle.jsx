import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { restriccionesService } from '@/services/restricciones.service'
import { getApiErrorMessage } from '@/lib/api'
import { useToast } from '@/context/ToastContext'
import { PageHeader } from '@/components/common/PageHeader'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { LoadingBlock } from '@/components/ui/spinner'
import { formatFecha, nombreCompleto } from '@/lib/utils'

export default function RestriccionDetalle() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const [restriccion, setRestriccion] = useState(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    restriccionesService
      .obtenerPorId(id)
      .then((r) => setRestriccion(r.data))
      .catch((error) => toast.error(getApiErrorMessage(error, 'No fue posible cargar la restricción.')))
      .finally(() => setCargando(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  if (cargando) return <LoadingBlock label="Cargando restricción…" />
  if (!restriccion) return null

  return (
    <div className="max-w-xl mx-auto">
      <Button variant="ghost" size="sm" onClick={() => navigate('/restricciones')} className="mb-2">
        <ArrowLeft size={15} /> Volver
      </Button>
      <PageHeader eyebrow={restriccion.tipoRestriccion?.nombre} title="Detalle de la restricción" />
      <Card>
        <CardContent className="flex flex-col gap-3 text-sm">
          <div className="flex justify-between"><span className="text-ink-500">Fecha</span><span className="font-medium">{formatFecha(restriccion.fecha)}</span></div>
          <div className="flex justify-between">
            <span className="text-ink-500">Aplica a</span>
            <span className="font-medium">
              {restriccion.empleado ? nombreCompleto(restriccion.empleado.usuario) : 'Establecimiento completo'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-500">Horario restringido</span>
            <span className="font-medium">{restriccion.todoElDia ? 'Todo el día' : `${restriccion.horaInicio} – ${restriccion.horaFin}`}</span>
          </div>
          <div className="flex justify-between"><span className="text-ink-500">Estado</span><Badge variant={restriccion.activo ? 'success' : 'danger'}>{restriccion.activo ? 'Activa' : 'Inactiva'}</Badge></div>
          <div className="pt-2 border-t border-mint-100">
            <p className="text-ink-500 mb-1">Motivo</p>
            <p>{restriccion.motivo}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
