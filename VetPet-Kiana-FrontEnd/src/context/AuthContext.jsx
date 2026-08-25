import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'
import { usuariosService } from '@/services/usuarios.service'
import { getApiErrorMessage } from '@/lib/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [cargandoSesion, setCargandoSesion] = useState(true)

  const cargarPerfil = useCallback(async () => {
    const token = localStorage.getItem('vetpet_token')
    if (!token) {
      setCargandoSesion(false)
      return
    }
    try {
      const respuesta = await usuariosService.perfil()
      setUsuario(respuesta.data)
      localStorage.setItem('vetpet_user', JSON.stringify(respuesta.data))
    } catch {
      localStorage.removeItem('vetpet_token')
      localStorage.removeItem('vetpet_user')
      setUsuario(null)
    } finally {
      setCargandoSesion(false)
    }
  }, [])

  useEffect(() => {
    cargarPerfil()
  }, [cargarPerfil])

  const login = useCallback(async (correo, password) => {
    try {
      const respuesta = await usuariosService.login({ correo, password })
      localStorage.setItem('vetpet_token', respuesta.data.token)
      await cargarPerfil()
      return { success: true }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error, 'Correo o contraseña incorrectos.') }
    }
  }, [cargarPerfil])

  const logout = useCallback(() => {
    localStorage.removeItem('vetpet_token')
    localStorage.removeItem('vetpet_user')
    setUsuario(null)
  }, [])

  const value = useMemo(
    () => ({
      usuario,
      cargandoSesion,
      estaAutenticado: !!usuario,
      rol: usuario?.rol?.nombre ?? null,
      esAdministrador: usuario?.rol?.nombre === 'Administrador',
      esEmpleado: usuario?.rol?.nombre === 'Empleado',
      esCliente: usuario?.rol?.nombre === 'Cliente',
      empleadoId: usuario?.empleado?.id ?? null,
      login,
      logout,
      recargarPerfil: cargarPerfil,
    }),
    [usuario, cargandoSesion, login, logout, cargarPerfil]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  return ctx
}
