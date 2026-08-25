import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, Eye, Pencil, Power, Users } from 'lucide-react'
import { empleadosService } from '@/services/empleados.service'
import { getApiErrorMessage } from '@/lib/api'
import { useToast } from '@/context/ToastContext'
import { PageHeader } from '@/components/common/PageHeader'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import { LoadingBlock } from '@/components/ui/spinner'
import { EmptyState } from '@/components/ui/empty-state'
import { nombreCompleto } from '@/lib/utils'

export default function EmpleadosList() {
  const toast = useToast()
  const [empleados, setEmpleados] = useState([])
  const [cargando, setCargando] = useState(true)
  const [busqueda, setBusqueda] = useState('')
  const [aConfirmar, setAConfirmar] = useState(null)
  const [procesando, setProcesando] = useState(false)

  async function cargar() {
    setCargando(true)
    try {
      const respuesta = await empleadosService.listar()
      setEmpleados(respuesta.data || [])
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'No fue posible cargar los empleados.'))
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    cargar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const filtrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase()
    if (!texto) return empleados
    return empleados.filter(
      (e) =>
        nombreCompleto(e.usuario).toLowerCase().includes(texto) ||
        e.codigoEmpleado.toLowerCase().includes(texto) ||
        e.especialidad?.nombre?.toLowerCase().includes(texto)
    )
  }, [empleados, busqueda])

  async function confirmarCambioEstado() {
    if (!aConfirmar) return
    setProcesando(true)
    try {
      await empleadosService.cambiarEstado(aConfirmar.id, !aConfirmar.activo)
      toast.success(`Empleado ${aConfirmar.activo ? 'desactivado' : 'activado'} correctamente.`)
      setAConfirmar(null)
      await cargar()
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'No fue posible actualizar el estado. Verifica que no tenga citas activas.'))
    } finally {
      setProcesando(false)
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Equipo VetPet-Kiana"
        title="Empleados"
        description="Médicos veterinarios, estilistas caninos y personal responsable de atender las citas."
        actions={
          <Button asChild>
            <Link to="/empleados/nuevo"><Plus size={16} /> Nuevo empleado</Link>
          </Button>
        }
      />

      <div className="relative max-w-sm mb-6">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-300" />
        <Input placeholder="Buscar por nombre, código o especialidad…" className="pl-9" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
      </div>

      {cargando ? (
        <LoadingBlock label="Cargando empleados…" />
      ) : filtrados.length === 0 ? (
        <EmptyState icon={Users} title="Sin empleados registrados" description="Aún no hay empleados que coincidan con tu búsqueda." />
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Código</TableHead>
                <TableHead>Nombre</TableHead>
                <TableHead>Especialidad</TableHead>
                <TableHead>Servicios asignados</TableHead>
                <TableHead>Citas</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtrados.map((empleado) => (
                <TableRow key={empleado.id}>
                  <TableCell className="font-mono text-xs">{empleado.codigoEmpleado}</TableCell>
                  <TableCell className="font-medium">{nombreCompleto(empleado.usuario)}</TableCell>
                  <TableCell>{empleado.especialidad?.nombre}</TableCell>
                  <TableCell>{empleado.servicios?.length ?? 0}</TableCell>
                  <TableCell>{empleado.citas?.length ?? empleado._count?.citas ?? '—'}</TableCell>
                  <TableCell>
                    <Badge variant={empleado.activo ? 'success' : 'danger'}>{empleado.activo ? 'Activo' : 'Inactivo'}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" asChild>
                        <Link to={`/empleados/${empleado.id}`}><Eye size={16} /></Link>
                      </Button>
                      <Button variant="ghost" size="icon" asChild>
                        <Link to={`/empleados/${empleado.id}/editar`}><Pencil size={16} /></Link>
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => setAConfirmar(empleado)}>
                        <Power size={16} className={empleado.activo ? 'text-status-cancelada' : 'text-status-finalizada'} />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      <ConfirmDialog
        open={!!aConfirmar}
        onOpenChange={(v) => !v && setAConfirmar(null)}
        title={aConfirmar?.activo ? 'Desactivar empleado' : 'Activar empleado'}
        description={
          aConfirmar?.activo
            ? 'El empleado no podrá recibir nuevas citas. No podrás desactivarlo si tiene citas pendientes o confirmadas.'
            : 'El empleado volverá a estar disponible para recibir citas.'
        }
        confirmLabel={aConfirmar?.activo ? 'Desactivar' : 'Activar'}
        variant={aConfirmar?.activo ? 'destructive' : 'default'}
        loading={procesando}
        onConfirm={confirmarCambioEstado}
      />
    </div>
  )
}
