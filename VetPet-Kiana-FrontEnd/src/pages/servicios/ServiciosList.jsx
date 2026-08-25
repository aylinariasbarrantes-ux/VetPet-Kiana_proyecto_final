import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, Eye, Pencil, Power } from 'lucide-react'
import { serviciosService } from '@/services/servicios.service'
import { getApiErrorMessage, imageUrl } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { PageHeader } from '@/components/common/PageHeader'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { LoadingBlock } from '@/components/ui/spinner'
import { EmptyState } from '@/components/ui/empty-state'
import { formatColones } from '@/lib/utils'
import { Stethoscope } from 'lucide-react'

export default function ServiciosList() {
  const { esAdministrador } = useAuth()
  const toast = useToast()
  const [servicios, setServicios] = useState([])
  const [cargando, setCargando] = useState(true)
  const [busqueda, setBusqueda] = useState('')
  const [servicioAConfirmar, setServicioAConfirmar] = useState(null)
  const [procesando, setProcesando] = useState(false)

  async function cargar() {
    setCargando(true)
    try {
      const respuesta = esAdministrador ? await serviciosService.listar() : await serviciosService.listarActivos()
      setServicios(respuesta.data || [])
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'No fue posible cargar los servicios.'))
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    cargar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [esAdministrador])

  const filtrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase()
    if (!texto) return servicios
    return servicios.filter((s) => s.nombre.toLowerCase().includes(texto) || s.especialidad?.nombre?.toLowerCase().includes(texto))
  }, [servicios, busqueda])

  async function confirmarCambioEstado() {
    if (!servicioAConfirmar) return
    setProcesando(true)
    try {
      await serviciosService.cambiarEstado(servicioAConfirmar.id, !servicioAConfirmar.activo)
      toast.success(`Servicio ${servicioAConfirmar.activo ? 'desactivado' : 'activado'} correctamente.`)
      setServicioAConfirmar(null)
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
        eyebrow="Catálogo"
        title="Servicios médicos y de grooming"
        description="Consulta médica, grooming, odontología y dermatología para tu mascota."
        actions={
          esAdministrador && (
            <Button asChild>
              <Link to="/servicios/nuevo"><Plus size={16} /> Nuevo servicio</Link>
            </Button>
          )
        }
      />

      <div className="relative max-w-sm mb-6">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-300" />
        <Input placeholder="Buscar por nombre o especialidad…" className="pl-9" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
      </div>

      {cargando ? (
        <LoadingBlock label="Cargando servicios…" />
      ) : filtrados.length === 0 ? (
        <EmptyState icon={Stethoscope} title="Sin servicios registrados" description="Aún no hay servicios que coincidan con tu búsqueda." />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtrados.map((servicio) => (
            <Card key={servicio.id} className="overflow-hidden flex flex-col">
              <div className="h-40 bg-mint-100 relative">
                {servicio.imagen ? (
                  <img src={imageUrl(servicio.imagen)} alt={servicio.nombre} className="h-full w-full object-cover" />
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-mint-400">
                    <Stethoscope size={32} />
                  </div>
                )}
                <div className="absolute top-2 right-2">
                  <Badge variant={servicio.activo ? 'success' : 'danger'}>{servicio.activo ? 'Activo' : 'Inactivo'}</Badge>
                </div>
              </div>
              <div className="p-5 flex flex-col gap-2 flex-1">
                <p className="text-xs text-teal-600 font-semibold uppercase">{servicio.especialidad?.nombre}</p>
                <p className="font-display text-lg text-teal-900">{servicio.nombre}</p>
                <p className="text-sm text-ink-500 line-clamp-2">{servicio.descripcion}</p>
                <div className="flex items-center justify-between mt-2 text-sm">
                  <span className="font-semibold text-teal-700">{formatColones(servicio.precioBase)}</span>
                  <span className="text-ink-500">{servicio.duracionMinutos} min</span>
                </div>
                <div className="flex gap-2 mt-3">
                  <Button variant="outline" size="sm" asChild className="flex-1">
                    <Link to={`/servicios/${servicio.id}`}><Eye size={14} /> Ver</Link>
                  </Button>
                  {esAdministrador && (
                    <>
                      <Button variant="outline" size="sm" asChild>
                        <Link to={`/servicios/${servicio.id}/editar`}><Pencil size={14} /></Link>
                      </Button>
                      <Button
                        variant={servicio.activo ? 'destructive' : 'secondary'}
                        size="sm"
                        onClick={() => setServicioAConfirmar(servicio)}
                      >
                        <Power size={14} />
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!servicioAConfirmar}
        onOpenChange={(v) => !v && setServicioAConfirmar(null)}
        title={servicioAConfirmar?.activo ? 'Desactivar servicio' : 'Activar servicio'}
        description={
          servicioAConfirmar?.activo
            ? 'El servicio dejará de estar disponible para nuevas citas. No podrás desactivarlo si tiene citas pendientes o confirmadas.'
            : 'El servicio volverá a estar disponible para agendar citas.'
        }
        confirmLabel={servicioAConfirmar?.activo ? 'Desactivar' : 'Activar'}
        variant={servicioAConfirmar?.activo ? 'destructive' : 'default'}
        loading={procesando}
        onConfirm={confirmarCambioEstado}
      />
    </div>
  )
}
