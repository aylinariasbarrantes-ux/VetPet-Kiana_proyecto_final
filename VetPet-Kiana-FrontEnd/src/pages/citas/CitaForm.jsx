import { useEffect, useMemo, useState, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Save, CheckCircle2, XCircle, Loader2 } from 'lucide-react'
import { citasService } from '@/services/citas.service'
import { serviciosService } from '@/services/servicios.service'
import { serviciosAdicionalesService } from '@/services/serviciosAdicionales.service'
import { empleadosService } from '@/services/empleados.service'
import { usuariosService } from '@/services/usuarios.service'
import { estadosCitaService } from '@/services/estadosCita.service'
import { getApiErrorMessage } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { PageHeader } from '@/components/common/PageHeader'
import { AgendaEmpleadoPanel } from '@/components/common/AgendaEmpleadoPanel'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { Alert } from '@/components/ui/alert'
import { LoadingBlock, Spinner } from '@/components/ui/spinner'
import { addMinutesToTime, formatColones, nombreCompleto, todayISO } from '@/lib/utils'

export default function CitaForm() {
  const { id } = useParams()
  const esEdicion = !!id
  const navigate = useNavigate()
  const toast = useToast()
  const { usuario } = useAuth()

  const [cargando, setCargando] = useState(true)
  const [enviando, setEnviando] = useState(false)

  const [clientes, setClientes] = useState([])
  const [servicios, setServicios] = useState([])
  const [adicionales, setAdicionales] = useState([])
  const [empleados, setEmpleados] = useState([])
  const [estadoPendienteId, setEstadoPendienteId] = useState(null)

  const [form, setForm] = useState({
    clienteId: '',
    servicioId: '',
    adicionalIds: [],
    empleadoId: '',
    fecha: todayISO(),
    horaInicio: '',
    observaciones: '',
  })

  const [disponibilidad, setDisponibilidad] = useState({ estado: 'idle', motivo: '' }) // idle | verificando | disponible | no-disponible

  useEffect(() => {
    async function cargarCatalogos() {
      try {
        const [respClientes, respServicios, respAdicionales, respEmpleados, respEstados] = await Promise.all([
          usuariosService.listar('Cliente'),
          serviciosService.listarActivos(),
          serviciosAdicionalesService.listarActivos(),
          empleadosService.listarActivos(),
          estadosCitaService.listar(),
        ])
        setClientes((respClientes.data || []).filter((c) => c.activo))
        setServicios(respServicios.data || [])
        setAdicionales(respAdicionales.data || [])
        setEmpleados(respEmpleados.data || [])
        const pendiente = (respEstados.data || []).find((e) => e.nombre === 'Pendiente')
        setEstadoPendienteId(pendiente?.id ?? null)

        if (esEdicion) {
          const respCita = await citasService.obtenerPorId(id)
          const c = respCita.data
          setForm({
            clienteId: c.clienteId,
            servicioId: c.servicioId,
            adicionalIds: (c.adicionales || []).map((a) => a.id),
            empleadoId: c.empleadoId,
            fecha: c.fecha,
            horaInicio: c.horaInicio,
            observaciones: c.observaciones || '',
          })
        }
      } catch (error) {
        toast.error(getApiErrorMessage(error, 'No fue posible cargar la información del formulario.'))
      } finally {
        setCargando(false)
      }
    }
    cargarCatalogos()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const servicioSeleccionado = useMemo(() => servicios.find((s) => s.id === Number(form.servicioId)), [servicios, form.servicioId])
  const adicionalesSeleccionados = useMemo(
    () => adicionales.filter((a) => form.adicionalIds.includes(a.id)),
    [adicionales, form.adicionalIds]
  )
  const empleadosCompatibles = useMemo(() => {
    if (!form.servicioId) return empleados
    return empleados.filter((e) => e.servicios?.some((s) => s.id === Number(form.servicioId)))
  }, [empleados, form.servicioId])

  const duracionMinutos = servicioSeleccionado?.duracionMinutos ?? 0
  const precioServicio = Number(servicioSeleccionado?.precioBase ?? 0)
  const costoAdicionales = adicionalesSeleccionados.reduce((acc, a) => acc + Number(a.precio), 0)
  const costoTotal = precioServicio + costoAdicionales
  const horaFin = form.horaInicio && duracionMinutos ? addMinutesToTime(form.horaInicio, duracionMinutos) : ''

  const listoParaVerificar =
    form.empleadoId && form.servicioId && form.fecha && form.horaInicio && horaFin

  const verificarDisponibilidad = useCallback(async () => {
    if (!listoParaVerificar) return
    setDisponibilidad({ estado: 'verificando', motivo: '' })
    try {
      const respuesta = await citasService.disponibilidad({
        empleadoId: Number(form.empleadoId),
        servicioId: Number(form.servicioId),
        fecha: form.fecha,
        horaInicio: form.horaInicio,
        horaFin,
        citaIdExcluir: esEdicion ? Number(id) : null,
      })
      setDisponibilidad(
        respuesta.data.disponible
          ? { estado: 'disponible', motivo: '' }
          : { estado: 'no-disponible', motivo: respuesta.data.motivo }
      )
    } catch (error) {
      setDisponibilidad({ estado: 'no-disponible', motivo: getApiErrorMessage(error, 'No fue posible verificar la disponibilidad.') })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.empleadoId, form.servicioId, form.fecha, form.horaInicio, horaFin, esEdicion, id])

  useEffect(() => {
    if (!listoParaVerificar) {
      setDisponibilidad({ estado: 'idle', motivo: '' })
      return
    }
    const timeout = setTimeout(verificarDisponibilidad, 450)
    return () => clearTimeout(timeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.empleadoId, form.servicioId, form.fecha, form.horaInicio])

  function actualizar(campo, valor) {
    setForm((prev) => ({ ...prev, [campo]: valor }))
  }

  async function onSubmit(e) {
    e.preventDefault()
    if (!form.clienteId) return toast.error('Selecciona el cliente.')
    if (!form.servicioId) return toast.error('Selecciona el servicio principal.')
    if (!form.empleadoId) return toast.error('Selecciona el empleado.')
    if (!form.fecha) return toast.error('Selecciona la fecha.')
    if (!form.horaInicio) return toast.error('Selecciona la hora de inicio.')
    if (disponibilidad.estado !== 'disponible') {
      return toast.error('Verifica la disponibilidad del horario antes de registrar la cita.')
    }

    const payload = {
      clienteId: Number(form.clienteId),
      empleadoId: Number(form.empleadoId),
      servicioId: Number(form.servicioId),
      fecha: form.fecha,
      horaInicio: form.horaInicio,
      horaFin,
      duracionMinutos,
      precioServicio,
      costoAdicionales,
      costoTotal,
      observaciones: form.observaciones?.trim() ? form.observaciones.trim() : null,
      adicionalIds: form.adicionalIds,
    }

    setEnviando(true)
    try {
      if (esEdicion) {
        await citasService.actualizar(id, payload)
        toast.success('Cita actualizada correctamente.')
      } else {
        await citasService.crear({
          ...payload,
          estadoCitaId: estadoPendienteId,
          creadoPorUsuarioId: usuario.id,
        })
        toast.success('Cita registrada correctamente.')
      }
      navigate('/citas')
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'No fue posible guardar la cita.'))
    } finally {
      setEnviando(false)
    }
  }

  if (cargando) return <LoadingBlock label="Cargando información de la cita…" />

  return (
    <div>
      <Button variant="ghost" size="sm" onClick={() => navigate('/citas')} className="mb-2">
        <ArrowLeft size={15} /> Volver
      </Button>
      <PageHeader
        eyebrow="Proceso principal"
        title={esEdicion ? 'Editar cita' : 'Nueva cita'}
        description="Selecciona al cliente y su mascota, el servicio, los complementos y el horario. El costo, la duración y la disponibilidad se calculan automáticamente."
      />

      <form onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 flex flex-col gap-6">
          <Card>
            <CardHeader><CardTitle>1. Cliente y servicio</CardTitle></CardHeader>
            <CardContent className="grid sm:grid-cols-2 gap-4">
              <div>
                <Label required>Cliente</Label>
                <Select value={form.clienteId ? String(form.clienteId) : ''} onValueChange={(v) => actualizar('clienteId', v)}>
                  <SelectTrigger><SelectValue placeholder="Selecciona un cliente" /></SelectTrigger>
                  <SelectContent>
                    {clientes.map((c) => (
                      <SelectItem key={c.id} value={String(c.id)}>{nombreCompleto(c)} · {c.correo}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label required>Servicio principal</Label>
                <Select
                  value={form.servicioId ? String(form.servicioId) : ''}
                  onValueChange={(v) => { actualizar('servicioId', v); actualizar('empleadoId', '') }}
                >
                  <SelectTrigger><SelectValue placeholder="Selecciona un servicio" /></SelectTrigger>
                  <SelectContent>
                    {servicios.map((s) => (
                      <SelectItem key={s.id} value={String(s.id)}>{s.nombre} · {s.duracionMinutos} min</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>2. Complementos opcionales</CardTitle></CardHeader>
            <CardContent>
              {adicionales.length === 0 ? (
                <p className="text-sm text-ink-500">No hay complementos activos disponibles.</p>
              ) : (
                <div className="grid sm:grid-cols-2 gap-2">
                  {adicionales.map((a) => {
                    const checked = form.adicionalIds.includes(a.id)
                    return (
                      <label key={a.id} className="flex items-center justify-between gap-2 rounded-lg border border-mint-200 px-3 py-2 text-sm cursor-pointer hover:bg-mint-50">
                        <span className="flex items-center gap-2">
                          <Checkbox
                            checked={checked}
                            onCheckedChange={(v) => {
                              const next = v ? [...form.adicionalIds, a.id] : form.adicionalIds.filter((x) => x !== a.id)
                              actualizar('adicionalIds', next)
                            }}
                          />
                          {a.nombre}
                        </span>
                        <span className="text-ink-500">{formatColones(a.precio)}</span>
                      </label>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>3. Empleado y horario</CardTitle></CardHeader>
            <CardContent className="grid sm:grid-cols-3 gap-4">
              <div className="sm:col-span-3">
                <Label required>Empleado</Label>
                <Select value={form.empleadoId ? String(form.empleadoId) : ''} onValueChange={(v) => actualizar('empleadoId', v)}>
                  <SelectTrigger><SelectValue placeholder={form.servicioId ? 'Selecciona un empleado' : 'Primero selecciona un servicio'} /></SelectTrigger>
                  <SelectContent>
                    {empleadosCompatibles.map((e) => (
                      <SelectItem key={e.id} value={String(e.id)}>{nombreCompleto(e.usuario)} · {e.especialidad?.nombre}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {form.servicioId && empleadosCompatibles.length === 0 && (
                  <p className="text-xs text-status-cancelada mt-1">Ningún empleado activo tiene asignado este servicio.</p>
                )}
              </div>
              <div>
                <Label htmlFor="fecha" required>Fecha</Label>
                <Input id="fecha" type="date" min={todayISO()} value={form.fecha} onChange={(e) => actualizar('fecha', e.target.value)} />
              </div>
              <div>
                <Label htmlFor="horaInicio" required>Hora de inicio</Label>
                <Input id="horaInicio" type="time" value={form.horaInicio} onChange={(e) => actualizar('horaInicio', e.target.value)} />
              </div>
              <div>
                <Label>Hora de finalización</Label>
                <Input value={horaFin || '—'} disabled />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>4. Observaciones</CardTitle></CardHeader>
            <CardContent>
              <Textarea
                placeholder="Notas sobre la mascota, alergias, comportamiento, etc. (opcional)"
                value={form.observaciones}
                onChange={(e) => actualizar('observaciones', e.target.value)}
              />
            </CardContent>
          </Card>

          {form.empleadoId && form.fecha && (
            <AgendaEmpleadoPanel empleadoId={Number(form.empleadoId)} fecha={form.fecha} onFechaChange={(f) => actualizar('fecha', f)} />
          )}
        </div>

        {/* Resumen sticky */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 flex flex-col gap-4">
            <Card>
              <CardHeader><CardTitle>Resumen de la cita</CardTitle></CardHeader>
              <CardContent className="flex flex-col gap-2 text-sm">
                <div className="flex justify-between"><span className="text-ink-500">Servicio</span><span className="font-medium">{servicioSeleccionado?.nombre || '—'}</span></div>
                <div className="flex justify-between"><span className="text-ink-500">Complementos</span><span className="font-medium">{adicionalesSeleccionados.length}</span></div>
                <div className="flex justify-between"><span className="text-ink-500">Duración total</span><span className="font-medium">{duracionMinutos ? `${duracionMinutos} min` : '—'}</span></div>
                <div className="flex justify-between"><span className="text-ink-500">Hora final</span><span className="font-medium">{horaFin || '—'}</span></div>
                <div className="flex justify-between pt-2 border-t border-mint-100 text-base"><span className="font-semibold text-ink-900">Costo total</span><span className="font-semibold text-teal-700">{formatColones(costoTotal)}</span></div>
              </CardContent>
            </Card>

            <EstadoDisponibilidad estado={disponibilidad.estado} motivo={disponibilidad.motivo} listo={listoParaVerificar} />

            <Button type="submit" disabled={enviando || disponibilidad.estado !== 'disponible'} size="lg">
              {enviando ? <Spinner size={16} className="text-white" /> : <Save size={16} />}
              {esEdicion ? 'Guardar cambios' : 'Registrar cita'}
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}

function EstadoDisponibilidad({ estado, motivo, listo }) {
  if (!listo) {
    return <Alert variant="info">Completa empleado, servicio, fecha y hora para verificar la disponibilidad.</Alert>
  }
  if (estado === 'verificando') {
    return (
      <Alert variant="info">
        <span className="flex items-center gap-2"><Loader2 size={14} className="animate-spin" /> Verificando disponibilidad…</span>
      </Alert>
    )
  }
  if (estado === 'disponible') {
    return (
      <Alert variant="success" title="Horario disponible">
        <span className="flex items-center gap-2"><CheckCircle2 size={14} /> Puedes registrar la cita.</span>
      </Alert>
    )
  }
  if (estado === 'no-disponible') {
    return (
      <Alert variant="danger" title="Horario no disponible">
        <span className="flex items-center gap-2"><XCircle size={14} /> {motivo}</span>
      </Alert>
    )
  }
  return null
}
