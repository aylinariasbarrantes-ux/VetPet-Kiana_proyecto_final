import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Pencil, Power, Sparkles } from 'lucide-react'
import { serviciosAdicionalesService } from '@/services/serviciosAdicionales.service'
import { getApiErrorMessage } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { PageHeader } from '@/components/common/PageHeader'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import { LoadingBlock } from '@/components/ui/spinner'
import { EmptyState } from '@/components/ui/empty-state'
import { formatColones } from '@/lib/utils'

export default function AdicionalesList() {
  const { esAdministrador } = useAuth()
  const toast = useToast()
  const [adicionales, setAdicionales] = useState([])
  const [cargando, setCargando] = useState(true)
  const [aConfirmar, setAConfirmar] = useState(null)
  const [procesando, setProcesando] = useState(false)

  async function cargar() {
    setCargando(true)
    try {
      const respuesta = esAdministrador
        ? await serviciosAdicionalesService.listar()
        : await serviciosAdicionalesService.listarActivos()
      setAdicionales(respuesta.data || [])
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'No fue posible cargar los complementos.'))
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    cargar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [esAdministrador])

  async function confirmar() {
    if (!aConfirmar) return
    setProcesando(true)
    try {
      await serviciosAdicionalesService.cambiarEstado(aConfirmar.id, !aConfirmar.activo)
      toast.success(`Complemento ${aConfirmar.activo ? 'desactivado' : 'activado'} correctamente.`)
      setAConfirmar(null)
      await cargar()
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'No fue posible actualizar el estado.'))
    } finally {
      setProcesando(false)
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Catálogo"
        title="Complementos y servicios adicionales"
        description="Desparasitaciones, vacunación de refuerzo, tratamientos de manto y más, para agregar a cualquier cita."
        actions={
          esAdministrador && (
            <Button asChild>
              <Link to="/adicionales/nuevo"><Plus size={16} /> Nuevo complemento</Link>
            </Button>
          )
        }
      />

      {cargando ? (
        <LoadingBlock label="Cargando complementos…" />
      ) : adicionales.length === 0 ? (
        <EmptyState icon={Sparkles} title="Sin complementos registrados" />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre</TableHead>
              <TableHead>Descripción</TableHead>
              <TableHead>Precio</TableHead>
              <TableHead>Estado</TableHead>
              {esAdministrador && <TableHead className="text-right">Acciones</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {adicionales.map((a) => (
              <TableRow key={a.id}>
                <TableCell className="font-medium text-ink-900">{a.nombre}</TableCell>
                <TableCell className="text-ink-500 max-w-sm">{a.descripcion}</TableCell>
                <TableCell className="text-teal-700 font-semibold">{formatColones(a.precio)}</TableCell>
                <TableCell><Badge variant={a.activo ? 'success' : 'danger'}>{a.activo ? 'Activo' : 'Inactivo'}</Badge></TableCell>
                {esAdministrador && (
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" size="sm" asChild>
                        <Link to={`/adicionales/${a.id}/editar`}><Pencil size={14} /></Link>
                      </Button>
                      <Button variant={a.activo ? 'destructive' : 'secondary'} size="sm" onClick={() => setAConfirmar(a)}>
                        <Power size={14} />
                      </Button>
                    </div>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <ConfirmDialog
        open={!!aConfirmar}
        onOpenChange={(v) => !v && setAConfirmar(null)}
        title={aConfirmar?.activo ? 'Desactivar complemento' : 'Activar complemento'}
        description="Los complementos inactivos no podrán seleccionarse durante el registro de una cita."
        confirmLabel={aConfirmar?.activo ? 'Desactivar' : 'Activar'}
        variant={aConfirmar?.activo ? 'destructive' : 'default'}
        loading={procesando}
        onConfirm={confirmar}
      />
    </div>
  )
}
