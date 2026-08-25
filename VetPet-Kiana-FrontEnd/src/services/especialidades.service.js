import { api } from '@/lib/api'

export const especialidadesService = {
  listar: () => api.get('/especialidades').then((r) => r.data),
  obtenerPorId: (id) => api.get(`/especialidades/${id}`).then((r) => r.data),
}
