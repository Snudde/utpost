import type { ApiError, TourDetail, PhotoUploadRequest, PhotoUploadResponse } from '@utpost/shared'
import { get, post } from '@/api'

export const fetchTour = (id: string): Promise<TourDetail> => get<TourDetail>(`/tours/${id}`)

// post() kastar inte vid 4xx/5xx (M8) – 401, 403, 400 och 502 kommer tillbaka som { error }.
// Vi gör om dem till ett fel här, så att vyn visar texten i stället för att tro att det gick.
export const uploadTourPhoto = async (
  payload: PhotoUploadRequest,
): Promise<PhotoUploadResponse> => {
  const svar = await post<PhotoUploadResponse | ApiError>('/photos', payload)
  if ('error' in svar) throw new Error(svar.error)
  return svar
}

// createImageBitmap och inte en <img> med blob-URL: CSP:n i nginx (img-src 'self' data:) stoppar
// blob-URL:er, så uppladdningen fungerade i vite men aldrig i molnet.
export const readImageDimensions = async (
  file: File,
): Promise<{ width: number; height: number }> => {
  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    throw new Error('Kunde inte läsa vald fil som en bild.')
  }
  const { width, height } = bitmap
  bitmap.close()
  return { width, height }
}
