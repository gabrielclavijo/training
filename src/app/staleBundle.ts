/**
 * Después de publicar una versión nueva, un celular con la app abierta desde
 * antes sigue pidiendo los archivos de la versión anterior, que ya no existen.
 * Si una pantalla no se puede descargar, se recarga la app una vez (trae la
 * versión nueva). Si vuelve a fallar enseguida, se muestra el error.
 */
const KEY = 'entreno.recargaVersion'

export function reloadOnceForNewVersion(): boolean {
  let last = 0
  try {
    last = Number(sessionStorage.getItem(KEY) || 0)
  } catch {
    /* sin almacenamiento */
  }
  if (Date.now() - last < 30_000) return false
  try {
    sessionStorage.setItem(KEY, String(Date.now()))
  } catch {
    /* sin almacenamiento */
  }
  window.location.reload()
  return true
}

export const isChunkError = (e: unknown) =>
  /dynamically imported module|Importing a module script failed|error loading dynamically|ChunkLoadError|Unable to preload CSS/i.test(String((e as Error)?.message ?? e))
