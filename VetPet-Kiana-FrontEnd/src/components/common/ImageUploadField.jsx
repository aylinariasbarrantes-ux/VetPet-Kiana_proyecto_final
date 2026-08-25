import { useRef, useState } from 'react'
import { ImagePlus, X } from 'lucide-react'
import { imagesService } from '@/services/images.service'
import { imageUrl, getApiErrorMessage } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { useToast } from '@/context/ToastContext'

const FORMATOS_PERMITIDOS = ['image/jpeg', 'image/png', 'image/webp']
const TAMANO_MAXIMO_MB = 2

/**
 * Componente de carga y vista previa de imagen exigido por el enunciado
 * para la creación y edición de servicios. Sube el archivo al endpoint
 * /images/upload y expone el nombre de archivo devuelto por el API.
 */
export function ImageUploadField({ value, onChange, label = 'Imagen representativa' }) {
  const inputRef = useRef(null)
  const [subiendo, setSubiendo] = useState(false)
  const toast = useToast()

  async function handleFile(file) {
    if (!file) return
    if (!FORMATOS_PERMITIDOS.includes(file.type)) {
      toast.error('Formato no permitido. Usa JPG, PNG o WEBP.')
      return
    }
    if (file.size > TAMANO_MAXIMO_MB * 1024 * 1024) {
      toast.error(`La imagen no debe superar ${TAMANO_MAXIMO_MB} MB.`)
      return
    }
    setSubiendo(true)
    try {
      const respuesta = await imagesService.upload(file, value || undefined)
      onChange(respuesta.fileName)
      toast.success('Imagen cargada correctamente.')
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'No fue posible subir la imagen.'))
    } finally {
      setSubiendo(false)
    }
  }

  return (
    <div>
      <p className="text-sm font-medium text-ink-700 mb-1">{label}</p>
      <div className="flex items-center gap-4">
        <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-mint-300 bg-mint-50 flex items-center justify-center">
          {value ? (
            <img src={imageUrl(value)} alt="Vista previa" className="h-full w-full object-cover" />
          ) : (
            <ImagePlus size={24} className="text-mint-400" />
          )}
        </div>
        <div className="flex flex-col gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
          <Button type="button" variant="outline" size="sm" onClick={() => inputRef.current?.click()} disabled={subiendo}>
            {subiendo ? <Spinner size={14} /> : <ImagePlus size={14} />}
            {value ? 'Reemplazar imagen' : 'Seleccionar imagen'}
          </Button>
          {value && (
            <Button type="button" variant="ghost" size="sm" onClick={() => onChange(null)} disabled={subiendo}>
              <X size={14} /> Quitar
            </Button>
          )}
          <p className="text-xs text-ink-500">JPG, PNG o WEBP. Máximo {TAMANO_MAXIMO_MB} MB.</p>
        </div>
      </div>
    </div>
  )
}
