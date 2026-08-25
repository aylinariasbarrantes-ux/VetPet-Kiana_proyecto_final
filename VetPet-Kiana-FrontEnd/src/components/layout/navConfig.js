import {
  Home,
  Stethoscope,
  Sparkles,
  Users,
  CalendarClock,
  ShieldAlert,
  ClipboardList,
  LayoutGrid,
  UserCircle,
} from 'lucide-react'

// Definición central de navegación. `roles: null` = visible para todos (incluye invitados).
export const NAV_ITEMS = [
  { to: '/', label: 'Inicio', icon: Home, roles: null },
  { to: '/servicios', label: 'Servicios', icon: Stethoscope, roles: null },
  { to: '/adicionales', label: 'Complementos', icon: Sparkles, roles: null },
  { to: '/citas', label: 'Citas', icon: ClipboardList, roles: ['Administrador', 'Empleado'] },
  { to: '/mis-citas', label: 'Mis citas', icon: ClipboardList, roles: ['Cliente'] },
  { to: '/empleados', label: 'Empleados', icon: Users, roles: ['Administrador'] },
  { to: '/horarios', label: 'Horarios', icon: CalendarClock, roles: ['Administrador', 'Empleado', 'Cliente'] },
  { to: '/restricciones', label: 'Restricciones', icon: ShieldAlert, roles: ['Administrador', 'Empleado'] },
  { to: '/agenda-diaria', label: 'Agenda diaria', icon: LayoutGrid, roles: ['Administrador'] },
  { to: '/perfil', label: 'Mi perfil', icon: UserCircle, roles: ['Administrador', 'Empleado', 'Cliente'] },
]

export function esVisible(item, rol) {
  if (!item.roles) return true
  if (!rol) return false
  return item.roles.includes(rol)
}
