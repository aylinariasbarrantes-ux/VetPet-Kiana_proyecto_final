import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { Menu, X, LogOut } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'
import { LogoVetPet } from '@/components/common/LogoVetPet'
import { NAV_ITEMS, esVisible } from './navConfig'
import { cn } from '@/lib/utils'

export function Navbar() {
  const { estaAutenticado, rol, usuario, logout } = useAuth()
  const [abierto, setAbierto] = useState(false)
  const navigate = useNavigate()

  const items = NAV_ITEMS.filter((item) => esVisible(item, rol))

  function cerrarSesion() {
    logout()
    setAbierto(false)
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-40 border-b border-mint-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <NavLink to="/" className="flex items-center gap-2 shrink-0" onClick={() => setAbierto(false)}>
          <LogoVetPet className="h-9 w-9" />
          <div className="leading-tight">
            <p className="font-display text-lg text-teal-900">VetPet-Kiana</p>
            <p className="text-[11px] uppercase tracking-wide text-ink-500">Clínica veterinaria y bienestar animal</p>
          </div>
        </NavLink>

        <nav className="hidden lg:flex items-center gap-1">
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive ? 'bg-mint-100 text-teal-800' : 'text-ink-500 hover:text-teal-700 hover:bg-mint-50'
                )
              }
            >
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-2 shrink-0">
          {estaAutenticado ? (
            <>
              <div className="text-right leading-tight mr-1">
                <p className="text-sm font-medium text-ink-900">{usuario?.nombre}</p>
                <p className="text-xs text-ink-500">{rol}</p>
              </div>
              <Button variant="outline" size="sm" onClick={cerrarSesion}>
                <LogOut size={15} /> Salir
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" onClick={() => navigate('/ingresar')}>
                Iniciar sesión
              </Button>
              <Button size="sm" onClick={() => navigate('/registro')}>
                Crear cuenta
              </Button>
            </>
          )}
        </div>

        <button
          className="lg:hidden p-2 rounded-lg text-teal-800 hover:bg-mint-100"
          onClick={() => setAbierto((v) => !v)}
          aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'}
        >
          {abierto ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {abierto && (
        <div className="lg:hidden border-t border-mint-200 bg-white px-4 py-3 animate-fade-in">
          <nav className="flex flex-col gap-1">
            {items.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                onClick={() => setAbierto(false)}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium',
                    isActive ? 'bg-mint-100 text-teal-800' : 'text-ink-700'
                  )
                }
              >
                <Icon size={17} />
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-3 border-t border-mint-100 pt-3 flex flex-col gap-2">
            {estaAutenticado ? (
              <>
                <p className="text-sm px-1">
                  <span className="font-medium">{usuario?.nombre}</span>{' '}
                  <span className="text-ink-500">· {rol}</span>
                </p>
                <Button variant="outline" onClick={cerrarSesion}>
                  <LogOut size={15} /> Cerrar sesión
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" onClick={() => { navigate('/ingresar'); setAbierto(false) }}>
                  Iniciar sesión
                </Button>
                <Button onClick={() => { navigate('/registro'); setAbierto(false) }}>Crear cuenta</Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
