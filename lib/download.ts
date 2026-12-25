const OBJECT_URL_RELEASE_DELAY_MS = 1_000

export const saveBlobAsFile = (blob: Blob, fileName: string): void => {
  const objectUrl = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = objectUrl
  link.download = fileName
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), OBJECT_URL_RELEASE_DELAY_MS)
}
