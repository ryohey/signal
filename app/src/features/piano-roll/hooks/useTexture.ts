import { useRenderer } from "@ryohey/webgl-react"
import { useEffect, useState } from "react"

/**
 * Loads an image into a WebGL texture on the current renderer.
 * Returns null until the image has loaded, and deletes the texture on unmount.
 */
export function useTexture(src: string): WebGLTexture | null {
  const renderer = useRenderer()
  const [texture, setTexture] = useState<WebGLTexture | null>(null)

  useEffect(() => {
    const gl = renderer.gl

    if (!(gl instanceof WebGL2RenderingContext)) {
      return
    }

    // The texture loads asynchronously, so keep it in the effect scope for
    // cleanup and delete it on arrival if the effect is already disposed.
    let loadedTexture: WebGLTexture | null = null
    let disposed = false

    createTexture(gl, src).then((texture) => {
      if (disposed) {
        gl.deleteTexture(texture)
        return
      }
      loadedTexture = texture
      setTexture(texture)
    })

    return () => {
      disposed = true
      if (loadedTexture) {
        gl.deleteTexture(loadedTexture)
      }
      setTexture(null)
    }
  }, [renderer.gl, src])

  return texture
}

async function createTexture(gl: WebGL2RenderingContext, src: string) {
  const image = new Image()
  image.src = src
  await image.decode()

  const texture = gl.createTexture()
  if (!texture) {
    throw new Error("Failed to create texture")
  }

  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MIN_FILTER,
    gl.LINEAR_MIPMAP_LINEAR,
  )

  return texture
}
