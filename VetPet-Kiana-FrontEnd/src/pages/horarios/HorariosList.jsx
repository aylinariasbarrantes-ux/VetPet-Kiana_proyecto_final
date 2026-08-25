import { useEffect, useState } from 'react'
import { CalendarClock } from 'lucide-react'
import { horariosService } from '@/services/horarios.service'
import { getApiErrorMessage } from '@/lib/api'
import { useToast } from '@/context/ToastContext'
import { PageHeader } from '@/components/common/PageHeader'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import { LoadingBlock } from '@/components/ui/spinner'
import { EmptyState } from '@/components/ui/empty-state'

const ORDEN_DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']

export default function HorariosList() {
  const toast = useToast()
  const [horarios, setHorarios] = useState([])
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    horariosService
      .listar()
      .then((r) => setHorarios(r.data || []))
      .catch((error) => toast.error(getApiErrorMessage(error, 'No fue posible cargar los horarios.')))
      .finally(() => setCargando(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const porDia = ORDEN_DIAS.map((nombreDia) => ({
    nombreDia,
    tramos: horarios.filter((h) => h.diaSemana?.nombre === nombreDia),
  }))

  return (
    <div>
      <PageHeader
        eyebrow="Clínica VetPet-Kiana"
        title="Horario general de atención"
        description="Todos los empleados comparten este horario. Solo varía mediante restricciones registradas para casos puntuales."
      />

      {cargando ? (
        <LoadingBlock label="Cargando horarios…" />
      ) : horarios.length === 0 ? (
        <EmptyState icon={CalendarClock} title="Sin horarios configurados" description="Aún no se ha registrado el horario de atención." />
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Día</TableHead>
                <TableHead>Tramos de atención</TableHead>
                <TableHead>Estado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {porDia.map(({ nombreDia, tramos }) => (
                <TableRow key={nombreDia}>
                  <TableCell className="font-medium">{nombreDia}</TableCell>
                  <TableCell>
                    {tramos.length === 0 ? (
                      <span className="text-ink-500">Cerrado</span>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {tramos.map((t) => (
                          <Badge key={t.id} variant="outline">{t.horaInicio} – {t.horaFin}</Badge>
                        ))}
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant={tramos.length > 0 ? 'success' : 'danger'}>
                      {tramos.length > 0 ? 'Atiende' : 'No atiende'}
                    </Badge>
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
