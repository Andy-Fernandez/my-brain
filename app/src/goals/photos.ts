const supportedTypes = [
  'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif', 'image/heic', 'image/heif',
]
export const photoTypes = supportedTypes.join(',')

const maxFileSize = 25 * 1024 * 1024
const maxDataLength = 384 * 1024

// Only send re-encoded pixels to storage. The original filename and EXIF data
// (especially location) stay out of the application and the encrypted board.
export async function readPhoto(file: File): Promise<string> {
  if (!supportedTypes.includes(file.type) &&
    (file.type || !/\.(jpe?g|png|webp|gif|avif|heic|heif)$/i.test(file.name))) {
    throw new Error('Elige un archivo de imagen, por ejemplo JPG o PNG.')
  }
  if (file.size > maxFileSize) throw new Error('Elige una foto de hasta 25 MB.')

  const source = URL.createObjectURL(file)
  const canvas = document.createElement('canvas')
  const image = new Image()
  try {
    image.src = source
    await image.decode()
    const { naturalWidth: width, naturalHeight: height } = image
    if (!width || !height) throw new Error()
    const context = canvas.getContext('2d', { alpha: false })
    if (!context) throw new Error()

    // Preserve the orientation applied by the browser. Bound both the longest
    // side and the final encoded size, including for very detailed screenshots.
    for (const [side, quality] of [[1440, 0.84], [1280, 0.75], [1024, 0.68], [760, 0.6]]) {
      const scale = Math.min(1, side / Math.max(width, height))
      canvas.width = Math.max(1, Math.round(width * scale))
      canvas.height = Math.max(1, Math.round(height * scale))
      context.fillStyle = '#fff'
      context.fillRect(0, 0, canvas.width, canvas.height)
      context.drawImage(image, 0, 0, canvas.width, canvas.height)
      const url = canvas.toDataURL('image/jpeg', quality)
      if (url.startsWith('data:image/jpeg;base64,') && url.length <= maxDataLength) return url
    }
    throw new Error()
  } catch {
    throw new Error('No se pudo preparar la foto. Prueba con una versión JPG o PNG más pequeña.')
  } finally {
    URL.revokeObjectURL(source)
    canvas.width = 0
    canvas.height = 0
  }
}
