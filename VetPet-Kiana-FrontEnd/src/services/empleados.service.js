import { api } from '@/lib/api'

export const empleadosService = {
  listar: () => api.get('/empleados').then((r) => r.data),
  listarActivos: () => api.get('/empleados/activos').then((r) => r.data),
  obtenerPorId: (id) => api.get(`/empleados/${id}`).then((r) => r.data),
  crear: (payload) => api.post('/empleados', payload).then((r) => r.data),
  actualizar: (id, payload) => api.put(`/empleados/${id}`, payload).then((r) => r.data),
  cambiarEstado: (id, activo) => api.patch(`/empleados/${id}/estado`, { activo }).then((r) => r.data),
  agenda: (id, fecha) => api.get(`/empleados/${id}/agenda`, { params: { fecha } }).then((r) => r.data),
}
