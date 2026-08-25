import { api } from '@/lib/api'

export const serviciosAdicionalesService = {
  listar: () => api.get('/servicios-adicionales').then((r) => r.data),
  listarActivos: () => api.get('/servicios-adicionales/activos').then((r) => r.data),
  obtenerPorId: (id) => api.get(`/servicios-adicionales/${id}`).then((r) => r.data),
  crear: (payload) => api.post('/servicios-adicionales', payload).then((r) => r.data),
  actualizar: (id, payload) => api.put(`/servicios-adicionales/${id}`, payload).then((r) => r.data),
  cambiarEstado: (id, activo) => api.patch(`/servicios-adicionales/${id}/estado`, { activo }).then((r) => r.data),
}
