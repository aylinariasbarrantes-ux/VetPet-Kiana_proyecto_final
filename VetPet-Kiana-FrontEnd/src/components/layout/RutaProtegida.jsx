import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { LoadingBlock } from '@/components/ui/spinner'

export function RutaProtegida({ roles, children }) {
  const { estaAutenticado, cargandoSesion, rol } = useAuth()
  const location = useLocation()

  if (cargandoSesion) return <LoadingBlock label="Verificando tu sesión…" />

  if (!estaAutenticado) {
    return <Navigate to="/ingresar" replace state={{ from: location.pathname }} />
  }

  if (roles && roles.length > 0 && !roles.includes(rol)) {
    return <Navigate to="/no-autorizado" replace />
  }

  return children ?? <Outlet />
}

export function RutaSoloInvitado({ children }) {
  const { estaAutenticado, cargandoSesion } = useAuth()
  if (cargandoSesion) return <LoadingBlock />
  if (estaAutenticado) return <Navigate to="/" replace />
  return children
}
