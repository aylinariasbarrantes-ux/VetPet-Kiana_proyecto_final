import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

/** Formatea un monto en colones costarricenses. */
export function formatColones(value) {
  const number = Number(value ?? 0)
  return number.toLocaleString('es-CR', {
    style: 'currency',
    currency: 'CRC',
    maximumFractionDigits: 0,
  })
}

/** Convierte "HH:mm" + minutos -> "HH:mm" */
export function addMinutesToTime(time, minutes) {
  if (!time) return ''
  const [h, m] = time.split(':').map(Number)
  const total = h * 60 + m + Number(minutes || 0)
  const hh = Math.floor((total % (24 * 60)) / 60)
  const mm = total % 60
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`
}

/** Compara "HH:mm" como strings de forma segura */
export function timeToMinutes(time) {
  if (!time) return 0
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

export function overlaps(startA, endA, startB, endB) {
  return timeToMinutes(startA) < timeToMinutes(endB) && timeToMinutes(startB) < timeToMinutes(endA)
}

export function formatFecha(fecha) {
  if (!fecha) return ''
  const date = typeof fecha === 'string' ? new Date(fecha.includes('T') ? fecha : `${fecha}T00:00:00`) : fecha
  return date.toLocaleDateString('es-CR', { day: '2-digit', month: 'long', year: 'numeric' })
}

export function todayISO() {
  const d = new Date()
  const offset = d.getTimezoneOffset()
  const local = new Date(d.getTime() - offset * 60000)
  return local.toISOString().slice(0, 10)
}

export function nombreCompleto(usuario) {
  if (!usuario) return ''
  return [usuario.nombre, usuario.primerApellido, usuario.segundoApellido].filter(Boolean).join(' ')
}
