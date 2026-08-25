import { api } from '@/lib/api'

export const serviciosService = {
  listar: () => api.get('/servicios').then((r) => r.data),
  listarActivos: () => api.get('/servicios/activos').then((r) => r.data),
  obtenerPorId: (id) => api.get(`/servicios/${id}`).then((r) => r.data),
  crear: (payload) => api.post('/servicios', payload).then((r) => r.data),
  actualizar: (id, payload) => api.put(`/servicios/${id}`, payload).then((r) => r.data),
  cambiarEstado: (id, activo) => api.patch(`/servicios/${id}/estado`, { activo }).then((r) => r.data),
}
