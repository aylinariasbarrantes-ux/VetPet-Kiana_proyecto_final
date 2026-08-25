import { useEffect, useState } from 'react'
import { CalendarDays } from 'lucide-react'
import { citasService } from '@/services/citas.service'
import { getApiErrorMessage } from '@/lib/api'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { LoadingBlock } from '@/components/ui/spinner'
import { EmptyState } from '@/components/ui/empty-state'
import { Alert } from '@/components/ui/alert'
import { nombreCompleto, todayISO } from '@/lib/utils'

/**
 * Construye los tramos de la agenda (disponible / cita / restricción)
 * combinando el horario general, las citas del empleado y las
 * restricciones aplicables, tal como lo pide el requerimiento visual
 * mínimo del enunciado (tabla Inicio | Fin | Estado).
 */
function construirTramos({ horarios, citas, restricciones }) {
  const eventos = []
  citas.forEach((c) =>
    eventos.push({ inicio: c.horaInicio, fin: c.horaFin, tipo: 'cita', data: c })
  )
  restricciones.forEach((r) => {
    if (r.todoElDia) {
      eventos.push({ inicio: '00:00', fin: '23:59', tipo: 'restriccion', data: r })
    } else {
      eventos.push({ inicio: r.horaInicio, fin: r.horaFin, tipo: 'restriccion', data: r })
    }
  })
  eventos.sort((a, b) => a.inicio.localeCompare(b.inicio))

  const tramos = []
  horarios.forEach((h) => {
    let cursor = h.horaInicio
    const eventosDelBloque = eventos.filter((e) => e.inicio < h.horaFin && e.fin > h.horaInicio)
    eventosDelBloque.forEach((ev) => {
      const inicioEv = ev.inicio < h.horaInicio ? h.horaInicio : ev.inicio
      const finEv = ev.fin > h.horaFin ? h.horaFin : ev.fin
      if (cursor < inicioEv) {
        tramos.push({ inicio: cursor, fin: inicioEv, tipo: 'disponible' })
      }
      tramos.push({ inicio: inicioEv, fin: finEv, tipo: ev.tipo, data: ev.data })
      cursor = finEv > cursor ? finEv : cursor
    })
    if (cursor < h.horaFin) {
      tramos.push({ inicio: cursor, fin: h.horaFin, tipo: 'disponible' })
    }
  })
  return tramos
}

const ESTILO_TRAMO = {
  disponible: 'bg-mint-50 text-teal-700 border-mint-200',
  cita: 'bg-status-confirmada-bg text-status-confirmada border-status-confirmada/20',
  restriccion: 'bg-status-cancelada-bg text-status-cancelada border-status-cancelada/20',
}

const ETIQUETA_TRAMO = { disponible: 'Disponible', cita: 'Cita asignada', restriccion: 'Restricción' }

export function AgendaEmpleadoPanel({ empleadoId, fecha, onFechaChange, compact = false }) {
  const [agenda, setAgenda] = useState(null)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!empleadoId || !fecha) return
    setCargando(true)
    setError('')
    citasService
      .agendaEmpleado(empleadoId, fecha)
      .then((r) => setAgenda(r.data))
      .catch((e) => setError(getApiErrorMessage(e, 'No fue posible cargar la agenda del empleado.')))
      .finally(() => setCargando(false))
  }, [empleadoId, fecha])

  const tramos = agenda ? construirTramos(agenda) : []

  return (
    <div className="rounded-card border border-mint-200 bg-white p-4">
      <div className="flex items-center justify-between gap-3 mb-3">
        <p className="flex items-center gap-2 font-medium text-ink-900 text-sm">
          <CalendarDays size={16} className="text-teal-600" /> Agenda del empleado
        </p>
        {onFechaChange && (
          <div className="flex items-center gap-2">
            <Label htmlFor="agenda-fecha" className="mb-0 text-xs">Fecha</Label>
            <Input
              id="agenda-fecha"
              type="date"
              value={fecha}
              min={todayISO()}
              onChange={(e) => onFechaChange(e.target.value)}
              className="h-9 w-40"
            />
          </div>
        )}
      </div>

      {!empleadoId ? (
        <p className="text-sm text-ink-500">Selecciona un empleado para consultar su agenda.</p>
      ) : cargando ? (
        <LoadingBlock label="Cargando agenda…" />
      ) : error ? (
        <Alert variant="danger">{error}</Alert>
      ) : agenda?.horarios?.length === 0 ? (
        <EmptyState title="Establecimiento cerrado" description="La clínica no atiende en la fecha seleccionada." />
      ) : (
        <div className="flex flex-col gap-1.5">
          {tramos.map((t, idx) => (
            <div
              key={idx}
              className={`flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-sm ${ESTILO_TRAMO[t.tipo]}`}
            >
              <span className="font-mono text-xs shrink-0">{t.inicio} – {t.fin}</span>
              <span className="flex-1 text-right sm:text-left">
                {t.tipo === 'cita' && !compact && (
                  <>
                    {nombreCompleto(t.data.cliente)} · {t.data.servicio?.nombre}
                  </>
                )}
                {t.tipo === 'restriccion' && (t.data.motivo || 'Restricción de horario')}
              </span>
              <Badge variant={t.tipo === 'disponible' ? 'success' : t.tipo === 'cita' ? 'info' : 'danger'}>
                {ETIQUETA_TRAMO[t.tipo]}
              </Badge>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
