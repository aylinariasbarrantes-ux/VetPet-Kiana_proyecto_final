import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Plus, Search, Eye, Pencil, XCircle, ClipboardList } from 'lucide-react'
import { citasService } from '@/services/citas.service'
import { getApiErrorMessage } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { PageHeader } from '@/components/common/PageHeader'
import { EstadoCitaBadge } from '@/components/common/EstadoCitaBadge'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import { LoadingBlock } from '@/components/ui/spinner'
import { EmptyState } from '@/components/ui/empty-state'
import { formatColones, formatFecha, nombreCompleto } from '@/lib/utils'

export default function CitasList() {
  const { usuario, esAdministrador, esEmpleado, esCliente, empleadoId } = useAuth()
  const toast = useToast()
  const location = useLocation()
  const esVistaPersonal = location.pathname === '/mis-citas'

  const [citas, setCitas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [busqueda, setBusqueda] = useState('')
  const [citaACancelar, setCitaACancelar] = useState(null)
  const [motivo, setMotivo] = useState('')
  const [procesando, setProcesando] = useState(false)

  async function cargar() {
    setCargando(true)
    try {
      let respuesta
      if (esCliente) {
        respuesta = await citasService.listarPorCliente(usuario.id)
      } else if (esEmpleado && !esAdministrador) {
        respuesta = await citasService.listarPorEmpleado(empleadoId)
      } else {
        respuesta = await citasService.listar()
      }
      setCitas(respuesta.data || [])
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'No fue posible cargar las citas.'))
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    cargar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [usuario?.id])

  const filtradas = useMemo(() => {
    const texto = busqueda.trim().toLowerCase()
    if (!texto) return citas
    return citas.filter(
      (c) =>
        nombreCompleto(c.cliente).toLowerCase().includes(texto) ||
        nombreCompleto(c.empleado?.usuario).toLowerCase().includes(texto) ||
        c.servicio?.nombre?.toLowerCase().includes(texto) ||
        c.estadoCita?.nombre?.toLowerCase().includes(texto)
    )
  }, [citas, busqueda])

  function puedeCancelar(cita) {
    if (!cita.estadoCita?.bloqueaDisponibilidad && cita.estadoCita?.nombre !== 'Pendiente' && cita.estadoCita?.nombre !== 'Confirmada') return false
    if (esCliente) return cita.estadoCita?.permiteCancelacionCliente
    return cita.estadoCita?.nombre !== 'Cancelada' && cita.estadoCita?.nombre !== 'Finalizada'
  }

  function puedeEditar(cita) {
    if (esCliente) return false
    return cita.estadoCita?.permiteEdicion
  }

  async function confirmarCancelacion() {
    if (!citaACancelar || motivo.trim().length < 5) {
      toast.error('El motivo debe contener al menos 5 caracteres.')
      return
    }
    setProcesando(true)
    try {
      await citasService.cancelar(citaACancelar.id, motivo.trim())
      toast.success('Cita cancelada correctamente.')
      setCitaACancelar(null)
      setMotivo('')
      await cargar()
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'No fue posible cancelar la cita.'))
    } finally {
      setProcesando(false)
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Gestión de citas"
        title={esVistaPersonal ? 'Mis citas' : 'Citas'}
        description={
          esVistaPersonal
            ? 'Consulta tus citas médicas y de grooming, y cancela las que aún lo permitan.'
            : 'Programación en tiempo real del equipo de VetPet-Kiana.'
        }
        actions={
          !esCliente && (
            <Button asChild>
              <Link to="/citas/nueva"><Plus size={16} /> Nueva cita</Link>
            </Button>
          )
        }
      />

      <div className="relative max-w-sm mb-6">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-300" />
        <Input placeholder="Buscar por cliente, empleado, servicio o estado…" className="pl-9" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
      </div>

      {cargando ? (
        <LoadingBlock label="Cargando citas…" />
      ) : filtradas.length === 0 ? (
        <EmptyState icon={ClipboardList} title="Sin citas registradas" description="No hay citas que coincidan con tu búsqueda." />
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Fecha</TableHead>
                <TableHead>Hora</TableHead>
                {!esCliente && <TableHead>Cliente</TableHead>}
                <TableHead>Empleado</TableHead>
                <TableHead>Servicio</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtradas.map((cita) => (
                <TableRow key={cita.id}>
                  <TableCell>{formatFecha(cita.fecha)}</TableCell>
                  <TableCell className="font-mono text-xs">{cita.horaInicio}–{cita.horaFin}</TableCell>
                  {!esCliente && <TableCell>{nombreCompleto(cita.cliente)}</TableCell>}
                  <TableCell>{nombreCompleto(cita.empleado?.usuario)}</TableCell>
                  <TableCell>{cita.servicio?.nombre}</TableCell>
                  <TableCell>{formatColones(cita.costoTotal)}</TableCell>
                  <TableCell><EstadoCitaBadge estado={cita.estadoCita} /></TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" asChild>
                        <Link to={`/citas/${cita.id}`}><Eye size={16} /></Link>
                      </Button>
                      {puedeEditar(cita) && (
                        <Button variant="ghost" size="icon" asChild>
                          <Link to={`/citas/${cita.id}/editar`}><Pencil size={16} /></Link>
                        </Button>
                      )}
                      {puedeCancelar(cita) && (
                        <Button variant="ghost" size="icon" onClick={() => setCitaACancelar(cita)}>
                          <XCircle size={16} className="text-status-cancelada" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      <ConfirmDialog
        open={!!citaACancelar}
        onOpenChange={(v) => { if (!v) { setCitaACancelar(null); setMotivo('') } }}
        title="Cancelar cita"
        description="Indica el motivo de la cancelación. La cita cancelada dejará de bloquear el horario del empleado."
        confirmLabel="Cancelar cita"
        variant="destructive"
        loading={procesando}
        onConfirm={confirmarCancelacion}
      >
        <div>
          <Label htmlFor="motivo" required>Motivo de cancelación</Label>
          <Textarea id="motivo" value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="Explica brevemente el motivo…" />
        </div>
      </ConfirmDialog>
    </div>
  )
}
