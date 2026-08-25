import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Pencil, ShieldAlert } from 'lucide-react'
import { empleadosService } from '@/services/empleados.service'
import { getApiErrorMessage } from '@/lib/api'
import { useToast } from '@/context/ToastContext'
import { PageHeader } from '@/components/common/PageHeader'
import { AgendaEmpleadoPanel } from '@/components/common/AgendaEmpleadoPanel'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { LoadingBlock } from '@/components/ui/spinner'
import { nombreCompleto, todayISO } from '@/lib/utils'

export default function EmpleadoDetalle() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const [empleado, setEmpleado] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [fecha, setFecha] = useState(todayISO())

  useEffect(() => {
    empleadosService
      .obtenerPorId(id)
      .then((r) => setEmpleado(r.data))
      .catch((error) => toast.error(getApiErrorMessage(error, 'No fue posible cargar el empleado.')))
      .finally(() => setCargando(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  if (cargando) return <LoadingBlock label="Cargando empleado…" />
  if (!empleado) return null

  return (
    <div>
      <Button variant="ghost" size="sm" onClick={() => navigate('/empleados')} className="mb-2">
        <ArrowLeft size={15} /> Volver
      </Button>
      <PageHeader
        eyebrow={empleado.codigoEmpleado}
        title={nombreCompleto(empleado.usuario)}
        description={empleado.especialidad?.nombre}
        actions={
          <Button variant="outline" asChild>
            <Link to={`/empleados/${empleado.id}/editar`}><Pencil size={16} /> Editar</Link>
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1 flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Información general</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-500">Estado</span>
                <Badge variant={empleado.activo ? 'success' : 'danger'}>{empleado.activo ? 'Activo' : 'Inactivo'}</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-500">Correo</span>
                <span className="font-medium">{empleado.usuario?.correo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-500">Teléfono</span>
                <span className="font-medium">{empleado.usuario?.telefono || '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-500">Citas asignadas</span>
                <span className="font-medium">{empleado.citas?.length ?? empleado._count?.citas ?? 0}</span>
              </div>
              {empleado.descripcion && (
                <p className="pt-2 border-t border-mint-100 text-ink-700">{empleado.descripcion}</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Servicios que puede realizar</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {(empleado.servicios || []).length === 0 && <p className="text-sm text-ink-500">Sin servicios asignados.</p>}
              {(empleado.servicios || []).map((s) => (
                <Badge key={s.id} variant="outline">{s.nombre}</Badge>
              ))}
            </CardContent>
          </Card>

          {empleado.restricciones?.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><ShieldAlert size={16} /> Restricciones registradas</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-2 text-sm">
                {empleado.restricciones.map((r) => (
                  <div key={r.id} className="flex justify-between border-b border-mint-100 pb-2 last:border-0">
                    <span>{r.motivo}</span>
                    <span className="text-ink-500">{r.todoElDia ? 'Todo el día' : `${r.horaInicio}–${r.horaFin}`}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        <div className="lg:col-span-2">
          <AgendaEmpleadoPanel empleadoId={empleado.id} fecha={fecha} onFechaChange={setFecha} />
        </div>
      </div>
    </div>
  )
}
