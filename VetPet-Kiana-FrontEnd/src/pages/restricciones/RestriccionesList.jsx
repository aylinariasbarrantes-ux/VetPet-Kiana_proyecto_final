import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, ShieldAlert, Eye } from 'lucide-react'
import { restriccionesService } from '@/services/restricciones.service'
import { getApiErrorMessage } from '@/lib/api'
import { useToast } from '@/context/ToastContext'
import { PageHeader } from '@/components/common/PageHeader'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import { LoadingBlock } from '@/components/ui/spinner'
import { EmptyState } from '@/components/ui/empty-state'
import { formatFecha, nombreCompleto } from '@/lib/utils'

export default function RestriccionesList() {
  const toast = useToast()
  const [restricciones, setRestricciones] = useState([])
  const [cargando, setCargando] = useState(true)
  const [busqueda, setBusqueda] = useState('')

  useEffect(() => {
    restriccionesService
      .listar()
      .then((r) => setRestricciones(r.data || []))
      .catch((error) => toast.error(getApiErrorMessage(error, 'No fue posible cargar las restricciones.')))
      .finally(() => setCargando(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const filtradas = useMemo(() => {
    const texto = busqueda.trim().toLowerCase()
    if (!texto) return restricciones
    return restricciones.filter(
      (r) =>
        r.motivo.toLowerCase().includes(texto) ||
        r.tipoRestriccion?.nombre?.toLowerCase().includes(texto) ||
        (r.empleado && nombreCompleto(r.empleado.usuario).toLowerCase().includes(texto))
    )
  }, [restricciones, busqueda])

  return (
    <div>
      <PageHeader
        eyebrow="Disponibilidad"
        title="Restricciones de horario"
        description="Excepciones al horario normal del establecimiento o de un empleado específico. Se aplican automáticamente al validar disponibilidad."
      />

      <div className="relative max-w-sm mb-6">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-300" />
        <Input placeholder="Buscar por motivo, tipo o empleado…" className="pl-9" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
      </div>

      {cargando ? (
        <LoadingBlock label="Cargando restricciones…" />
      ) : filtradas.length === 0 ? (
        <EmptyState icon={ShieldAlert} title="Sin restricciones registradas" description="No hay restricciones que coincidan con tu búsqueda." />
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Fecha</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Aplica a</TableHead>
                <TableHead>Horario</TableHead>
                <TableHead>Motivo</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Detalle</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtradas.map((r) => (
                <TableRow key={r.id}>
                  <TableCell>{formatFecha(r.fecha)}</TableCell>
                  <TableCell>{r.tipoRestriccion?.nombre}</TableCell>
                  <TableCell>
                    {r.empleado ? (
                      <Badge variant="outline">{nombreCompleto(r.empleado.usuario)}</Badge>
                    ) : (
                      <Badge variant="danger">Establecimiento completo</Badge>
                    )}
                  </TableCell>
                  <TableCell>{r.todoElDia ? 'Todo el día' : `${r.horaInicio} – ${r.horaFin}`}</TableCell>
                  <TableCell className="max-w-xs truncate">{r.motivo}</TableCell>
                  <TableCell>
                    <Badge variant={r.activo ? 'success' : 'danger'}>{r.activo ? 'Activa' : 'Inactiva'}</Badge>
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon" asChild>
                      <Link to={`/restricciones/${r.id}`}><Eye size={16} /></Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  )
}
