import { http } from 'src/lib/http'
import type { ApiResponse } from 'src/types/api'

export interface UploadedImage {
  image_key: string
  image_url: string
}

/**
 * Uploads one image for an order and returns the temp storage key plus its public URL.
 * Send `image_key` in the order's `photos`; the backend promotes it to a permanent key.
 */
export function uploadOrderImage(file: File): Promise<ApiResponse<UploadedImage>> {
  const form = new FormData()
  form.append('file', file)

  return http
    .post<ApiResponse<UploadedImage>>('/uploads/image', form, {
      params: { entity_folder: 'order' },
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    .then((r) => r.data)
}
