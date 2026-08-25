import { api } from '@/lib/api'

export const horariosService = {
  listar: () => api.get('/horarios-atencion').then((r) => r.data),
  obtenerPorId: (id) => api.get(`/horarios-atencion/${id}`).then((r) => r.data),
}
