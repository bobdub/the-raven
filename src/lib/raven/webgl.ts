/** True when this browser can create a WebGL context at all. Checked once, before a Canvas mounts. */
export function webglAvailable(): boolean {
  try {
    const c = document.createElement("canvas")
    return !!(c.getContext("webgl2") || c.getContext("webgl"))
  } catch {
    return false
  }
}
