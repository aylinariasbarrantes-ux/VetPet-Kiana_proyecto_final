import { api } from '@/lib/api'

export const imagesService = {
  upload: (file, previousFileName) => {
    const formData = new FormData()
    formData.append('image', file)
    if (previousFileName) formData.append('previousFileName', previousFileName)
    return api
      .post('/images/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data)
  },
}
