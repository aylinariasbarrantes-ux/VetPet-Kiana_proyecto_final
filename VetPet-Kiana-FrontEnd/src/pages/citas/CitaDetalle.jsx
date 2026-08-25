import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Pencil, XCircle } from 'lucide-react'
import { citasService } from '@/services/citas.service'
import { estadosCitaService } from '@/services/estadosCita.service'
import { getApiErrorMessage } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { PageHeader } from '@/components/common/PageHeader'
import { EstadoCitaBadge } from '@/components/common/EstadoCitaBadge'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { LoadingBlock, Spinner } from '@/components/ui/spinner'
import { formatColones, formatFecha, nombreCompleto } from '@/lib/utils'

export default function CitaDetalle() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { esCliente } = useAuth()

  const [cita, setCita] = useState(null)
  const [estados, setEstados] = useState([])
  const [cargando, setCargando] = useState(true)
  const [nuevoEstadoId, setNuevoEstadoId] = useState('')
  const [cambiandoEstado, setCambiandoEstado] = useState(false)
  const [mostrarCancelar, setMostrarCancelar] = useState(false)
  const [motivo, setMotivo] = useState('')
  const [cancelando, setCancelando] = useState(false)

  async function cargar() {
    setCargando(true)
    try {
      const [respCita, respEstados] = await Promise.all([
        citasService.obtenerPorId(id),
        estadosCitaService.listar(),
      ])
      setCita(respCita.data)
      setEstados(respEstados.data || [])
      setNuevoEstadoId(String(respCita.data.estadoCitaId))
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'No fue posible cargar la cita.'))
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    cargar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  async function cambiarEstado() {
    if (!nuevoEstadoId || Number(nuevoEstadoId) === cita.estadoCitaId) return
    setCambiandoEstado(true)
    try {
      await citasService.cambiarEstado(id, Number(nuevoEstadoId))
      toast.success('Estado de la cita actualizado.')
      await cargar()
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'No fue posible cambiar el estado.'))
    } finally {
      setCambiandoEstado(false)
    }
  }

  async function confirmarCancelacion() {
    if (motivo.trim().length < 5) {
      toast.error('El motivo debe contener al menos 5 caracteres.')
      return
    }
    setCancelando(true)
    try {
      await citasService.cancelar(id, motivo.trim())
      toast.success('Cita cancelada correctamente.')
      setMostrarCancelar(false)
      await cargar()
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'No fue posible cancelar la cita.'))
    } finally {
      setCancelando(false)
    }
  }

  if (cargando) return <LoadingBlock label="Cargando cita…" />
  if (!cita) return null

  const puedeCancelar = esCliente ? cita.estadoCita?.permiteCancelacionCliente : !['Cancelada', 'Finalizada'].includes(cita.estadoCita?.nombre)
  const puedeEditar = !esCliente && cita.estadoCita?.permiteEdicion

  return (
    <div className="max-w-3xl mx-auto">
      <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="mb-2">
        <ArrowLeft size={15} /> Volver
      </Button>
      <PageHeader
        eyebrow={formatFecha(cita.fecha)}
        title={`Cita · ${cita.servicio?.nombre}`}
        description={`${cita.horaInicio} – ${cita.horaFin} con ${nombreCompleto(cita.empleado?.usuario)}`}
        actions={
          <div className="flex gap-2">
            {puedeEditar && (
              <Button variant="outline" asChild>
                <Link to={`/citas/${cita.id}/editar`}><Pencil size={16} /> Editar</Link>
              </Button>
            )}
            {puedeCancelar && (
              <Button variant="destructive" onClick={() => setMostrarCancelar(true)}>
                <XCircle size={16} /> Cancelar
              </Button>
            )}
          </div>
        }
      />

      <div className="grid gap-6 sm:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Información general</CardTitle></CardHeader>
          <CardContent className="flex flex-col gap-3 text-sm">
            <div className="flex justify-between"><span className="text-ink-500">Estado</span><EstadoCitaBadge estado={cita.estadoCita} /></div>
            <div className="flex justify-between"><span className="text-ink-500">Cliente</span><span className="font-medium">{nombreCompleto(cita.cliente)}</span></div>
            <div className="flex justify-between"><span className="text-ink-500">Empleado</span><span className="font-medium">{nombreCompleto(cita.empleado?.usuario)}</span></div>
            <div className="flex justify-between"><span className="text-ink-500">Servicio</span><span className="font-medium">{cita.servicio?.nombre}</span></div>
            <div className="flex justify-between"><span className="text-ink-500">Duración</span><span className="font-medium">{cita.duracionMinutos} min</span></div>
            <div className="flex justify-between"><span className="text-ink-500">Costo del servicio</span><span className="font-medium">{formatColones(cita.precioServicio)}</span></div>
            <div className="flex justify-between"><span className="text-ink-500">Costo de complementos</span><span className="font-medium">{formatColones(cita.costoAdicionales)}</span></div>
            <div className="flex justify-between pt-2 border-t border-mint-100 text-base"><span className="font-semibold">Costo total</span><span className="font-semibold text-teal-700">{formatColones(cita.costoTotal)}</span></div>
            {cita.observaciones && (
              <div className="pt-2 border-t border-mint-100">
                <p className="text-ink-500 mb-1">Observaciones</p>
                <p>{cita.observaciones}</p>
              </div>
            )}
            {cita.motivoCancelacion && (
              <div className="pt-2 border-t border-mint-100">
                <p className="text-ink-500 mb-1">Motivo de cancelación</p>
                <p className="text-status-cancelada">{cita.motivoCancelacion}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader><CardTitle>Complementos incluidos</CardTitle></CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {(cita.adicionales || []).length === 0 && <p className="text-sm text-ink-500">Sin complementos.</p>}
              {(cita.adicionales || []).map((a) => (
                <Badge key={a.id} variant="outline">{a.nombre} · {formatColones(a.precio)}</Badge>
              ))}
            </CardContent>
          </Card>

          {!esCliente && (
            <Card>
              <CardHeader><CardTitle>Cambiar estado</CardTitle></CardHeader>
              <CardContent className="flex flex-col gap-3">
                <Select value={nuevoEstadoId} onValueChange={setNuevoEstadoId}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {estados.map((e) => (
                      <SelectItem key={e.id} value={String(e.id)}>{e.nombre}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button onClick={cambiarEstado} disabled={cambiandoEstado || Number(nuevoEstadoId) === cita.estadoCitaId}>
                  {cambiandoEstado && <Spinner size={16} className="text-white" />} Guardar estado
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={mostrarCancelar}
        onOpenChange={(v) => { setMostrarCancelar(v); if (!v) setMotivo('') }}
        title="Cancelar cita"
        description="Esta acción libera el horario del empleado para nuevas citas."
        confirmLabel="Cancelar cita"
        variant="destructive"
        loading={cancelando}
        onConfirm={confirmarCancelacion}
      >
        <div>
          <Label htmlFor="motivo-cancel" required>Motivo de cancelación</Label>
          <Textarea id="motivo-cancel" value={motivo} onChange={(e) => setMotivo(e.target.value)} />
        </div>
      </ConfirmDialog>
    </div>
  )
}
