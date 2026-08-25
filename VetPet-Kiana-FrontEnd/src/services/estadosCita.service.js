import { api } from '@/lib/api'

export const estadosCitaService = {
  listar: () => api.get('/estados-cita').then((r) => r.data),
  obtenerPorId: (id) => api.get(`/estados-cita/${id}`).then((r) => r.data),
}
