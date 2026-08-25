import { api } from '@/lib/api'

export const diasSemanaService = {
  listar: () => api.get('/dias-semana').then((r) => r.data),
  obtenerPorId: (id) => api.get(`/dias-semana/${id}`).then((r) => r.data),
}
