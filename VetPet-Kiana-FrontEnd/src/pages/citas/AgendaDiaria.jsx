import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LayoutGrid } from 'lucide-react'
import { citasService } from '@/services/citas.service'
import { getApiErrorMessage } from '@/lib/api'
import { useToast } from '@/context/ToastContext'
import { PageHeader } from '@/components/common/PageHeader'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { LoadingBlock } from '@/components/ui/spinner'
import { EmptyState } from '@/components/ui/empty-state'
import { Alert } from '@/components/ui/alert'
import { nombreCompleto, overlaps, timeToMinutes, todayISO } from '@/lib/utils'

function generarTramosHorarios(horarios) {
  if (horarios.length === 0) return []
  const inicioMin = Math.min(...horarios.map((h) => timeToMinutes(h.horaInicio)))
  const finMax = Math.max(...horarios.map((h) => timeToMinutes(h.horaFin)))
  const tramos = []
  for (let m = inicioMin; m < finMax; m += 60) {
    const fin = Math.min(m + 60, finMax)
    const toHHmm = (min) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`
    tramos.push({ inicio: toHHmm(m), fin: toHHmm(fin) })
  }
  return tramos
}

function eventoEnTramo(empleado, tramoInicio, tramoFin) {
  const restriccionGeneral = null // se maneja aparte
  const restriccion = (empleado.restricciones || []).find((r) => {
    if (r.todoElDia) return true
    return overlaps(tramoInicio, tramoFin, r.horaInicio, r.horaFin)
  })
  if (restriccion) return { tipo: 'restriccion', data: restriccion }

  const cita = (empleado.citas || []).find((c) => overlaps(tramoInicio, tramoFin, c.horaInicio, c.horaFin))
  if (cita) return { tipo: 'cita', data: cita }

  return { tipo: 'disponible' }
}

const ESTILO_CELDA = {
  disponible: 'bg-mint-50 text-teal-700',
  cita: 'bg-status-confirmada-bg text-status-confirmada',
  restriccion: 'bg-status-cancelada-bg text-status-cancelada',
}

export default function AgendaDiaria() {
  const toast = useToast()
  const navigate = useNavigate()
  const [fecha, setFecha] = useState(todayISO())
  const [agenda, setAgenda] = useState(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    setCargando(true)
    citasService
      .agendaDiaria(fecha)
      .then((r) => setAgenda(r.data))
      .catch((error) => toast.error(getApiErrorMessage(error, 'No fue posible cargar la agenda diaria.')))
      .finally(() => setCargando(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fecha])

  const tramos = useMemo(() => generarTramosHorarios(agenda?.horarios || []), [agenda])

  return (
    <div>
      <PageHeader
        eyebrow="Administración"
        title="Agenda diaria del establecimiento"
        description="Distribución de citas por empleado para optimizar la capacidad instalada de la clínica."
        actions={
          <div className="flex items-center gap-2">
            <Label htmlFor="fecha-agenda" className="mb-0 text-xs">Fecha</Label>
            <Input id="fecha-agenda" type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} className="w-44" />
          </div>
        }
      />

      {agenda?.restriccionesGenerales?.length > 0 && (
        <Alert variant="danger" title="Restricciones generales para esta fecha" className="mb-5">
          {agenda.restriccionesGenerales.map((r) => (
            <p key={r.id}>{r.motivo} {r.todoElDia ? '· Todo el día' : `· ${r.horaInicio}–${r.horaFin}`}</p>
          ))}
        </Alert>
      )}

      {cargando ? (
        <LoadingBlock label="Cargando agenda diaria…" />
      ) : !agenda || agenda.horarios.length === 0 ? (
        <EmptyState icon={LayoutGrid} title="Establecimiento cerrado" description="La clínica no atiende en la fecha seleccionada." />
      ) : agenda.empleados.length === 0 ? (
        <EmptyState icon={LayoutGrid} title="Sin empleados activos" description="No hay empleados activos para mostrar en la agenda." />
      ) : (
        <Card className="overflow-x-auto scrollbar-thin">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-mint-100 text-ink-700">
                <th className="px-3 py-2 text-left sticky left-0 bg-mint-100 z-10">Hora</th>
                {agenda.empleados.map((e) => (
                  <th key={e.id} className="px-3 py-2 text-left whitespace-nowrap">{nombreCompleto(e.usuario)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tramos.map((tramo) => (
                <tr key={tramo.inicio} className="border-t border-mint-100">
                  <td className="px-3 py-2 font-mono text-xs sticky left-0 bg-white z-10 whitespace-nowrap">
                    {tramo.inicio} – {tramo.fin}
                  </td>
                  {agenda.empleados.map((empleado) => {
                    const evento = eventoEnTramo(empleado, tramo.inicio, tramo.fin)
                    return (
                      <td
                        key={empleado.id}
                        className={`px-3 py-2 align-top min-w-40 cursor-pointer ${ESTILO_CELDA[evento.tipo]}`}
                        onClick={() => evento.tipo === 'cita' && navigate(`/citas/${evento.data.id}`)}
                      >
                        {evento.tipo === 'disponible' && <Badge variant="success">Disponible</Badge>}
                        {evento.tipo === 'restriccion' && (
                          <div>
                            <Badge variant="danger">Restricción</Badge>
                            <p className="text-xs mt-1">{evento.data.motivo}</p>
                          </div>
                        )}
                        {evento.tipo === 'cita' && (
                          <div>
                            <Badge variant="info">{evento.data.estadoCita?.nombre}</Badge>
                            <p className="text-xs mt-1 font-medium">{nombreCompleto(evento.data.cliente)}</p>
                            <p className="text-xs text-ink-500">{evento.data.servicio?.nombre}</p>
                            <p className="text-[11px] font-mono text-ink-500">{evento.data.horaInicio}–{evento.data.horaFin}</p>
                          </div>
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  )
}
